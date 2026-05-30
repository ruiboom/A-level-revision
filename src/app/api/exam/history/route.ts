import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { examAttempts, examQuestions } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const attempts = db
      .select({
        attemptId: examAttempts.id,
        questionId: examQuestions.id,
        questionText: examQuestions.questionText,
        subject: examQuestions.subject,
        topic: examQuestions.topic,
        totalMarks: examQuestions.totalMarks,
        examBoard: examQuestions.examBoard,
        marksAwarded: examAttempts.marksAwarded,
        completedAt: examAttempts.completedAt,
      })
      .from(examAttempts)
      .innerJoin(examQuestions, eq(examAttempts.questionId, examQuestions.id))
      .where(eq(examAttempts.userId, session.user.id!))
      .orderBy(desc(examAttempts.completedAt))
      .limit(20)
      .all();

    // Deduplicate by questionId — show best attempt per question
    const seen = new Set<string>();
    const uniqueQuestions = attempts.filter((a) => {
      if (seen.has(a.questionId)) return false;
      seen.add(a.questionId);
      return true;
    });

    return NextResponse.json({ questions: uniqueQuestions });
  } catch (error) {
    console.error("Failed to fetch exam history:", error);
    return NextResponse.json({ error: "Failed to fetch exam history" }, { status: 500 });
  }
}
