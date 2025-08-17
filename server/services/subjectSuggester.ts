import { storage } from "../storage";
import type { Subject, StudentResult, SubjectReview } from "@shared/schema";
import { generateSubjectRecommendationReasoning } from "./gemini";

interface SuggestionFactors {
  passRateScore: number;
  performanceScore: number;
  careerAlignmentScore: number;
  syllabusOverlapScore: number;
  reviewScore: number;
  scoringEaseScore: number;
  minorRequirementScore: number;
  availabilityScore: number;
}

interface SubjectSuggestionResult {
  subject: Subject;
  score: number;
  factors: SuggestionFactors;
  reasoning: string;
  reviews: {
    count: number;
    averageRating: number;
  };
}

class SubjectSuggesterService {
  async generateSuggestions(
    userId: string,
    semester: number,
    preferences?: {
      careerGoal?: string;
      difficultyPreference?: string;
      workloadPreference?: string;
    }
  ): Promise<SubjectSuggestionResult[]> {
    try {
      // Clear old suggestions
      await storage.clearOldSuggestions(userId, semester);

      // Get user data
      const user = await storage.getUser(userId);
      if (!user) {
        throw new Error("User not found");
      }

      // Get available subjects for the semester
      const allSubjects = await storage.getSubjects();
      const availableSubjects = allSubjects.filter(subject => 
        subject.semester === semester || !subject.semester
      );

      // Get user's academic history
      const studentResults = await storage.getStudentResults(userId);
      const completedSubjectIds = studentResults.map(result => result.subjectId);

      // Filter out completed subjects
      const eligibleSubjects = availableSubjects.filter(
        subject => !completedSubjectIds.includes(subject.id)
      );

      // Generate suggestions for each eligible subject
      const suggestions: SubjectSuggestionResult[] = [];

      for (const subject of eligibleSubjects) {
        const factors = await this.calculateFactors(subject, user, studentResults, preferences);
        const finalScore = this.calculateFinalScore(factors);
        
        // Use Gemini for enhanced reasoning
        const reasoning = await generateSubjectRecommendationReasoning(
          subject.name,
          { 
            careerGoal: user.careerGoal, 
            cgpa: user.cgpa, 
            semester: user.semester 
          },
          factors
        );
        
        // Get review data
        const reviews = await storage.getSubjectReviews(subject.id);
        const averageRating = await storage.getAverageSubjectRating(subject.id);

        const suggestion: SubjectSuggestionResult = {
          subject,
          score: finalScore,
          factors,
          reasoning,
          reviews: {
            count: reviews.length,
            averageRating,
          },
        };

        suggestions.push(suggestion);

        // Save to database
        await storage.createSubjectSuggestion({
          userId,
          subjectId: subject.id,
          score: finalScore.toString(),
          factors: factors as any,
          reasoning,
          semester,
          academicYear: "2024-25", // This should be dynamic
        });
      }

      // Sort by score and return top suggestions
      return suggestions
        .sort((a, b) => b.score - a.score)
        .slice(0, 10);

    } catch (error) {
      console.error("Error generating subject suggestions:", error);
      throw error;
    }
  }

  private async calculateFactors(
    subject: Subject,
    user: any,
    studentResults: StudentResult[],
    preferences?: any
  ): Promise<SuggestionFactors> {
    // Factor 1: Pass Rate Analysis (20% weight)
    const passRateScore = this.calculatePassRateScore(subject);

    // Factor 2: Student Performance Score (25% weight)
    const performanceScore = this.calculatePerformanceScore(subject, studentResults);

    // Factor 3: Career Alignment Score (20% weight)
    const careerAlignmentScore = this.calculateCareerAlignmentScore(
      subject,
      user.careerGoal || preferences?.careerGoal
    );

    // Factor 4: Syllabus Overlap Score (15% weight)
    const syllabusOverlapScore = await this.calculateSyllabusOverlapScore(subject, studentResults);

    // Factor 5: Review Score (10% weight)
    const reviewScore = await this.calculateReviewScore(subject);

    // Factor 6: Scoring Ease Score (5% weight)
    const scoringEaseScore = this.calculateScoringEaseScore(subject);

    // Factor 7: Minor Requirement Score (3% weight)
    const minorRequirementScore = this.calculateMinorRequirementScore(subject, user);

    // Factor 8: Availability Score (2% weight)
    const availabilityScore = this.calculateAvailabilityScore(subject);

    return {
      passRateScore,
      performanceScore,
      careerAlignmentScore,
      syllabusOverlapScore,
      reviewScore,
      scoringEaseScore,
      minorRequirementScore,
      availabilityScore,
    };
  }

  private calculatePassRateScore(subject: Subject): number {
    if (!subject.passRate) return 50; // Default neutral score

    const passRate = parseFloat(subject.passRate);
    
    // Convert pass rate to score (0-100)
    if (passRate >= 90) return 95;
    if (passRate >= 80) return 85;
    if (passRate >= 70) return 75;
    if (passRate >= 60) return 60;
    return 40;
  }

  private calculatePerformanceScore(subject: Subject, studentResults: StudentResult[]): number {
    if (studentResults.length === 0) return 70; // Default for new students

    // Calculate average performance in related subjects
    const relatedResults = studentResults.filter(result => {
      // This would ideally use subject relationships/prerequisites
      return result.subjectId !== subject.id;
    });

    if (relatedResults.length === 0) return 70;

    const avgMarks = relatedResults.reduce((sum, result) => 
      sum + (result.marks || 0), 0) / relatedResults.length;

    // Convert average marks to score
    return Math.min(95, Math.max(30, avgMarks * 0.9));
  }

  private calculateCareerAlignmentScore(subject: Subject, careerGoal?: string): number {
    if (!careerGoal) return 60; // Default neutral score

    // Career alignment mapping (this would be more sophisticated in production)
    const careerSubjectMapping: Record<string, string[]> = {
      "AI/ML": ["machine learning", "artificial intelligence", "data mining", "neural networks", "deep learning"],
      "Software Development": ["software engineering", "web development", "mobile development", "programming"],
      "Data Science": ["statistics", "data analytics", "machine learning", "data mining"],
      "Cybersecurity": ["network security", "cryptography", "ethical hacking", "information security"],
      "VLSI": ["vlsi", "digital design", "microprocessors", "embedded systems"],
    };

    const relevantKeywords = careerSubjectMapping[careerGoal] || [];
    const subjectName = subject.name.toLowerCase();
    const subjectDescription = (subject.description || "").toLowerCase();

    const matches = relevantKeywords.filter(keyword => 
      subjectName.includes(keyword) || subjectDescription.includes(keyword)
    );

    if (matches.length >= 2) return 95;
    if (matches.length === 1) return 80;
    return 45;
  }

  private async calculateSyllabusOverlapScore(subject: Subject, studentResults: StudentResult[]): Promise<number> {
    if (!subject.syllabus) return 90; // Assume no overlap if syllabus not available

    // This is a simplified overlap detection
    // In production, this would use NLP similarity algorithms
    const completedSubjects = await Promise.all(
      studentResults.map(result => storage.getSubject(result.subjectId))
    );

    for (const completedSubject of completedSubjects) {
      if (!completedSubject?.syllabus) continue;

      // Simple keyword-based overlap check
      const currentKeywords = subject.syllabus.toLowerCase().split(/\s+/);
      const completedKeywords = completedSubject.syllabus.toLowerCase().split(/\s+/);
      
      const commonKeywords = currentKeywords.filter(keyword => 
        completedKeywords.includes(keyword) && keyword.length > 3
      );

      const overlapPercentage = (commonKeywords.length / currentKeywords.length) * 100;

      // If overlap >= 70%, return low score (compliance requirement)
      if (overlapPercentage >= 70) return 20;
    }

    return 95; // No significant overlap found
  }

  private async calculateReviewScore(subject: Subject): Promise<number> {
    const reviews = await storage.getSubjectReviews(subject.id);
    if (reviews.length === 0) return 60; // Default neutral score

    const averageRating = await storage.getAverageSubjectRating(subject.id);
    
    // Convert 1-5 rating to 0-100 score
    return (averageRating / 5) * 100;
  }

  private calculateScoringEaseScore(subject: Subject): number {
    if (!subject.averageGpa) return 60;

    const avgGpa = parseFloat(subject.averageGpa);
    
    // Higher average GPA indicates easier scoring
    if (avgGpa >= 8.5) return 90;
    if (avgGpa >= 7.5) return 80;
    if (avgGpa >= 6.5) return 70;
    if (avgGpa >= 5.5) return 60;
    return 40;
  }

  private calculateMinorRequirementScore(subject: Subject, user: any): number {
    // This would check if the subject fulfills minor degree requirements
    // For now, return neutral score
    return 70;
  }

  private calculateAvailabilityScore(subject: Subject): number {
    // Check if subject is currently offered
    return subject.isActive ? 100 : 0;
  }

  private calculateFinalScore(factors: SuggestionFactors): number {
    const weights = {
      passRateScore: 0.20,
      performanceScore: 0.25,
      careerAlignmentScore: 0.20,
      syllabusOverlapScore: 0.15,
      reviewScore: 0.10,
      scoringEaseScore: 0.05,
      minorRequirementScore: 0.03,
      availabilityScore: 0.02,
    };

    return Object.entries(factors).reduce((total, [key, value]) => {
      const weight = weights[key as keyof typeof weights] || 0;
      return total + (value * weight);
    }, 0);
  }

  private generateReasoning(subject: Subject, factors: SuggestionFactors, user: any): string {
    const reasons: string[] = [];

    if (factors.careerAlignmentScore > 80) {
      reasons.push(`Aligns with your ${user.careerGoal || 'career'} goals`);
    }

    if (factors.performanceScore > 80) {
      reasons.push("Strong performance in prerequisite subjects");
    }

    if (factors.passRateScore > 85) {
      reasons.push(`High pass rate (${subject.passRate}%)`);
    }

    if (factors.reviewScore > 80) {
      reasons.push("Excellent student reviews and feedback");
    }

    if (factors.scoringEaseScore > 80) {
      reasons.push("Good potential for high GPA");
    }

    if (factors.syllabusOverlapScore < 30) {
      reasons.push("⚠️ High syllabus overlap with completed subjects");
    }

    return reasons.length > 0 
      ? reasons.join(". ") + "."
      : "Recommended based on overall academic profile analysis.";
  }
}

export const subjectSuggesterService = new SubjectSuggesterService();
