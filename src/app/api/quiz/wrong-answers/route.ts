import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { quizAnswers, quizAttempts, quizQuestions } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const quizType = searchParams.get("quizType");
    const subject = searchParams.get("subject");

    if (!quizType) {
      return NextResponse.json({ error: "quizType is required" }, { status: 400 });
    }

    // Get all wrong answers for this user + quizType, joined with question data
    const conditions = [
      eq(quizAttempts.userId, session.user.id!),
      eq(quizAttempts.quizType, quizType),
      eq(quizAnswers.isCorrect, false),
    ];
    if (subject) {
      conditions.push(eq(quizAttempts.subject, subject));
    }

    const wrongAnswers = db
      .select({
        questionId: quizQuestions.id,
        questionText: quizQuestions.questionText,
        correctAnswer: quizQuestions.correctAnswer,
        options: quizQuestions.options,
        explanation: quizQuestions.explanation,
      })
      .from(quizAnswers)
      .innerJoin(quizAttempts, eq(quizAnswers.attemptId, quizAttempts.id))
      .innerJoin(quizQuestions, eq(quizAnswers.questionId, quizQuestions.id))
      .where(and(...conditions))
      .all();

    // Deduplicate by questionId
    const seen = new Set<string>();
    const unique = wrongAnswers.filter((q) => {
      if (seen.has(q.questionId)) return false;
      seen.add(q.questionId);
      return true;
    });

    // Format as QuizQuestion shape for the active quiz page
    const questions = unique.map((q) => ({
      id: q.questionId,
      question: q.questionText,
      correctAnswer: q.correctAnswer,
      options: q.options ? JSON.parse(q.options) : undefined,
      explanation: q.explanation,
    }));

    return NextResponse.json({ questions, count: questions.length });
  } catch (error) {
    console.error("Failed to fetch wrong answers:", error);
    return NextResponse.json({ error: "Failed to fetch wrong answers" }, { status: 500 });
  }
}
