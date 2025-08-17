import { sql, relations } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
  primaryKey,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rollNumber: varchar("roll_number").unique().notNull(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  department: varchar("department"),
  semester: integer("semester"),
  cgpa: decimal("cgpa", { precision: 3, scale: 2 }),
  careerGoal: varchar("career_goal"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Subjects table
export const subjects = pgTable("subjects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: varchar("code").unique().notNull(),
  name: varchar("name").notNull(),
  credits: integer("credits").notNull(),
  department: varchar("department").notNull(),
  semester: integer("semester"),
  difficulty: varchar("difficulty"), // Easy, Moderate, Difficult
  passRate: decimal("pass_rate", { precision: 5, scale: 2 }),
  averageGpa: decimal("average_gpa", { precision: 3, scale: 2 }),
  workload: varchar("workload"), // Low, Medium, High
  description: text("description"),
  syllabus: text("syllabus"),
  prerequisites: text("prerequisites").array(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Student Results table
export const studentResults = pgTable("student_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  subjectId: varchar("subject_id").references(() => subjects.id).notNull(),
  semester: integer("semester").notNull(),
  grade: varchar("grade"),
  marks: integer("marks"),
  totalMarks: integer("total_marks").default(100),
  sgpa: decimal("sgpa", { precision: 3, scale: 2 }),
  examType: varchar("exam_type"), // Mid-sem, End-sem, Assignment, etc.
  academicYear: varchar("academic_year"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Subject Reviews table
export const subjectReviews = pgTable("subject_reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subjectId: varchar("subject_id").references(() => subjects.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  rating: integer("rating").notNull(), // 1-5
  difficulty: integer("difficulty"), // 1-5
  workload: integer("workload"), // 1-5
  teaching: integer("teaching"), // 1-5
  scoring: integer("scoring"), // 1-5
  comment: text("comment"),
  semester: integer("semester"),
  academicYear: varchar("academic_year"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Documents table (notices, circulars, etc.)
export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  content: text("content"),
  type: varchar("type").notNull(), // notice, circular, result, exam_schedule
  category: varchar("category"), // exam, holiday, fest, academic, etc.
  url: varchar("url"),
  fileSize: integer("file_size"),
  keywords: text("keywords").array(),
  department: varchar("department"),
  isImportant: boolean("is_important").default(false),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Previous Papers table
export const previousPapers = pgTable("previous_papers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subjectId: varchar("subject_id").references(() => subjects.id).notNull(),
  title: varchar("title").notNull(),
  examType: varchar("exam_type"), // Mid-sem, End-sem, Quiz
  academicYear: varchar("academic_year").notNull(),
  semester: integer("semester").notNull(),
  url: varchar("url"),
  fileSize: integer("file_size"),
  uploadedBy: varchar("uploaded_by").references(() => users.id),
  isVerified: boolean("is_verified").default(false),
  downloadCount: integer("download_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Calendar Events table
export const calendarEvents = pgTable("calendar_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  type: varchar("type").notNull(), // holiday, exam, fest, deadline, etc.
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date"),
  isHoliday: boolean("is_holiday").default(false),
  department: varchar("department"),
  semester: integer("semester"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Chat Messages table
export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  message: text("message").notNull(),
  response: text("response"),
  context: jsonb("context"), // Store conversation context
  intent: varchar("intent"), // subject_suggestion, result_query, general, etc.
  confidence: decimal("confidence", { precision: 3, scale: 2 }),
  processingTime: integer("processing_time"), // in milliseconds
  createdAt: timestamp("created_at").defaultNow(),
});

// Notifications table
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  type: varchar("type").notNull(), // assignment, exam, notice, fest, etc.
  priority: varchar("priority").default("normal"), // low, normal, high, urgent
  isRead: boolean("is_read").default(false),
  actionUrl: varchar("action_url"),
  icon: varchar("icon"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Subject Suggestions table
export const subjectSuggestions = pgTable("subject_suggestions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  subjectId: varchar("subject_id").references(() => subjects.id).notNull(),
  score: decimal("score", { precision: 5, scale: 2 }).notNull(),
  factors: jsonb("factors"), // Store analysis factors and weights
  reasoning: text("reasoning"),
  semester: integer("semester").notNull(),
  academicYear: varchar("academic_year").notNull(),
  isRecommended: boolean("is_recommended").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  results: many(studentResults),
  reviews: many(subjectReviews),
  chatMessages: many(chatMessages),
  notifications: many(notifications),
  suggestions: many(subjectSuggestions),
}));

export const subjectsRelations = relations(subjects, ({ many }) => ({
  results: many(studentResults),
  reviews: many(subjectReviews),
  previousPapers: many(previousPapers),
  suggestions: many(subjectSuggestions),
}));

export const studentResultsRelations = relations(studentResults, ({ one }) => ({
  user: one(users, {
    fields: [studentResults.userId],
    references: [users.id],
  }),
  subject: one(subjects, {
    fields: [studentResults.subjectId],
    references: [subjects.id],
  }),
}));

export const subjectReviewsRelations = relations(subjectReviews, ({ one }) => ({
  user: one(users, {
    fields: [subjectReviews.userId],
    references: [users.id],
  }),
  subject: one(subjects, {
    fields: [subjectReviews.subjectId],
    references: [subjects.id],
  }),
}));

export const previousPapersRelations = relations(previousPapers, ({ one }) => ({
  subject: one(subjects, {
    fields: [previousPapers.subjectId],
    references: [subjects.id],
  }),
  uploader: one(users, {
    fields: [previousPapers.uploadedBy],
    references: [users.id],
  }),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  user: one(users, {
    fields: [chatMessages.userId],
    references: [users.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

export const subjectSuggestionsRelations = relations(subjectSuggestions, ({ one }) => ({
  user: one(users, {
    fields: [subjectSuggestions.userId],
    references: [users.id],
  }),
  subject: one(subjects, {
    fields: [subjectSuggestions.subjectId],
    references: [subjects.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSubjectSchema = createInsertSchema(subjects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStudentResultSchema = createInsertSchema(studentResults).omit({
  id: true,
  createdAt: true,
});

export const insertSubjectReviewSchema = createInsertSchema(subjectReviews).omit({
  id: true,
  createdAt: true,
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPreviousPaperSchema = createInsertSchema(previousPapers).omit({
  id: true,
  createdAt: true,
});

export const insertCalendarEventSchema = createInsertSchema(calendarEvents).omit({
  id: true,
  createdAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export const insertSubjectSuggestionSchema = createInsertSchema(subjectSuggestions).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Subject = typeof subjects.$inferSelect;
export type InsertSubject = z.infer<typeof insertSubjectSchema>;
export type StudentResult = typeof studentResults.$inferSelect;
export type InsertStudentResult = z.infer<typeof insertStudentResultSchema>;
export type SubjectReview = typeof subjectReviews.$inferSelect;
export type InsertSubjectReview = z.infer<typeof insertSubjectReviewSchema>;
export type Document = typeof documents.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type PreviousPaper = typeof previousPapers.$inferSelect;
export type InsertPreviousPaper = z.infer<typeof insertPreviousPaperSchema>;
export type CalendarEvent = typeof calendarEvents.$inferSelect;
export type InsertCalendarEvent = z.infer<typeof insertCalendarEventSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type SubjectSuggestion = typeof subjectSuggestions.$inferSelect;
export type InsertSubjectSuggestion = z.infer<typeof insertSubjectSuggestionSchema>;
