import { requireDirector } from "@/lib/auth/require-director"
import { getWeeksWithSubmissions } from "@/lib/actions/director"
import { WeekManager } from "@/components/director/week-manager"

export default async function WeeksPage() {
  await requireDirector()

  const weeks = await getWeeksWithSubmissions()

  return <WeekManager weeks={weeks} />
}
