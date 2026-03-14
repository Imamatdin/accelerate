export function countTasks(content: unknown): {
  total: number
  checked: number
} {
  if (!content || typeof content !== "object") return { total: 0, checked: 0 }

  const node = content as {
    type?: string
    attrs?: { checked?: boolean }
    content?: unknown[]
  }

  let total = 0
  let checked = 0

  if (node.type === "taskItem") {
    total = 1
    checked = node.attrs?.checked ? 1 : 0
  }

  if (node.content && Array.isArray(node.content)) {
    for (const child of node.content) {
      const sub = countTasks(child)
      total += sub.total
      checked += sub.checked
    }
  }

  return { total, checked }
}
