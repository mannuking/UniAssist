import { GoogleGenAI } from "@google/genai";

// DON'T DELETE THIS COMMENT
// Follow these instructions when using this blueprint:
// - Note that the newest Gemini model series is "gemini-2.5-flash" or gemini-2.5-pro"
//   - do not change this unless explicitly requested by the user

// This API key is from Gemini Developer API Key, not vertex AI API Key
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateChatResponse(
  prompt: string,
  context?: string
): Promise<string> {
  try {
    const fullPrompt = `You are UniAssist, an intelligent academic assistant for university students. You help with:
    - Subject recommendations based on academic performance and career goals
    - Result analysis and performance insights
    - Academic document and notice searches
    - Previous year papers search
    - Calendar and event information
    - General academic guidance

    Provide helpful, accurate, and concise responses. Be friendly but professional.
    ${context ? `Context: ${context}` : ""}
    
    User Query: ${prompt}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user", 
          parts: [{ text: fullPrompt }]
        }
      ],
    });

    return response.text || "I'm sorry, I couldn't generate a response. Please try again.";
  } catch (error) {
    console.error("Error generating Gemini response:", error);
    throw new Error(`Failed to generate response: ${error}`);
  }
}

export async function analyzeIntent(message: string): Promise<{
  intent: string;
  confidence: number;
  entities: Record<string, any>;
}> {
  try {
    const systemPrompt = `Analyze the following student message and determine the intent. 
    Return JSON with:
    - intent: one of ["subject_suggestion", "result_query", "document_search", "paper_search", "calendar_query", "general_help"]
    - confidence: number between 0 and 1
    - entities: relevant extracted information (like semester numbers, subject names, etc.)
    
    Message: "${message}"`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            intent: { type: "string" },
            confidence: { type: "number" },
            entities: { 
              type: "object",
              properties: {
                semester: { type: "string" },
                subject: { type: "string" },
                keywords: { type: "array", items: { type: "string" } }
              }
            }
          },
          required: ["intent", "confidence", "entities"]
        }
      },
      contents: [{ role: "user", parts: [{ text: systemPrompt }] }]
    });

    const result = JSON.parse(response.text || "{}");
    return {
      intent: result.intent || "general_help",
      confidence: result.confidence || 0.7,
      entities: result.entities || {}
    };
  } catch (error) {
    console.error("Error analyzing intent with Gemini:", error);
    return {
      intent: "general_help",
      confidence: 0.5,
      entities: {}
    };
  }
}

export async function generateSubjectRecommendationReasoning(
  subjectName: string,
  studentData: any,
  analysisFactors: any
): Promise<string> {
  try {
    const prompt = `Generate a concise, personalized explanation for why "${subjectName}" is recommended for this student.

    Student Profile:
    - Career Goal: ${studentData.careerGoal || "Not specified"}
    - Current CGPA: ${studentData.cgpa || "Not available"}
    - Current Semester: ${studentData.semester || "Not available"}

    Analysis Factors:
    - Pass Rate Score: ${analysisFactors.passRateScore}/100
    - Performance Score: ${analysisFactors.performanceScore}/100
    - Career Alignment Score: ${analysisFactors.careerAlignmentScore}/100
    - Review Score: ${analysisFactors.reviewScore}/100

    Provide a 1-2 sentence explanation that highlights the main reasons for recommendation.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }]
    });

    return response.text || "Recommended based on your academic profile and performance analysis.";
  } catch (error) {
    console.error("Error generating reasoning with Gemini:", error);
    return "Recommended based on your academic profile and performance analysis.";
  }
}

export async function analyzeStudentPerformance(
  resultsData: any[],
  trendsData: any[]
): Promise<{
  strengths: string[];
  improvements: string[];
  recommendations: string[];
  summary: string;
}> {
  try {
    const prompt = `Analyze this student's academic performance and provide insights.

    Recent Results: ${JSON.stringify(resultsData.slice(0, 10))}
    CGPA Trends: ${JSON.stringify(trendsData)}

    Provide JSON response with:
    - strengths: array of 2-3 academic strength areas
    - improvements: array of 2-3 areas needing attention
    - recommendations: array of 3-4 actionable recommendations
    - summary: brief overall performance summary`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            strengths: { type: "array", items: { type: "string" } },
            improvements: { type: "array", items: { type: "string" } },
            recommendations: { type: "array", items: { type: "string" } },
            summary: { type: "string" }
          },
          required: ["strengths", "improvements", "recommendations", "summary"]
        }
      },
      contents: [{ role: "user", parts: [{ text: prompt }] }]
    });

    const result = JSON.parse(response.text || "{}");
    return {
      strengths: result.strengths || ["Consistent academic performance"],
      improvements: result.improvements || ["Continue current efforts"],
      recommendations: result.recommendations || ["Maintain regular study schedule"],
      summary: result.summary || "Overall performance is satisfactory with room for improvement."
    };
  } catch (error) {
    console.error("Error analyzing performance with Gemini:", error);
    return {
      strengths: ["Consistent academic performance"],
      improvements: ["Continue current efforts"],
      recommendations: ["Maintain regular study schedule"],
      summary: "Overall performance is satisfactory with room for improvement."
    };
  }
}