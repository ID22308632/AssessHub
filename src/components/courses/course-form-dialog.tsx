"use client"

import { useId, useState, type FormEvent, type ReactElement, type RefObject } from "react"

import { useCourses } from "@/components/courses/course-provider"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { semester } from "@/data/mock-data"
import type { Course, CourseFieldErrors, CourseInput, CourseStatus } from "@/types/assesshub"

interface CourseFormDialogProps {
  course?: Course
  children?: ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onSaved?: (course: Course) => void
  finalFocus?: RefObject<HTMLElement | null>
}

interface CourseFormProps {
  course?: Course
  onCancel: () => void
  onSaved: (course: Course) => void
}

function CourseForm({ course, onCancel, onSaved }: CourseFormProps) {
  const { createCourse, updateCourse, isReady } = useCourses()
  const id = useId()
  const [status, setStatus] = useState<CourseStatus>(course?.status ?? "active")
  const [errors, setErrors] = useState<CourseFieldErrors>({})
  const [error, setError] = useState("")

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const input: CourseInput = {
      code: String(data.get("code") ?? ""),
      title: String(data.get("title") ?? ""),
      department: String(data.get("department") ?? ""),
      semester: String(data.get("semester") ?? ""),
      description: String(data.get("description") ?? ""),
      status,
    }
    const result = course ? updateCourse(course.id, input) : createCourse(input)
    if (result.success) {
      onSaved(result.course)
      return
    }
    setErrors(result.fieldErrors ?? {})
    setError(result.error)
    const firstField = Object.keys(result.fieldErrors ?? {})[0]
    if (firstField) form.querySelector<HTMLElement>(`[name="${firstField}"]`)?.focus()
  }

  function fieldProps(name: keyof CourseInput) {
    return {
      id: `${id}-${name}`,
      name,
      "aria-invalid": !!errors[name],
      "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
    }
  }

  function fieldError(name: keyof CourseInput) {
    return errors[name] ? <p id={`${id}-${name}-error`} className="text-sm text-destructive">{errors[name]}</p> : null
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <DialogHeader className="pr-6">
        <DialogTitle className="text-xl font-semibold">{course ? "Edit course" : "Create course"}</DialogTitle>
        <DialogDescription>{course ? "Update your course information. Existing questions and assessments stay connected." : "Add a course to your teaching workspace. You can add questions and assessments in future phases."}</DialogDescription>
      </DialogHeader>
      <p className="text-sm text-muted-foreground">Fields marked * are required.</p>
      {error && <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor={`${id}-code`}>Course code *</Label>
          <Input {...fieldProps("code")} required defaultValue={course?.code ?? ""} placeholder="e.g. CMPE431" maxLength={40} className="h-10" />
          {fieldError("code")}
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor={`${id}-semester`}>Semester *</Label>
          <Input {...fieldProps("semester")} required defaultValue={course?.semester ?? semester} placeholder="e.g. Fall 2026" maxLength={80} className="h-10" />
          {fieldError("semester")}
        </div>
        <div className="flex min-w-0 flex-col gap-2 sm:col-span-2">
          <Label htmlFor={`${id}-title`}>Course name *</Label>
          <Input {...fieldProps("title")} required defaultValue={course?.title ?? ""} placeholder="e.g. Computer Network Design and Application" maxLength={160} className="h-10" />
          {fieldError("title")}
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor={`${id}-department`}>Department *</Label>
          <Input {...fieldProps("department")} required defaultValue={course?.department ?? ""} placeholder="e.g. Computer Engineering" maxLength={120} className="h-10" />
          {fieldError("department")}
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor={`${id}-status`}>Status *</Label>
          <Select value={status} required onValueChange={(value) => { if (value) setStatus(value) }} items={{ active: "Active", archived: "Archived" }}>
            <SelectTrigger id={`${id}-status`} aria-required="true" aria-invalid={!!errors.status} aria-describedby={errors.status ? `${id}-status-error` : undefined} className="h-10 w-full data-[size=default]:h-10"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="archived">Archived</SelectItem></SelectContent>
          </Select>
          {fieldError("status")}
        </div>
        <div className="flex min-w-0 flex-col gap-2 sm:col-span-2">
          <Label htmlFor={`${id}-description`}>Description <span className="font-normal text-muted-foreground">(optional)</span></Label>
          <Textarea {...fieldProps("description")} defaultValue={course?.description ?? ""} placeholder="Briefly describe the course and its learning focus." maxLength={2000} className="min-h-24" />
          {fieldError("description")}
        </div>
      </div>
      <DialogFooter className="-mx-6 -mb-6 p-4">
        <Button type="button" variant="outline" onClick={onCancel} className="h-10 px-4">Cancel</Button>
        <Button type="submit" disabled={!isReady} className="h-10 px-4">{course ? "Save changes" : "Create course"}</Button>
      </DialogFooter>
    </form>
  )
}

export function CourseFormDialog({ course, children, open: controlledOpen, onOpenChange, onSaved, finalFocus }: CourseFormDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const open = controlledOpen ?? internalOpen

  function changeOpen(nextOpen: boolean) {
    if (controlledOpen === undefined) setInternalOpen(nextOpen)
    onOpenChange?.(nextOpen)
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      {children && <DialogTrigger render={children} />}
      <DialogContent finalFocus={finalFocus} className="max-h-[calc(100svh-2rem)] overflow-y-auto p-6 sm:max-w-2xl">
        {open && <CourseForm key={course?.id ?? "new"} course={course} onCancel={() => changeOpen(false)} onSaved={(savedCourse) => { changeOpen(false); onSaved?.(savedCourse) }} />}
      </DialogContent>
    </Dialog>
  )
}
