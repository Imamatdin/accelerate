import { NextRequest, NextResponse } from "next/server"
import { getProfile } from "@/lib/auth/get-profile"
import { exportWeekCSV } from "@/lib/actions/director"

export async function GET(request: NextRequest) {
  const profile = await getProfile()
  if (!profile || profile.role !== "director") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
  }

  const weekId = request.nextUrl.searchParams.get("weekId")
  if (!weekId) {
    return NextResponse.json({ error: "Missing weekId" }, { status: 400 })
  }

  const { csv, weekNumber } = await exportWeekCSV(weekId)

  // UTF-8 BOM for Excel compatibility
  const bom = "\uFEFF"

  return new NextResponse(bom + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pulse-week-${weekNumber}.csv"`,
    },
  })
}
