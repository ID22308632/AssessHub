import { Badge } from "@/components/ui/badge"
import type { CourseStatus } from "@/types/assesshub"

export function CourseStatusBadge({ status }: { status: CourseStatus }) {
  return (
    <Badge
      variant="outline"
      className={status === "active"
        ? "h-6 border-emerald-200 bg-emerald-50 px-2 text-xs text-emerald-800"
        : "h-6 border-slate-200 bg-slate-100 px-2 text-xs text-slate-600"}
    >
      {status === "active" ? "Active" : "Archived"}
    </Badge>
  )
}
