"use client"

import { Flame, CheckCircle, Target, Star } from "lucide-react"
import { StreakCelebration } from "@/components/easter-eggs/streak-celebration"
import type { ProfileStats } from "@/lib/actions/profile-page"

export function StatsGrid({ stats }: { stats: ProfileStats }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <StreakCelebration streak={stats.currentStreak} />
      <StatCard
        icon={<Flame className="h-5 w-5 text-flexoki-orange-600 dark:text-flexoki-orange-400" />}
        value={stats.currentStreak}
        label="week streak"
        highlight={stats.currentStreak > 0}
      />
      <StatCard
        icon={<CheckCircle className="h-5 w-5 text-flexoki-green-600 dark:text-flexoki-green-400" />}
        value={`${stats.submittedWeeks}/${stats.totalWeeks}`}
        label="weeks submitted"
      />
      <StatCard
        icon={<Target className="h-5 w-5 text-flexoki-cyan-600 dark:text-flexoki-cyan-400" />}
        value={stats.totalGoalsCompleted}
        label="goals completed"
      />
      <StatCard
        icon={<Star className="h-5 w-5 text-flexoki-purple-600 dark:text-flexoki-purple-400" />}
        value={stats.averageSquadRating !== null ? `${stats.averageSquadRating}/7` : "—"}
        label="avg squad rating"
      />
    </div>
  )
}

function StatCard({
  icon,
  value,
  label,
  highlight = false,
}: {
  icon: React.ReactNode
  value: number | string
  label: string
  highlight?: boolean
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-2">
        {icon}
        <span
          className={`text-2xl font-bold ${highlight ? "text-primary" : ""}`}
        >
          {value}
        </span>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{label}</p>
    </div>
  )
}
