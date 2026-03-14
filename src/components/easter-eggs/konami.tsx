"use client"

import { useEffect, useRef, useState } from "react"
import confetti from "canvas-confetti"

const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
]

export function KonamiCode() {
  const indexRef = useRef(0)
  const triggeredRef = useRef(false)
  const [message, setMessage] = useState(false)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (triggeredRef.current) return

      if (e.key === KONAMI[indexRef.current]) {
        indexRef.current++
        if (indexRef.current === KONAMI.length) {
          triggeredRef.current = true
          indexRef.current = 0

          // Fire confetti from both sides
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { x: 0.1, y: 0.6 },
          })
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { x: 0.9, y: 0.6 },
          })

          setMessage(true)
          setTimeout(() => setMessage(false), 3000)
        }
      } else {
        indexRef.current = 0
      }
    }

    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [])

  if (!message) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
      <div className="animate-in fade-in zoom-in-95 duration-500 rounded-xl border border-border bg-card/90 px-6 py-4 shadow-lg backdrop-blur-sm">
        <p className="text-lg font-medium text-foreground">
          You found something. Keep building.
        </p>
      </div>
    </div>
  )
}
