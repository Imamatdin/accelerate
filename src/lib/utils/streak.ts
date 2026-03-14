export function calculateStreaks(
  entries: { week_number: number; submitted_at: string | null }[],
  totalWeeks: number
): { current: number; longest: number } {
  // Build a set of submitted week numbers
  const submitted = new Set(
    entries.filter((e) => e.submitted_at).map((e) => e.week_number)
  )

  if (submitted.size === 0) return { current: 0, longest: 0 }

  // Current streak: count back from the highest week number
  let current = 0
  for (let w = totalWeeks; w >= 1; w--) {
    if (submitted.has(w)) {
      current++
    } else {
      break
    }
  }

  // Longest streak
  let longest = 0
  let streak = 0
  for (let w = 1; w <= totalWeeks; w++) {
    if (submitted.has(w)) {
      streak++
      longest = Math.max(longest, streak)
    } else {
      streak = 0
    }
  }

  return { current, longest }
}
