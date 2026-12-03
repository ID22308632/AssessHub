"use client"

import Link from "next/link"
import { TriangleAlert } from "lucide-react"

import { useCourses } from "@/components/courses/course-provider"
import { useQuestions } from "@/components/questions/question-provider"

export function QuestionStorageNotice() {
  const { courses } = useCourses()
  const { questions, isReady, storageError } = useQuestions()
  const orphanCount = isReady ? questions.filter((question) => !courses.some((course) => course.id === question.courseId)).length : 0

  if (!storageError && orphanCount === 0) return null

  return (
    <div role="status" className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
      <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 space-y-1">
        {storageError && <p>{storageError}</p>}
        {orphanCount > 0 && <p><Link href="/question-bank" className="rounded font-medium underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2">Review questions with unavailable courses</Link> to reassign the preserved records.</p>}
      </div>
    </div>
  )
}
