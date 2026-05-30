"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { DashboardStats } from "@/types";
import { getRank, getNextRank } from "@/types";
import { RankBadge } from "@/components/rank-badge";
import { Trophy, Zap, Target, TrendingUp, Clock, BarChart3 } from "lucide-react";

const SUBJECT_COLORS: Record<string, string> = {
  history: "#f97316",
  biology: "#22c55e",
  psychology: "#a855f7",
};

const TYPE_COLORS: Record<string, string> = {
  multiple_choice: "#3b82f6",
  true_false: "#ef4444",
  one_word: "#f59e0b",
  exam: "#a855f7",
};

const TYPE_LABELS: Record<string, string> = {
  multiple_choice: "Multiple Choice",
  true_false: "True/False",
  one_word: "One Word",
  exam: "Exam",
};

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="text-center py-12 text-slate-400">Loading dashboard...</div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-400">Failed to load dashboard</p>
      </div>
    );
  }

  const hasData = stats.quizzesCompleted > 0;
  const rank = getRank(stats.totalPoints);
  const nextRank = getNextRank(stats.totalPoints);

  // Calculate progress to next rank
  const currentRankMin = rank.minPoints;
  const nextRankMin = nextRank ? nextRank.rank.minPoints : currentRankMin;
  const progressToNext = nextRank
    ? ((stats.totalPoints - currentRankMin) / (nextRankMin - currentRankMin)) * 100
    : 100;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-100">Dashboard</h1>
        <div className="flex gap-2">
          <Link href="/quiz" className={buttonVariants({ className: "btn-glow text-white" })}>Start Quiz</Link>
          <Link href="/exam" className={buttonVariants({ variant: "outline", className: "border-slate-700 text-slate-300 hover:bg-slate-800" })}>Exam Practice</Link>
        </div>
      </div>

      {/* Rank card */}
      <Card className="glass-card border-slate-700/50 overflow-hidden">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4 mb-4">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center"
              style={{ backgroundColor: rank.color + "20", border: `2px solid ${rank.color}` }}
            >
              <RankBadge rank={rank.name} size="lg" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-slate-400">Current Rank</p>
              <p className="text-2xl font-bold" style={{ color: rank.color }}>{rank.name}</p>
              <p className="text-sm text-slate-400">{stats.totalPoints} total points</p>
            </div>
          </div>
          {nextRank && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Progress to {nextRank.rank.name}</span>
                <span style={{ color: nextRank.rank.color }}>{nextRank.pointsNeeded} pts to go</span>
              </div>
              <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(progressToNext, 100)}%`,
                    background: `linear-gradient(90deg, ${rank.color}, ${nextRank.rank.color})`,
                    boxShadow: `0 0 10px ${rank.color}60`,
                  }}
                />
              </div>
            </div>
          )}
          {!nextRank && (
            <p className="text-sm text-amber-400 font-medium">Max rank achieved!</p>
          )}
        </CardContent>
      </Card>

      {/* Overview cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="glass-card border-slate-700/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-400 flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-400" />
              Total Points
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-400">{stats.totalPoints}</div>
          </CardContent>
        </Card>
        <Card className="glass-card border-slate-700/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-400 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-blue-400" />
              Quizzes Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-400">{stats.quizzesCompleted}</div>
          </CardContent>
        </Card>
        <Card className="glass-card border-slate-700/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-400 flex items-center gap-1.5">
              <Target className="w-4 h-4 text-emerald-400" />
              Average Accuracy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-400">
              {hasData ? `${stats.averageAccuracy}%` : "\u2014"}
            </div>
          </CardContent>
        </Card>
      </div>

      {hasData ? (
        <>
          {/* Subject breakdown chart */}
          <Card className="glass-card border-slate-700/50">
            <CardHeader>
              <CardTitle className="text-slate-200 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-400" />
                Points by Subject
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={stats.subjectBreakdown.map((s) => ({
                  ...s,
                  name: s.subject.charAt(0).toUpperCase() + s.subject.slice(1),
                }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                      color: "#e2e8f0",
                    }}
                  />
                  <Bar dataKey="points" radius={[4, 4, 0, 0]}>
                    {stats.subjectBreakdown.map((entry, index) => (
                      <Cell key={index} fill={SUBJECT_COLORS[entry.subject] || "#64748b"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Type breakdown chart */}
          <Card className="glass-card border-slate-700/50">
            <CardHeader>
              <CardTitle className="text-slate-200 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-amber-400" />
                Accuracy by Quiz Type
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={stats.typeBreakdown.map((t) => ({
                  ...t,
                  name: TYPE_LABELS[t.type] || t.type,
                }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" />
                  <Tooltip
                    formatter={(value) => `${value}%`}
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                      color: "#e2e8f0",
                    }}
                  />
                  <Bar dataKey="accuracy" radius={[4, 4, 0, 0]}>
                    {stats.typeBreakdown.map((entry, index) => (
                      <Cell key={index} fill={TYPE_COLORS[entry.type] || "#64748b"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Recent activity */}
          <Card className="glass-card border-slate-700/50">
            <CardHeader>
              <CardTitle className="text-slate-200 flex items-center gap-2">
                <Clock className="w-5 h-5 text-slate-400" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats.recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between py-2 border-b border-slate-700/50 last:border-0">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: SUBJECT_COLORS[activity.subject] || "#64748b" }}
                      />
                      <div>
                        <p className="text-sm font-medium capitalize text-slate-200">
                          {activity.subject} — {TYPE_LABELS[activity.type] || activity.type}
                        </p>
                        <p className="text-xs text-slate-500">
                          {activity.score}/{activity.total} correct
                        </p>
                      </div>
                    </div>
                    <Badge variant={activity.pointsEarned >= 0 ? "default" : "destructive"}>
                      {activity.pointsEarned > 0 ? "+" : ""}{activity.pointsEarned} pts
                    </Badge>
                  </div>
                ))}
                {stats.recentActivity.length === 0 && (
                  <p className="text-sm text-slate-500 text-center py-4">
                    No activity yet. Start a quiz to see your progress!
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <Card className="glass-card border-slate-700/50">
          <CardContent className="text-center py-12">
            <p className="text-lg text-slate-400 mb-4">
              No quizzes completed yet. Start your first quiz to see your stats!
            </p>
            <Link href="/quiz" className={buttonVariants({ className: "btn-glow text-white" })}>Start Your First Quiz</Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
