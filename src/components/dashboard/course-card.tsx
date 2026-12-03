import Link from "next/link"
import { Blocks, BriefcaseBusiness, ClipboardList, LibraryBig, MonitorSmartphone, Network, Users } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import type { Course } from "@/types/assesshub"
import { CourseStatusBadge } from "@/components/courses/course-status-badge"

interface CourseCardProps {
  course: Course
}

const courseStyles = {
  indigo: { icon: Network, className: "bg-indigo-50 text-indigo-700" },
  sky: { icon: Blocks, className: "bg-sky-50 text-sky-700" },
  violet: { icon: BriefcaseBusiness, className: "bg-violet-50 text-violet-700" },
  teal: { icon: MonitorSmartphone, className: "bg-teal-50 text-teal-700" },
}

export function CourseCard({ course }: CourseCardProps) {
  const { icon: Icon, className } = courseStyles[course.color]

  return (
    <Card className="gap-0 py-0 shadow-xs ring-border">
      <CardContent className="p-5">
        <div className="flex items-center justify-between gap-3">
          <div className={`flex size-10 items-center justify-center rounded-xl ${className}`}>
            <Icon className="size-5" aria-hidden="true" />
          </div>
          <span className="rounded-md border bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600">
            {course.semester}
          </span>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <p className="break-all text-sm font-semibold text-primary">{course.code}</p>
          {course.status === "archived" && <CourseStatusBadge status={course.status} />}
        </div>
        <h3 className="mt-1 min-h-12 break-words text-base leading-6 font-semibold tracking-tight">
          <Link href={`/courses/${course.id}`} className="rounded-sm outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring">
            {course.title}
          </Link>
        </h3>
        <p className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
          <Users className="size-4" aria-hidden="true" />
          {course.studentCount} students enrolled
        </p>
      </CardContent>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t bg-slate-50/60 px-5 py-3 text-sm text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <LibraryBig className="size-4 text-slate-400" aria-hidden="true" />
          {course.questionCount} questions
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ClipboardList className="size-4 text-slate-400" aria-hidden="true" />
          {course.assessmentCount} assessments
        </span>
      </div>
    </Card>
  )
}
