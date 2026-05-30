"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SCORING, type QuizType, type QuizQuestion } from "@/types";
import { cn } from "@/lib/utils";

interface ActiveQuizData {
  subject: string;
  quizType: QuizType;
  questions: QuizQuestion[];
}

export default function ActiveQuizPage() {
  const router = useRouter();
  const [quizData, setQuizData] = useState<ActiveQuizData | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<{ questionId: string; userAnswer: string }[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("activeQuiz");
    if (!stored) {
      router.push("/quiz");
      return;
    }
    setQuizData(JSON.parse(stored));
  }, [router]);

  if (!quizData) {
    return <div className="text-center py-12 text-slate-400">Loading...</div>;
  }

  const question = quizData.questions[currentIndex];
  const progress = ((currentIndex + (submitted ? 1 : 0)) / quizData.questions.length) * 100;
  const scoring = SCORING[quizData.quizType];

  function handleAnswer(answer: string) {
    if (submitted) return;
    setSelectedAnswer(answer);
  }

  function handleSubmitAnswer() {
    if (!selectedAnswer || submitted) return;
    setSubmitted(true);

    const correct =
      question.correctAnswer.toLowerCase().trim() ===
      selectedAnswer.toLowerCase().trim();
    setIsCorrect(correct);
    setScore((prev) => prev + (correct ? scoring.correct : scoring.wrong));
    setAnswers((prev) => [...prev, { questionId: question.id, userAnswer: selectedAnswer }]);
  }

  async function handleNext() {
    if (currentIndex < quizData!.questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer("");
      setSubmitted(false);
      setIsCorrect(false);
    } else {
      setSubmitting(true);
      const allAnswers = [
        ...answers,
        ...(answers.find((a) => a.questionId === question.id)
          ? []
          : [{ questionId: question.id, userAnswer: selectedAnswer }]),
      ];
      try {
        const res = await fetch("/api/quiz/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            subject: quizData!.subject,
            quizType: quizData!.quizType,
            answers: allAnswers,
          }),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => null);
          console.error("Submit failed:", err);
          setSubmitting(false);
          return;
        }

        const result = await res.json();
        sessionStorage.setItem("quizResult", JSON.stringify(result));
        sessionStorage.removeItem("activeQuiz");
        router.push(`/quiz/results/${result.attemptId}`);
      } catch (err) {
        console.error("Submit error:", err);
        setSubmitting(false);
      }
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Progress header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-400">
            Question {currentIndex + 1} of {quizData.questions.length}
          </span>
          <Badge variant={score >= 0 ? "default" : "destructive"} className="text-base px-3">
            {score > 0 ? "+" : ""}{score} pts
          </Badge>
        </div>
        <Progress value={progress} />
      </div>

      {/* Question */}
      <Card className="glass-card border-slate-700/50">
        <CardHeader>
          <CardTitle className="text-xl leading-relaxed text-slate-100">{question.question}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {quizData.quizType === "multiple_choice" && question.options && (
            <div className="grid gap-2">
              {question.options.map((option, i) => (
                <button
                  key={i}
                  onClick={() => handleAnswer(option)}
                  disabled={submitted}
                  className={cn(
                    "w-full text-left p-4 rounded-lg border-2 transition-all",
                    !submitted && selectedAnswer === option && "border-blue-500 bg-blue-500/10 shadow-[0_0_15px_rgba(59,130,246,0.2)]",
                    !submitted && selectedAnswer !== option && "border-slate-700/50 bg-slate-800/30 hover:border-slate-600 hover:bg-slate-800/50 text-slate-200",
                    submitted && option === question.correctAnswer && "border-emerald-500 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.2)]",
                    submitted && selectedAnswer === option && option !== question.correctAnswer && "border-rose-500 bg-rose-500/10 shadow-[0_0_15px_rgba(244,63,94,0.2)]",
                    submitted && "cursor-default"
                  )}
                >
                  <span className="font-medium mr-2 text-slate-500">{String.fromCharCode(65 + i)}.</span>
                  <span className="text-slate-200">{option}</span>
                </button>
              ))}
            </div>
          )}

          {quizData.quizType === "true_false" && (
            <div className="grid grid-cols-2 gap-3">
              {["True", "False"].map((option) => (
                <button
                  key={option}
                  onClick={() => handleAnswer(option)}
                  disabled={submitted}
                  className={cn(
                    "p-4 rounded-lg border-2 text-center font-semibold text-lg transition-all",
                    !submitted && selectedAnswer === option && "border-blue-500 bg-blue-500/10 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.2)]",
                    !submitted && selectedAnswer !== option && "border-slate-700/50 bg-slate-800/30 text-slate-300 hover:border-slate-600 hover:bg-slate-800/50",
                    submitted && option === question.correctAnswer && "border-emerald-500 bg-emerald-500/10 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]",
                    submitted && selectedAnswer === option && option !== question.correctAnswer && "border-rose-500 bg-rose-500/10 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.2)]",
                    submitted && "cursor-default"
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
          )}

          {quizData.quizType === "one_word" && (
            <div className="space-y-2">
              <Input
                placeholder="Type your answer..."
                value={selectedAnswer}
                onChange={(e) => setSelectedAnswer(e.target.value)}
                disabled={submitted}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !submitted) handleSubmitAnswer();
                }}
                className="text-lg py-6 bg-slate-800/50 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:ring-blue-500/20"
                autoFocus
              />
              {submitted && !isCorrect && (
                <p className="text-sm text-slate-300">
                  Correct answer: <span className="font-semibold text-emerald-400">{question.correctAnswer}</span>
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Feedback */}
      {submitted && (
        <Card className={cn(
          "border-2",
          isCorrect
            ? "border-emerald-500/30 bg-emerald-500/5 shadow-[0_0_20px_rgba(16,185,129,0.1)]"
            : "border-rose-500/30 bg-rose-500/5 shadow-[0_0_20px_rgba(244,63,94,0.1)]"
        )}>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <span className={cn("text-lg font-bold", isCorrect ? "text-emerald-400" : "text-rose-400")}>
                {isCorrect ? "Correct!" : "Incorrect"}
              </span>
              <Badge variant={isCorrect ? "default" : "destructive"}>
                {isCorrect ? `+${scoring.correct}` : scoring.wrong} pts
              </Badge>
            </div>
            <p className="text-sm text-slate-400">{question.explanation}</p>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        {!submitted ? (
          <Button
            className="w-full btn-glow text-white"
            size="lg"
            disabled={!selectedAnswer}
            onClick={handleSubmitAnswer}
          >
            Submit Answer
          </Button>
        ) : (
          <Button
            className="w-full btn-glow text-white"
            size="lg"
            onClick={handleNext}
            disabled={submitting}
          >
            {submitting
              ? "Submitting..."
              : currentIndex < quizData.questions.length - 1
                ? "Next Question"
                : "See Results"
            }
          </Button>
        )}
      </div>
    </div>
  );
}
