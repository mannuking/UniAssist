import { storage } from "../storage";
import type { StudentResult, Subject } from "@shared/schema";

interface PerformanceAnalysis {
  cgpaTrend: { semester: number; sgpa: string }[];
  subjectPerformance: {
    subject: Subject | null;
    result: StudentResult;
    trend: string;
  }[];
  strengths: string[];
  improvements: string[];
  recommendations: string[];
  overallTrend: "improving" | "declining" | "stable";
}

class ResultAnalysisService {
  async generateAnalysis(userId: string): Promise<PerformanceAnalysis> {
    try {
      // Get CGPA trends
      const cgpaTrend = await storage.getStudentSgpaHistory(userId);
      
      // Get detailed performance analysis
      const performanceData = await storage.getStudentPerformanceAnalysis(userId);
      
      // Analyze trends and patterns
      const overallTrend = this.calculateOverallTrend(cgpaTrend);
      const strengths = this.identifyStrengths(performanceData.subjectPerformance);
      const improvements = this.identifyImprovements(performanceData.subjectPerformance);
      const recommendations = this.generateRecommendations(performanceData.subjectPerformance, overallTrend);

      return {
        cgpaTrend,
        subjectPerformance: performanceData.subjectPerformance,
        strengths,
        improvements,
        recommendations,
        overallTrend,
      };
    } catch (error) {
      console.error("Error generating result analysis:", error);
      throw error;
    }
  }

  private calculateOverallTrend(cgpaTrend: { semester: number; sgpa: string }[]): "improving" | "declining" | "stable" {
    if (cgpaTrend.length < 2) return "stable";

    const recent = cgpaTrend.slice(-3); // Last 3 semesters
    
    if (recent.length < 2) return "stable";

    const improvements = recent.slice(1).filter((current, index) => {
      const previous = recent[index];
      return parseFloat(current.sgpa) > parseFloat(previous.sgpa);
    }).length;

    const totalComparisons = recent.length - 1;
    
    if (improvements / totalComparisons >= 0.7) return "improving";
    if (improvements / totalComparisons <= 0.3) return "declining";
    return "stable";
  }

  private identifyStrengths(subjectPerformance: any[]): string[] {
    const strengths: string[] = [];
    const subjectCategories: Record<string, number[]> = {};

    // Group subjects by category/domain
    subjectPerformance.forEach(({ subject, result }) => {
      if (!subject || !result.marks) return;

      const category = this.categorizeSubject(subject.name);
      if (!subjectCategories[category]) {
        subjectCategories[category] = [];
      }
      subjectCategories[category].push(result.marks);
    });

    // Find categories with consistently high performance
    Object.entries(subjectCategories).forEach(([category, marks]) => {
      const avgMarks = marks.reduce((sum, mark) => sum + mark, 0) / marks.length;
      if (avgMarks >= 80 && marks.length >= 2) {
        strengths.push(category);
      }
    });

    return strengths.length > 0 ? strengths : ["Consistent academic performance"];
  }

  private identifyImprovements(subjectPerformance: any[]): string[] {
    const improvements: string[] = [];
    const subjectCategories: Record<string, number[]> = {};

    // Group subjects by category/domain
    subjectPerformance.forEach(({ subject, result }) => {
      if (!subject || !result.marks) return;

      const category = this.categorizeSubject(subject.name);
      if (!subjectCategories[category]) {
        subjectCategories[category] = [];
      }
      subjectCategories[category].push(result.marks);
    });

    // Find categories with room for improvement
    Object.entries(subjectCategories).forEach(([category, marks]) => {
      const avgMarks = marks.reduce((sum, mark) => sum + mark, 0) / marks.length;
      if (avgMarks < 70 && marks.length >= 2) {
        improvements.push(category);
      }
    });

    return improvements.length > 0 ? improvements : [];
  }

  private generateRecommendations(subjectPerformance: any[], overallTrend: string): string[] {
    const recommendations: string[] = [];

    if (overallTrend === "declining") {
      recommendations.push("Consider reducing course load next semester");
      recommendations.push("Seek academic counseling for study strategies");
    } else if (overallTrend === "improving") {
      recommendations.push("Continue current study methods - they're working well");
      recommendations.push("Consider taking on more challenging electives");
    }

    // Subject-specific recommendations
    const lowPerformingSubjects = subjectPerformance
      .filter(({ result }) => result.marks && result.marks < 70)
      .map(({ subject }) => subject?.name)
      .filter(Boolean);

    if (lowPerformingSubjects.length > 0) {
      recommendations.push(`Focus extra attention on: ${lowPerformingSubjects.slice(0, 2).join(", ")}`);
    }

    return recommendations;
  }

  private categorizeSubject(subjectName: string): string {
    const name = subjectName.toLowerCase();
    
    if (name.includes("math") || name.includes("statistics") || name.includes("calculus")) {
      return "Mathematics & Statistics";
    }
    if (name.includes("programming") || name.includes("coding") || name.includes("software")) {
      return "Programming & Logic";
    }
    if (name.includes("system") || name.includes("network") || name.includes("operating")) {
      return "System Design Concepts";
    }
    if (name.includes("theory") || name.includes("algorithm") || name.includes("complexity")) {
      return "Theoretical Computer Science";
    }
    if (name.includes("database") || name.includes("data")) {
      return "Data Management";
    }
    
    return "General Subjects";
  }

  async generateSgpaReport(userId: string, semester: number): Promise<any> {
    try {
      const results = await storage.getStudentResults(userId);
      const semesterResults = results.filter(result => result.semester === semester);
      
      if (semesterResults.length === 0) {
        return { message: "No results found for this semester" };
      }

      const totalMarks = semesterResults.reduce((sum, result) => sum + (result.marks || 0), 0);
      const totalSubjects = semesterResults.length;
      const averageMarks = totalMarks / totalSubjects;
      
      // Calculate SGPA (simplified calculation)
      const sgpa = this.calculateSgpa(averageMarks);

      return {
        semester,
        totalSubjects,
        averageMarks: Math.round(averageMarks * 100) / 100,
        sgpa,
        subjects: semesterResults,
        grade: this.getGrade(sgpa),
      };
    } catch (error) {
      console.error("Error generating SGPA report:", error);
      throw error;
    }
  }

  private calculateSgpa(averageMarks: number): number {
    // Simplified SGPA calculation
    if (averageMarks >= 90) return 10.0;
    if (averageMarks >= 80) return 9.0;
    if (averageMarks >= 70) return 8.0;
    if (averageMarks >= 60) return 7.0;
    if (averageMarks >= 50) return 6.0;
    if (averageMarks >= 40) return 5.0;
    return 4.0;
  }

  private getGrade(sgpa: number): string {
    if (sgpa >= 9.0) return "A+";
    if (sgpa >= 8.0) return "A";
    if (sgpa >= 7.0) return "B+";
    if (sgpa >= 6.0) return "B";
    if (sgpa >= 5.0) return "C";
    return "F";
  }
}

export const resultAnalysisService = new ResultAnalysisService();
