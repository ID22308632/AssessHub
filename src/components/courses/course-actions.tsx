"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { Archive, ArchiveRestore, Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react"

import { CourseFormDialog } from "@/components/courses/course-form-dialog"
import { useCourses } from "@/components/courses/course-provider"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { getCourseDeletionReason } from "@/lib/course-validation"
import type { Course } from "@/types/assesshub"

interface CourseActionsProps {
  course: Course
  onDeleted?: () => void
  onChanged?: (message: string) => void
}

export function CourseActions({ course, onDeleted, onChanged }: CourseActionsProps) {
  const { isReady, setCourseStatus, deleteCourse } = useCourses()
  const [dialog, setDialog] = useState<"edit" | "delete" | null>(null)
  const [error, setError] = useState("")
  const triggerRef = useRef<HTMLButtonElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const pendingDialog = useRef<"edit" | "delete" | null>(null)
  const deletionReason = getCourseDeletionReason(course)

  function changeStatus() {
    const nextStatus = course.status === "active" ? "archived" : "active"
    const result = setCourseStatus(course.id, nextStatus)
    if (result.success) {
      setError("")
      setDialog(null)
      onChanged?.(`${course.code} ${nextStatus === "active" ? "restored" : "archived"}.`)
    } else setError(result.error)
  }

  function confirmDelete() {
    const result = deleteCourse(course.id)
    if (result.success) {
      setDialog(null)
      onChanged?.(`${course.code} deleted.`)
      onDeleted?.()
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
        <DropdownMenuTrigger render={<Button ref={triggerRef} disabled={!isReady} variant="ghost" size="icon" className="size-9 text-muted-foreground" aria-label={`Actions for ${course.code}`} />}><MoreHorizontal aria-hidden="true" /></DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 p-1.5">
          <DropdownMenuItem render={<Link href={`/courses/${course.id}`} />} className="gap-2 py-2"><Eye aria-hidden="true" />View details</DropdownMenuItem>
          <DropdownMenuItem onClick={() => { pendingDialog.current = "edit" }} className="gap-2 py-2"><Pencil aria-hidden="true" />Edit course</DropdownMenuItem>
          <DropdownMenuItem onClick={changeStatus} className="gap-2 py-2">{course.status === "active" ? <Archive aria-hidden="true" /> : <ArchiveRestore aria-hidden="true" />}{course.status === "active" ? "Archive course" : "Restore course"}</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={() => { pendingDialog.current = "delete" }} className="gap-2 py-2"><Trash2 aria-hidden="true" />Delete course</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {error && dialog === null && <span role="alert" className="max-w-48 text-sm text-destructive">{error}</span>}
      <CourseFormDialog course={course} open={dialog === "edit"} finalFocus={triggerRef} onOpenChange={(open) => { if (!open) setDialog(null) }} onSaved={(savedCourse) => onChanged?.(`${savedCourse.code} updated.`)} />
      <Dialog open={dialog === "delete"} onOpenChange={(open) => { if (!open) { setDialog(null); setError("") } }}>
        <DialogContent initialFocus={cancelRef} finalFocus={triggerRef} className="max-h-[calc(100svh-2rem)] overflow-y-auto p-6 sm:max-w-md">
          <DialogHeader className="gap-3 pr-5">
            <DialogTitle className="text-xl font-semibold">{deletionReason ? "This course cannot be deleted" : "Delete course?"}</DialogTitle>
            <DialogDescription className="break-words">{deletionReason ?? `Delete ${course.code} — ${course.title}? This permanently removes the course from this browser's saved workspace.`}</DialogDescription>
          </DialogHeader>
          {deletionReason && <p className="rounded-lg border bg-muted/50 p-3 text-sm leading-6 text-muted-foreground">{course.status === "active" ? "Archive this course to keep its questions and assessments while taking it out of your active teaching list." : "This course is already archived. Its questions and assessments remain preserved."}</p>}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter className="-mx-6 -mb-6 p-4">
            <Button ref={cancelRef} variant="outline" onClick={() => setDialog(null)} className="h-10 px-4">Cancel</Button>
            {deletionReason && course.status === "active" ? <Button disabled={!isReady} onClick={changeStatus} className="h-10 px-4">Archive course</Button> : <Button disabled={!isReady || !!deletionReason} variant="destructive" onClick={confirmDelete} className="h-10 px-4">Delete course</Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
