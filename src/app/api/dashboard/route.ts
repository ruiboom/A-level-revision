import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users, quizAttempts, examAttempts } from "@/lib/db/schema";
import { eq, desc, sql } from "drizzle-orm";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  const user = db.select().from(users).where(eq(users.id, userId)).get();
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // Get quiz stats by subject
  const quizBySubject = db
    .select({
      subject: quizAttempts.subject,
      points: sql<number>`SUM(${quizAttempts.pointsEarned})`,
      quizzes: sql<number>`COUNT(*)`,
      totalCorrect: sql<number>`SUM(${quizAttempts.correctCount})`,
      totalQuestions: sql<number>`SUM(${quizAttempts.totalQuestions})`,
    })
    .from(quizAttempts)
    .where(eq(quizAttempts.userId, userId))
    .groupBy(quizAttempts.subject)
    .all();

  // Get quiz stats by type
  const quizByType = db
    .select({
      type: quizAttempts.quizType,
      points: sql<number>`SUM(${quizAttempts.pointsEarned})`,
      attempts: sql<number>`COUNT(*)`,
      totalCorrect: sql<number>`SUM(${quizAttempts.correctCount})`,
      totalQuestions: sql<number>`SUM(${quizAttempts.totalQuestions})`,
    })
    .from(quizAttempts)
    .where(eq(quizAttempts.userId, userId))
    .groupBy(quizAttempts.quizType)
    .all();

  // Get exam stats
  const examStats = db
    .select({
      points: sql<number>`SUM(${examAttempts.pointsEarned})`,
      attempts: sql<number>`COUNT(*)`,
      totalMarksAwarded: sql<number>`SUM(${examAttempts.marksAwarded})`,
      totalMarksAvailable: sql<number>`SUM(${examAttempts.totalMarks})`,
    })
    .from(examAttempts)
    .where(eq(examAttempts.userId, userId))
    .get();

  // Recent quiz attempts
  const recentQuizzes = db
    .select()
    .from(quizAttempts)
    .where(eq(quizAttempts.userId, userId))
    .orderBy(desc(quizAttempts.completedAt))
    .limit(5)
    .all();

  // Recent exam attempts
  const recentExams = db
    .select()
    .from(examAttempts)
    .where(eq(examAttempts.userId, userId))
    .orderBy(desc(examAttempts.completedAt))
    .limit(5)
    .all();

  const totalQuizzes = quizBySubject.reduce((sum, s) => sum + s.quizzes, 0);
  const totalCorrect = quizBySubject.reduce((sum, s) => sum + s.totalCorrect, 0);
  const totalQuestions = quizBySubject.reduce((sum, s) => sum + s.totalQuestions, 0);

  const subjectBreakdown = quizBySubject.map((s) => ({
    subject: s.subject,
    points: s.points || 0,
    quizzes: s.quizzes,
    accuracy: s.totalQuestions > 0 ? Math.round((s.totalCorrect / s.totalQuestions) * 100) : 0,
  }));

  const typeBreakdown = [
    ...quizByType.map((t) => ({
      type: t.type,
      points: t.points || 0,
      attempts: t.attempts,
      accuracy: t.totalQuestions > 0 ? Math.round((t.totalCorrect / t.totalQuestions) * 100) : 0,
    })),
    ...(examStats && examStats.attempts > 0
      ? [{
          type: "exam",
          points: examStats.points || 0,
          attempts: examStats.attempts,
          accuracy: examStats.totalMarksAvailable > 0
            ? Math.round((examStats.totalMarksAwarded / examStats.totalMarksAvailable) * 100)
            : 0,
        }]
      : []),
  ];

  const recentActivity = [
    ...recentQuizzes.map((q) => ({
      id: q.id,
      subject: q.subject,
      type: q.quizType,
      score: q.correctCount,
      total: q.totalQuestions,
      pointsEarned: q.pointsEarned,
      completedAt: q.completedAt,
    })),
    ...recentExams.map((e) => ({
      id: e.id,
      subject: "exam",
      type: "exam" as const,
      score: e.marksAwarded,
      total: e.totalMarks,
      pointsEarned: e.pointsEarned,
      completedAt: e.completedAt,
    })),
  ].sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime())
   .slice(0, 10);

  return NextResponse.json({
    totalPoints: user.totalPoints,
    quizzesCompleted: totalQuizzes + (examStats?.attempts || 0),
    averageAccuracy: totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0,
    subjectBreakdown,
    typeBreakdown,
    recentActivity,
  });
}
