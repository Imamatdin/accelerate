"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import { ChevronDown, ChevronRight } from "lucide-react"
import { countTasks } from "@/lib/utils/count-tasks"
import type { TrackerEntry, WeeklyCycle } from "@/lib/types/database"

const TiptapEditor = dynamic(
  () =>
    import("@/components/editor/tiptap-editor").then((mod) => mod.TiptapEditor),
  { ssr: false }
)

interface WeekTimelineProps {
  entries: (TrackerEntry & { week: WeeklyCycle })[]
  isOwnProfile: boolean
}

function formatRange(start: string, end: string) {
  const s = new Date(start + "T00:00:00")
  const e = new Date(end + "T00:00:00")
  const fmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  })
  return `${fmt.format(s)} – ${fmt.format(e)}`
}

function ReadOnlyField({
  title,
  content,
}: {
  title: string
  content: unknown | null
}) {
  if (!content) return null
  return (
    <div>
      <h4 className="text-sm font-medium text-muted-foreground">{title}</h4>
      <div className="mt-1">
        <TiptapEditor content={content} onChange={() => {}} editable={false} />
      </div>
    </div>
  )
}

export function WeekTimeline({ entries, isOwnProfile }: WeekTimelineProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)

  if (entries.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        No tracker entries yet.
      </p>
    )
  }

  return (
    <div className="space-y-2">
      {entries.map((entry) => {
        const isExpanded = expandedId === entry.id
        const tasks = countTasks(entry.plans_next_week)
        const goals = (entry.monthly_goals ?? []) as {
          text: string
          completed: boolean
        }[]
        const goalsWithText = goals.filter((g) => g.text.trim())

        return (
          <div
            key={entry.id}
            className="rounded-xl border border-border overflow-hidden"
          >
            <button
              type="button"
              onClick={() =>
                setExpandedId(isExpanded ? null : entry.id)
              }
              className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50"
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
              ) : (
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              )}
              <div className="flex-1 min-w-0">
                <span className="text-sm font-medium">
                  Week {entry.week.week_number}
                </span>
                <span className="ml-2 text-xs text-muted-foreground">
                  {formatRange(entry.week.start_date, entry.week.end_date)}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {tasks.total > 0 && (
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                    {tasks.checked}/{tasks.total} tasks
                  </span>
                )}
                {entry.submitted_at ? (
                  <span className="rounded-full bg-flexoki-green-600/10 px-2 py-0.5 text-[10px] font-medium text-flexoki-green-600 dark:bg-flexoki-green-400/10 dark:text-flexoki-green-400">
                    Submitted
                  </span>
                ) : (
                  <span className="rounded-full bg-flexoki-yellow-600/10 px-2 py-0.5 text-[10px] font-medium text-flexoki-yellow-600 dark:bg-flexoki-yellow-400/10 dark:text-flexoki-yellow-400">
                    In Progress
                  </span>
                )}
              </div>
            </button>

            {isExpanded && (
              <div className="space-y-4 border-t border-border px-5 py-4">
                {goalsWithText.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground">
                      Monthly Goals
                    </h4>
                    <ul className="mt-1 space-y-1">
                      {goalsWithText.map((g, i) => (
                        <li
                          key={i}
                          className="flex items-center gap-2 text-sm"
                        >
                          <input
                            type="checkbox"
                            checked={g.completed}
                            disabled
                            className="h-3.5 w-3.5 accent-primary"
                          />
                          <span
                            className={
                              g.completed
                                ? "text-muted-foreground line-through"
                                : ""
                            }
                          >
                            {g.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <ReadOnlyField
                  title="Accomplishments"
                  content={entry.accomplishments_this_week}
                />
                <ReadOnlyField
                  title="Plans for Next Week"
                  content={entry.plans_next_week}
                />

                {entry.squad_sync_rating != null && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground">
                      Squad Sync — {entry.squad_sync_rating}/7
                    </h4>
                    {entry.meeting_takeaways_squad != null && (
                      <div className="mt-1">
                        <TiptapEditor
                          content={entry.meeting_takeaways_squad}
                          onChange={() => {}}
                          editable={false}
                        />
                      </div>
                    )}
                  </div>
                )}

                <ReadOnlyField
                  title="External Meeting Takeaways"
                  content={entry.meeting_takeaways_external}
                />

                {/* Reflections: show own always, others only if public */}
                {isOwnProfile || !entry.reflection_is_private ? (
                  <>
                    <ReadOnlyField
                      title="Self Reflection"
                      content={entry.self_reflection}
                    />
                    <ReadOnlyField
                      title="Mindset of the Week"
                      content={entry.mindset_reflection}
                    />
                  </>
                ) : (
                  entry.self_reflection != null && (
                    <p className="text-sm italic text-muted-foreground">
                      Reflections are private
                    </p>
                  )
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
