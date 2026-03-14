"use client"

import dynamic from "next/dynamic"
import type { TiptapEditorProps } from "./tiptap-editor"

const TiptapEditor = dynamic(
  () => import("./tiptap-editor").then((mod) => mod.TiptapEditor),
  { ssr: false }
)

interface EditorFieldProps {
  label: string
  content: unknown
  onChange: (content: unknown) => void
  placeholder?: string
  minimal?: boolean
  description?: string
}

export function EditorField({
  label,
  content,
  onChange,
  placeholder,
  minimal = false,
  description,
}: EditorFieldProps) {
  return (
    <div className="space-y-1.5">
      <div>
        <label className="text-sm font-medium leading-none">{label}</label>
        {description && (
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="rounded-lg border border-input p-3 transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
        <TiptapEditor
          content={content}
          onChange={onChange}
          placeholder={placeholder}
          minimal={minimal}
          editable
        />
      </div>
    </div>
  )
}
