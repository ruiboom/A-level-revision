"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { SUBJECTS, QUIZ_TYPES, type Subject, type QuizType } from "@/types";
import { TOPICS } from "@/data/topics";
import { Landmark, Leaf, Brain, ListChecks, ToggleLeft, PenLine, Siren, BookOpen, RotateCcw } from "lucide-react";
import Link from "next/link";
import { StudyVideoModal } from "@/components/study-video-modal";

const SUBJECT_ICONS: Record<string, React.ElementType> = {
  history: Landmark,
  biology: Leaf,
  psychology: Brain,
};

const TYPE_ICONS: Record<string, React.ElementType> = {
  multiple_choice: ListChecks,
  true_false: ToggleLeft,
  one_word: PenLine,
};

export default function QuizSelectionPage() {
  const router = useRouter();
  const [subject, setSubject] = useState<Subject | "">("");
  const [quizType, setQuizType] = useState<QuizType | "">("");
  const [topic, setTopic] = useState<string>("");
  const [customTopic, setCustomTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showVideo, setShowVideo] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);
  const [wrongLoading, setWrongLoading] = useState(false);

  const fetchWrongCount = useCallback(async () => {
    if (!subject || !quizType) {
      setWrongCount(0);
      return;
    }
    try {
      const res = await fetch(`/api/quiz/wrong-answers?quizType=${quizType}&subject=${subject}`);
      const data = await res.json();
      setWrongCount(data.count || 0);
    } catch {
      setWrongCount(0);
    }
  }, [subject, quizType]);

  useEffect(() => {
    fetchWrongCount();
  }, [fetchWrongCount]);

  async function handleStart() {
    if (!subject || !quizType) return;
    setLoading(true);
    setError("");
    setShowVideo(true);

    try {
      const res = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          quizType,
          topic: topic === "__custom__" ? customTopic : topic || undefined,
          count: 10,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to generate quiz");
      }

      const data = await res.json();
      setShowVideo(false);
      sessionStorage.setItem("activeQuiz", JSON.stringify({
        subject,
        quizType,
        questions: data.questions,
      }));
      router.push(`/quiz/active`);
    } catch {
      setShowVideo(false);
      setError("Failed to generate quiz. Please try again.");
      setLoading(false);
    }
  }

  const availableTopics = subject ? TOPICS[subject] : [];

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Siren className="w-8 h-8 text-blue-400" />
          <div>
            <h1 className="text-3xl font-bold text-slate-100">Start a Quiz</h1>
            <p className="text-slate-400 mt-1">Choose your subject and quiz type to begin</p>
          </div>
        </div>
        <Link href="/quiz/saved">
          <Button variant="outline" size="sm" className="border-slate-600 text-slate-300 hover:text-white">
            <BookOpen className="w-4 h-4 mr-1.5" />
            Saved Quizzes
          </Button>
        </Link>
      </div>

      {error && (
        <div className="bg-red-500/10 text-red-400 text-sm p-3 rounded-md border border-red-500/20">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {SUBJECTS.map((s) => (
          <Card
            key={s.value}
            className={`cursor-pointer transition-all glass-card border-slate-700/50 hover:border-slate-600 ${
              subject === s.value ? "glow-blue border-blue-500/50" : ""
            }`}
            onClick={() => { setSubject(s.value); setTopic(""); }}
          >
            <CardHeader className="pb-2">
              {(() => {
                const Icon = SUBJECT_ICONS[s.value];
                return (
                  <div
                    className="w-10 h-10 rounded-lg mb-2 flex items-center justify-center"
                    style={{ backgroundColor: s.color + "20" }}
                  >
                    {Icon && <Icon className="w-5 h-5" style={{ color: s.color }} />}
                  </div>
                );
              })()}
              <CardTitle className="text-lg text-slate-200">{s.label}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      {subject && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            {QUIZ_TYPES.map((qt) => (
              <Card
                key={qt.value}
                className={`cursor-pointer transition-all glass-card border-slate-700/50 hover:border-slate-600 ${
                  quizType === qt.value ? "glow-amber border-amber-500/50" : ""
                }`}
                onClick={() => setQuizType(qt.value)}
              >
                <CardHeader className="pb-2">
                  {(() => {
                    const Icon = TYPE_ICONS[qt.value];
                    return (
                      <div className="flex items-center gap-2 mb-1">
                        {Icon && <Icon className="w-4 h-4 text-slate-400" />}
                        <CardTitle className="text-base text-slate-200">{qt.label}</CardTitle>
                      </div>
                    );
                  })()}
                  <CardDescription className="text-xs text-slate-500">{qt.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>

          <div className="space-y-2">
            <Label className="text-slate-300">Topic (optional)</Label>
            <Select value={topic} onValueChange={(v) => { if (v) { setTopic(v); if (v !== "__custom__") setCustomTopic(""); } }}>
              <SelectTrigger className="bg-slate-800/50 border-slate-700 text-slate-200">
                <SelectValue placeholder="All topics" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                {availableTopics.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
                <SelectItem value="__custom__">Custom topic...</SelectItem>
              </SelectContent>
            </Select>
            {topic === "__custom__" && (
              <Input
                placeholder="Enter your custom topic"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                className="bg-slate-800/50 border-slate-700 text-slate-200 placeholder:text-slate-500"
              />
            )}
          </div>
        </div>
      )}

      <Button
        size="lg"
        className="w-full btn-glow text-white hover:shadow-[0_4px_20px_rgba(59,130,246,0.4)]"
        disabled={!subject || !quizType || loading}
        onClick={handleStart}
      >
        {loading ? "Generating questions..." : "Start Quiz (10 questions)"}
      </Button>

      {subject && quizType && wrongCount > 0 && (
        <Card className="glass-card border-amber-500/30">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-amber-400" />
                <div>
                  <CardTitle className="text-base text-slate-200">Retry Mistakes</CardTitle>
                  <CardDescription className="text-xs text-slate-400">
                    {wrongCount >= 5
                      ? `You have ${wrongCount} question${wrongCount !== 1 ? "s" : ""} you got wrong — practice them again!`
                      : `${wrongCount}/5 wrong answers needed to unlock (keep practising!)`}
                  </CardDescription>
                </div>
              </div>
              {wrongCount >= 5 && (
                <Button
                  size="sm"
                  className="bg-amber-500 hover:bg-amber-600 text-white shrink-0"
                  disabled={wrongLoading}
                  onClick={async () => {
                    setWrongLoading(true);
                    try {
                      const res = await fetch(`/api/quiz/wrong-answers?quizType=${quizType}&subject=${subject}`);
                      const data = await res.json();
                      // Cap at 10 questions, randomize
                      const shuffled = data.questions.sort(() => Math.random() - 0.5).slice(0, 10);
                      sessionStorage.setItem("activeQuiz", JSON.stringify({
                        subject,
                        quizType,
                        questions: shuffled,
                      }));
                      router.push("/quiz/active");
                    } catch {
                      setWrongLoading(false);
                    }
                  }}
                >
                  <RotateCcw className="w-4 h-4 mr-1" />
                  Retry ({Math.min(wrongCount, 10)} Qs)
                </Button>
              )}
            </div>
          </CardHeader>
        </Card>
      )}

      <StudyVideoModal open={showVideo} onClose={() => setShowVideo(false)} />
    </div>
  );
}
