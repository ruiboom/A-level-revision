"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import type { ExamFeedback } from "@/types";
import { ThumbsUp, ArrowUpCircle, BookOpen, ClipboardList, RotateCcw, Eye } from "lucide-react";
import { StudyVideoModal } from "@/components/study-video-modal";

interface ExamResultData {
  attemptId: string;
  feedback: ExamFeedback;
  pointsEarned: number;
  question: string;
  totalMarks: number;
  examQuestionId?: string;
}

export default function ExamResultsPage() {
  const router = useRouter();
  const [result, setResult] = useState<ExamResultData | null>(null);
  const [modelRevealed, setModelRevealed] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [retryAnswer, setRetryAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [retryError, setRetryError] = useState("");
  const [showVideo, setShowVideo] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("examResult");
    if (!stored) {
      router.push("/exam");
      return;
    }
    setResult(JSON.parse(stored));
  }, [router]);

  if (!result) {
    return <div className="text-center py-12 text-muted-foreground">Loading...</div>;
  }

  const { feedback, pointsEarned } = result;
  const percentage = Math.round((feedback.marksAwarded / feedback.totalMarks) * 100);
  const retryWordCount = retryAnswer.trim() ? retryAnswer.trim().split(/\s+/).length : 0;
  const canRetry = !modelRevealed && !!result.examQuestionId;

  function handleReveal() {
    setModelRevealed(true);
    setRetrying(false);
  }

  function handleTryAgain() {
    setRetrying(true);
    setRetryAnswer("");
    setRetryError("");
  }

  async function handleRetrySubmit() {
    if (!result?.examQuestionId || !retryAnswer.trim()) return;
    setSubmitting(true);
    setRetryError("");
    setShowVideo(true);

    try {
      const res = await fetch("/api/exam/mark", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examQuestionId: result.examQuestionId,
          userAnswer: retryAnswer,
        }),
      });

      if (!res.ok) throw new Error("Failed to mark");

      const newResult = await res.json();
      const updatedResult: ExamResultData = {
        ...newResult,
        question: result.question,
        totalMarks: result.totalMarks,
        examQuestionId: result.examQuestionId,
      };
      setShowVideo(false);
      sessionStorage.setItem("examResult", JSON.stringify(updatedResult));
      setResult(updatedResult);
      setRetrying(false);
      setRetryAnswer("");
    } catch {
      setShowVideo(false);
      setRetryError("Failed to submit for marking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Score summary */}
      <Card className="glass-card border-slate-200 dark:border-slate-700/50">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl gradient-text">Exam Feedback</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div className="text-5xl font-bold text-foreground">
            {feedback.marksAwarded}/{feedback.totalMarks}
          </div>
          <Progress value={percentage} className="h-3 max-w-xs mx-auto" />
          <p className="text-lg text-muted-foreground">{percentage}%</p>
          <Badge className="text-lg px-4 py-1">+{pointsEarned} points</Badge>
        </CardContent>
      </Card>

      {/* Question reminder */}
      <Card className="glass-card border-slate-200 dark:border-slate-700/50">
        <CardContent className="pt-4">
          <p className="text-sm text-muted-foreground mb-1">Question:</p>
          <p className="text-foreground">{result.question}</p>
        </CardContent>
      </Card>

      {/* Mark breakdown */}
      <Card className="glass-card border-slate-200 dark:border-slate-700/50">
        <CardHeader>
          <CardTitle className="text-lg text-foreground flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-muted-foreground" />
            Mark Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {feedback.breakdown.map((item, i) => (
            <div key={i} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm text-foreground">{item.criterion}</span>
                <Badge variant="outline" className="border-slate-300 text-slate-600 dark:border-slate-600 dark:text-slate-300">
                  {item.marksGiven}/{item.marksAvailable}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{item.comment}</p>
              {i < feedback.breakdown.length - 1 && <Separator className="bg-slate-200 dark:bg-slate-700/50" />}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Strengths */}
      <Card className="glass-card border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.05)]">
        <CardHeader>
          <CardTitle className="text-lg text-emerald-400 flex items-center gap-2">
            <ThumbsUp className="w-5 h-5" />
            Strengths
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {feedback.strengths.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-600 dark:text-slate-300">
                <span className="text-emerald-400 mt-0.5 shrink-0">+</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Improvements */}
      <Card className="glass-card border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.05)]">
        <CardHeader>
          <CardTitle className="text-lg text-amber-400 flex items-center gap-2">
            <ArrowUpCircle className="w-5 h-5" />
            How to Improve
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {feedback.improvements.map((imp, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-600 dark:text-slate-300">
                <span className="text-amber-400 mt-0.5 shrink-0">*</span>
                <span>{imp}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Try Again / Reveal buttons */}
      {!retrying && !modelRevealed && (
        <div className="flex gap-3">
          {canRetry && (
            <Button
              variant="outline"
              className="flex-1 border-blue-500/30 text-blue-500 dark:text-blue-400 hover:bg-blue-500/10"
              onClick={handleTryAgain}
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          )}
          <Button
            variant="outline"
            className="flex-1 border-slate-300 text-slate-600 dark:border-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            onClick={handleReveal}
          >
            <Eye className="w-4 h-4 mr-2" />
            Reveal Model Answer
          </Button>
        </div>
      )}

      {/* Retry answer form */}
      {retrying && (
        <Card className="glass-card border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.05)]">
          <CardHeader>
            <CardTitle className="text-lg text-blue-500 dark:text-blue-400 flex items-center gap-2">
              <RotateCcw className="w-5 h-5" />
              Try Again
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Write a new answer to the same question.</p>
              <span className="text-sm text-muted-foreground">{retryWordCount} words</span>
            </div>
            <Textarea
              placeholder="Write your improved answer here..."
              value={retryAnswer}
              onChange={(e) => setRetryAnswer(e.target.value)}
              className="min-h-[250px] text-base leading-relaxed bg-white/50 border-slate-300 text-slate-900 placeholder:text-slate-400 dark:bg-slate-800/50 dark:border-slate-700 dark:text-slate-100 dark:placeholder:text-slate-500 focus:border-blue-500 focus:ring-blue-500/20"
              disabled={submitting}
              autoFocus
            />
            {retryError && (
              <div className="bg-red-500/10 text-red-400 text-sm p-3 rounded-md border border-red-500/20">
                {retryError}
              </div>
            )}
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                onClick={() => setRetrying(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 btn-glow text-white hover:shadow-[0_4px_20px_rgba(59,130,246,0.4)]"
                disabled={!retryAnswer.trim() || submitting}
                onClick={handleRetrySubmit}
              >
                {submitting ? "Marking your answer..." : "Submit for Marking"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Model paragraph - only shown after reveal */}
      {modelRevealed && (
        <Card className="glass-card border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.05)]">
          <CardHeader>
            <CardTitle className="text-lg text-blue-500 dark:text-blue-400 flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Model Paragraph
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed italic text-slate-600 dark:text-slate-300">{feedback.modelParagraph}</p>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-3">
        <Link href="/exam" className={buttonVariants({ variant: "outline", className: "flex-1 border-slate-300 text-slate-600 dark:border-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800" })}>New Question</Link>
        <Link href="/dashboard" className={buttonVariants({ className: "flex-1 btn-glow text-white" })}>Dashboard</Link>
      </div>

      <StudyVideoModal open={showVideo} onClose={() => setShowVideo(false)} />
    </div>
  );
}
