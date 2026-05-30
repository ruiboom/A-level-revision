import { QuizType, SCORING } from "@/types";

export function calculateQuizPoints(
  quizType: QuizType,
  isCorrect: boolean
): number {
  const scoring = SCORING[quizType];
  return isCorrect ? scoring.correct : scoring.wrong;
}

export function calculateExamPoints(
  marksAwarded: number,
  totalMarks: number
): number {
  let points = marksAwarded * SCORING.exam_per_mark;
  if (marksAwarded === totalMarks) {
    points += SCORING.exam_full_marks_bonus;
  }
  return points;
}
