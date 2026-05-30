"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface QuizResultData {
  attemptId: string;
  correctCount: number;
  totalQuestions: number;
  pointsEarned: number;
  results: {
    questionId: string;
    question: string;
    userAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    explanation: string;
    pointsAwarded: number;
  }[];
}

export default function QuizResultsPage() {
  const router = useRouter();
  const [result, setResult] = useState<QuizResultData | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("quizResult");
    if (!stored) {
      router.push("/quiz");
      return;
    }
    setResult(JSON.parse(stored));
  }, [router]);

  if (!result) {
    return <div className="text-center py-12 text-slate-400">Loading...</div>;
  }

  const percentage = Math.round((result.correctCount / result.totalQuestions) * 100);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Summary */}
      <Card className="glass-card border-slate-700/50">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl gradient-text">Quiz Complete!</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div className="text-6xl font-bold text-slate-100">
            {result.correctCount}/{result.totalQuestions}
          </div>
          <p className="text-xl text-slate-400">{percentage}% correct</p>
          <Badge
            variant={result.pointsEarned >= 0 ? "default" : "destructive"}
            className="text-lg px-4 py-1"
          >
            {result.pointsEarned > 0 ? "+" : ""}{result.pointsEarned} points
          </Badge>
        </CardContent>
      </Card>

      {/* Question breakdown */}
      <div className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-200">Question Review</h2>
        {result.results.map((r, i) => (
          <Card
            key={r.questionId}
            className={`glass-card ${
              r.isCorrect
                ? "border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.05)]"
                : "border-rose-500/30 shadow-[0_0_10px_rgba(244,63,94,0.05)]"
            }`}
          >
            <CardContent className="pt-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium text-slate-200">
                  <span className="text-slate-500 mr-2">{i + 1}.</span>
                  {r.question}
                </p>
                <Badge variant={r.isCorrect ? "default" : "destructive"} className="shrink-0">
                  {r.pointsAwarded > 0 ? "+" : ""}{r.pointsAwarded}
                </Badge>
              </div>
              <div className="text-sm space-y-1">
                <p className="text-slate-300">
                  Your answer: <span className={r.isCorrect ? "text-emerald-400 font-medium" : "text-rose-400 font-medium"}>{r.userAnswer}</span>
                </p>
                {!r.isCorrect && (
                  <p className="text-slate-300">
                    Correct answer: <span className="text-emerald-400 font-medium">{r.correctAnswer}</span>
                  </p>
                )}
              </div>
              <Separator className="bg-slate-700/50" />
              <p className="text-sm text-slate-400">{r.explanation}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-3">
        <Link href="/quiz" className={buttonVariants({ variant: "outline", className: "flex-1 border-slate-700 text-slate-300 hover:bg-slate-800" })}>New Quiz</Link>
        <Link href="/dashboard" className={buttonVariants({ className: "flex-1 btn-glow text-white" })}>Dashboard</Link>
      </div>
    </div>
  );
}
