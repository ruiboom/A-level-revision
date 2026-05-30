import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { quizQuestions, quizSets } from "@/lib/db/schema";
import { quizGenerateSchema } from "@/lib/validators";
import { generateQuizQuestions } from "@/lib/ai/generate-quiz";
import { v4 as uuid } from "uuid";
import { eq, and, desc } from "drizzle-orm";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = quizGenerateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.message }, { status: 400 });
    }

    const { subject, quizType, topic, count } = parsed.data;

    // Query previous questions on same subject+type+topic to avoid repeats
    const conditions = [
      eq(quizQuestions.subject, subject),
      eq(quizQuestions.quizType, quizType),
    ];
    if (topic) {
      conditions.push(eq(quizQuestions.topic, topic));
    }
    const previousQs = db
      .select({ questionText: quizQuestions.questionText })
      .from(quizQuestions)
      .where(and(...conditions))
      .orderBy(desc(quizQuestions.createdAt))
      .limit(20)
      .all();

    const previousQuestionTexts = previousQs.map((q) => q.questionText);

    const questions = await generateQuizQuestions(subject, quizType, count, topic, previousQuestionTexts);

    // Store questions in DB
    const storedQuestions = questions.map((q) => {
      const id = uuid();
      db.insert(quizQuestions)
        .values({
          id,
          subject,
          topic: topic || "general",
          quizType,
          questionText: q.question,
          correctAnswer: q.correctAnswer,
          options: q.options ? JSON.stringify(q.options) : null,
          explanation: q.explanation,
        })
        .run();

      return {
        id,
        question: q.question,
        correctAnswer: q.correctAnswer,
        options: q.options,
        explanation: q.explanation,
      };
    });

    // Save as a replayable quiz set
    const setId = uuid();
    const dateStr = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    const typeLabel = quizType.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
    const subjectLabel = subject.charAt(0).toUpperCase() + subject.slice(1);
    db.insert(quizSets)
      .values({
        id: setId,
        userId: session.user.id!,
        name: `${subjectLabel} ${typeLabel} - ${dateStr}`,
        subject,
        quizType,
        topic: topic || "general",
        questionIds: JSON.stringify(storedQuestions.map((q) => q.id)),
      })
      .run();

    return NextResponse.json({ questions: storedQuestions, setId });
  } catch (error) {
    console.error("Quiz generation error:", error);
    return NextResponse.json({ error: "Failed to generate quiz" }, { status: 500 });
  }
}
