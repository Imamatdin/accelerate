"use client"

import { useState } from "react"
import { ArrowUp, ArrowDown, Minus, Copy, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { WeeklyDigest } from "@/lib/actions/director"

interface WeeklyDigestCardProps {
  digest: WeeklyDigest
  weekNumber: number
  dateRange: string
}

function TrendArrow({
  current,
  previous,
}: {
  current: number
  previous: number | null
}) {
  if (previous === null) return null
  if (current > previous)
    return (
      <span className="inline-flex items-center gap-0.5 text-[10px] text-flexoki-green-600 dark:text-flexoki-green-400">
        <ArrowUp className="h-3 w-3" />
        from {previous}
        {typeof previous === "number" && previous <= 100 ? "%" : ""} last week
      </span>
    )
  if (current < previous)
    return (
      <span className="inline-flex items-center gap-0.5 text-[10px] text-flexoki-red-600 dark:text-flexoki-red-400">
        <ArrowDown className="h-3 w-3" />
        from {previous}
        {typeof previous === "number" && previous <= 100 ? "%" : ""} last week
      </span>
    )
  return (
    <span className="inline-flex items-center gap-0.5 text-[10px] text-muted-foreground">
      <Minus className="h-3 w-3" />
      same as last week
    </span>
  )
}

export function WeeklyDigestCard({
  digest,
  weekNumber,
  dateRange,
}: WeeklyDigestCardProps) {
  const [copied, setCopied] = useState(false)

  const copyDigest = () => {
    const text = [
      `Pulse — Week ${weekNumber} (${dateRange})`,
      "",
      `Submissions: ${digest.submissionRate.count} / ${digest.submissionRate.total} (${digest.submissionRate.pct}%)`,
      `Attendance: ${digest.attendanceRate.count} / ${digest.attendanceRate.total} (${digest.attendanceRate.pct}%)`,
      digest.averageSquadRating !== null
        ? `Avg Squad Rating: ${digest.averageSquadRating} / 7`
        : "Avg Squad Rating: —",
      digest.consecutiveMissCount > 0
        ? `Needs Attention: ${digest.consecutiveMissCount} students with 2+ missed weeks`
        : "No attention signals",
      "",
      digest.mostActiveStudents.length > 0
        ? `Top Contributors: ${digest.mostActiveStudents.map((s) => s.name).join(", ")}`
        : "",
    ]
      .filter(Boolean)
      .join("\n")

    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-medium uppercase text-muted-foreground">
          This Week at a Glance — Week {weekNumber} ({dateRange})
        </h3>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-xs"
          onClick={copyDigest}
        >
          {copied ? (
            <>
              <Check className="mr-1 h-3 w-3" />
              Copied
            </>
          ) : (
            <>
              <Copy className="mr-1 h-3 w-3" />
              Copy Digest
            </>
          )}
        </Button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4">
        <div>
          <p className="text-xs text-muted-foreground">Submissions</p>
          <p className="mt-0.5 text-lg font-bold tabular-nums">
            {digest.submissionRate.count} / {digest.submissionRate.total}{" "}
            <span className="text-sm font-normal text-muted-foreground">
              ({digest.submissionRate.pct}%)
            </span>
          </p>
          <TrendArrow
            current={digest.submissionRate.pct}
            previous={digest.previousWeekRate}
          />
        </div>

        <div>
          <p className="text-xs text-muted-foreground">Attendance</p>
          <p className="mt-0.5 text-lg font-bold tabular-nums">
            {digest.attendanceRate.count} / {digest.attendanceRate.total}{" "}
            <span className="text-sm font-normal text-muted-foreground">
              ({digest.attendanceRate.pct}%)
            </span>
          </p>
        </div>

        <div>
          <p className="text-xs text-muted-foreground">Avg Squad Rating</p>
          <p className="mt-0.5 text-lg font-bold tabular-nums">
            {digest.averageSquadRating !== null ? (
              <>
                {digest.averageSquadRating}{" "}
                <span className="text-sm font-normal text-muted-foreground">
                  / 7
                </span>
              </>
            ) : (
              <span className="text-muted-foreground">—</span>
            )}
          </p>
          {digest.averageSquadRating !== null && (
            <TrendArrow
              current={digest.averageSquadRating}
              previous={digest.previousAvgRating}
            />
          )}
        </div>

        <div>
          <p className="text-xs text-muted-foreground">Needs Attention</p>
          <p className="mt-0.5 text-lg font-bold tabular-nums">
            {digest.consecutiveMissCount}
          </p>
          <span className="text-[10px] text-muted-foreground">
            students with 2+ missed weeks
          </span>
        </div>
      </div>

      {digest.mostActiveStudents.length > 0 && (
        <div className="mt-3 border-t border-border pt-3">
          <p className="text-xs text-muted-foreground">
            Top Contributors:{" "}
            <span className="font-medium text-foreground">
              {digest.mostActiveStudents
                .map((s) => `${s.name} (${s.completion}/8)`)
                .join(", ")}
            </span>
          </p>
        </div>
      )}
    </div>
  )
}
