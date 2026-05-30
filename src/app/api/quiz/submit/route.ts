import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { quizAttempts, quizAnswers, quizQuestions, users } from "@/lib/db/schema";
import { quizSubmitSchema } from "@/lib/validators";
import { calculateQuizPoints } from "@/lib/scoring";
import { eq, sql } from "drizzle-orm";
import { v4 as uuid } from "uuid";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = quizSubmitSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.message }, { status: 400 });
    }

    const { subject, quizType, answers } = parsed.data;
    const userId = session.user.id;

    let correctCount = 0;
    let totalPoints = 0;
    const results: {
      questionId: string;
      question: string;
      userAnswer: string;
      correctAnswer: string;
      isCorrect: boolean;
      explanation: string;
      pointsAwarded: number;
    }[] = [];

    const attemptId = uuid();

    // First pass: score all answers
    const answerRecords: {
      questionId: string;
      userAnswer: string;
      isCorrect: boolean;
      pointsAwarded: number;
    }[] = [];

    for (const answer of answers) {
      const question = db
        .select()
        .from(quizQuestions)
        .where(eq(quizQuestions.id, answer.questionId))
        .get();

      if (!question) continue;

      const isCorrect =
        question.correctAnswer.toLowerCase().trim() ===
        answer.userAnswer.toLowerCase().trim();

      if (isCorrect) correctCount++;

      const pointsAwarded = calculateQuizPoints(quizType, isCorrect);
      totalPoints += pointsAwarded;

      answerRecords.push({
        questionId: answer.questionId,
        userAnswer: answer.userAnswer,
        isCorrect,
        pointsAwarded,
      });

      results.push({
        questionId: answer.questionId,
        question: question.questionText,
        userAnswer: answer.userAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        explanation: question.explanation,
        pointsAwarded,
      });
    }

    // Create attempt record FIRST (quiz_answers has FK to quiz_attempts)
    db.insert(quizAttempts)
      .values({
        id: attemptId,
        userId,
        subject,
        quizType,
        totalQuestions: answers.length,
        correctCount,
        pointsEarned: totalPoints,
      })
      .run();

    // Then insert individual answer records
    for (const rec of answerRecords) {
      db.insert(quizAnswers)
        .values({
          attemptId,
          questionId: rec.questionId,
          userAnswer: rec.userAnswer,
          isCorrect: rec.isCorrect,
          pointsAwarded: rec.pointsAwarded,
        })
        .run();
    }

    // Update user total points (floor at 0)
    db.update(users)
      .set({
        totalPoints: sql`MAX(0, ${users.totalPoints} + ${totalPoints})`,
      })
      .where(eq(users.id, userId))
      .run();

    return NextResponse.json({
      attemptId,
      correctCount,
      totalQuestions: answers.length,
      pointsEarned: totalPoints,
      results,
    });
  } catch (error) {
    console.error("Quiz submit error:", error);
    return NextResponse.json({ error: "Failed to submit quiz" }, { status: 500 });
  }
}
