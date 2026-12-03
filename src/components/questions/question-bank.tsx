"use client"

import { useId, useRef, useState, type RefObject } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { BookOpen, CheckSquare, LibraryBig, Plus, Search, SearchX, Trash2, X } from "lucide-react"

import { useCourses } from "@/components/courses/course-provider"
import { QuestionEditor } from "@/components/questions/question-editor"
import { QuestionPreview } from "@/components/questions/question-preview"
import { useQuestions } from "@/components/questions/question-provider"
import { QuestionTable } from "@/components/questions/question-table"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getQuestionDeletionReason } from "@/lib/question-validation"
import { difficultyLabels, questionTypeLabels, type Question } from "@/types/question"

interface QuestionBankProps {
  courseId?: string
  compact?: boolean
  initialQuestionId?: string
}

interface FilterOption { value: string; label: string }
interface FilterSelectProps {
  id: string
  label: string
  value: string
  options: FilterOption[]
  onChange: (value: string) => void
}

function FilterSelect({ id, label, value, options, onChange }: FilterSelectProps) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={(next) => { if (next !== null) onChange(next) }} items={options}>
        <SelectTrigger id={id} className="h-10 w-full data-[size=default]:h-10"><SelectValue /></SelectTrigger>
        <SelectContent>{options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  )
}

const all = "__all__"
const missingCourse = "__missing_course__"
const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" })
const sortOptions = [
  { value: "updated", label: "Recently updated" },
  { value: "text", label: "Question text (A–Z)" },
  { value: "marks", label: "Marks (high to low)" },
]

function LinkedQuestionPreview({ question, finalFocus }: { question: Question; finalFocus: RefObject<HTMLElement | null> }) {
  const router = useRouter()
  const [open, setOpen] = useState(true)

  return <QuestionPreview question={question} open={open} finalFocus={finalFocus} onOpenChange={(nextOpen) => {
    setOpen(nextOpen)
    if (!nextOpen) router.replace("/question-bank", { scroll: false })
  }} />
}

export function QuestionBank({ courseId, compact = false, initialQuestionId }: QuestionBankProps) {
  const { courses } = useCourses()
  const { questions, isReady, deleteQuestions } = useQuestions()
  const id = useId()
  const [query, setQuery] = useState("")
  const [courseFilter, setCourseFilter] = useState(all)
  const [typeFilter, setTypeFilter] = useState(all)
  const [difficultyFilter, setDifficultyFilter] = useState(all)
  const [topicFilter, setTopicFilter] = useState(all)
  const [sort, setSort] = useState("updated")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [notice, setNotice] = useState<{ message: string; error: boolean } | null>(null)
  const [bulkOpen, setBulkOpen] = useState(false)
  const [bulkError, setBulkError] = useState("")
  const createRef = useRef<HTMLButtonElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const bulkTriggerRef = useRef<HTMLButtonElement>(null)
  const activeCourses = courses.filter((course) => course.status === "active")
  const currentCourse = courseId ? courses.find((course) => course.id === courseId) : undefined
  const canCreate = isReady && (courseId ? currentCourse?.status === "active" : activeCourses.length > 0)
  const scopedQuestions = questions.filter((question) => !courseId || question.courseId === courseId)
  const validCourseIds = new Set(courses.map((course) => course.id))
  const hasMissingCourse = scopedQuestions.some((question) => !validCourseIds.has(question.courseId))
  const topics = [...new Set(scopedQuestions.filter((question) => courseFilter === all || (courseFilter === missingCourse ? !validCourseIds.has(question.courseId) : question.courseId === courseFilter)).map((question) => question.topic))].sort(collator.compare)
  const search = query.trim().toLowerCase()
  const filtered = scopedQuestions.filter((question) => {
    return `${question.text} ${question.topic}`.toLowerCase().includes(search)
      && (courseFilter === all || (courseFilter === missingCourse ? !validCourseIds.has(question.courseId) : question.courseId === courseFilter))
      && (typeFilter === all || question.type === typeFilter)
      && (difficultyFilter === all || question.difficulty === difficultyFilter)
      && (topicFilter === all || question.topic === topicFilter)
  }).sort((a, b) => {
    if (sort === "text") return collator.compare(a.text, b.text) || a.id.localeCompare(b.id)
    if (sort === "marks") return b.marks - a.marks || collator.compare(a.text, b.text)
    return b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id)
  })
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const pageQuestions = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const selectedQuestions = scopedQuestions.filter((question) => selectedIds.includes(question.id))
  const liveSelectedIds = selectedQuestions.map((question) => question.id)
  const blockedSelected = selectedQuestions.filter((question) => !!getQuestionDeletionReason(question))
  const hasFilters = !!query || courseFilter !== all || typeFilter !== all || difficultyFilter !== all || topicFilter !== all
  const deepLinkQuestion = initialQuestionId ? scopedQuestions.find((question) => question.id === initialQuestionId) : undefined
  const Heading = compact ? "h2" : "h1"

  function changedFilters(update: () => void) {
    update()
    setPage(1)
    setSelectedIds([])
  }

  function clearFilters() {
    changedFilters(() => {
      setQuery("")
      setCourseFilter(all)
      setTypeFilter(all)
      setDifficultyFilter(all)
      setTopicFilter(all)
    })
  }

  function focusCreate() {
    requestAnimationFrame(() => {
      if (createRef.current && !createRef.current.disabled) createRef.current.focus()
      else headingRef.current?.focus()
    })
  }

  function showSuccess(message: string) { setNotice({ message, error: false }) }
  function showError(message: string) { setNotice({ message, error: true }) }

  function created() {
    clearFilters()
    setSort("updated")
    showSuccess("Question created.")
  }

  function duplicated() {
    clearFilters()
    setSort("updated")
    showSuccess("Question duplicated with a new ID and no assessment links.")
    focusCreate()
  }

  function toggleQuestion(questionId: string, checked: boolean) {
    setSelectedIds((previous) => checked ? [...new Set([...previous, questionId])] : previous.filter((item) => item !== questionId))
  }

  function togglePage(checked: boolean) {
    const pageIds = pageQuestions.map((question) => question.id)
    setSelectedIds((previous) => checked ? [...new Set([...previous, ...pageIds])] : previous.filter((item) => !pageIds.includes(item)))
  }

  function deleteSelected() {
    const result = deleteQuestions(liveSelectedIds)
    if (result.success) {
      setBulkOpen(false)
      setSelectedIds([])
      showSuccess(`${result.deletedIds.length} ${result.deletedIds.length === 1 ? "question" : "questions"} deleted.`)
      focusCreate()
    } else setBulkError(result.error)
  }

  const courseOptions = [{ value: all, label: "All courses" }, ...courses.map((course) => ({ value: course.id, label: `${course.code} · ${course.semester}${course.status === "archived" ? " · Archived" : ""}` })), ...(hasMissingCourse ? [{ value: missingCourse, label: "Missing course" }] : [])]

  return (
    <div className={compact ? "space-y-5" : "space-y-6"}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          {!compact && <p className="mb-2 text-sm font-medium text-primary">INSTRUCTOR WORKSPACE</p>}
          <Heading ref={headingRef} tabIndex={-1} className={compact ? "text-xl font-semibold tracking-tight outline-none" : "text-3xl font-semibold tracking-tight outline-none"}>Question Bank</Heading>
          <p className="mt-2 text-base leading-6 text-muted-foreground">{compact ? "Manage the questions connected to this course." : "Build, organize, and reuse questions across your courses."}</p>
        </div>
        <QuestionEditor courseId={courseId} onSaved={created}>
          <Button ref={createRef} disabled={!canCreate} className="h-10 gap-2 px-4" data-new-question={compact ? "course" : "bank"}><Plus aria-hidden="true" />{compact ? "Add Question" : "New Question"}</Button>
        </QuestionEditor>
      </div>

      {!compact && <section aria-label="Question Bank statistics" className="grid gap-3 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3">
        {[
          { label: "Total questions", value: scopedQuestions.length, icon: LibraryBig },
          { label: "Total marks", value: scopedQuestions.reduce((total, question) => total + question.marks, 0), icon: CheckSquare },
          { label: "Linked courses", value: new Set(scopedQuestions.filter((question) => validCourseIds.has(question.courseId)).map((question) => question.courseId)).size, icon: BookOpen },
        ].map(({ label, value, icon: Icon }) => <Card key={label} className="flex-row items-center justify-between gap-3 px-5 py-4 shadow-xs ring-border"><div><p className="text-sm font-medium text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p></div><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary"><Icon className="size-5" aria-hidden="true" /></span></Card>)}
      </section>}

      {isReady && !canCreate && <p className="rounded-lg border bg-slate-100 px-4 py-3 text-sm leading-6 text-muted-foreground">{courseId ? "This course is archived. Existing questions remain available to review and edit; restore the course to add or duplicate questions." : <>Create or restore an active course before adding questions. <Link href="/courses" className="rounded font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">Manage courses</Link></>}</p>}

      <Card className="gap-4 p-4 shadow-xs ring-border sm:p-5">
        <div className="grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor={`${id}-search`}>Search questions</Label>
            <div className="relative"><Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" aria-hidden="true" /><Input id={`${id}-search`} type="search" value={query} onChange={(event) => changedFilters(() => setQuery(event.target.value))} placeholder="Search question text or topic…" className="h-10 pl-9" /></div>
          </div>
          {!courseId && <FilterSelect id={`${id}-course`} label="Course" value={courseFilter} options={courseOptions} onChange={(value) => changedFilters(() => { setCourseFilter(value); setTopicFilter(all) })} />}
          <FilterSelect id={`${id}-type`} label="Question type" value={typeFilter} options={[{ value: all, label: "All types" }, ...Object.entries(questionTypeLabels).map(([value, label]) => ({ value, label }))]} onChange={(value) => changedFilters(() => setTypeFilter(value))} />
          <FilterSelect id={`${id}-difficulty`} label="Difficulty" value={difficultyFilter} options={[{ value: all, label: "All difficulties" }, ...Object.entries(difficultyLabels).map(([value, label]) => ({ value, label }))]} onChange={(value) => changedFilters(() => setDifficultyFilter(value))} />
          <FilterSelect id={`${id}-topic`} label="Topic" value={topicFilter} options={[{ value: all, label: "All topics" }, ...topics.map((topic) => ({ value: topic, label: topic }))]} onChange={(value) => changedFilters(() => setTopicFilter(value))} />
          <FilterSelect id={`${id}-sort`} label="Sort by" value={sort} options={sortOptions} onChange={(value) => { setSort(value); setPage(1) }} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
          <p role="status" className="text-sm text-muted-foreground">{isReady ? `${filtered.length} ${filtered.length === 1 ? "question" : "questions"}${hasFilters ? ` of ${scopedQuestions.length}` : ""}` : "Loading saved questions…"}</p>
          <Button disabled={!hasFilters} variant="ghost" onClick={clearFilters} className="h-9 gap-1.5 text-muted-foreground"><X aria-hidden="true" />Clear filters</Button>
        </div>
      </Card>

      {notice && <p role={notice.error ? "alert" : "status"} className={notice.error ? "break-words rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" : "break-words rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"}>{notice.message}</p>}
      {initialQuestionId && isReady && !deepLinkQuestion && <p role="status" className="rounded-lg border bg-muted/50 px-4 py-3 text-sm text-muted-foreground">The requested question is not available in this browser.</p>}

      {liveSelectedIds.length > 0 && <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/15 bg-primary/5 px-4 py-3">
        <p className="text-sm font-medium">{liveSelectedIds.length} selected across pages</p>
        <div className="flex flex-wrap items-center gap-2"><Button variant="ghost" onClick={() => setSelectedIds([])} className="h-9">Clear selection</Button><Button ref={bulkTriggerRef} disabled={!isReady} variant="destructive" onClick={() => { setBulkError(""); setBulkOpen(true) }} className="h-9 gap-2 px-3"><Trash2 aria-hidden="true" />Delete selected</Button></div>
      </div>}

      {filtered.length === 0 ? <Card className="items-center gap-3 px-5 py-9 text-center shadow-xs ring-border">
        <span className="flex size-11 items-center justify-center rounded-xl bg-muted text-muted-foreground">{scopedQuestions.length === 0 ? <LibraryBig aria-hidden="true" /> : <SearchX aria-hidden="true" />}</span>
        <h3 className="text-lg font-semibold">{scopedQuestions.length === 0 ? "Your Question Bank starts here" : "No questions match your filters"}</h3>
        <p className="max-w-md text-base leading-6 text-muted-foreground">{scopedQuestions.length === 0 ? "Add your first question to begin building reusable assessment material." : "Try another question, topic, or filter combination."}</p>
        {hasFilters && <Button variant="outline" onClick={clearFilters} className="mt-1 h-10 px-4">Clear filters</Button>}
      </Card> : <Card className="gap-0 py-0 shadow-xs ring-border">
        <p className="px-5 py-3 text-xs text-muted-foreground lg:hidden">Scroll horizontally to see all question columns.</p>
        <QuestionTable questions={pageQuestions} courses={courses} selectedIds={liveSelectedIds} isReady={isReady} onToggleQuestion={toggleQuestion} onTogglePage={togglePage} onChanged={showSuccess} onError={showError} onDuplicated={duplicated} onFocusFallback={focusCreate} />
        <div className="flex flex-wrap items-center justify-between gap-4 border-t bg-slate-50/50 px-5 py-3">
          <p className="text-sm text-muted-foreground">Showing {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filtered.length)} of {filtered.length}</p>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2"><Label htmlFor={`${id}-page-size`} className="text-sm font-normal text-muted-foreground">Per page</Label><Select value={String(pageSize)} onValueChange={(value) => { if (value) { setPageSize(Number(value)); setPage(1) } }} items={{ "5": "5", "10": "10", "20": "20" }}><SelectTrigger id={`${id}-page-size`} className="h-9 w-20 data-[size=default]:h-9"><SelectValue /></SelectTrigger><SelectContent>{[5, 10, 20].map((size) => <SelectItem key={size} value={String(size)}>{size}</SelectItem>)}</SelectContent></Select></div>
            <nav aria-label="Question pagination" className="flex items-center gap-2"><Button variant="outline" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} className="h-9">Previous</Button><span className="px-1 text-sm tabular-nums">{currentPage} / {pageCount}</span><Button variant="outline" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)} className="h-9">Next</Button></nav>
          </div>
        </div>
      </Card>}

      <Dialog open={bulkOpen} onOpenChange={(open) => { setBulkOpen(open); if (!open) setBulkError("") }}>
        <DialogContent initialFocus={cancelRef} finalFocus={bulkTriggerRef} className="max-h-[calc(100svh-2rem)] overflow-y-auto p-6 sm:max-w-md">
          <DialogHeader className="gap-3 pr-5"><DialogTitle className="text-xl font-semibold">Delete {liveSelectedIds.length} selected {liveSelectedIds.length === 1 ? "question" : "questions"}?</DialogTitle><DialogDescription>This removes the selected questions and their answer keys from this browser. This action cannot be undone.</DialogDescription></DialogHeader>
          <p className="rounded-lg border bg-muted/40 p-3 text-sm leading-6">{blockedSelected.length > 0 ? `${blockedSelected.length} selected ${blockedSelected.length === 1 ? "question is" : "questions are"} linked to assessments. No questions will be deleted. Cancel and deselect linked questions to continue.` : "Assessment records are never deleted or changed by this operation."}</p>
          {bulkError && <p role="alert" className="text-sm text-destructive">{bulkError}</p>}
          <DialogFooter className="-mx-6 -mb-6 p-4"><Button ref={cancelRef} variant="outline" onClick={() => setBulkOpen(false)} className="h-10 px-4">Cancel</Button><Button disabled={!isReady || liveSelectedIds.length === 0 || blockedSelected.length > 0} variant="destructive" onClick={deleteSelected} className="h-10 px-4">Delete selected</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      {deepLinkQuestion && isReady && <LinkedQuestionPreview key={deepLinkQuestion.id} question={deepLinkQuestion} finalFocus={canCreate ? createRef : headingRef} />}
    </div>
  )
}
