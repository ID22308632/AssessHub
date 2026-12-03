"use client"

import { TriangleAlert } from "lucide-react"
import { useCourses } from "@/components/courses/course-provider"

export function CourseStorageNotice() {
  const { storageError } = useCourses()

  if (!storageError) return null

  return (
    <div role="status" className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
      <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <p>{storageError}</p>
    </div>
  )
}
