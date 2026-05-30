export type Subject = "history" | "biology" | "psychology";
export type QuizType = "multiple_choice" | "true_false" | "one_word";
export type ExamBoard = "aqa" | "ocr" | "edexcel" | "wjec";
export type Difficulty = "easy" | "medium" | "hard";

export interface QuizQuestion {
  id: string;
  question: string;
  correctAnswer: string;
  options?: string[];
  explanation: string;
}

export interface GeneratedQuiz {
  questions: QuizQuestion[];
}

export interface QuizAnswer {
  questionId: string;
  userAnswer: string;
}

export interface QuizResult {
  questionId: string;
  question: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
  pointsAwarded: number;
}

export interface ExamFeedback {
  marksAwarded: number;
  totalMarks: number;
  breakdown: {
    criterion: string;
    marksGiven: number;
    marksAvailable: number;
    comment: string;
  }[];
  strengths: string[];
  improvements: string[];
  modelParagraph: string;
}

export interface DashboardStats {
  totalPoints: number;
  quizzesCompleted: number;
  averageAccuracy: number;
  subjectBreakdown: {
    subject: Subject;
    points: number;
    quizzes: number;
    accuracy: number;
  }[];
  typeBreakdown: {
    type: QuizType | "exam";
    points: number;
    attempts: number;
    accuracy: number;
  }[];
  recentActivity: {
    id: string;
    subject: Subject;
    type: QuizType | "exam";
    score: number;
    total: number;
    pointsEarned: number;
    completedAt: string;
  }[];
}

export const SUBJECTS: { value: Subject; label: string; color: string; gradient: string }[] = [
  { value: "history", label: "History", color: "#f97316", gradient: "from-orange-500 to-amber-500" },
  { value: "biology", label: "Biology", color: "#22c55e", gradient: "from-green-500 to-emerald-500" },
  { value: "psychology", label: "Psychology", color: "#a855f7", gradient: "from-purple-500 to-violet-500" },
];

export const QUIZ_TYPES: { value: QuizType; label: string; description: string }[] = [
  { value: "multiple_choice", label: "Multiple Choice", description: "Choose the correct answer from 4 options" },
  { value: "true_false", label: "True or False", description: "Decide if the statement is true or false" },
  { value: "one_word", label: "One Word Answer", description: "Type the correct answer in one word" },
];

export const EXAM_BOARDS: { value: ExamBoard; label: string }[] = [
  { value: "aqa", label: "AQA" },
  { value: "ocr", label: "OCR" },
  { value: "edexcel", label: "Edexcel" },
  { value: "wjec", label: "WJEC" },
];

export const SCORING = {
  multiple_choice: { correct: 10, wrong: -3 },
  true_false: { correct: 5, wrong: -2 },
  one_word: { correct: 15, wrong: -5 },
  exam_per_mark: 5,
  exam_full_marks_bonus: 20,
} as const;

// Rank system
export interface Rank {
  name: string;
  minPoints: number;
  emoji: string;
  color: string;
}

export const RANKS: Rank[] = [
  { name: "Rookie", minPoints: 0, emoji: "\u{1F6E1}", color: "#94a3b8" },
  { name: "Patrol Officer", minPoints: 100, emoji: "\u{1F6E1}", color: "#3b82f6" },
  { name: "Detective", minPoints: 300, emoji: "\u{1F6E1}", color: "#8b5cf6" },
  { name: "Sergeant", minPoints: 600, emoji: "\u{2B50}", color: "#f59e0b" },
  { name: "Captain", minPoints: 1000, emoji: "\u{1F396}", color: "#ef4444" },
];

export function getRank(points: number): Rank {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (points >= RANKS[i].minPoints) return RANKS[i];
  }
  return RANKS[0];
}

export function getNextRank(points: number): { rank: Rank; pointsNeeded: number } | null {
  const currentIndex = RANKS.findIndex((r, i) => {
    const next = RANKS[i + 1];
    return next ? points < next.minPoints : true;
  });
  if (currentIndex >= RANKS.length - 1) return null;
  const next = RANKS[currentIndex + 1];
  return { rank: next, pointsNeeded: next.minPoints - points };
}
