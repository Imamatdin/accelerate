"use client"

import { useState, useEffect } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { ArrowRight, CalendarDays } from "lucide-react"
import { countTasks } from "@/lib/utils/count-tasks"
import { Switch } from "@/components/ui/switch"
import { useAutoSave } from "@/hooks/use-auto-save"
import { WeekSelector } from "./week-selector"
import { PreviousWeekPanel } from "./previous-week-panel"
import { MonthlyGoals } from "./monthly-goals"
import { SquadSyncRating } from "./squad-sync-rating"
import { PrivacyToggle } from "./privacy-toggle"
import { SubmitButton } from "./submit-button"
import { SaveIndicator } from "./save-indicator"
import { AccelerateGoalCard } from "./accelerate-goal-card"
import type { TrackerEntry, WeeklyCycle, Profile } from "@/lib/types/database"

const EditorField = dynamic(
  () =>
    import("@/components/editor/editor-field").then((mod) => mod.EditorField),
  { ssr: false }
)

interface WeeklyTrackerFormProps {
  entry: TrackerEntry
  week: WeeklyCycle
  profile: Profile
  allWeeks: WeeklyCycle[]
  activeWeekId: string | null
  previousWeekEntry: {
    monthly_goals: unknown[]
    plans_next_week: unknown | null
    accomplishments_this_week: unknown | null
  } | null
}

function isContentEmpty(content: unknown): boolean {
  if (!content) return true
  if (typeof content !== "object") return true
  const doc = content as { type?: string; content?: { type?: string; content?: unknown[] }[] }
  if (doc.type !== "doc") return true
  if (!doc.content || doc.content.length === 0) return true
  if (
    doc.content.length === 1 &&
    doc.content[0].type === "paragraph" &&
    (!doc.content[0].content || doc.content[0].content.length === 0)
  )
    return true
  return false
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

export function WeeklyTrackerForm({
  entry: initialEntry,
  week,
  profile,
  allWeeks,
  activeWeekId,
  previousWeekEntry,
}: WeeklyTrackerFormProps) {
  const [entry, setEntry] = useState(initialEntry)
  const [accelerateGoal, setAccelerateGoal] = useState(
    profile.accelerate_goal ?? ""
  )

  const { saveField, saveProfile, saveStatus, isDirty, flushAll } = useAutoSave(
    entry.id,
    profile.id
  )

  // Flush saves before navigating away
  useEffect(() => {
    const handleBeforeUnload = () => flushAll()
    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [flushAll])

  // Reset entry when it changes (week navigation)
  useEffect(() => {
    setEntry(initialEntry)
  }, [initialEntry])

  const updateField = (field: string, value: unknown) => {
    setEntry((prev) => ({ ...prev, [field]: value } as TrackerEntry))
    saveField(field, value)
  }

  const isCurrentWeek = week.id === activeWeekId
  const previousWeekNumber = week.week_number - 1

  // Completion count
  const goals = (entry.monthly_goals ?? []) as { text: string; completed: boolean }[]
  const filledSections = [
    goals.some((g) => g.text.trim()),
    !isContentEmpty(entry.accomplishments_this_week),
    !isContentEmpty(entry.plans_next_week),
    entry.squad_sync_rating !== null,
    !isContentEmpty(entry.meeting_takeaways_squad),
    !isContentEmpty(entry.meeting_takeaways_external),
    !isContentEmpty(entry.self_reflection),
    !isContentEmpty(entry.mindset_reflection),
  ].filter(Boolean).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Week</h1>
          <div className="mt-2">
            <WeekSelector
              weeks={allWeeks}
              currentWeekId={week.id}
              activeWeekId={activeWeekId}
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">
            {filledSections}/8 sections
          </span>
          <SaveIndicator status={saveStatus} />
          <SubmitButton
            entryId={entry.id}
            userId={profile.id}
            submittedAt={entry.submitted_at}
            weekNumber={week.week_number}
            isDirty={isDirty}
            onFlush={flushAll}
            onUpdate={(submittedAt) =>
              setEntry((prev) => ({ ...prev, submitted_at: submittedAt } as TrackerEntry))
            }
          />
        </div>
      </div>

      {/* Past week banner */}
      {!isCurrentWeek && activeWeekId && (
        <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-4 py-2.5 text-sm">
          <CalendarDays className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">
            Viewing Week {week.week_number} —{" "}
            {formatRange(week.start_date, week.end_date)}
          </span>
          <Link
            href={`/dashboard?week=${activeWeekId}`}
            className="ml-auto flex items-center gap-1 text-primary hover:underline"
            onClick={flushAll}
          >
            Go to current week
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Attendance */}
      <div className="flex items-center gap-3">
        <Switch
          checked={entry.attended}
          onCheckedChange={(checked) => updateField("attended", checked)}
        />
        <span className="text-sm font-medium">Attended this week</span>
      </div>

      {/* Previous week reference */}
      {isCurrentWeek && (
        <PreviousWeekPanel
          previousEntry={previousWeekEntry}
          previousWeekNumber={previousWeekNumber}
        />
      )}

      {/* Accelerate Goal */}
      <AccelerateGoalCard
        goal={accelerateGoal}
        onSave={(goal) => {
          setAccelerateGoal(goal)
          saveProfile("accelerate_goal", goal)
        }}
      />

      {/* Monthly Goals */}
      <Section
        title="Monthly Goals"
        description="What are you aiming to accomplish this month?"
      >
        <MonthlyGoals
          goals={goals}
          onChange={(goals) => updateField("monthly_goals", goals)}
        />
      </Section>

      {/* Accomplishments */}
      <Section
        title="What I accomplished this week"
        description="Reflect on your progress. What did you get done?"
      >
        <EditorField
          label=""
          content={entry.accomplishments_this_week}
          onChange={(content) =>
            updateField("accomplishments_this_week", content)
          }
          placeholder="Share what you accomplished this week..."
        />
      </Section>

      {/* Plans */}
      <Section
        title="What I will accomplish next week"
        description='Set intentions for the coming week. Type "[ ]" for a task checklist.'
        badge={(() => {
          const t = countTasks(entry.plans_next_week)
          if (t.total === 0) return undefined
          return {
            text: `${t.checked}/${t.total} tasks`,
            done: t.checked === t.total,
          }
        })()}
      >
        <EditorField
          label=""
          content={entry.plans_next_week}
          onChange={(content) => updateField("plans_next_week", content)}
          placeholder="What are your plans for next week?"
        />
      </Section>

      {/* Squad Sync */}
      <Section title="Squad Sync">
        <div className="space-y-4">
          <SquadSyncRating
            value={entry.squad_sync_rating}
            onChange={(value) => updateField("squad_sync_rating", value)}
          />
          <EditorField
            label=""
            content={entry.meeting_takeaways_squad}
            onChange={(content) =>
              updateField("meeting_takeaways_squad", content)
            }
            placeholder="Key takeaways from your squad sync..."
          />
        </div>
      </Section>

      {/* External Meeting Takeaways */}
      <Section
        title="External Meeting Takeaways"
        description="Notes from meetings outside your squad. Include LinkedIn links if relevant."
      >
        <EditorField
          label=""
          content={entry.meeting_takeaways_external}
          onChange={(content) =>
            updateField("meeting_takeaways_external", content)
          }
          placeholder="Meeting notes, insights, connections made..."
        />
      </Section>

      {/* Self Reflection */}
      <Section
        title="Self Reflection"
        description="Honest reflection on your week."
      >
        <EditorField
          label=""
          content={entry.self_reflection}
          onChange={(content) => updateField("self_reflection", content)}
          placeholder="Take a moment to reflect honestly..."
        />
        <div className="mt-3">
          <PrivacyToggle
            isPrivate={entry.reflection_is_private}
            onChange={(isPrivate) =>
              updateField("reflection_is_private", isPrivate)
            }
          />
        </div>
      </Section>

      {/* Mindset */}
      <Section
        title="Mindset of the Week"
        description="What mindset or lesson are you carrying into next week?"
      >
        <EditorField
          label=""
          content={entry.mindset_reflection}
          onChange={(content) => updateField("mindset_reflection", content)}
          placeholder="One key mindset shift or lesson..."
          minimal
        />
      </Section>
    </div>
  )
}

function Section({
  title,
  description,
  badge,
  children,
}: {
  title: string
  description?: string
  badge?: { text: string; done: boolean }
  children: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-border p-6">
      {title && (
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">{title}</h2>
          {badge && (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                badge.done
                  ? "bg-flexoki-green-600/10 text-flexoki-green-600 dark:bg-flexoki-green-400/10 dark:text-flexoki-green-400"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {badge.text}
            </span>
          )}
        </div>
      )}
      {description && (
        <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
      )}
      <div className={title ? "mt-4" : ""}>{children}</div>
    </div>
  )
}
