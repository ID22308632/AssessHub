"use client"

import { useRef, useState } from "react"
import { Copy, Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react"

import { useCourses } from "@/components/courses/course-provider"
import { QuestionEditor } from "@/components/questions/question-editor"
import { QuestionPreview } from "@/components/questions/question-preview"
import { useQuestions } from "@/components/questions/question-provider"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { getQuestionDeletionReason } from "@/lib/question-validation"
import type { Question } from "@/types/question"

interface QuestionActionsProps {
  question: Question
  onChanged: (message: string) => void
  onError: (message: string) => void
  onDuplicated: (question: Question) => void
  onFocusFallback: () => void
}

export function QuestionActions({ question, onChanged, onError, onDuplicated, onFocusFallback }: QuestionActionsProps) {
  const { courses } = useCourses()
  const { isReady, duplicateQuestion, deleteQuestions } = useQuestions()
  const [dialog, setDialog] = useState<"preview" | "edit" | "delete" | null>(null)
  const [error, setError] = useState("")
  const triggerRef = useRef<HTMLButtonElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const pendingDialog = useRef<typeof dialog>(null)
  const course = courses.find((item) => item.id === question.courseId)
  const deletionReason = getQuestionDeletionReason(question)

  function duplicate() {
    const result = duplicateQuestion(question.id)
    if (result.success) onDuplicated(result.question)
    else onError(result.error)
  }

  function remove() {
    const result = deleteQuestions([question.id])
    if (result.success) {
      setDialog(null)
      onChanged("Question deleted.")
      onFocusFallback()
    } else setError(result.error)
  }

  return (
    <>
      <DropdownMenu onOpenChangeComplete={(open) => {
        if (!open && pendingDialog.current) {
          setError("")
          setDialog(pendingDialog.current)
          pendingDialog.current = null
        }
      }}>
        <DropdownMenuTrigger render={<Button ref={triggerRef} disabled={!isReady} variant="ghost" size="icon" className="size-9 text-muted-foreground" aria-label={`Actions for question: ${question.text.slice(0, 70)}`} data-question-actions={question.id} />}>
          <MoreHorizontal aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 p-1.5">
          <DropdownMenuItem onClick={() => { pendingDialog.current = "preview" }} className="gap-2 py-2"><Eye aria-hidden="true" />Preview question</DropdownMenuItem>
          <DropdownMenuItem onClick={() => { pendingDialog.current = "edit" }} className="gap-2 py-2"><Pencil aria-hidden="true" />Edit question</DropdownMenuItem>
          <DropdownMenuItem disabled={course?.status !== "active"} onClick={duplicate} className="gap-2 py-2"><Copy aria-hidden="true" />Duplicate question</DropdownMenuItem>
          {course?.status !== "active" && <p className="px-2 py-1.5 text-xs leading-5 text-muted-foreground">An active course is required to duplicate this question.</p>}
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={() => { pendingDialog.current = "delete" }} className="gap-2 py-2"><Trash2 aria-hidden="true" />Delete question</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <QuestionPreview question={question} open={dialog === "preview"} onOpenChange={(open) => { if (!open) setDialog(null) }} finalFocus={triggerRef} />
      <QuestionEditor question={question} open={dialog === "edit"} onOpenChange={(open) => { if (!open) setDialog(null) }} finalFocus={triggerRef} onSaved={() => {
        onChanged("Question updated.")
        requestAnimationFrame(() => {
          if (!triggerRef.current?.isConnected) onFocusFallback()
        })
      }} />
      <Dialog open={dialog === "delete"} onOpenChange={(open) => { if (!open) { setDialog(null); setError("") } }}>
        <DialogContent initialFocus={cancelRef} finalFocus={triggerRef} className="max-h-[calc(100svh-2rem)] overflow-y-auto p-6 sm:max-w-md">
          <DialogHeader className="gap-3 pr-5">
            <DialogTitle className="text-xl font-semibold">{deletionReason ? "Question cannot be deleted" : "Delete question?"}</DialogTitle>
            <DialogDescription className="break-words">{deletionReason ?? "This permanently removes the question and its answer key from this browser's saved Question Bank."}</DialogDescription>
          </DialogHeader>
          <p className="rounded-lg border bg-muted/40 p-3 text-sm leading-6 [overflow-wrap:anywhere]">{question.text}</p>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter className="-mx-6 -mb-6 p-4">
            <Button ref={cancelRef} variant="outline" onClick={() => setDialog(null)} className="h-10 px-4">Cancel</Button>
            <Button disabled={!isReady || !!deletionReason} variant="destructive" onClick={remove} className="h-10 px-4">Delete question</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
