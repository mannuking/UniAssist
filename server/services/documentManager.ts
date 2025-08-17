import { storage } from "../storage";
import type { Document, InsertDocument } from "@shared/schema";

interface DocumentProcessingResult {
  success: boolean;
  document?: Document;
  error?: string;
}

class DocumentManagerService {
  async processNewDocument(documentData: Omit<InsertDocument, "keywords">): Promise<DocumentProcessingResult> {
    try {
      // Extract keywords from title and content
      const keywords = this.extractKeywords(documentData.title, documentData.content);
      
      // Create document with extracted keywords
      const document = await storage.createDocument({
        ...documentData,
        keywords,
      });

      // Send notifications to relevant users
      await this.notifyUsers(document);

      return { success: true, document };
    } catch (error) {
      console.error("Error processing document:", error);
      return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
    }
  }

  private extractKeywords(title: string, content?: string): string[] {
    const text = `${title} ${content || ""}`.toLowerCase();
    
    // Academic keywords to look for
    const academicKeywords = [
      "exam", "examination", "test", "quiz", "assignment", "project",
      "holiday", "vacation", "break", "semester", "academic",
      "result", "marks", "grades", "cgpa", "sgpa",
      "notice", "circular", "announcement", "important",
      "fest", "event", "competition", "workshop", "seminar",
      "deadline", "registration", "admission", "fee",
      "timetable", "schedule", "calendar", "date"
    ];

    const foundKeywords = academicKeywords.filter(keyword => 
      text.includes(keyword)
    );

    // Add department-specific keywords
    const departments = ["cse", "ece", "mechanical", "civil", "eee"];
    departments.forEach(dept => {
      if (text.includes(dept)) {
        foundKeywords.push(dept);
      }
    });

    return foundKeywords;
  }

  private async notifyUsers(document: Document): Promise<void> {
    try {
      // This would typically notify all users or users from specific departments
      // For now, we'll create a general notification
      
      if (document.isImportant) {
        // Create high-priority notification for important documents
        await storage.createNotification({
          userId: "all", // This would be handled differently in production
          title: "Important Notice Published",
          description: document.title,
          type: "notice",
          priority: "high",
          actionUrl: `/documents/${document.id}`,
          icon: "fas fa-exclamation-triangle",
        });
      }
    } catch (error) {
      console.error("Error sending notifications:", error);
    }
  }

  async categorizeDocument(content: string, title: string): Promise<{
    type: string;
    category: string;
    importance: boolean;
  }> {
    const text = `${title} ${content}`.toLowerCase();

    // Determine document type
    let type = "notice"; // default
    if (text.includes("result") || text.includes("marks")) type = "result";
    if (text.includes("exam") || text.includes("test")) type = "exam_schedule";
    if (text.includes("circular")) type = "circular";

    // Determine category
    let category = "general"; // default
    if (text.includes("exam")) category = "exam";
    if (text.includes("holiday")) category = "holiday";
    if (text.includes("fest") || text.includes("event")) category = "fest";
    if (text.includes("academic")) category = "academic";
    if (text.includes("fee")) category = "fee";

    // Determine importance
    const importanceKeywords = ["urgent", "important", "deadline", "last date", "final"];
    const importance = importanceKeywords.some(keyword => text.includes(keyword));

    return { type, category, importance };
  }

  async searchAndFilterDocuments(query: {
    search?: string;
    type?: string;
    category?: string;
    department?: string;
    dateFrom?: Date;
    dateTo?: Date;
    limit?: number;
  }): Promise<Document[]> {
    try {
      if (query.search) {
        return await storage.searchDocuments(query.search);
      }

      return await storage.getDocuments(query.type, query.category);
    } catch (error) {
      console.error("Error searching documents:", error);
      throw error;
    }
  }

  async getDocumentAnalytics(): Promise<{
    totalDocuments: number;
    recentDocuments: number;
    byType: Record<string, number>;
    byCategory: Record<string, number>;
  }> {
    try {
      const allDocuments = await storage.getDocuments();
      const recentDocuments = await storage.getRecentDocuments(30); // Last 30 days

      // Group by type
      const byType: Record<string, number> = {};
      const byCategory: Record<string, number> = {};

      allDocuments.forEach(doc => {
        byType[doc.type] = (byType[doc.type] || 0) + 1;
        if (doc.category) {
          byCategory[doc.category] = (byCategory[doc.category] || 0) + 1;
        }
      });

      return {
        totalDocuments: allDocuments.length,
        recentDocuments: recentDocuments.length,
        byType,
        byCategory,
      };
    } catch (error) {
      console.error("Error generating document analytics:", error);
      throw error;
    }
  }
}

export const documentManagerService = new DocumentManagerService();
