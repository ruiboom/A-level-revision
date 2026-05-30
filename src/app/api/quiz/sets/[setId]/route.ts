import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { quizSets, quizQuestions } from "@/lib/db/schema";
import { eq, and, inArray } from "drizzle-orm";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ setId: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { setId } = await params;

    const set = db
      .select()
      .from(quizSets)
      .where(and(eq(quizSets.id, setId), eq(quizSets.userId, session.user.id!)))
      .get();

    if (!set) {
      return NextResponse.json({ error: "Quiz set not found" }, { status: 404 });
    }

    const questionIds: string[] = JSON.parse(set.questionIds);

    const questions = db
      .select()
      .from(quizQuestions)
      .where(inArray(quizQuestions.id, questionIds))
      .all();

    // Preserve original order from questionIds
    const questionMap = new Map(questions.map((q) => [q.id, q]));
    const orderedQuestions = questionIds
      .map((id) => questionMap.get(id))
      .filter(Boolean)
      .map((q) => ({
        id: q!.id,
        question: q!.questionText,
        correctAnswer: q!.correctAnswer,
        options: q!.options ? JSON.parse(q!.options) : undefined,
        explanation: q!.explanation,
      }));

    return NextResponse.json({
      subject: set.subject,
      quizType: set.quizType,
      questions: orderedQuestions,
    });
  } catch (error) {
    console.error("Failed to fetch quiz set:", error);
    return NextResponse.json({ error: "Failed to fetch quiz set" }, { status: 500 });
  }
}
