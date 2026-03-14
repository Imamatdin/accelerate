"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import type { Editor } from "@tiptap/react"
import tippy, { type Instance } from "tippy.js"
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code,
  Link,
} from "lucide-react"

interface BubbleMenuBarProps {
  editor: Editor
}

function ToolbarButton({
  onClick,
  isActive,
  children,
  title,
}: {
  onClick: () => void
  isActive: boolean
  children: React.ReactNode
  title: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`inline-flex h-7 w-7 items-center justify-center rounded transition-colors ${
        isActive
          ? "bg-primary text-primary-foreground"
          : "text-foreground hover:bg-muted"
      }`}
    >
      {children}
    </button>
  )
}

export function BubbleMenuBar({ editor }: BubbleMenuBarProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  const tippyRef = useRef<Instance | null>(null)
  const [, forceUpdate] = useState(0)

  useEffect(() => {
    if (!menuRef.current) return

    tippyRef.current = tippy(document.body, {
      getReferenceClientRect: () => new DOMRect(),
      appendTo: () => document.body,
      content: menuRef.current,
      interactive: true,
      trigger: "manual",
      placement: "top",
      arrow: false,
      offset: [0, 8],
    })

    return () => {
      tippyRef.current?.destroy()
    }
  }, [])

  const handleSelectionUpdate = useCallback(() => {
    const { selection } = editor.state
    const { empty } = selection

    if (empty) {
      tippyRef.current?.hide()
      return
    }

    const { view } = editor
    const { from, to } = selection

    tippyRef.current?.setProps({
      getReferenceClientRect: () => {
        const start = view.coordsAtPos(from)
        const end = view.coordsAtPos(to)
        return new DOMRect(
          start.left,
          start.top,
          end.right - start.left,
          end.bottom - start.top
        )
      },
    })
    tippyRef.current?.show()
    forceUpdate((n) => n + 1)
  }, [editor])

  useEffect(() => {
    editor.on("selectionUpdate", handleSelectionUpdate)
    editor.on("blur", () => {
      // Small delay so clicks on the menu itself still register
      setTimeout(() => {
        if (!menuRef.current?.contains(document.activeElement)) {
          tippyRef.current?.hide()
        }
      }, 150)
    })

    return () => {
      editor.off("selectionUpdate", handleSelectionUpdate)
    }
  }, [editor, handleSelectionUpdate])

  const setLink = useCallback(() => {
    const previousUrl = editor.getAttributes("link").href
    const url = window.prompt("Enter URL", previousUrl || "https://")
    if (url === null) return
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run()
  }, [editor])

  return (
    <div
      ref={menuRef}
      className="flex items-center gap-0.5 rounded-lg border border-border bg-card p-1 shadow-md"
      onMouseDown={(e) => e.preventDefault()}
    >
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBold().run()}
        isActive={editor.isActive("bold")}
        title="Bold"
      >
        <Bold className="h-3.5 w-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleItalic().run()}
        isActive={editor.isActive("italic")}
        title="Italic"
      >
        <Italic className="h-3.5 w-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        isActive={editor.isActive("underline")}
        title="Underline"
      >
        <Underline className="h-3.5 w-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleStrike().run()}
        isActive={editor.isActive("strike")}
        title="Strikethrough"
      >
        <Strikethrough className="h-3.5 w-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleCode().run()}
        isActive={editor.isActive("code")}
        title="Code"
      >
        <Code className="h-3.5 w-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={setLink}
        isActive={editor.isActive("link")}
        title="Link"
      >
        <Link className="h-3.5 w-3.5" />
      </ToolbarButton>
    </div>
  )
}
