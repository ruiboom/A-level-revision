import { z } from "zod";

export const registerSchema = z.object({
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/, "Only letters, numbers, and underscores"),
  displayName: z.string().min(1).max(50),
  password: z.string().min(6).max(100),
});

export const quizGenerateSchema = z.object({
  subject: z.enum(["history", "biology", "psychology"]),
  quizType: z.enum(["multiple_choice", "true_false", "one_word"]),
  topic: z.string().optional(),
  count: z.number().min(1).max(20).default(10),
});

export const quizSubmitSchema = z.object({
  subject: z.enum(["history", "biology", "psychology"]),
  quizType: z.enum(["multiple_choice", "true_false", "one_word"]),
  answers: z.array(
    z.object({
      questionId: z.string(),
      userAnswer: z.string(),
    })
  ),
});

export const examGenerateSchema = z.object({
  subject: z.enum(["history", "biology", "psychology"]),
  topic: z.string().optional(),
  totalMarks: z.number().min(4).max(30).default(12),
  examBoard: z.enum(["aqa", "ocr", "edexcel", "wjec"]).default("aqa"),
});

export const examMarkSchema = z.object({
  examQuestionId: z.string(),
  userAnswer: z.string().min(1),
});

// Schema for validating AI quiz generation response
export const aiQuizResponseSchema = z.object({
  questions: z.array(
    z.object({
      question: z.string(),
      correctAnswer: z.string(),
      options: z.array(z.string()).optional(),
      explanation: z.string(),
    })
  ),
});

// Schema for validating AI exam marking response
export const aiExamFeedbackSchema = z.object({
  marksAwarded: z.number(),
  totalMarks: z.number(),
  breakdown: z.array(
    z.object({
      criterion: z.string(),
      marksGiven: z.number(),
      marksAvailable: z.number(),
      comment: z.string(),
    })
  ),
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
  modelParagraph: z.string(),
});
