"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getRank } from "@/types";
import { RankBadge } from "@/components/rank-badge";
import { LayoutDashboard, Zap, FileText } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/quiz", label: "Quizzes", icon: Zap },
  { href: "/exam", label: "Exam Practice", icon: FileText },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [totalPoints, setTotalPoints] = useState(0);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then((data) => {
        if (data.totalPoints != null) setTotalPoints(data.totalPoints);
      })
      .catch(() => {});
  }, [pathname]);

  const rank = getRank(totalPoints);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 dark:border-slate-700/50 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="font-bold text-xl gradient-text">
              A-Level Revision
            </Link>
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "px-3 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-1.5",
                      pathname.startsWith(item.href)
                        ? "bg-blue-500/20 text-blue-400 shadow-[0_0_12px_rgba(59,130,246,0.2)]"
                        : "text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            {/* Rank badge */}
            <div
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold border"
              style={{
                borderColor: rank.color + "40",
                backgroundColor: rank.color + "15",
                color: rank.color,
              }}
            >
              <RankBadge rank={rank.name} size="sm" />
              <span>{rank.name}</span>
            </div>
            {session?.user && (
              <>
                <span className="text-sm text-slate-500 dark:text-slate-400 hidden sm:inline">
                  {session.user.name}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-slate-300 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  onClick={() => signOut({ callbackUrl: "/login" })}
                >
                  Sign Out
                </Button>
              </>
            )}
          </div>
        </div>
        {/* Mobile nav */}
        <nav className="flex md:hidden gap-1 pb-3 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-3 py-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-all flex items-center gap-1.5",
                  pathname.startsWith(item.href)
                    ? "bg-blue-500/20 text-blue-400 shadow-[0_0_12px_rgba(59,130,246,0.2)]"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60"
                )}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
