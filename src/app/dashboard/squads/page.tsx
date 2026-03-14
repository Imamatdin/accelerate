import { requireDirector } from "@/lib/auth/require-director"
import {
  getSquadsWithMembers,
  getUnassignedStudents,
} from "@/lib/actions/director"
import { SquadManager } from "@/components/director/squad-manager"

export default async function SquadsPage() {
  await requireDirector()

  const [squads, unassigned] = await Promise.all([
    getSquadsWithMembers(),
    getUnassignedStudents(),
  ])

  return <SquadManager squads={squads} unassigned={unassigned} />
}
