import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { subjectSuggesterService } from "./services/subjectSuggester";
import { resultAnalysisService } from "./services/resultAnalysis";
import { documentManagerService } from "./services/documentManager";
import { aiChatService } from "./services/aiChat";
import { insertStudentResultSchema, insertSubjectReviewSchema, insertChatMessageSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // User routes
  app.get("/api/user/:rollNumber", async (req, res) => {
    try {
      const { rollNumber } = req.params;
      const user = await storage.getUserByRollNumber(rollNumber);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard stats
  app.get("/api/dashboard/stats/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const user = await storage.getUser(userId);
      const results = await storage.getStudentResults(userId);
      const notifications = await storage.getUserNotifications(userId, 5);
      const unreadCount = await storage.getUnreadNotificationsCount(userId);

      const stats = {
        cgpa: user?.cgpa || "0.00",
        creditsCompleted: results.length * 3, // Assuming 3 credits per subject
        totalCredits: 180,
        pendingTasks: unreadCount,
        nextExam: "5 Days", // This would be calculated from calendar events
      };

      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Subject Suggester routes
  app.post("/api/subjects/suggest", async (req, res) => {
    try {
      const { userId, semester, preferences } = req.body;
      
      if (!userId || !semester) {
        return res.status(400).json({ message: "User ID and semester are required" });
      }

      const suggestions = await subjectSuggesterService.generateSuggestions(
        userId,
        semester,
        preferences
      );

      res.json({ suggestions });
    } catch (error) {
      console.error("Error generating subject suggestions:", error);
      res.status(500).json({ message: "Failed to generate subject suggestions" });
    }
  });

  app.get("/api/subjects/suggestions/:userId/:semester", async (req, res) => {
    try {
      const { userId, semester } = req.params;
      const suggestions = await storage.getSubjectSuggestions(userId, parseInt(semester));
      res.json(suggestions);
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      res.status(500).json({ message: "Failed to fetch suggestions" });
    }
  });

  // Subject routes
  app.get("/api/subjects", async (req, res) => {
    try {
      const { department, semester } = req.query;
      let subjects;

      if (department) {
        subjects = await storage.getSubjectsByDepartment(department as string);
      } else if (semester) {
        subjects = await storage.getSubjectsBySemester(parseInt(semester as string));
      } else {
        subjects = await storage.getSubjects();
      }

      res.json(subjects);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      res.status(500).json({ message: "Failed to fetch subjects" });
    }
  });

  app.get("/api/subjects/:id/reviews", async (req, res) => {
    try {
      const { id } = req.params;
      const reviews = await storage.getSubjectReviews(id);
      const averageRating = await storage.getAverageSubjectRating(id);
      res.json({ reviews, averageRating });
    } catch (error) {
      console.error("Error fetching subject reviews:", error);
      res.status(500).json({ message: "Failed to fetch subject reviews" });
    }
  });

  app.post("/api/subjects/:id/reviews", async (req, res) => {
    try {
      const { id } = req.params;
      const reviewData = insertSubjectReviewSchema.parse({ ...req.body, subjectId: id });
      const review = await storage.createSubjectReview(reviewData);
      res.json(review);
    } catch (error) {
      console.error("Error creating subject review:", error);
      res.status(500).json({ message: "Failed to create subject review" });
    }
  });

  // Result Analysis routes
  app.get("/api/results/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const results = await storage.getStudentResults(userId);
      const analysis = await resultAnalysisService.generateAnalysis(userId);
      res.json({ results, analysis });
    } catch (error) {
      console.error("Error fetching results:", error);
      res.status(500).json({ message: "Failed to fetch results" });
    }
  });

  app.get("/api/results/:userId/trends", async (req, res) => {
    try {
      const { userId } = req.params;
      const trends = await storage.getStudentSgpaHistory(userId);
      res.json(trends);
    } catch (error) {
      console.error("Error fetching SGPA trends:", error);
      res.status(500).json({ message: "Failed to fetch SGPA trends" });
    }
  });

  app.post("/api/results", async (req, res) => {
    try {
      const resultData = insertStudentResultSchema.parse(req.body);
      const result = await storage.createStudentResult(resultData);
      res.json(result);
    } catch (error) {
      console.error("Error creating result:", error);
      res.status(500).json({ message: "Failed to create result" });
    }
  });

  // Documents routes
  app.get("/api/documents", async (req, res) => {
    try {
      const { type, category, search } = req.query;
      
      let documents;
      if (search) {
        documents = await storage.searchDocuments(search as string);
      } else {
        documents = await storage.getDocuments(type as string, category as string);
      }

      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.get("/api/documents/recent/:limit", async (req, res) => {
    try {
      const { limit } = req.params;
      const documents = await storage.getRecentDocuments(parseInt(limit));
      res.json(documents);
    } catch (error) {
      console.error("Error fetching recent documents:", error);
      res.status(500).json({ message: "Failed to fetch recent documents" });
    }
  });

  // Previous Papers routes
  app.get("/api/papers", async (req, res) => {
    try {
      const { subjectId, search } = req.query;
      
      let papers;
      if (search) {
        papers = await storage.searchPreviousPapers(search as string);
      } else {
        papers = await storage.getPreviousPapers(subjectId as string);
      }

      res.json(papers);
    } catch (error) {
      console.error("Error fetching previous papers:", error);
      res.status(500).json({ message: "Failed to fetch previous papers" });
    }
  });

  // Calendar routes
  app.get("/api/calendar/events", async (req, res) => {
    try {
      const events = await storage.getCalendarEvents();
      res.json(events);
    } catch (error) {
      console.error("Error fetching calendar events:", error);
      res.status(500).json({ message: "Failed to fetch calendar events" });
    }
  });

  app.get("/api/calendar/upcoming/:limit", async (req, res) => {
    try {
      const { limit } = req.params;
      const events = await storage.getUpcomingEvents(parseInt(limit));
      res.json(events);
    } catch (error) {
      console.error("Error fetching upcoming events:", error);
      res.status(500).json({ message: "Failed to fetch upcoming events" });
    }
  });

  // Chat routes
  app.get("/api/chat/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const { limit } = req.query;
      const messages = await storage.getChatMessages(userId, limit ? parseInt(limit as string) : undefined);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching chat messages:", error);
      res.status(500).json({ message: "Failed to fetch chat messages" });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const { userId, message } = req.body;
      
      if (!userId || !message) {
        return res.status(400).json({ message: "User ID and message are required" });
      }

      // Process the message through AI service
      const response = await aiChatService.processMessage(userId, message);
      
      // Save the chat message
      const chatData = insertChatMessageSchema.parse({
        userId,
        message,
        response: response.text,
        intent: response.intent,
        confidence: response.confidence.toString(),
        processingTime: response.processingTime,
        context: response.context,
      });

      const chatMessage = await storage.createChatMessage(chatData);
      res.json({ message: chatMessage, response });
    } catch (error) {
      console.error("Error processing chat message:", error);
      res.status(500).json({ message: "Failed to process chat message" });
    }
  });

  // Notifications routes
  app.get("/api/notifications/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const { limit } = req.query;
      const notifications = await storage.getUserNotifications(
        userId,
        limit ? parseInt(limit as string) : undefined
      );
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.post("/api/notifications/:id/read", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.markNotificationAsRead(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  app.get("/api/notifications/:userId/unread-count", async (req, res) => {
    try {
      const { userId } = req.params;
      const count = await storage.getUnreadNotificationsCount(userId);
      res.json({ count });
    } catch (error) {
      console.error("Error fetching unread notifications count:", error);
      res.status(500).json({ message: "Failed to fetch unread notifications count" });
    }
  });

  // Search endpoint
  app.get("/api/search", async (req, res) => {
    try {
      const { q: query } = req.query;
      if (!query) {
        return res.status(400).json({ message: "Search query is required" });
      }

      const [documents, papers] = await Promise.all([
        storage.searchDocuments(query as string),
        storage.searchPreviousPapers(query as string),
      ]);

      res.json({
        documents: documents.slice(0, 10),
        papers: papers.slice(0, 10),
      });
    } catch (error) {
      console.error("Error performing search:", error);
      res.status(500).json({ message: "Failed to perform search" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
