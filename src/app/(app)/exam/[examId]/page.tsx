"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { StudyVideoModal } from "@/components/study-video-modal";

interface ExamData {
  id: string;
  question: string;
  totalMarks: number;
}

export default function ExamWritingPage() {
  const router = useRouter();
  const [examData, setExamData] = useState<ExamData | null>(null);
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showVideo, setShowVideo] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("activeExam");
    if (!stored) {
      router.push("/exam");
      return;
    }
    setExamData(JSON.parse(stored));
  }, [router]);

  const wordCount = answer.trim() ? answer.trim().split(/\s+/).length : 0;

  async function handleSubmit() {
    if (!examData || !answer.trim()) return;
    setSubmitting(true);
    setError("");
    setShowVideo(true);

    try {
      const res = await fetch("/api/exam/mark", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examQuestionId: examData.id,
          userAnswer: answer,
        }),
      });

      if (!res.ok) throw new Error("Failed to mark");

      const result = await res.json();
      sessionStorage.setItem("examResult", JSON.stringify({
        ...result,
        question: examData.question,
        totalMarks: examData.totalMarks,
        examQuestionId: examData.id,
      }));
      setShowVideo(false);
      sessionStorage.removeItem("activeExam");
      router.push(`/exam/results/${result.attemptId}`);
    } catch {
      setShowVideo(false);
      setError("Failed to submit for marking. Please try again.");
      setSubmitting(false);
    }
  }

  if (!examData) {
    return <div className="text-center py-12 text-slate-400">Loading...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Question */}
      <Card className="glass-card border-blue-500/30 shadow-[0_0_20px_rgba(59,130,246,0.1)]">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg text-slate-200">Exam Question</CardTitle>
            <Badge variant="outline" className="text-base border-blue-500/50 text-blue-400">
              {examData.totalMarks} marks
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-lg leading-relaxed text-slate-100">{examData.question}</p>
        </CardContent>
      </Card>

      {/* Answer */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-200">Your Answer</h2>
          <span className="text-sm text-slate-400">{wordCount} words</span>
        </div>
        <Textarea
          placeholder="Write your answer here..."
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          className="min-h-[300px] text-base leading-relaxed bg-slate-800/50 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:ring-blue-500/20"
          disabled={submitting}
        />
      </div>

      {error && (
        <div className="bg-red-500/10 text-red-400 text-sm p-3 rounded-md border border-red-500/20">{error}</div>
      )}

      <Button
        size="lg"
        className="w-full btn-glow text-white hover:shadow-[0_4px_20px_rgba(59,130,246,0.4)]"
        disabled={!answer.trim() || submitting}
        onClick={handleSubmit}
      >
        {submitting ? "Marking your answer..." : "Submit for Marking"}
      </Button>

      <StudyVideoModal open={showVideo} onClose={() => setShowVideo(false)} />
    </div>
  );
}
