"use client"

import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Placeholder from "@tiptap/extension-placeholder"
import TaskList from "@tiptap/extension-task-list"
import TaskItem from "@tiptap/extension-task-item"
import LinkExtension from "@tiptap/extension-link"
import Heading from "@tiptap/extension-heading"
import BulletList from "@tiptap/extension-bullet-list"
import OrderedList from "@tiptap/extension-ordered-list"
import Blockquote from "@tiptap/extension-blockquote"
import CodeBlock from "@tiptap/extension-code-block"
import HorizontalRule from "@tiptap/extension-horizontal-rule"
import UnderlineExtension from "@tiptap/extension-underline"
import { cn } from "@/lib/utils"
import { BubbleMenuBar } from "./bubble-menu-bar"
import { MobileToolbar } from "./mobile-toolbar"
import { SlashCommands } from "./slash-commands"
import "./editor-styles.css"

export interface TiptapEditorProps {
  content: unknown
  onChange: (content: unknown) => void
  placeholder?: string
  editable?: boolean
  minimal?: boolean
  className?: string
}

export function TiptapEditor({
  content,
  onChange,
  placeholder = "Start typing...",
  editable = true,
  minimal = false,
  className,
}: TiptapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        bulletList: false,
        orderedList: false,
        blockquote: false,
        codeBlock: false,
        horizontalRule: false,
      }),
      Heading.configure({ levels: [1, 2, 3] }),
      BulletList,
      OrderedList,
      TaskList,
      TaskItem.configure({ nested: true }),
      Blockquote,
      CodeBlock,
      HorizontalRule,
      LinkExtension.configure({ openOnClick: false, autolink: true }),
      UnderlineExtension,
      Placeholder.configure({ placeholder }),
      ...(editable ? [SlashCommands] : []),
    ],
    content: content as Record<string, unknown> | null,
    editable,
    editorProps: {
      attributes: {
        class: cn("tiptap-editor", minimal && "minimal"),
      },
    },
    onUpdate: ({ editor: e }) => {
      onChange(e.getJSON())
    },
    immediatelyRender: false,
  })

  if (!editor) return null

  return (
    <div className={cn("editor-wrapper relative", className)}>
      {editable && <BubbleMenuBar editor={editor} />}
      <EditorContent editor={editor} />
      {editable && <MobileToolbar editor={editor} />}
    </div>
  )
}
