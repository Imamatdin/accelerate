"use client"

import { useState } from "react"
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Flame,
  ArrowDown,
  Clock,
  TrendingDown,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { AttentionSignal } from "@/lib/actions/director"

const AVATAR_COLORS = [
  "bg-flexoki-cyan-600/15 text-flexoki-cyan-600 dark:bg-flexoki-cyan-400/15 dark:text-flexoki-cyan-400",
  "bg-flexoki-purple-600/15 text-flexoki-purple-600 dark:bg-flexoki-purple-400/15 dark:text-flexoki-purple-400",
  "bg-flexoki-blue-600/15 text-flexoki-blue-600 dark:bg-flexoki-blue-400/15 dark:text-flexoki-blue-400",
  "bg-flexoki-green-600/15 text-flexoki-green-600 dark:bg-flexoki-green-400/15 dark:text-flexoki-green-400",
  "bg-flexoki-orange-600/15 text-flexoki-orange-600 dark:bg-flexoki-orange-400/15 dark:text-flexoki-orange-400",
]

function hashName(name: string): number {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash << 5) - hash + name.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

const signalIcons = {
  consecutive_misses: Flame,
  rating_drop: ArrowDown,
  deadline_risk: Clock,
  declining_engagement: TrendingDown,
}

const signalColors = {
  consecutive_misses:
    "text-flexoki-red-600 dark:text-flexoki-red-400",
  rating_drop:
    "text-flexoki-orange-600 dark:text-flexoki-orange-400",
  deadline_risk:
    "text-flexoki-yellow-600 dark:text-flexoki-yellow-400",
  declining_engagement:
    "text-flexoki-orange-600 dark:text-flexoki-orange-400",
}

interface AttentionSignalsProps {
  signals: AttentionSignal[]
  onViewStudent: (userId: string) => void
}

export function AttentionSignals({
  signals,
  onViewStudent,
}: AttentionSignalsProps) {
  const [expanded, setExpanded] = useState(true)

  if (signals.length === 0) return null

  // Deduplicate by student (show worst signal per student for count)
  const uniqueStudents = new Set(signals.map((s) => s.student.id))

  return (
    <div className="rounded-xl border border-flexoki-orange-600/20 bg-flexoki-orange-600/5 dark:border-flexoki-orange-400/20 dark:bg-flexoki-orange-400/5">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-2 px-5 py-3.5"
      >
        <AlertTriangle className="h-4 w-4 text-flexoki-orange-600 dark:text-flexoki-orange-400" />
        <span className="text-sm font-semibold">
          Needs Attention ({uniqueStudents.size} student
          {uniqueStudents.size !== 1 ? "s" : ""})
        </span>
        <span className="ml-auto">
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          )}
        </span>
      </button>

      {expanded && (
        <div className="border-t border-flexoki-orange-600/10 px-5 pb-4 pt-2 dark:border-flexoki-orange-400/10">
          <div className="space-y-2">
            {signals.map((signal, i) => {
              const Icon = signalIcons[signal.signalType]
              const iconColor = signalColors[signal.signalType]
              const initials = signal.student.full_name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()
                .slice(0, 2)
              const avatarColor =
                AVATAR_COLORS[
                  hashName(signal.student.full_name) % AVATAR_COLORS.length
                ]

              return (
                <button
                  key={`${signal.student.id}-${signal.signalType}-${i}`}
                  type="button"
                  onClick={() => onViewStudent(signal.student.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-background/50 ${
                    signal.severity === "high"
                      ? "border-l-2 border-l-flexoki-red-600 dark:border-l-flexoki-red-400"
                      : "border-l-2 border-l-flexoki-yellow-600 dark:border-l-flexoki-yellow-400"
                  }`}
                >
                  <Avatar className="h-7 w-7 shrink-0">
                    {signal.student.avatar_url && (
                      <AvatarImage
                        src={signal.student.avatar_url}
                        alt={signal.student.full_name}
                      />
                    )}
                    <AvatarFallback
                      className={`text-[9px] font-medium ${avatarColor}`}
                    >
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">
                    {signal.student.full_name}
                  </span>
                  <Icon className={`h-4 w-4 shrink-0 ${iconColor}`} />
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {signal.details}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
