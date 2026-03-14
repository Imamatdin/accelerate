export function tiptapToPlainText(content: unknown): string {
  if (!content || typeof content !== "object") return ""

  const doc = content as {
    type?: string
    text?: string
    content?: unknown[]
  }

  if (doc.text) return doc.text

  if (!doc.content || !Array.isArray(doc.content)) return ""

  return doc.content
    .map((node) => tiptapToPlainText(node))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()
}
