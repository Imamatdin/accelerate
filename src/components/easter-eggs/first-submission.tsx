"use client"

import { useEffect, useState } from "react"
import confetti from "canvas-confetti"

interface FirstSubmissionProps {
  justSubmitted: boolean
  totalSubmissions: number
}

export function FirstSubmission({
  justSubmitted,
  totalSubmissions,
}: FirstSubmissionProps) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (!justSubmitted || totalSubmissions !== 1) return

    confetti({
      particleCount: 100,
      spread: 80,
      origin: { x: 0.5, y: 0.5 },
    })

    setShow(true)
    setTimeout(() => setShow(false), 3000)
  }, [justSubmitted, totalSubmissions])

  if (!show) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
      <div className="animate-in fade-in zoom-in-95 duration-500 rounded-xl border border-border bg-card/90 px-6 py-4 shadow-lg backdrop-blur-sm">
        <p className="text-lg font-medium text-foreground">
          Your first submission! Welcome to Pulse.
        </p>
      </div>
    </div>
  )
}
