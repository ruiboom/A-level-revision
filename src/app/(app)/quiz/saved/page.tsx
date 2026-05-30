"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SUBJECTS, QUIZ_TYPES } from "@/types";
import { BookOpen, ArrowLeft, Play, Loader2 } from "lucide-react";

interface SavedSet {
  id: string;
  name: string;
  subject: string;
  quizType: string;
  topic: string;
  questionCount: number;
  createdAt: string;
}

export default function SavedQuizzesPage() {
  const router = useRouter();
  const [sets, setSets] = useState<SavedSet[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingSetId, setLoadingSetId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/quiz/sets")
      .then((res) => res.json())
      .then((data) => setSets(data.sets || []))
      .catch(() => setSets([]))
      .finally(() => setLoading(false));
  }, []);

  async function handlePlay(setId: string) {
    setLoadingSetId(setId);
    try {
      const res = await fetch(`/api/quiz/sets/${setId}`);
      if (!res.ok) throw new Error("Failed to load quiz set");
      const data = await res.json();
      sessionStorage.setItem("activeQuiz", JSON.stringify(data));
      router.push("/quiz/active");
    } catch {
      setLoadingSetId(null);
    }
  }

  function getSubjectColor(subject: string) {
    return SUBJECTS.find((s) => s.value === subject)?.color || "#64748b";
  }

  function getSubjectLabel(subject: string) {
    return SUBJECTS.find((s) => s.value === subject)?.label || subject;
  }

  function getTypeLabel(quizType: string) {
    return QUIZ_TYPES.find((t) => t.value === quizType)?.label || quizType;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push("/quiz")}
          className="text-slate-400 hover:text-slate-200"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <BookOpen className="w-8 h-8 text-blue-400" />
        <div>
          <h1 className="text-3xl font-bold text-foreground">Saved Quizzes</h1>
          <p className="text-muted-foreground mt-1">Replay previous question sets</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-blue-400" />
        </div>
      ) : sets.length === 0 ? (
        <Card className="glass-card border-slate-700/50">
          <CardHeader className="text-center py-12">
            <CardTitle className="text-slate-400 text-lg">No saved quizzes yet</CardTitle>
            <CardDescription className="text-slate-500">
              Generate a quiz to get started — it will be saved here automatically.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="space-y-3">
          {sets.map((set) => (
            <Card
              key={set.id}
              className="glass-card border-slate-700/50 hover:border-slate-600 transition-all"
            >
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge
                      className="text-xs font-medium text-white"
                      style={{ backgroundColor: getSubjectColor(set.subject) }}
                    >
                      {getSubjectLabel(set.subject)}
                    </Badge>
                    <Badge variant="outline" className="text-xs border-slate-600 text-slate-300">
                      {getTypeLabel(set.quizType)}
                    </Badge>
                    {set.topic && set.topic !== "general" && (
                      <Badge variant="outline" className="text-xs border-slate-600 text-slate-400">
                        {set.topic}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-slate-400">
                    {set.questionCount} questions · {new Date(set.createdAt!).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <Button
                  size="sm"
                  className="btn-glow text-white ml-4 shrink-0"
                  disabled={loadingSetId === set.id}
                  onClick={() => handlePlay(set.id)}
                >
                  {loadingSetId === set.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-1" />
                      Play Again
                    </>
                  )}
                </Button>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
