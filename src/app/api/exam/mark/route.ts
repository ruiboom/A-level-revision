import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { examQuestions, examAttempts, users } from "@/lib/db/schema";
import { examMarkSchema } from "@/lib/validators";
import { markExamAnswer } from "@/lib/ai/mark-exam";
import { calculateExamPoints } from "@/lib/scoring";
import { eq, sql } from "drizzle-orm";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = examMarkSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.message }, { status: 400 });
    }

    const { examQuestionId, userAnswer } = parsed.data;
    const userId = session.user.id;

    const question = db
      .select()
      .from(examQuestions)
      .where(eq(examQuestions.id, examQuestionId))
      .get();

    if (!question) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    const feedback = await markExamAnswer(
      question.subject,
      question.questionText,
      question.markScheme,
      question.totalMarks,
      userAnswer
    );

    const pointsEarned = calculateExamPoints(feedback.marksAwarded, feedback.totalMarks);

    const attemptId = db
      .insert(examAttempts)
      .values({
        userId,
        questionId: examQuestionId,
        userAnswer,
        marksAwarded: feedback.marksAwarded,
        totalMarks: feedback.totalMarks,
        feedback: JSON.stringify(feedback),
        pointsEarned,
      })
      .returning()
      .get().id;

    // Update user total points
    db.update(users)
      .set({
        totalPoints: sql`MAX(0, ${users.totalPoints} + ${pointsEarned})`,
      })
      .where(eq(users.id, userId))
      .run();

    return NextResponse.json({
      attemptId,
      feedback,
      pointsEarned,
    });
  } catch (error) {
    console.error("Exam marking error:", error);
    return NextResponse.json({ error: "Failed to mark exam" }, { status: 500 });
  }
}
