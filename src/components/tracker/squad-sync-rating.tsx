"use client"

import { cn } from "@/lib/utils"

interface SquadSyncRatingProps {
  value: number | null
  onChange: (value: number) => void
}

export function SquadSyncRating({ value, onChange }: SquadSyncRatingProps) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm text-muted-foreground">
        Rate your squad sync (1-7)
      </p>
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-md text-sm font-medium transition-colors duration-150",
              value === n
                ? "bg-primary text-primary-foreground"
                : "border border-input bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  )
}
