"use client"

import { useId, useRef, useState, type FormEvent, type ReactElement, type RefObject } from "react"
import Link from "next/link"
import { Plus, Trash2 } from "lucide-react"

import { useCourses } from "@/components/courses/course-provider"
import { useQuestions } from "@/components/questions/question-provider"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { difficultyLabels, questionTypeLabels, type Difficulty, type Question, type QuestionFieldErrors, type QuestionInput, type QuestionType } from "@/types/question"

interface QuestionEditorProps {
  question?: Question
  courseId?: string
  children?: ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onSaved?: (question: Question) => void
  finalFocus?: RefObject<HTMLElement | null>
}

interface QuestionFormProps {
  question?: Question
  preselectedCourseId?: string
  onCancel: () => void
  onSaved: (question: Question) => void
}

function QuestionForm({ question, preselectedCourseId, onCancel, onSaved }: QuestionFormProps) {
  const { courses } = useCourses()
  const { createQuestion, updateQuestion, isReady, storageError } = useQuestions()
  const id = useId()
  const nextOptionId = useRef(5)
  const [courseId, setCourseId] = useState(question?.courseId ?? (courses.some((course) => course.id === preselectedCourseId && course.status === "active") ? preselectedCourseId! : ""))
  const [topic, setTopic] = useState(question?.topic ?? "")
  const [type, setType] = useState<QuestionType>(question?.type ?? "multiple-choice")
  const [text, setText] = useState(question?.text ?? "")
  const [difficulty, setDifficulty] = useState<Difficulty>(question?.difficulty ?? "medium")
  const [marks, setMarks] = useState(String(question?.marks ?? 1))
  const [explanation, setExplanation] = useState(question?.explanation ?? "")
  const [options, setOptions] = useState(question && (question.type === "multiple-choice" || question.type === "multiple-select")
    ? question.options.map((option) => ({ ...option }))
    : Array.from({ length: 4 }, (_, index) => ({ id: `option-${index + 1}`, text: "" })))
  const [correctOptionId, setCorrectOptionId] = useState(question?.type === "multiple-choice" ? question.correctOptionId : "")
  const [correctOptionIds, setCorrectOptionIds] = useState<string[]>(question?.type === "multiple-select" ? [...question.correctOptionIds] : [])
  const [trueFalseAnswer, setTrueFalseAnswer] = useState(question?.type === "true-false" ? String(question.correctAnswer) : "")
  const [modelAnswer, setModelAnswer] = useState(question?.type === "classical" ? question.modelAnswer : "")
  const [expectedAnswer, setExpectedAnswer] = useState(question?.type === "fill-blank" ? question.expectedAnswer : "")
  const [errors, setErrors] = useState<QuestionFieldErrors>({})
  const [error, setError] = useState("")
  const availableCourses = courses.filter((course) => course.status === "active" || course.id === question?.courseId)
  const selectedCourse = courses.find((course) => course.id === courseId)
  const courseItems = availableCourses.map((course) => ({ value: course.id, label: `${course.code} — ${course.title}${course.status === "archived" ? " (Archived)" : ""}` }))
  const isChoice = type === "multiple-choice" || type === "multiple-select"

  function fieldProps(name: string) {
    return {
      id: `${id}-${name}`,
      name,
      "data-field": name,
      "aria-invalid": !!errors[name],
      "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
    }
  }

  function fieldError(name: string) {
    return errors[name] ? <p id={`${id}-${name}-error`} className="text-sm text-destructive">{errors[name]}</p> : null
  }

  function showErrors(form: HTMLFormElement, nextErrors: QuestionFieldErrors, message: string) {
    setErrors(nextErrors)
    setError(message)
    requestAnimationFrame(() => {
      const firstField = Object.keys(nextErrors)[0]
      const controls = Array.from(form.querySelectorAll<HTMLElement>("[data-field]"))
      const target = controls.find((control) => control.dataset.field === firstField)
        ?? (firstField?.startsWith("options") ? controls.find((control) => control.dataset.field === "options") : undefined)
      target?.focus()
    })
  }

  function changeType(nextType: QuestionType) {
    if (nextType === "multiple-select" && type === "multiple-choice") setCorrectOptionIds(correctOptionId ? [correctOptionId] : [])
    if (nextType === "multiple-choice" && type === "multiple-select") setCorrectOptionId(correctOptionIds.length === 1 ? correctOptionIds[0] : "")
    setType(nextType)
    setErrors({})
    setError("")
  }

  function addOption() {
    if (options.length >= 10) return
    while (options.some((option) => option.id === `option-${nextOptionId.current}`)) nextOptionId.current++
    const optionId = `option-${nextOptionId.current++}`
    setOptions([...options, { id: optionId, text: "" }])
  }

  function removeOption(optionId: string) {
    if (options.length <= 2) return
    const removedIndex = options.findIndex((option) => option.id === optionId)
    const remainingOptions = options.filter((option) => option.id !== optionId)
    const nextOption = remainingOptions[Math.min(removedIndex, remainingOptions.length - 1)]
    setOptions(remainingOptions)
    if (correctOptionId === optionId) setCorrectOptionId("")
    setCorrectOptionIds(correctOptionIds.filter((value) => value !== optionId))
    requestAnimationFrame(() => document.getElementById(`${id}-option-${nextOption.id}`)?.focus())
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (type === "true-false" && !trueFalseAnswer) {
      showErrors(form, { correctAnswer: "Choose True or False as the correct answer." }, "Please choose a correct answer.")
      return
    }
    const common = { courseId, topic, text, difficulty, marks: Number(marks), explanation }
    let input: QuestionInput
    switch (type) {
      case "multiple-choice": input = { ...common, type, options, correctOptionId }; break
      case "multiple-select": input = { ...common, type, options, correctOptionIds }; break
      case "true-false": input = { ...common, type, correctAnswer: trueFalseAnswer === "true" }; break
      case "classical": input = { ...common, type, modelAnswer }; break
      case "fill-blank": input = { ...common, type, expectedAnswer }; break
    }
    const result = question ? updateQuestion(question.id, input) : createQuestion(input)
    if (result.success) onSaved(result.question)
    else showErrors(form, result.fieldErrors ?? {}, result.error)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <DialogHeader className="gap-2 pr-6">
        <DialogTitle className="text-xl font-semibold">{question ? "Edit question" : "Create question"}</DialogTitle>
        <DialogDescription>Define the question and its answer key. Fields marked * are required.</DialogDescription>
      </DialogHeader>
      {storageError && <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900">{storageError}</p>}
      {availableCourses.length === 0 && (
        <p className="rounded-lg border bg-muted/50 p-3 text-sm leading-6 text-muted-foreground">
          Create or restore an active course before adding questions. <Link href="/courses" onClick={onCancel} className="rounded font-medium text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">Manage courses</Link>
        </p>
      )}
      {selectedCourse?.status === "archived" && <p className="rounded-lg border bg-muted/50 p-3 text-sm leading-6 text-muted-foreground">This course is archived. You can edit its existing question; creating new questions or duplicates requires an active course.</p>}
      {question && !courses.some((course) => course.id === question.courseId) && <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900">This question&apos;s course is missing. Choose an active course before saving to restore its course relationship.</p>}
      {error && <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="flex min-w-0 flex-col gap-2 sm:col-span-2">
          <Label htmlFor={`${id}-courseId`}>Course *</Label>
          <Select value={courseId || null} required onValueChange={(value) => setCourseId(value ?? "")} items={courseItems}>
            <SelectTrigger {...fieldProps("courseId")} aria-required="true" className="h-10 w-full data-[size=default]:h-10"><SelectValue placeholder="Select a course" /></SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>{availableCourses.map((course) => <SelectItem key={course.id} value={course.id}><span className="max-w-[min(60vw,28rem)] truncate">{course.code} — {course.title}{course.status === "archived" ? " (Archived)" : ""}</span></SelectItem>)}</SelectContent>
          </Select>
          {fieldError("courseId")}
        </div>
        <div className="flex min-w-0 flex-col gap-2 sm:col-span-2">
          <Label htmlFor={`${id}-topic`}>Topic *</Label>
          <Input {...fieldProps("topic")} required value={topic} onChange={(event) => setTopic(event.target.value)} maxLength={120} placeholder="e.g. Network routing" className="h-10" />
          {fieldError("topic")}
        </div>
        <div className="flex min-w-0 flex-col gap-2 sm:col-span-2">
          <Label htmlFor={`${id}-type`}>Question type *</Label>
          <Select value={type} required onValueChange={(value) => { if (value) changeType(value) }} items={questionTypeLabels}>
            <SelectTrigger {...fieldProps("type")} aria-required="true" className="h-10 w-full data-[size=default]:h-10"><SelectValue /></SelectTrigger>
            <SelectContent>{(Object.keys(questionTypeLabels) as QuestionType[]).map((value) => <SelectItem key={value} value={value}>{questionTypeLabels[value]}</SelectItem>)}</SelectContent>
          </Select>
          {fieldError("type")}
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor={`${id}-difficulty`}>Difficulty *</Label>
          <Select value={difficulty} required onValueChange={(value) => { if (value) setDifficulty(value) }} items={difficultyLabels}>
            <SelectTrigger {...fieldProps("difficulty")} aria-required="true" className="h-10 w-full data-[size=default]:h-10"><SelectValue /></SelectTrigger>
            <SelectContent>{(Object.keys(difficultyLabels) as Difficulty[]).map((value) => <SelectItem key={value} value={value}>{difficultyLabels[value]}</SelectItem>)}</SelectContent>
          </Select>
          {fieldError("difficulty")}
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor={`${id}-marks`}>Marks *</Label>
          <Input {...fieldProps("marks")} type="number" required min="0" max="1000" step="any" value={marks} onChange={(event) => setMarks(event.target.value)} className="h-10" />
          {fieldError("marks")}
        </div>
        <div className="flex min-w-0 flex-col gap-2 sm:col-span-4">
          <Label htmlFor={`${id}-text`}>Question text *</Label>
          <Textarea {...fieldProps("text")} required value={text} onChange={(event) => setText(event.target.value)} maxLength={4000} placeholder={type === "fill-blank" ? "Use ____ where the answer belongs." : "Write a clear question or prompt."} className="min-h-24 max-h-60 resize-y" />
          {fieldError("text")}
        </div>
      </div>

      {isChoice && (
        <fieldset className="min-w-0 space-y-3 rounded-xl border bg-slate-50/40 p-4">
          <legend className="px-1 text-sm font-semibold">Answer options *</legend>
          <p className="text-sm text-muted-foreground">{type === "multiple-choice" ? "Select exactly one correct answer." : "Select one or more correct answers."} Use 2–10 distinct options.</p>
          {options.map((option, index) => {
            const letter = String.fromCharCode(65 + index)
            const answerKey = type === "multiple-choice" ? "correctOptionId" : "correctOptionIds"
            const optionError = errors[`options.${option.id}`] ?? errors.options
            return (
              <div key={option.id} className="space-y-1.5">
                <div className="flex min-w-0 items-start gap-3">
                  {type === "multiple-choice" ? (
                    <input type="radio" name={`${id}-correct-option`} data-field="correctOptionId" aria-label={`Option ${letter} is correct`} required aria-describedby={errors.correctOptionId ? `${id}-correctOptionId-error` : undefined} checked={correctOptionId === option.id} onChange={() => setCorrectOptionId(option.id)} className="mt-3 size-4 shrink-0 accent-primary focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring" />
                  ) : (
                    <Checkbox checked={correctOptionIds.includes(option.id)} onCheckedChange={(checked) => setCorrectOptionIds(checked ? [...correctOptionIds, option.id] : correctOptionIds.filter((value) => value !== option.id))} data-field="correctOptionIds" aria-label={`Option ${letter} is correct`} aria-invalid={!!errors.correctOptionIds} aria-describedby={errors.correctOptionIds ? `${id}-correctOptionIds-error` : undefined} className="mt-3" />
                  )}
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <span className="shrink-0 text-sm font-medium text-muted-foreground" aria-hidden="true">{letter}.</span>
                    <Input id={`${id}-option-${option.id}`} value={option.text} onChange={(event) => setOptions(options.map((item) => item.id === option.id ? { ...item, text: event.target.value } : item))} aria-label={`Option ${letter}`} data-field={index === 0 ? "options" : `options.${option.id}`} aria-invalid={!!optionError} aria-describedby={optionError ? `${id}-options-error` : undefined} maxLength={500} required placeholder={`Answer option ${letter}`} className="h-10" />
                  </div>
                  <Button type="button" variant="ghost" size="icon" disabled={options.length <= 2} onClick={() => removeOption(option.id)} aria-label={`Remove option ${letter}`} className="size-10 text-muted-foreground"><Trash2 aria-hidden="true" /></Button>
                </div>
                {errors[`options.${option.id}`] && <p className="pl-7 text-sm text-destructive">{errors[`options.${option.id}`]}</p>}
                {index === options.length - 1 && fieldError(answerKey)}
              </div>
            )
          })}
          {fieldError("options")}
          <Button type="button" variant="outline" disabled={options.length >= 10} onClick={addOption} className="h-9 bg-card px-3"><Plus aria-hidden="true" />Add option</Button>
        </fieldset>
      )}

      {type === "true-false" && (
        <fieldset className="space-y-3 rounded-xl border bg-slate-50/40 p-4">
          <legend className="px-1 text-sm font-semibold">Correct answer *</legend>
          <div className="flex flex-wrap gap-3">
            {[{ value: "true", label: "True" }, { value: "false", label: "False" }].map((answer) => <label key={answer.value} className="flex min-w-28 cursor-pointer items-center gap-3 rounded-lg border bg-card px-4 py-3 text-sm font-medium"><input type="radio" name={`${id}-correct-answer`} data-field="correctAnswer" checked={trueFalseAnswer === answer.value} onChange={() => setTrueFalseAnswer(answer.value)} required aria-describedby={errors.correctAnswer ? `${id}-correctAnswer-error` : undefined} className="size-4 accent-primary focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring" />{answer.label}</label>)}
          </div>
          {fieldError("correctAnswer")}
        </fieldset>
      )}
      {type === "classical" && (
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor={`${id}-modelAnswer`}>Model answer *</Label>
          <Textarea {...fieldProps("modelAnswer")} required value={modelAnswer} onChange={(event) => setModelAnswer(event.target.value)} maxLength={8000} placeholder="Describe the key points expected in a written answer." className="min-h-28 max-h-60 resize-y" />
          {fieldError("modelAnswer")}
        </div>
      )}
      {type === "fill-blank" && (
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor={`${id}-expectedAnswer`}>Expected answer *</Label>
          <Input {...fieldProps("expectedAnswer")} required value={expectedAnswer} onChange={(event) => setExpectedAnswer(event.target.value)} maxLength={500} placeholder="Enter the expected word or phrase." className="h-10" />
          {fieldError("expectedAnswer")}
        </div>
      )}
      <div className="flex min-w-0 flex-col gap-2">
        <Label htmlFor={`${id}-explanation`}>Answer explanation <span className="font-normal text-muted-foreground">(optional)</span></Label>
        <Textarea {...fieldProps("explanation")} value={explanation} onChange={(event) => setExplanation(event.target.value)} maxLength={4000} placeholder="Explain why the answer is correct." className="min-h-20 max-h-40 resize-y" />
        {fieldError("explanation")}
      </div>
      <DialogFooter className="-mx-6 -mb-6 p-4">
        <Button type="button" variant="outline" onClick={onCancel} className="h-10 px-4">Cancel</Button>
        <Button type="submit" disabled={!isReady || availableCourses.length === 0} className="h-10 px-4">{question ? "Save changes" : "Create question"}</Button>
      </DialogFooter>
    </form>
  )
}

export function QuestionEditor({ question, courseId, children, open: controlledOpen, onOpenChange, onSaved, finalFocus }: QuestionEditorProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const open = controlledOpen ?? internalOpen

  function changeOpen(nextOpen: boolean) {
    if (controlledOpen === undefined) setInternalOpen(nextOpen)
    onOpenChange?.(nextOpen)
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      {children && <DialogTrigger render={children} />}
      <DialogContent finalFocus={finalFocus} className="min-w-0 max-h-[calc(100svh-2rem)] overflow-y-auto p-6 [overflow-wrap:anywhere] sm:max-w-3xl">
        {open && <QuestionForm key={question?.id ?? "new"} question={question} preselectedCourseId={courseId} onCancel={() => changeOpen(false)} onSaved={(savedQuestion) => { changeOpen(false); onSaved?.(savedQuestion) }} />}
      </DialogContent>
    </Dialog>
  )
}
