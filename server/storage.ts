import {
  users,
  subjects,
  studentResults,
  subjectReviews,
  documents,
  previousPapers,
  calendarEvents,
  chatMessages,
  notifications,
  subjectSuggestions,
  type User,
  type InsertUser,
  type Subject,
  type InsertSubject,
  type StudentResult,
  type InsertStudentResult,
  type SubjectReview,
  type InsertSubjectReview,
  type Document,
  type InsertDocument,
  type PreviousPaper,
  type InsertPreviousPaper,
  type CalendarEvent,
  type InsertCalendarEvent,
  type ChatMessage,
  type InsertChatMessage,
  type Notification,
  type InsertNotification,
  type SubjectSuggestion,
  type InsertSubjectSuggestion,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, and, or, like, sql, count } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByRollNumber(rollNumber: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User>;

  // Subject operations
  getSubjects(): Promise<Subject[]>;
  getSubject(id: string): Promise<Subject | undefined>;
  getSubjectByCode(code: string): Promise<Subject | undefined>;
  createSubject(subject: InsertSubject): Promise<Subject>;
  getSubjectsByDepartment(department: string): Promise<Subject[]>;
  getSubjectsBySemester(semester: number): Promise<Subject[]>;

  // Student Results operations
  getStudentResults(userId: string): Promise<StudentResult[]>;
  getStudentResultsBySubject(userId: string, subjectId: string): Promise<StudentResult[]>;
  createStudentResult(result: InsertStudentResult): Promise<StudentResult>;
  getStudentSgpaHistory(userId: string): Promise<{ semester: number; sgpa: string }[]>;
  getStudentPerformanceAnalysis(userId: string): Promise<any>;

  // Subject Reviews operations
  getSubjectReviews(subjectId: string): Promise<SubjectReview[]>;
  createSubjectReview(review: InsertSubjectReview): Promise<SubjectReview>;
  getAverageSubjectRating(subjectId: string): Promise<number>;

  // Documents operations
  getDocuments(type?: string, category?: string): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  searchDocuments(query: string): Promise<Document[]>;
  getRecentDocuments(limit: number): Promise<Document[]>;

  // Previous Papers operations
  getPreviousPapers(subjectId?: string): Promise<PreviousPaper[]>;
  createPreviousPaper(paper: InsertPreviousPaper): Promise<PreviousPaper>;
  searchPreviousPapers(query: string): Promise<PreviousPaper[]>;

  // Calendar Events operations
  getCalendarEvents(): Promise<CalendarEvent[]>;
  getUpcomingEvents(limit: number): Promise<CalendarEvent[]>;
  createCalendarEvent(event: InsertCalendarEvent): Promise<CalendarEvent>;

  // Chat Messages operations
  getChatMessages(userId: string, limit?: number): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;

  // Notifications operations
  getUserNotifications(userId: string, limit?: number): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<void>;
  getUnreadNotificationsCount(userId: string): Promise<number>;

  // Subject Suggestions operations
  getSubjectSuggestions(userId: string, semester: number): Promise<SubjectSuggestion[]>;
  createSubjectSuggestion(suggestion: InsertSubjectSuggestion): Promise<SubjectSuggestion>;
  clearOldSuggestions(userId: string, semester: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByRollNumber(rollNumber: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.rollNumber, rollNumber));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, userData: Partial<InsertUser>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...userData, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Subject operations
  async getSubjects(): Promise<Subject[]> {
    return await db.select().from(subjects).where(eq(subjects.isActive, true));
  }

  async getSubject(id: string): Promise<Subject | undefined> {
    const [subject] = await db.select().from(subjects).where(eq(subjects.id, id));
    return subject;
  }

  async getSubjectByCode(code: string): Promise<Subject | undefined> {
    const [subject] = await db.select().from(subjects).where(eq(subjects.code, code));
    return subject;
  }

  async createSubject(subjectData: InsertSubject): Promise<Subject> {
    const [subject] = await db.insert(subjects).values(subjectData).returning();
    return subject;
  }

  async getSubjectsByDepartment(department: string): Promise<Subject[]> {
    return await db
      .select()
      .from(subjects)
      .where(and(eq(subjects.department, department), eq(subjects.isActive, true)));
  }

  async getSubjectsBySemester(semester: number): Promise<Subject[]> {
    return await db
      .select()
      .from(subjects)
      .where(and(eq(subjects.semester, semester), eq(subjects.isActive, true)));
  }

  // Student Results operations
  async getStudentResults(userId: string): Promise<StudentResult[]> {
    return await db
      .select()
      .from(studentResults)
      .where(eq(studentResults.userId, userId))
      .orderBy(desc(studentResults.semester));
  }

  async getStudentResultsBySubject(userId: string, subjectId: string): Promise<StudentResult[]> {
    return await db
      .select()
      .from(studentResults)
      .where(and(eq(studentResults.userId, userId), eq(studentResults.subjectId, subjectId)));
  }

  async createStudentResult(resultData: InsertStudentResult): Promise<StudentResult> {
    const [result] = await db.insert(studentResults).values(resultData).returning();
    return result;
  }

  async getStudentSgpaHistory(userId: string): Promise<{ semester: number; sgpa: string }[]> {
    const results = await db
      .select({
        semester: studentResults.semester,
        sgpa: sql<string>`AVG(${studentResults.sgpa})::decimal(3,2)`,
      })
      .from(studentResults)
      .where(eq(studentResults.userId, userId))
      .groupBy(studentResults.semester)
      .orderBy(asc(studentResults.semester));
    
    return results;
  }

  async getStudentPerformanceAnalysis(userId: string): Promise<any> {
    const results = await db
      .select()
      .from(studentResults)
      .leftJoin(subjects, eq(studentResults.subjectId, subjects.id))
      .where(eq(studentResults.userId, userId))
      .orderBy(desc(studentResults.semester));

    // Analyze performance patterns
    const subjectPerformance = results.map(result => ({
      subject: result.subjects,
      result: result.student_results,
    }));

    return { subjectPerformance };
  }

  // Subject Reviews operations
  async getSubjectReviews(subjectId: string): Promise<SubjectReview[]> {
    return await db
      .select()
      .from(subjectReviews)
      .where(eq(subjectReviews.subjectId, subjectId))
      .orderBy(desc(subjectReviews.createdAt));
  }

  async createSubjectReview(reviewData: InsertSubjectReview): Promise<SubjectReview> {
    const [review] = await db.insert(subjectReviews).values(reviewData).returning();
    return review;
  }

  async getAverageSubjectRating(subjectId: string): Promise<number> {
    const [result] = await db
      .select({
        avgRating: sql<number>`AVG(${subjectReviews.rating})::decimal(2,1)`,
      })
      .from(subjectReviews)
      .where(eq(subjectReviews.subjectId, subjectId));

    return result?.avgRating || 0;
  }

  // Documents operations
  async getDocuments(type?: string, category?: string): Promise<Document[]> {
    let query = db.select().from(documents);

    if (type && category) {
      query = query.where(and(eq(documents.type, type), eq(documents.category, category)));
    } else if (type) {
      query = query.where(eq(documents.type, type));
    } else if (category) {
      query = query.where(eq(documents.category, category));
    }

    return await query.orderBy(desc(documents.publishedAt));
  }

  async createDocument(documentData: InsertDocument): Promise<Document> {
    const [document] = await db.insert(documents).values(documentData).returning();
    return document;
  }

  async searchDocuments(query: string): Promise<Document[]> {
    return await db
      .select()
      .from(documents)
      .where(
        or(
          like(documents.title, `%${query}%`),
          like(documents.content, `%${query}%`),
          sql`${documents.keywords} @> ARRAY[${query}]`
        )
      )
      .orderBy(desc(documents.publishedAt));
  }

  async getRecentDocuments(limit: number): Promise<Document[]> {
    return await db
      .select()
      .from(documents)
      .orderBy(desc(documents.publishedAt))
      .limit(limit);
  }

  // Previous Papers operations
  async getPreviousPapers(subjectId?: string): Promise<PreviousPaper[]> {
    let query = db.select().from(previousPapers).leftJoin(subjects, eq(previousPapers.subjectId, subjects.id));

    if (subjectId) {
      query = query.where(eq(previousPapers.subjectId, subjectId));
    }

    return await query.orderBy(desc(previousPapers.academicYear));
  }

  async createPreviousPaper(paperData: InsertPreviousPaper): Promise<PreviousPaper> {
    const [paper] = await db.insert(previousPapers).values(paperData).returning();
    return paper;
  }

  async searchPreviousPapers(query: string): Promise<PreviousPaper[]> {
    return await db
      .select()
      .from(previousPapers)
      .leftJoin(subjects, eq(previousPapers.subjectId, subjects.id))
      .where(
        or(
          like(previousPapers.title, `%${query}%`),
          like(subjects.name, `%${query}%`),
          like(subjects.code, `%${query}%`)
        )
      )
      .orderBy(desc(previousPapers.academicYear));
  }

  // Calendar Events operations
  async getCalendarEvents(): Promise<CalendarEvent[]> {
    return await db
      .select()
      .from(calendarEvents)
      .orderBy(asc(calendarEvents.startDate));
  }

  async getUpcomingEvents(limit: number): Promise<CalendarEvent[]> {
    return await db
      .select()
      .from(calendarEvents)
      .where(sql`${calendarEvents.startDate} >= NOW()`)
      .orderBy(asc(calendarEvents.startDate))
      .limit(limit);
  }

  async createCalendarEvent(eventData: InsertCalendarEvent): Promise<CalendarEvent> {
    const [event] = await db.insert(calendarEvents).values(eventData).returning();
    return event;
  }

  // Chat Messages operations
  async getChatMessages(userId: string, limit = 50): Promise<ChatMessage[]> {
    return await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.userId, userId))
      .orderBy(desc(chatMessages.createdAt))
      .limit(limit);
  }

  async createChatMessage(messageData: InsertChatMessage): Promise<ChatMessage> {
    const [message] = await db.insert(chatMessages).values(messageData).returning();
    return message;
  }

  // Notifications operations
  async getUserNotifications(userId: string, limit = 20): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(limit);
  }

  async createNotification(notificationData: InsertNotification): Promise<Notification> {
    const [notification] = await db.insert(notifications).values(notificationData).returning();
    return notification;
  }

  async markNotificationAsRead(id: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
  }

  async getUnreadNotificationsCount(userId: string): Promise<number> {
    const [result] = await db
      .select({ count: count() })
      .from(notifications)
      .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));

    return result?.count || 0;
  }

  // Subject Suggestions operations
  async getSubjectSuggestions(userId: string, semester: number): Promise<SubjectSuggestion[]> {
    return await db
      .select()
      .from(subjectSuggestions)
      .leftJoin(subjects, eq(subjectSuggestions.subjectId, subjects.id))
      .where(and(eq(subjectSuggestions.userId, userId), eq(subjectSuggestions.semester, semester)))
      .orderBy(desc(subjectSuggestions.score));
  }

  async createSubjectSuggestion(suggestionData: InsertSubjectSuggestion): Promise<SubjectSuggestion> {
    const [suggestion] = await db.insert(subjectSuggestions).values(suggestionData).returning();
    return suggestion;
  }

  async clearOldSuggestions(userId: string, semester: number): Promise<void> {
    await db
      .delete(subjectSuggestions)
      .where(and(eq(subjectSuggestions.userId, userId), eq(subjectSuggestions.semester, semester)));
  }
}

export const storage = new DatabaseStorage();
