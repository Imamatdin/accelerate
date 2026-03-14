"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function PulsePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [count, setCount] = useState(0)
  const beatRef = useRef(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let animId: number
    let x = 0
    const points: number[] = []
    const width = window.innerWidth
    const height = window.innerHeight
    canvas.width = width
    canvas.height = height

    const midY = height / 2

    // Simulated beats at random intervals
    const beatInterval = setInterval(() => {
      beatRef.current = true
      setCount((c) => c + 1)
    }, 2000 + Math.random() * 6000)

    const draw = () => {
      // Add new point
      if (beatRef.current) {
        // Heartbeat spike
        points.push(midY - 40)
        points.push(midY + 80)
        points.push(midY - 120)
        points.push(midY + 60)
        points.push(midY - 20)
        points.push(midY)
        beatRef.current = false
      } else {
        points.push(midY)
      }

      // Trim old points
      const maxPoints = width + 100
      if (points.length > maxPoints) {
        points.splice(0, points.length - maxPoints)
      }

      // Clear
      ctx.fillStyle = "#1C1B1A"
      ctx.fillRect(0, 0, width, height)

      // Draw line
      if (points.length > 1) {
        ctx.beginPath()
        ctx.strokeStyle = "#3AA99F"
        ctx.lineWidth = 2
        ctx.shadowColor = "rgba(58, 169, 159, 0.5)"
        ctx.shadowBlur = 8

        const startX = width - points.length
        ctx.moveTo(startX, points[0])
        for (let i = 1; i < points.length; i++) {
          ctx.lineTo(startX + i, points[i])
        }
        ctx.stroke()
        ctx.shadowBlur = 0
      }

      x++
      animId = requestAnimationFrame(draw)
    }

    draw()

    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    window.addEventListener("resize", handleResize)

    return () => {
      cancelAnimationFrame(animId)
      clearInterval(beatInterval)
      window.removeEventListener("resize", handleResize)
    }
  }, [])

  return (
    <div className="fixed inset-0 z-[200] bg-flexoki-base-950">
      <canvas ref={canvasRef} className="absolute inset-0" />

      <Link
        href="/dashboard"
        className="absolute left-4 top-4 z-10 flex items-center gap-1 text-sm text-flexoki-base-400 transition-colors hover:text-flexoki-base-200"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back
      </Link>

      <div className="absolute bottom-4 right-4 z-10 text-xs text-flexoki-base-500">
        {count} heartbeat{count !== 1 ? "s" : ""} &middot; simulated
      </div>
    </div>
  )
}
