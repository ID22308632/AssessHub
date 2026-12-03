"use client"

import Link from "next/link"

import { QuestionActions } from "@/components/questions/question-actions"
import { DifficultyBadge, QuestionTypeBadge } from "@/components/questions/question-badges"
import { QuestionPreview } from "@/components/questions/question-preview"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { Course } from "@/types/assesshub"
import type { Question } from "@/types/question"

interface QuestionTableProps {
  questions: Question[]
  courses: Course[]
  selectedIds: string[]
  isReady: boolean
  onToggleQuestion: (id: string, checked: boolean) => void
  onTogglePage: (checked: boolean) => void
  onChanged: (message: string) => void
  onError: (message: string) => void
  onDuplicated: (question: Question) => void
  onFocusFallback: () => void
}

const dateFormatter = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" })

export function QuestionTable({ questions, courses, selectedIds, isReady, onToggleQuestion, onTogglePage, onChanged, onError, onDuplicated, onFocusFallback }: QuestionTableProps) {
  const selectedCount = questions.filter((question) => selectedIds.includes(question.id)).length

  return (
    <Table aria-label="Question Bank questions" className="min-w-[1060px]">
      <TableHeader className="border-t bg-slate-50/80">
        <TableRow className="hover:bg-transparent">
          <TableHead scope="col" className="w-12 pl-5">
            <Checkbox disabled={!isReady} aria-label="Select all questions on this page" checked={questions.length > 0 && selectedCount === questions.length} indeterminate={selectedCount > 0 && selectedCount < questions.length} onCheckedChange={onTogglePage} />
          </TableHead>
          <TableHead scope="col" className="w-[340px]">Question</TableHead>
          <TableHead scope="col">Course</TableHead>
          <TableHead scope="col">Type</TableHead>
          <TableHead scope="col">Difficulty</TableHead>
          <TableHead scope="col" className="text-right">Marks</TableHead>
          <TableHead scope="col">Updated</TableHead>
          <TableHead scope="col" className="pr-5 text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {questions.map((question) => {
          const course = courses.find((item) => item.id === question.courseId)
          const selected = selectedIds.includes(question.id)
          return (
            <TableRow key={question.id} data-question-id={question.id} data-state={selected ? "selected" : undefined}>
              <TableCell className="pl-5">
                <Checkbox disabled={!isReady} checked={selected} onCheckedChange={(checked) => onToggleQuestion(question.id, checked)} aria-label={`Select question: ${question.text.slice(0, 80)}`} />
              </TableCell>
              <TableCell className="max-w-[340px] py-4 whitespace-normal">
                <QuestionPreview question={question}>
                  <button type="button" className="line-clamp-2 rounded-sm text-left text-sm font-medium leading-6 outline-none [overflow-wrap:anywhere] hover:text-primary focus-visible:ring-2 focus-visible:ring-ring">{question.text}</button>
                </QuestionPreview>
                <p className="mt-1 max-w-[310px] truncate text-sm text-muted-foreground" title={question.topic}>{question.topic}</p>
              </TableCell>
              <TableCell>
                {course ? <><Link href={`/courses/${course.id}`} className="rounded-sm text-sm font-medium text-slate-600 outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring">{course.code}</Link><span className="mt-1 block max-w-36 truncate text-xs text-muted-foreground" title={course.semester}>{course.semester}</span></> : <span className="text-sm font-medium text-amber-800">Missing course</span>}
              </TableCell>
              <TableCell><QuestionTypeBadge type={question.type} /></TableCell>
              <TableCell><DifficultyBadge difficulty={question.difficulty} /></TableCell>
              <TableCell className="text-right tabular-nums">{question.marks}</TableCell>
              <TableCell className="text-sm text-muted-foreground"><time dateTime={question.updatedAt}>{dateFormatter.format(new Date(question.updatedAt))}</time></TableCell>
              <TableCell className="pr-5 text-right"><QuestionActions question={question} onChanged={onChanged} onError={onError} onDuplicated={onDuplicated} onFocusFallback={onFocusFallback} /></TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
