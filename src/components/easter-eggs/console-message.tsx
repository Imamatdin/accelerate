"use client"

import { useEffect } from "react"

export function ConsoleMessage() {
  useEffect(() => {
    console.log(
      "%c\u2726 Pulse \u2014 Built by builders, for builders.\n%cIf you're reading this, you're our kind of person.\n%cpulse.tks.world",
      "font-size: 20px; font-weight: bold; color: #24837B;",
      "font-size: 14px; color: #878580;",
      "font-size: 12px; color: #4385BE; text-decoration: underline;"
    )
  }, [])

  return null
}
