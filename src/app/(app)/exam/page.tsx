"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SUBJECTS, EXAM_BOARDS, type Subject, type ExamBoard } from "@/types";
import { TOPICS } from "@/data/topics";
import { Landmark, Leaf, Brain, FileSearch, History, Play, ChevronDown, ChevronUp } from "lucide-react";
import { StudyVideoModal } from "@/components/study-video-modal";

interface ExamHistoryItem {
  questionId: string;
  questionText: string;
  subject: string;
  topic: string;
  totalMarks: number;
  examBoard: string;
  marksAwarded: number;
  completedAt: string;
}

const SUBJECT_ICONS: Record<string, React.ElementType> = {
  history: Landmark,
  biology: Leaf,
  psychology: Brain,
};

const MARK_OPTIONS = [
  { value: "4", label: "4 marks (short answer)" },
  { value: "8", label: "8 marks (explain/describe)" },
  { value: "12", label: "12 marks (analyse/discuss)" },
  { value: "16", label: "16 marks (evaluate)" },
  { value: "20", label: "20 marks (extended essay)" },
];

export default function ExamSelectionPage() {
  const router = useRouter();
  const [subject, setSubject] = useState<Subject | "">("");
  const [examBoard, setExamBoard] = useState<ExamBoard>("aqa");
  const [topic, setTopic] = useState("");
  const [customTopic, setCustomTopic] = useState("");
  const [totalMarks, setTotalMarks] = useState("12");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showVideo, setShowVideo] = useState(false);
  const [examHistory, setExamHistory] = useState<ExamHistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    fetch("/api/exam/history")
      .then((res) => res.json())
      .then((data) => setExamHistory(data.questions || []))
      .catch(() => setExamHistory([]));
  }, []);

  async function handleGenerate() {
    if (!subject) return;
    setLoading(true);
    setError("");
    setShowVideo(true);

    try {
      const res = await fetch("/api/exam/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          topic: topic === "__custom__" ? customTopic : topic || undefined,
          totalMarks: parseInt(totalMarks),
          examBoard,
        }),
      });

      if (!res.ok) throw new Error("Failed to generate");

      const data = await res.json();
      setShowVideo(false);
      sessionStorage.setItem("activeExam", JSON.stringify(data));
      router.push(`/exam/${data.id}`);
    } catch {
      setShowVideo(false);
      setError("Failed to generate exam question. Please try again.");
      setLoading(false);
    }
  }

  const availableTopics = subject ? TOPICS[subject] : [];

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center gap-3">
        <FileSearch className="w-8 h-8 text-amber-400" />
        <div>
          <h1 className="text-3xl font-bold text-slate-100">Exam Practice</h1>
          <p className="text-slate-400 mt-1">
            Get AI-generated exam questions marked against real mark schemes
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 text-red-400 text-sm p-3 rounded-md border border-red-500/20">{error}</div>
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
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-slate-300">Exam Board</Label>
              <Select value={examBoard} onValueChange={(v) => v && setExamBoard(v as ExamBoard)}>
                <SelectTrigger className="bg-slate-800/50 border-slate-700 text-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  {EXAM_BOARDS.map((b) => (
                    <SelectItem key={b.value} value={b.value}>{b.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">Marks</Label>
              <Select value={totalMarks} onValueChange={(v) => v && setTotalMarks(v)}>
                <SelectTrigger className="bg-slate-800/50 border-slate-700 text-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  {MARK_OPTIONS.map((m) => (
                    <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-300">Topic (optional)</Label>
            <Select value={topic} onValueChange={(v) => { if (v) { setTopic(v); if (v !== "__custom__") setCustomTopic(""); } }}>
              <SelectTrigger className="bg-slate-800/50 border-slate-700 text-slate-200">
                <SelectValue placeholder="Any topic" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                {availableTopics.map((t) => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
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
        disabled={!subject || loading}
        onClick={handleGenerate}
      >
        {loading ? "Generating question..." : "Generate Exam Question"}
      </Button>

      {examHistory.length > 0 && (
        <div className="space-y-3">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors"
          >
            <History className="w-5 h-5" />
            <span className="font-medium">Previous Questions ({examHistory.length})</span>
            {showHistory ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showHistory && (
            <div className="space-y-2">
              {examHistory.map((item) => {
                const subjectInfo = SUBJECTS.find((s) => s.value === item.subject);
                return (
                  <Card key={item.questionId} className="glass-card border-slate-700/50">
                    <CardHeader className="flex flex-row items-center justify-between py-3 px-4">
                      <div className="flex-1 min-w-0 space-y-1">
                        <p className="text-sm text-slate-200 line-clamp-2">{item.questionText}</p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge
                            className="text-xs text-white"
                            style={{ backgroundColor: subjectInfo?.color || "#64748b" }}
                          >
                            {subjectInfo?.label || item.subject}
                          </Badge>
                          <span className="text-xs text-slate-400">
                            {item.marksAwarded}/{item.totalMarks} marks
                          </span>
                          <span className="text-xs text-slate-500">
                            {new Date(item.completedAt!).toLocaleDateString("en-GB", {
                              day: "numeric",
                              month: "short",
                            })}
                          </span>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-slate-600 text-slate-300 hover:text-white ml-3 shrink-0"
                        onClick={() => {
                          sessionStorage.setItem(
                            "activeExam",
                            JSON.stringify({
                              id: item.questionId,
                              question: item.questionText,
                              totalMarks: item.totalMarks,
                            })
                          );
                          router.push(`/exam/${item.questionId}`);
                        }}
                      >
                        <Play className="w-3 h-3 mr-1" />
                        Retry
                      </Button>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      <StudyVideoModal open={showVideo} onClose={() => setShowVideo(false)} />
    </div>
  );
}
