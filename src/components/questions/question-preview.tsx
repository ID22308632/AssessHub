"use client"

import { useState, type ReactElement, type RefObject } from "react"
import { CircleCheck } from "lucide-react"

import { useCourses } from "@/components/courses/course-provider"
import { DifficultyBadge, QuestionTypeBadge } from "@/components/questions/question-badges"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import type { Question } from "@/types/question"

interface QuestionPreviewProps {
  question: Question
  children?: ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
  finalFocus?: RefObject<HTMLElement | null>
}

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

export function QuestionPreview({ question, children, open: controlledOpen, onOpenChange, finalFocus }: QuestionPreviewProps) {
  const { courses } = useCourses()
  const [internalOpen, setInternalOpen] = useState(false)
  const open = controlledOpen ?? internalOpen
  const course = courses.find((item) => item.id === question.courseId)

  function changeOpen(nextOpen: boolean) {
    if (controlledOpen === undefined) setInternalOpen(nextOpen)
    onOpenChange?.(nextOpen)
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      {children && <DialogTrigger render={children} />}
      <DialogContent finalFocus={finalFocus} className="min-w-0 max-h-[calc(100svh-2rem)] gap-5 overflow-y-auto p-6 [overflow-wrap:anywhere] sm:max-w-2xl">
        <DialogHeader className="gap-3 pr-6">
          <DialogTitle className="text-xl font-semibold">Question preview</DialogTitle>
          <DialogDescription className="break-words">
            {course ? `${course.code} — ${course.title}` : "Course unavailable"}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap items-center gap-2">
          <QuestionTypeBadge type={question.type} />
          <DifficultyBadge difficulty={question.difficulty} />
          <span className="rounded-md border px-2 py-1 text-sm font-medium">{question.marks} {question.marks === 1 ? "mark" : "marks"}</span>
        </div>
        <div className="space-y-2">
          <p className="break-words text-sm font-medium text-primary">{question.topic}</p>
          <p className="whitespace-pre-wrap break-words text-base leading-7">{question.text}</p>
        </div>

        <section aria-label="Answer key" className="space-y-3 border-t pt-5">
          <h2 className="text-sm font-semibold">Answer key</h2>
          {(question.type === "multiple-choice" || question.type === "multiple-select") ? (
            <ul className="space-y-2">
              {question.options.map((option, index) => {
                const correct = question.type === "multiple-choice"
                  ? question.correctOptionId === option.id
                  : question.correctOptionIds.includes(option.id)
                return (
                  <li key={option.id} className={cn("flex items-start gap-3 rounded-lg border p-3 text-sm", correct ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "bg-slate-50/50 text-slate-600")}>
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full border bg-white font-medium">{String.fromCharCode(65 + index)}</span>
                    <span className="min-w-0 flex-1 whitespace-pre-wrap break-words leading-6">{option.text}</span>
                    {correct && <span className="inline-flex shrink-0 items-center gap-1 self-center text-sm font-medium"><CircleCheck className="size-4" aria-hidden="true" /><span className="hidden sm:inline">Correct</span><span className="sr-only sm:hidden">Correct answer</span></span>}
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <p className="mb-1 text-sm font-medium text-emerald-900">
                {question.type === "classical" ? "Model answer" : question.type === "fill-blank" ? "Expected answer" : "Correct answer"}
              </p>
              <p className="whitespace-pre-wrap break-words text-base leading-7 text-emerald-900">
                {question.type === "true-false" ? (question.correctAnswer ? "True" : "False") : question.type === "classical" ? question.modelAnswer : question.expectedAnswer}
              </p>
            </div>
          )}
        </section>

        {question.explanation && (
          <section aria-label="Answer explanation" className="space-y-2 rounded-lg bg-muted/60 p-4">
            <h2 className="text-sm font-semibold">Explanation</h2>
            <p className="whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">{question.explanation}</p>
          </section>
        )}
        <div className="space-y-1 text-xs leading-5 text-muted-foreground">
          <p>Created <time dateTime={question.createdAt}>{dateFormatter.format(new Date(question.createdAt))}</time> · Updated <time dateTime={question.updatedAt}>{dateFormatter.format(new Date(question.updatedAt))}</time></p>
          <p>This is a read-only instructor preview.</p>
          {question.assessmentIds.length > 0 && <p>Used in {question.assessmentIds.length} {question.assessmentIds.length === 1 ? "assessment" : "assessments"}. Linked questions are protected from deletion.</p>}
        </div>
        <DialogFooter showCloseButton className="-mx-6 -mb-6 p-4" />
      </DialogContent>
    </Dialog>
  )
}
