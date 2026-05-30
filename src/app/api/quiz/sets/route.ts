import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { quizSets } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const sets = db
      .select()
      .from(quizSets)
      .where(eq(quizSets.userId, session.user.id!))
      .orderBy(desc(quizSets.createdAt))
      .all();

    const result = sets.map((s) => ({
      id: s.id,
      name: s.name,
      subject: s.subject,
      quizType: s.quizType,
      topic: s.topic,
      questionCount: JSON.parse(s.questionIds).length,
      createdAt: s.createdAt,
    }));

    return NextResponse.json({ sets: result });
  } catch (error) {
    console.error("Failed to fetch quiz sets:", error);
    return NextResponse.json({ error: "Failed to fetch quiz sets" }, { status: 500 });
  }
}
