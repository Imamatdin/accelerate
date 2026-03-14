"use client"

import { useState } from "react"
import { Download } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { WeekSelector } from "@/components/tracker/week-selector"
import { AttentionSignals } from "./attention-signals"
import { WeeklyDigestCard } from "./weekly-digest"
import { StatsRow } from "./stats-row"
import { SubmissionBar } from "./submission-bar"
import { StudentTable } from "./student-table"
import { SquadHealthView } from "./squad-health-view"
import { StudentDetailPanel } from "./student-detail-panel"
import { WeeklyTrend } from "./weekly-trend"
import type { WeeklyCycle } from "@/lib/types/database"
import type {
  StudentOverview,
  CohortStats,
  WeekTrend as WeekTrendType,
  AttentionSignal,
  WeeklyDigest,
  SquadHealth,
} from "@/lib/actions/director"

type ViewTab = "students" | "squads"

interface CohortDashboardProps {
  students: StudentOverview[]
  stats: CohortStats
  trend: WeekTrendType[]
  weeks: WeeklyCycle[]
  currentWeekId: string
  activeWeekId: string | null
  signals: AttentionSignal[]
  digest: WeeklyDigest
  squadHealth: SquadHealth[]
  weekNumber: number
  dateRange: string
}

export function CohortDashboard({
  students,
  stats,
  trend,
  weeks,
  currentWeekId,
  activeWeekId,
  signals,
  digest,
  squadHealth,
  weekNumber,
  dateRange,
}: CohortDashboardProps) {
  const [viewingUserId, setViewingUserId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<ViewTab>("students")

  const handleExport = () => {
    toast.info("CSV downloading...")
    window.open(`/api/export?weekId=${currentWeekId}`, "_blank")
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Cohort Overview
          </h1>
          <div className="mt-2">
            <WeekSelector
              weeks={weeks}
              currentWeekId={currentWeekId}
              activeWeekId={activeWeekId}
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-flexoki-green-600/10 px-3 py-1 text-sm font-medium text-flexoki-green-600 dark:bg-flexoki-green-400/10 dark:text-flexoki-green-400">
            {stats.submitted}/{stats.totalStudents} submitted
          </span>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="mr-1.5 h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Attention Signals */}
      <AttentionSignals
        signals={signals}
        onViewStudent={(userId) => setViewingUserId(userId)}
      />

      {/* Weekly Digest */}
      <WeeklyDigestCard
        digest={digest}
        weekNumber={weekNumber}
        dateRange={dateRange}
      />

      {/* Stats */}
      <StatsRow stats={stats} />

      {/* Submission Bar */}
      <SubmissionBar stats={stats} />

      {/* View Toggle */}
      <div className="flex items-center gap-1 border-b border-border">
        <button
          type="button"
          onClick={() => setActiveTab("students")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "students"
              ? "border-b-2 border-primary text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Students
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("squads")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "squads"
              ? "border-b-2 border-primary text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Squads
        </button>
      </div>

      {/* Content */}
      {activeTab === "students" ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_240px]">
          <div>
            {students.length === 0 ? (
              <div className="rounded-xl border border-border p-8 text-center">
                <p className="text-muted-foreground">
                  No students in the cohort yet. They&apos;ll appear here once
                  they create their accounts.
                </p>
              </div>
            ) : (
              <StudentTable
                students={students}
                onViewStudent={(userId) => setViewingUserId(userId)}
              />
            )}
          </div>
          <div className="hidden lg:block">
            <WeeklyTrend trend={trend} totalStudents={stats.totalStudents} />
          </div>
        </div>
      ) : (
        <SquadHealthView squads={squadHealth} />
      )}

      {/* Detail Panel */}
      {viewingUserId && (
        <StudentDetailPanel
          userId={viewingUserId}
          weekId={currentWeekId}
          onClose={() => setViewingUserId(null)}
        />
      )}
    </div>
  )
}
