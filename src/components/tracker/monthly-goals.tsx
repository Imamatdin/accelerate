"use client"

import { Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Goal {
  text: string
  completed: boolean
}

interface MonthlyGoalsProps {
  goals: Goal[]
  onChange: (goals: Goal[]) => void
}

export function MonthlyGoals({ goals, onChange }: MonthlyGoalsProps) {
  const updateGoal = (index: number, updates: Partial<Goal>) => {
    const updated = goals.map((g, i) =>
      i === index ? { ...g, ...updates } : g
    )
    onChange(updated)
  }

  const addGoal = () => {
    onChange([...goals, { text: "", completed: false }])
  }

  const removeGoal = (index: number) => {
    onChange(goals.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-2">
      {goals.map((goal, index) => (
        <div key={index} className="group flex items-center gap-2">
          <input
            type="checkbox"
            checked={goal.completed}
            onChange={(e) =>
              updateGoal(index, { completed: e.target.checked })
            }
            className="h-4 w-4 shrink-0 cursor-pointer accent-primary"
          />
          <input
            type="text"
            value={goal.text}
            onChange={(e) => updateGoal(index, { text: e.target.value })}
            placeholder="Enter a goal..."
            className={`flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground ${
              goal.completed
                ? "text-muted-foreground line-through"
                : ""
            }`}
          />
          <button
            type="button"
            onClick={() => removeGoal(index)}
            className="shrink-0 rounded p-0.5 text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={addGoal}
        className="mt-1 text-muted-foreground"
      >
        <Plus className="mr-1 h-3.5 w-3.5" />
        Add Goal
      </Button>
    </div>
  )
}
