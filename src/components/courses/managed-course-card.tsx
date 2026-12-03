"use client"

import Link from "next/link"
import { BookOpen, CalendarDays, ClipboardList, LibraryBig, Users } from "lucide-react"

import { CourseActions } from "@/components/courses/course-actions"
import { CourseStatusBadge } from "@/components/courses/course-status-badge"
import { Card, CardContent } from "@/components/ui/card"
import type { Course } from "@/types/assesshub"

interface ManagedCourseCardProps {
  course: Course
  onChanged: (message: string) => void
  onDeleted?: () => void
}

export function ManagedCourseCard({ course, onChanged, onDeleted }: ManagedCourseCardProps) {
  return (
    <Card className="gap-0 py-0 shadow-xs ring-border">
      <CardContent className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary"><BookOpen className="size-5" aria-hidden="true" /></span>
          <div className="flex min-w-0 items-center gap-2"><CourseStatusBadge status={course.status} /><CourseActions course={course} onChanged={onChanged} onDeleted={onDeleted} /></div>
        </div>
        <p className="mt-4 break-words text-sm font-semibold text-primary">{course.code}</p>
        <h2 className="mt-1 text-base font-semibold leading-6 tracking-tight">
          <Link href={`/courses/${course.id}`} className="break-words rounded outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring">{course.title}</Link>
        </h2>
        <p className="mt-2 break-words text-sm text-muted-foreground">{course.department}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-5 text-sm text-muted-foreground">
          <span className="inline-flex min-w-0 items-center gap-1.5"><CalendarDays className="size-4 shrink-0" aria-hidden="true" /><span className="min-w-0 break-words">{course.semester}</span></span>
          <span className="inline-flex items-center gap-1.5"><Users className="size-4" aria-hidden="true" />{course.studentCount} students</span>
        </div>
      </CardContent>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t bg-slate-50/60 px-5 py-3 text-sm text-slate-600">
        <span className="inline-flex items-center gap-1.5"><LibraryBig className="size-4 text-slate-400" aria-hidden="true" />{course.questionCount} questions</span>
        <span className="inline-flex items-center gap-1.5"><ClipboardList className="size-4 text-slate-400" aria-hidden="true" />{course.assessmentCount} assessments</span>
      </div>
    </Card>
  )
}
