"use client"

import { useEffect, useState } from "react"
import {
  Heading1,
  Heading2,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Bold,
  Italic,
  Minus,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { Editor } from "@tiptap/react"

interface MobileToolbarProps {
  editor: Editor
}

const buttons = [
  {
    icon: Heading1,
    label: "Heading 1",
    action: (e: Editor) => e.chain().focus().toggleHeading({ level: 1 }).run(),
    isActive: (e: Editor) => e.isActive("heading", { level: 1 }),
  },
  {
    icon: Heading2,
    label: "Heading 2",
    action: (e: Editor) => e.chain().focus().toggleHeading({ level: 2 }).run(),
    isActive: (e: Editor) => e.isActive("heading", { level: 2 }),
  },
  {
    icon: List,
    label: "Bullet List",
    action: (e: Editor) => e.chain().focus().toggleBulletList().run(),
    isActive: (e: Editor) => e.isActive("bulletList"),
  },
  {
    icon: ListOrdered,
    label: "Ordered List",
    action: (e: Editor) => e.chain().focus().toggleOrderedList().run(),
    isActive: (e: Editor) => e.isActive("orderedList"),
  },
  {
    icon: CheckSquare,
    label: "Task List",
    action: (e: Editor) => e.chain().focus().toggleTaskList().run(),
    isActive: (e: Editor) => e.isActive("taskList"),
  },
  {
    icon: Quote,
    label: "Blockquote",
    action: (e: Editor) => e.chain().focus().toggleBlockquote().run(),
    isActive: (e: Editor) => e.isActive("blockquote"),
  },
  {
    icon: Bold,
    label: "Bold",
    action: (e: Editor) => e.chain().focus().toggleBold().run(),
    isActive: (e: Editor) => e.isActive("bold"),
  },
  {
    icon: Italic,
    label: "Italic",
    action: (e: Editor) => e.chain().focus().toggleItalic().run(),
    isActive: (e: Editor) => e.isActive("italic"),
  },
  {
    icon: Minus,
    label: "Divider",
    action: (e: Editor) => e.chain().focus().setHorizontalRule().run(),
    isActive: () => false,
  },
]

export function MobileToolbar({ editor }: MobileToolbarProps) {
  const [isMobile, setIsMobile] = useState(false)
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    const check = () =>
      setIsMobile(
        window.matchMedia("(max-width: 768px)").matches ||
          "ontouchstart" in window
      )
    check()
    window.addEventListener("resize", check)
    return () => window.removeEventListener("resize", check)
  }, [])

  useEffect(() => {
    const onFocus = () => setFocused(true)
    const onBlur = () => setFocused(false)

    editor.on("focus", onFocus)
    editor.on("blur", onBlur)
    return () => {
      editor.off("focus", onFocus)
      editor.off("blur", onBlur)
    }
  }, [editor])

  if (!isMobile || !focused) return null

  return (
    <div className="flex items-center gap-0.5 overflow-x-auto border-t border-border bg-card/90 px-2 py-1 backdrop-blur-sm">
      {buttons.map((btn) => {
        const Icon = btn.icon
        const active = btn.isActive(editor)
        return (
          <button
            key={btn.label}
            type="button"
            aria-label={btn.label}
            onMouseDown={(e) => {
              e.preventDefault()
              btn.action(editor)
            }}
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-md transition-colors",
              active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted"
            )}
          >
            <Icon className="h-4 w-4" />
          </button>
        )
      })}
    </div>
  )
}
