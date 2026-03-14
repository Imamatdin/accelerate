"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import {
  PenSquare,
  Users,
  User,
  LayoutGrid,
  Calendar,
  UsersRound,
  Moon,
  Sun,
  Download,
  Search,
} from "lucide-react"

type Command = {
  id: string
  label: string
  icon: React.ReactNode
  action: () => void
  keywords?: string
  directorOnly?: boolean
}

interface CommandPaletteProps {
  isDirector: boolean
  currentWeekId?: string | null
}

export function CommandPalette({
  isDirector,
  currentWeekId,
}: CommandPaletteProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const { theme, setTheme } = useTheme()

  const commands: Command[] = [
    {
      id: "my-week",
      label: "Go to My Week",
      icon: <PenSquare className="h-4 w-4" />,
      action: () => router.push("/dashboard"),
      keywords: "tracker home",
    },
    {
      id: "community",
      label: "Go to Community",
      icon: <Users className="h-4 w-4" />,
      action: () => router.push("/dashboard/community"),
      keywords: "feed students",
    },
    {
      id: "profile",
      label: "Go to My Profile",
      icon: <User className="h-4 w-4" />,
      action: () => router.push("/dashboard/profile"),
    },
    {
      id: "cohort",
      label: "Go to Cohort Overview",
      icon: <LayoutGrid className="h-4 w-4" />,
      action: () => router.push("/dashboard/cohort"),
      directorOnly: true,
    },
    {
      id: "weeks",
      label: "Go to Manage Weeks",
      icon: <Calendar className="h-4 w-4" />,
      action: () => router.push("/dashboard/weeks"),
      directorOnly: true,
    },
    {
      id: "squads",
      label: "Go to Manage Squads",
      icon: <UsersRound className="h-4 w-4" />,
      action: () => router.push("/dashboard/squads"),
      directorOnly: true,
    },
    {
      id: "theme",
      label: "Toggle Dark Mode",
      icon:
        theme === "dark" ? (
          <Sun className="h-4 w-4" />
        ) : (
          <Moon className="h-4 w-4" />
        ),
      action: () => setTheme(theme === "dark" ? "light" : "dark"),
      keywords: "light dark theme",
    },
    {
      id: "export",
      label: "Export CSV",
      icon: <Download className="h-4 w-4" />,
      action: () => {
        if (currentWeekId) {
          window.open(`/api/export?weekId=${currentWeekId}`, "_blank")
        }
      },
      directorOnly: true,
    },
    {
      id: "search",
      label: "Search students...",
      icon: <Search className="h-4 w-4" />,
      action: () => router.push("/dashboard/community"),
      keywords: "find student",
    },
  ]

  const filtered = commands.filter((cmd) => {
    if (cmd.directorOnly && !isDirector) return false
    if (!query.trim()) return true
    const q = query.toLowerCase()
    return (
      cmd.label.toLowerCase().includes(q) ||
      (cmd.keywords?.toLowerCase().includes(q) ?? false)
    )
  })

  const execute = useCallback(
    (cmd: Command) => {
      setOpen(false)
      setQuery("")
      cmd.action()
    },
    []
  )

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setOpen((prev) => !prev)
        setQuery("")
        setSelected(0)
      }
      if (e.key === "Escape" && open) {
        setOpen(false)
      }
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [open])

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  useEffect(() => {
    setSelected(0)
  }, [query])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setSelected((s) => Math.min(s + 1, filtered.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setSelected((s) => Math.max(s - 1, 0))
    } else if (e.key === "Enter" && filtered[selected]) {
      e.preventDefault()
      execute(filtered[selected])
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center pt-[20vh]">
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-xs"
        onClick={() => setOpen(false)}
      />
      <div className="relative z-10 w-full max-w-lg animate-in fade-in zoom-in-95 duration-150 rounded-xl border border-border bg-card shadow-2xl">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a command..."
          className="w-full border-b border-border bg-transparent px-4 py-3 text-base outline-none placeholder:text-muted-foreground"
        />
        <div className="max-h-72 overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <p className="px-3 py-4 text-center text-sm text-muted-foreground">
              No commands found
            </p>
          ) : (
            filtered.map((cmd, i) => (
              <button
                key={cmd.id}
                type="button"
                onClick={() => execute(cmd)}
                onMouseEnter={() => setSelected(i)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                  i === selected
                    ? "bg-primary/10 text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {cmd.icon}
                <span className="font-medium">{cmd.label}</span>
                {cmd.id === "theme" && (
                  <span className="ml-auto text-xs text-muted-foreground">
                    Currently: {theme}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
        <div className="border-t border-border px-4 py-2">
          <p className="text-[10px] text-muted-foreground">
            <kbd className="rounded border border-border bg-muted px-1 py-0.5 font-mono text-[10px]">
              ↑↓
            </kbd>{" "}
            navigate{" "}
            <kbd className="rounded border border-border bg-muted px-1 py-0.5 font-mono text-[10px]">
              ↵
            </kbd>{" "}
            select{" "}
            <kbd className="rounded border border-border bg-muted px-1 py-0.5 font-mono text-[10px]">
              esc
            </kbd>{" "}
            close
          </p>
        </div>
      </div>
    </div>
  )
}
