"use client"

import { CheckCircle, Clock, AlertCircle, Users } from "lucide-react"
import type { CohortStats } from "@/lib/actions/director"

export function StatsRow({ stats }: { stats: CohortStats }) {
  const submissionRate =
    stats.totalStudents > 0
      ? Math.round((stats.submitted / stats.totalStudents) * 100)
      : 0

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <StatCard
        icon={
          <CheckCircle className="h-5 w-5 text-flexoki-green-600 dark:text-flexoki-green-400" />
        }
        value={`${stats.submitted} / ${stats.totalStudents}`}
        label={`${submissionRate}% submission rate`}
        accentBorder="border-l-flexoki-green-600 dark:border-l-flexoki-green-400"
      />
      <StatCard
        icon={
          <Clock className="h-5 w-5 text-flexoki-yellow-600 dark:text-flexoki-yellow-400" />
        }
        value={stats.inProgress}
        label="started but not submitted"
        accentBorder="border-l-flexoki-yellow-600 dark:border-l-flexoki-yellow-400"
      />
      <StatCard
        icon={
          <AlertCircle className="h-5 w-5 text-flexoki-red-600 dark:text-flexoki-red-400" />
        }
        value={stats.notStarted}
        label="haven't opened their tracker"
        accentBorder="border-l-flexoki-red-600 dark:border-l-flexoki-red-400"
      />
      <StatCard
        icon={
          <Users className="h-5 w-5 text-flexoki-cyan-600 dark:text-flexoki-cyan-400" />
        }
        value={`${stats.attendanceCount} / ${stats.totalStudents}`}
        label="marked as attended"
        accentBorder="border-l-flexoki-cyan-600 dark:border-l-flexoki-cyan-400"
      />
    </div>
  )
}

function StatCard({
  icon,
  value,
  label,
  accentBorder,
}: {
  icon: React.ReactNode
  value: number | string
  label: string
  accentBorder: string
}) {
  return (
    <div
      className={`rounded-xl border border-border border-l-[3px] bg-card p-4 ${accentBorder}`}
    >
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-2xl font-bold md:text-3xl">{value}</span>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{label}</p>
    </div>
  )
}
