"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import { ChevronDown, ChevronRight } from "lucide-react"

const TiptapEditor = dynamic(
  () =>
    import("@/components/editor/tiptap-editor").then((mod) => mod.TiptapEditor),
  { ssr: false }
)

interface PreviousWeekPanelProps {
  previousEntry: {
    monthly_goals: unknown[]
    plans_next_week: unknown | null
    accomplishments_this_week: unknown | null
  } | null
  previousWeekNumber: number
}

export function PreviousWeekPanel({
  previousEntry,
  previousWeekNumber,
}: PreviousWeekPanelProps) {
  const [expanded, setExpanded] = useState(false)

  if (!previousEntry) return null

  const hasPlans = previousEntry.plans_next_week !== null
  const hasGoals =
    Array.isArray(previousEntry.monthly_goals) &&
    previousEntry.monthly_goals.length > 0

  if (!hasPlans && !hasGoals) return null

  return (
    <div className="rounded-xl border border-border bg-muted/30 dark:bg-muted/20">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium transition-colors hover:bg-muted/50"
      >
        <div className="flex items-center gap-2">
          <div className="h-full w-0.5 rounded-full bg-primary" />
          <span>Last Week&apos;s Plans &amp; Goals</span>
          <span className="text-xs text-muted-foreground">
            (Week {previousWeekNumber})
          </span>
        </div>
        {expanded ? (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        )}
      </button>

      {expanded && (
        <div className="space-y-4 border-t border-border px-4 py-4">
          {hasPlans && (
            <div>
              <p className="mb-2 text-xs font-medium uppercase text-muted-foreground">
                Plans from last week
              </p>
              <div className="text-sm">
                <TiptapEditor
                  content={previousEntry.plans_next_week}
                  onChange={() => {}}
                  editable={false}
                />
              </div>
            </div>
          )}

          {hasGoals && (
            <div>
              <p className="mb-2 text-xs font-medium uppercase text-muted-foreground">
                Monthly Goals
              </p>
              <ul className="space-y-1">
                {(
                  previousEntry.monthly_goals as {
                    text: string
                    completed: boolean
                  }[]
                ).map((goal, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={goal.completed}
                      disabled
                      className="h-3.5 w-3.5 accent-primary"
                    />
                    <span
                      className={
                        goal.completed
                          ? "text-muted-foreground line-through"
                          : ""
                      }
                    >
                      {goal.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
