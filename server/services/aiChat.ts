import { storage } from "../storage";
import { subjectSuggesterService } from "./subjectSuggester";
import { resultAnalysisService } from "./resultAnalysis";
import { 
  generateChatResponse, 
  analyzeIntent as geminiAnalyzeIntent,
  generateSubjectRecommendationReasoning,
  analyzeStudentPerformance
} from "./gemini";

interface ChatResponse {
  text: string;
  intent: string;
  confidence: number;
  processingTime: number;
  context?: any;
}

interface Intent {
  name: string;
  keywords: string[];
  handler: (userId: string, message: string, context?: any) => Promise<string>;
}

class AiChatService {
  private intents: Intent[] = [];

  constructor() {
    this.initializeIntents();
  }

  private initializeIntents(): void {
    this.intents = [
      {
        name: "subject_suggestion",
        keywords: ["subject", "recommend", "suggestion", "next semester", "what should i take", "elective"],
        handler: this.handleSubjectSuggestion.bind(this),
      },
      {
        name: "result_query",
        keywords: ["result", "marks", "cgpa", "sgpa", "performance", "grade"],
        handler: this.handleResultQuery.bind(this),
      },
      {
        name: "document_search",
        keywords: ["notice", "document", "circular", "announcement", "find", "search"],
        handler: this.handleDocumentSearch.bind(this),
      },
      {
        name: "paper_search",
        keywords: ["previous paper", "past paper", "question paper", "exam paper"],
        handler: this.handlePaperSearch.bind(this),
      },
      {
        name: "calendar_query",
        keywords: ["when", "date", "schedule", "exam", "holiday", "event", "calendar"],
        handler: this.handleCalendarQuery.bind(this),
      },
      {
        name: "general_help",
        keywords: ["help", "how", "what is", "explain", "guide"],
        handler: this.handleGeneralHelp.bind(this),
      },
    ];
  }

  async processMessage(userId: string, message: string): Promise<ChatResponse> {
    const startTime = Date.now();

    try {
      // Use Gemini to analyze intent first
      const geminiIntent = await geminiAnalyzeIntent(message);
      
      // Find matching local intent handler
      const localIntent = this.intents.find(intent => 
        intent.name === geminiIntent.intent
      ) || this.intents[this.intents.length - 1]; // Default to general_help
      
      // Process the message based on intent
      let response: string;
      
      if (geminiIntent.confidence > 0.7 && localIntent.name !== "general_help") {
        // High confidence in specific intent - use specialized handler
        response = await localIntent.handler(userId, message);
      } else {
        // Lower confidence or general query - use Gemini for general response
        const user = await storage.getUser(userId);
        const context = user ? {
          semester: user.semester,
          cgpa: user.cgpa,
          careerGoal: user.careerGoal
        } : undefined;
        
        response = await generateChatResponse(message, JSON.stringify(context));
      }
      
      const processingTime = Date.now() - startTime;

      return {
        text: response,
        intent: geminiIntent.intent,
        confidence: geminiIntent.confidence,
        processingTime,
        context: { lastIntent: geminiIntent.intent },
      };
    } catch (error) {
      console.error("Error processing chat message:", error);
      
      return {
        text: "I'm sorry, I encountered an error while processing your request. Please try again or contact support if the issue persists.",
        intent: "error",
        confidence: 1.0,
        processingTime: Date.now() - startTime,
      };
    }
  }

  private async handleSubjectSuggestion(userId: string, message: string): Promise<string> {
    try {
      const user = await storage.getUser(userId);
      if (!user) {
        return "I couldn't find your user profile. Please make sure you're logged in correctly.";
      }

      const currentSemester = user.semester || 7; // Default to 7th semester
      const nextSemester = currentSemester + 1;

      // Check if we have recent suggestions
      const existingSuggestions = await storage.getSubjectSuggestions(userId, nextSemester);
      
      if (existingSuggestions.length > 0) {
        const topSuggestions = existingSuggestions.slice(0, 3);
        let response = `Based on your academic profile, here are my top 3 subject recommendations for semester ${nextSemester}:\n\n`;
        
        for (const suggestion of topSuggestions) {
          const subject = suggestion.subjects;
          response += `${topSuggestions.indexOf(suggestion) + 1}. **${subject?.name}** (${subject?.code})\n`;
          response += `   Match Score: ${Math.round(parseFloat(suggestion.score))}%\n`;
          
          // Use Gemini to enhance reasoning
          if (subject) {
            const enhancedReasoning = await generateSubjectRecommendationReasoning(
              subject.name,
              { 
                careerGoal: user.careerGoal, 
                cgpa: user.cgpa, 
                semester: user.semester 
              },
              { 
                passRateScore: 85, 
                performanceScore: Math.round(parseFloat(suggestion.score)),
                careerAlignmentScore: 80,
                reviewScore: 75
              }
            );
            response += `   ${enhancedReasoning}\n\n`;
          } else {
            response += `   ${suggestion.reasoning}\n\n`;
          }
        }

        response += "Would you like more details about any of these subjects or want me to generate fresh recommendations?";
        return response;
      }

      // Generate new suggestions
      const suggestions = await subjectSuggesterService.generateSuggestions(userId, nextSemester);
      
      if (suggestions.length === 0) {
        return "I couldn't find any suitable subject recommendations at the moment. This might be because all available subjects have been completed or there are no subjects available for your current semester.";
      }

      const topSuggestions = suggestions.slice(0, 3);
      let response = `Great! I've analyzed your academic performance and generated fresh recommendations for semester ${nextSemester}:\n\n`;
      
      for (const suggestion of topSuggestions) {
        response += `${topSuggestions.indexOf(suggestion) + 1}. **${suggestion.subject.name}** (${suggestion.subject.code})\n`;
        response += `   Match Score: ${Math.round(suggestion.score)}% | Difficulty: ${suggestion.subject.difficulty}\n`;
        
        // Use Gemini to generate enhanced reasoning
        const enhancedReasoning = await generateSubjectRecommendationReasoning(
          suggestion.subject.name,
          { 
            careerGoal: user.careerGoal, 
            cgpa: user.cgpa, 
            semester: user.semester 
          },
          { 
            passRateScore: 85, 
            performanceScore: Math.round(suggestion.score),
            careerAlignmentScore: 80,
            reviewScore: 75
          }
        );
        response += `   ${enhancedReasoning}\n\n`;
      }

      response += "These recommendations consider your past performance, career goals, and subject difficulty. Would you like more details about any specific subject?";
      return response;
    } catch (error) {
      console.error("Error handling subject suggestion:", error);
      return "I encountered an error while generating subject suggestions. Please try again later.";
    }
  }

  private async handleResultQuery(userId: string, message: string): Promise<string> {
    try {
      const user = await storage.getUser(userId);
      if (!user) {
        return "I couldn't find your user profile. Please make sure you're logged in correctly.";
      }

      // Check if asking for specific semester
      const semesterMatch = message.match(/semester (\d+)/i);
      
      if (semesterMatch) {
        const semester = parseInt(semesterMatch[1]);
        const report = await resultAnalysisService.generateSgpaReport(userId, semester);
        
        if (report.message) {
          return report.message;
        }

        return `Here's your Semester ${semester} performance summary:
        
**SGPA: ${report.sgpa}** (Grade: ${report.grade})
**Average Marks: ${report.averageMarks}%**
**Subjects Completed: ${report.totalSubjects}**

Your performance this semester was ${report.sgpa >= 8 ? "excellent" : report.sgpa >= 7 ? "good" : "satisfactory"}. ${report.sgpa >= 8 ? "Keep up the great work!" : "There's room for improvement in upcoming semesters."}`;
      }

      // Use Gemini for enhanced performance analysis
      const results = await storage.getStudentResults(userId);
      const trends = await resultAnalysisService.generateTrendAnalysis(userId);
      
      const geminiAnalysis = await analyzeStudentPerformance(results, trends);
      
      let response = `Here's your comprehensive academic performance analysis:\n\n`;
      response += `**Current CGPA: ${user.cgpa || "Not available"}**\n`;
      response += `**Performance Summary:** ${geminiAnalysis.summary}\n\n`;

      if (geminiAnalysis.strengths.length > 0) {
        response += `**Your Strengths:**\n`;
        geminiAnalysis.strengths.forEach(strength => {
          response += `• ${strength}\n`;
        });
        response += `\n`;
      }

      if (geminiAnalysis.improvements.length > 0) {
        response += `**Areas for Improvement:**\n`;
        geminiAnalysis.improvements.forEach(improvement => {
          response += `• ${improvement}\n`;
        });
        response += `\n`;
      }

      if (geminiAnalysis.recommendations.length > 0) {
        response += `**AI-Powered Recommendations:**\n`;
        geminiAnalysis.recommendations.forEach(rec => {
          response += `• ${rec}\n`;
        });
      }

      return response;
    } catch (error) {
      console.error("Error handling result query:", error);
      return "I encountered an error while fetching your result information. Please try again later.";
    }
  }

  private async handleDocumentSearch(userId: string, message: string): Promise<string> {
    try {
      // Extract search terms from the message
      const searchTerms = this.extractSearchTerms(message);
      
      if (searchTerms.length === 0) {
        const recentDocs = await storage.getRecentDocuments(5);
        let response = "Here are the most recent notices and documents:\n\n";
        
        recentDocs.forEach((doc, index) => {
          response += `${index + 1}. **${doc.title}**\n`;
          response += `   Type: ${doc.type} | Published: ${doc.publishedAt ? new Date(doc.publishedAt).toLocaleDateString() : "Recently"}\n\n`;
        });

        return response + "You can ask me to search for specific topics like 'exam notices' or 'holiday announcements'.";
      }

      // Search for documents
      const searchResults = await storage.searchDocuments(searchTerms.join(" "));
      
      if (searchResults.length === 0) {
        return `I couldn't find any documents matching "${searchTerms.join(" ")}". Try different keywords or ask me to show recent documents.`;
      }

      let response = `Found ${searchResults.length} document(s) matching your search:\n\n`;
      
      searchResults.slice(0, 5).forEach((doc, index) => {
        response += `${index + 1}. **${doc.title}**\n`;
        response += `   Type: ${doc.type}${doc.category ? ` | Category: ${doc.category}` : ""}\n`;
        if (doc.publishedAt) {
          response += `   Published: ${new Date(doc.publishedAt).toLocaleDateString()}\n`;
        }
        response += `\n`;
      });

      if (searchResults.length > 5) {
        response += `... and ${searchResults.length - 5} more documents. Try more specific keywords to narrow down the search.`;
      }

      return response;
    } catch (error) {
      console.error("Error handling document search:", error);
      return "I encountered an error while searching for documents. Please try again later.";
    }
  }

  private async handlePaperSearch(userId: string, message: string): Promise<string> {
    try {
      // Extract subject or search terms
      const searchTerms = this.extractSearchTerms(message);
      
      if (searchTerms.length === 0) {
        const recentPapers = await storage.getPreviousPapers();
        let response = "Here are some recent previous year papers:\n\n";
        
        recentPapers.slice(0, 5).forEach((paper, index) => {
          response += `${index + 1}. **${paper.title}**\n`;
          response += `   Year: ${paper.academicYear} | Type: ${paper.examType}\n\n`;
        });

        return response + "You can search for specific subjects like 'Data Structures papers' or 'Machine Learning previous papers'.";
      }

      // Search for papers
      const searchResults = await storage.searchPreviousPapers(searchTerms.join(" "));
      
      if (searchResults.length === 0) {
        return `I couldn't find any previous papers matching "${searchTerms.join(" ")}". Try different subject names or keywords.`;
      }

      let response = `Found ${searchResults.length} previous paper(s):\n\n`;
      
      searchResults.slice(0, 5).forEach((paper, index) => {
        response += `${index + 1}. **${paper.title}**\n`;
        response += `   Academic Year: ${paper.academicYear}\n`;
        response += `   Exam Type: ${paper.examType || "Not specified"}\n`;
        response += `   Downloads: ${paper.downloadCount || 0}\n\n`;
      });

      return response;
    } catch (error) {
      console.error("Error handling paper search:", error);
      return "I encountered an error while searching for previous papers. Please try again later.";
    }
  }

  private async handleCalendarQuery(userId: string, message: string): Promise<string> {
    try {
      const upcomingEvents = await storage.getUpcomingEvents(10);
      
      if (upcomingEvents.length === 0) {
        return "I don't have any upcoming events or important dates in the calendar right now. Check back later for updates!";
      }

      let response = "Here are the upcoming important dates and events:\n\n";
      
      upcomingEvents.forEach((event, index) => {
        const startDate = new Date(event.startDate);
        const daysUntil = Math.ceil((startDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        
        response += `${index + 1}. **${event.title}**\n`;
        response += `   Date: ${startDate.toLocaleDateString()}`;
        if (daysUntil >= 0) {
          response += ` (${daysUntil === 0 ? "Today" : daysUntil === 1 ? "Tomorrow" : `in ${daysUntil} days`})`;
        }
        response += `\n`;
        if (event.description) {
          response += `   ${event.description}\n`;
        }
        response += `\n`;
      });

      return response;
    } catch (error) {
      console.error("Error handling calendar query:", error);
      return "I encountered an error while fetching calendar information. Please try again later.";
    }
  }

  private async handleGeneralHelp(userId: string, message: string): Promise<string> {
    // Use Gemini for general help responses to make them more conversational
    try {
      const user = await storage.getUser(userId);
      const context = user ? {
        semester: user.semester,
        cgpa: user.cgpa,
        careerGoal: user.careerGoal
      } : undefined;
      
      const response = await generateChatResponse(message, JSON.stringify(context));
      return response;
    } catch (error) {
      console.error("Error in general help with Gemini:", error);
      return `Hi! I'm UniAssist, your academic assistant powered by AI. Here's how I can help you:

**📚 Subject Suggestions**
Ask me: "What subjects should I take next semester?" or "Recommend electives for me"

**📊 Academic Performance**
Ask me: "Show my results" or "How is my CGPA trending?"

**📄 Documents & Notices**
Ask me: "Find exam notices" or "Search for holiday announcements"

**📝 Previous Papers**
Ask me: "Find Data Structures papers" or "Show previous year papers"

**📅 Calendar & Events**
Ask me: "When is the next exam?" or "Show upcoming events"

**🔍 Search Anything**
Just type what you're looking for, and I'll try my best to help!

What would you like to know about today?`;
    }
  }

  private extractSearchTerms(message: string): string[] {
    // Remove common words and extract meaningful terms
    const commonWords = ["find", "search", "show", "get", "the", "a", "an", "and", "or", "but", "for", "about"];
    const words = message.toLowerCase().split(/\s+/);
    
    return words.filter(word => 
      word.length > 2 && 
      !commonWords.includes(word) &&
      /^[a-zA-Z]+$/.test(word)
    );
  }
}

export const aiChatService = new AiChatService();