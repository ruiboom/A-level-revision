import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { examQuestions } from "@/lib/db/schema";
import { examGenerateSchema } from "@/lib/validators";
import { generateExamQuestion } from "@/lib/ai/generate-exam";
import { v4 as uuid } from "uuid";
import { eq, and, desc } from "drizzle-orm";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = examGenerateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.message }, { status: 400 });
    }

    const { subject, topic, totalMarks, examBoard } = parsed.data;

    // Query previous exam questions on same subject+topic to avoid repeats
    const conditions = [eq(examQuestions.subject, subject)];
    if (topic) {
      conditions.push(eq(examQuestions.topic, topic));
    }
    const previousQs = db
      .select({ questionText: examQuestions.questionText })
      .from(examQuestions)
      .where(and(...conditions))
      .orderBy(desc(examQuestions.createdAt))
      .limit(20)
      .all();

    const previousQuestionTexts = previousQs.map((q) => q.questionText);

    const generated = await generateExamQuestion(subject, totalMarks, examBoard, topic, previousQuestionTexts);

    const id = uuid();
    db.insert(examQuestions)
      .values({
        id,
        subject,
        topic: topic || "general",
        questionText: generated.question,
        markScheme: JSON.stringify(generated.markScheme),
        totalMarks: generated.totalMarks,
        examBoard,
      })
      .run();

    return NextResponse.json({
      id,
      question: generated.question,
      totalMarks: generated.totalMarks,
    });
  } catch (error) {
    console.error("Exam generation error:", error);
    return NextResponse.json({ error: "Failed to generate exam question" }, { status: 500 });
  }
}
