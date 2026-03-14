import { Extension } from "@tiptap/core"
import { ReactRenderer } from "@tiptap/react"
import Suggestion, { type SuggestionOptions } from "@tiptap/suggestion"
import tippy, { type Instance } from "tippy.js"
import type { Editor } from "@tiptap/core"
import {
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Code,
  Minus,
} from "lucide-react"
import { SlashCommandList } from "./slash-command-list"

export interface SlashCommandItem {
  title: string
  icon: React.ComponentType<{ className?: string }>
  command: (editor: Editor) => void
}

const slashCommandItems: SlashCommandItem[] = [
  {
    title: "Heading 1",
    icon: Heading1,
    command: (editor) =>
      editor.chain().focus().toggleHeading({ level: 1 }).run(),
  },
  {
    title: "Heading 2",
    icon: Heading2,
    command: (editor) =>
      editor.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    title: "Heading 3",
    icon: Heading3,
    command: (editor) =>
      editor.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    title: "Bullet List",
    icon: List,
    command: (editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    title: "Numbered List",
    icon: ListOrdered,
    command: (editor) => editor.chain().focus().toggleOrderedList().run(),
  },
  {
    title: "Task List",
    icon: CheckSquare,
    command: (editor) => editor.chain().focus().toggleTaskList().run(),
  },
  {
    title: "Blockquote",
    icon: Quote,
    command: (editor) => editor.chain().focus().toggleBlockquote().run(),
  },
  {
    title: "Code Block",
    icon: Code,
    command: (editor) => editor.chain().focus().toggleCodeBlock().run(),
  },
  {
    title: "Divider",
    icon: Minus,
    command: (editor) => editor.chain().focus().setHorizontalRule().run(),
  },
]

const suggestion: Omit<SuggestionOptions, "editor"> = {
  items: ({ query }) => {
    return slashCommandItems.filter((item) =>
      item.title.toLowerCase().includes(query.toLowerCase())
    )
  },
  command: ({ editor, range, props }: { editor: Editor; range: { from: number; to: number }; props: SlashCommandItem }) => {
    // Delete the "/" and any query text, then run the selected command
    editor.chain().focus().deleteRange(range).run()
    props.command(editor)
  },
  render: () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let component: ReactRenderer<any, any>
    let popup: Instance[]

    return {
      onStart: (props) => {
        component = new ReactRenderer(SlashCommandList, {
          props,
          editor: props.editor,
        })

        if (!props.clientRect) return

        popup = tippy("body", {
          getReferenceClientRect: props.clientRect as () => DOMRect,
          appendTo: () => document.body,
          content: component.element,
          showOnCreate: true,
          interactive: true,
          trigger: "manual",
          placement: "bottom-start",
        })
      },
      onUpdate: (props) => {
        component.updateProps(props)
        if (props.clientRect) {
          popup[0].setProps({
            getReferenceClientRect: props.clientRect as () => DOMRect,
          })
        }
      },
      onKeyDown: (props) => {
        if (props.event.key === "Escape") {
          popup[0].hide()
          return true
        }
        return component.ref?.onKeyDown(props) ?? false
      },
      onExit: () => {
        popup[0].destroy()
        component.destroy()
      },
    }
  },
  char: "/",
  allowSpaces: false,
}

export const SlashCommands = Extension.create({
  name: "slashCommands",
  addOptions() {
    return { suggestion }
  },
  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        ...this.options.suggestion,
      }),
    ]
  },
})
