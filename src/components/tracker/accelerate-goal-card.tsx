"use client"

import { useState, useRef, useEffect } from "react"
import { Pencil, Target } from "lucide-react"

interface AccelerateGoalCardProps {
  goal: string | null
  onSave: (goal: string) => void
}

export function AccelerateGoalCard({ goal, onSave }: AccelerateGoalCardProps) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(goal ?? "")
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (editing && textareaRef.current) {
      textareaRef.current.focus()
      textareaRef.current.selectionStart = textareaRef.current.value.length
    }
  }, [editing])

  const handleSave = () => {
    setEditing(false)
    if (value !== (goal ?? "")) {
      onSave(value)
    }
  }

  return (
    <div className="rounded-xl border border-border bg-primary/5 p-5">
      <div className="flex items-start gap-3">
        <Target className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div className="flex-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">
            Accelerate Goal
          </p>
          {editing ? (
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onBlur={handleSave}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  handleSave()
                }
              }}
              rows={2}
              className="mt-1 w-full resize-none bg-transparent text-base outline-none placeholder:text-muted-foreground"
              placeholder="What's your big goal?"
            />
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="group mt-1 flex w-full items-start gap-2 text-left"
            >
              <span className={`text-base ${goal ? "" : "text-muted-foreground"}`}>
                {goal || "Set your accelerate goal..."}
              </span>
              <Pencil className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
