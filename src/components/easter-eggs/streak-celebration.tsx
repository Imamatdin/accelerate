"use client"

import { useEffect, useState } from "react"
import confetti from "canvas-confetti"

interface StreakCelebrationProps {
  streak: number
}

export function StreakCelebration({ streak }: StreakCelebrationProps) {
  const [showToast, setShowToast] = useState(false)

  useEffect(() => {
    if (streak <= 0 || streak % 5 !== 0) return

    const key = `streak-celebrated-${streak}`
    if (sessionStorage.getItem(key)) return

    sessionStorage.setItem(key, "1")

    confetti({
      particleCount: 40,
      spread: 50,
      origin: { x: 0.5, y: 0.4 },
      colors: ["#D0A215", "#DA702C", "#D14D41"],
    })

    setShowToast(true)
    setTimeout(() => setShowToast(false), 3000)
  }, [streak])

  if (!showToast) return null

  return (
    <div className="fixed top-20 left-1/2 z-[100] -translate-x-1/2 pointer-events-none">
      <div className="animate-in fade-in slide-in-from-top-2 duration-500 rounded-lg border border-border bg-card px-4 py-2 shadow-lg">
        <p className="text-sm font-medium">
          {streak} week streak! <span className="ml-1">&#128293;</span>
        </p>
      </div>
    </div>
  )
}
