import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
import { v4 as uuid } from "uuid";

export const users = sqliteTable("users", {
  id: text("id").primaryKey().$defaultFn(() => uuid()),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  displayName: text("display_name").notNull(),
  totalPoints: integer("total_points").notNull().default(0),
  createdAt: text("created_at").$defaultFn(() => new Date().toISOString()),
});

export const quizQuestions = sqliteTable("quiz_questions", {
  id: text("id").primaryKey().$defaultFn(() => uuid()),
  subject: text("subject").notNull(),
  topic: text("topic").notNull(),
  quizType: text("quiz_type").notNull(),
  questionText: text("question_text").notNull(),
  correctAnswer: text("correct_answer").notNull(),
  options: text("options"), // JSON string for MC options
  explanation: text("explanation").notNull(),
  difficulty: text("difficulty").default("medium"),
  createdAt: text("created_at").$defaultFn(() => new Date().toISOString()),
});

export const quizAttempts = sqliteTable("quiz_attempts", {
  id: text("id").primaryKey().$defaultFn(() => uuid()),
  userId: text("user_id").notNull().references(() => users.id),
  subject: text("subject").notNull(),
  quizType: text("quiz_type").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  correctCount: integer("correct_count").notNull(),
  pointsEarned: integer("points_earned").notNull(),
  completedAt: text("completed_at").$defaultFn(() => new Date().toISOString()),
}, (table) => [
  index("quiz_attempts_user_subject").on(table.userId, table.subject),
  index("quiz_attempts_user_type").on(table.userId, table.quizType),
]);

export const quizAnswers = sqliteTable("quiz_answers", {
  id: text("id").primaryKey().$defaultFn(() => uuid()),
  attemptId: text("attempt_id").notNull().references(() => quizAttempts.id),
  questionId: text("question_id").notNull().references(() => quizQuestions.id),
  userAnswer: text("user_answer").notNull(),
  isCorrect: integer("is_correct", { mode: "boolean" }).notNull(),
  pointsAwarded: integer("points_awarded").notNull(),
});

export const examQuestions = sqliteTable("exam_questions", {
  id: text("id").primaryKey().$defaultFn(() => uuid()),
  subject: text("subject").notNull(),
  topic: text("topic").notNull(),
  questionText: text("question_text").notNull(),
  markScheme: text("mark_scheme").notNull(), // JSON
  totalMarks: integer("total_marks").notNull(),
  examBoard: text("exam_board").default("aqa"),
  difficulty: text("difficulty").default("medium"),
  createdAt: text("created_at").$defaultFn(() => new Date().toISOString()),
});

export const examAttempts = sqliteTable("exam_attempts", {
  id: text("id").primaryKey().$defaultFn(() => uuid()),
  userId: text("user_id").notNull().references(() => users.id),
  questionId: text("question_id").notNull().references(() => examQuestions.id),
  userAnswer: text("user_answer").notNull(),
  marksAwarded: integer("marks_awarded").notNull(),
  totalMarks: integer("total_marks").notNull(),
  feedback: text("feedback").notNull(), // JSON
  pointsEarned: integer("points_earned").notNull(),
  completedAt: text("completed_at").$defaultFn(() => new Date().toISOString()),
}, (table) => [
  index("exam_attempts_user").on(table.userId),
]);

export const quizSets = sqliteTable("quiz_sets", {
  id: text("id").primaryKey().$defaultFn(() => uuid()),
  userId: text("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  subject: text("subject").notNull(),
  quizType: text("quiz_type").notNull(),
  topic: text("topic").notNull(),
  questionIds: text("question_ids").notNull(), // JSON array of quizQuestion IDs
  createdAt: text("created_at").$defaultFn(() => new Date().toISOString()),
}, (table) => [
  index("quiz_sets_user").on(table.userId),
]);

export const userPreferences = sqliteTable("user_preferences", {
  id: text("id").primaryKey().$defaultFn(() => uuid()),
  userId: text("user_id").notNull().references(() => users.id),
  subject: text("subject").notNull(),
  examBoard: text("exam_board").notNull().default("aqa"),
}, (table) => [
  index("user_prefs_user_subject").on(table.userId, table.subject),
]);
