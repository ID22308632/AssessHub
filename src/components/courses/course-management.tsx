"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { Archive, BookOpen, CircleCheck, LayoutGrid, List, Plus, Search, SearchX, X } from "lucide-react"

import { CourseActions } from "@/components/courses/course-actions"
import { CourseFormDialog } from "@/components/courses/course-form-dialog"
import { useCourses } from "@/components/courses/course-provider"
import { CourseStatusBadge } from "@/components/courses/course-status-badge"
import { ManagedCourseCard } from "@/components/courses/managed-course-card"
import { StatCard } from "@/components/dashboard/stat-card"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { Course } from "@/types/assesshub"

type SortOrder = "created-desc" | "name-asc" | "code-asc"
const allSemesters = "__all_semesters__"
const statusItems = { all: "All statuses", active: "Active", archived: "Archived" }
const sortItems = { "created-desc": "Newest first", "name-asc": "Course name (A–Z)", "code-asc": "Course code (A–Z)" }
const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" })

export function CourseManagement() {
  const { courses, isReady } = useCourses()
  const [query, setQuery] = useState("")
  const [semesterFilter, setSemesterFilter] = useState(allSemesters)
  const [statusFilter, setStatusFilter] = useState("all")
  const [sort, setSort] = useState<SortOrder>("created-desc")
  const [view, setView] = useState<"grid" | "list">("grid")
  const [announcement, setAnnouncement] = useState("")
  const newCourseRef = useRef<HTMLButtonElement>(null)
  const semesters = [...new Set(courses.map((course) => course.semester))].sort(collator.compare)
  const semesterItems = [{ value: allSemesters, label: "All semesters" }, ...semesters.map((value) => ({ value, label: value }))]
  const normalizedQuery = query.trim().toLowerCase()
  const visibleCourses = courses.filter((course) => {
    return `${course.code} ${course.title}`.toLowerCase().includes(normalizedQuery)
      && (semesterFilter === allSemesters || course.semester === semesterFilter)
      && (statusFilter === "all" || course.status === statusFilter)
  }).sort((a, b) => {
    if (sort === "name-asc") return collator.compare(a.title, b.title) || collator.compare(a.code, b.code)
    if (sort === "code-asc") return collator.compare(a.code, b.code) || collator.compare(a.title, b.title)
    return b.createdAt.localeCompare(a.createdAt) || collator.compare(a.code, b.code)
  })
  const hasFilters = !!query || semesterFilter !== allSemesters || statusFilter !== "all"

  function clearFilters() {
    setQuery("")
    setSemesterFilter(allSemesters)
    setStatusFilter("all")
  }

  function handleCreated(course: Course) {
    clearFilters()
    setSort("created-desc")
    setAnnouncement(`${course.code} created.`)
  }

  function focusAfterDeletion() {
    // The deleted card and its dialog trigger disappear in the next commit.
    requestAnimationFrame(() => newCourseRef.current?.focus())
  }

  const createButton = <Button ref={newCourseRef} id="new-course-button" disabled={!isReady} className="h-10 gap-2 px-4"><Plus aria-hidden="true" />New Course</Button>

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-medium text-primary">INSTRUCTOR WORKSPACE</p>
          <h1 className="text-3xl font-semibold tracking-tight">My Courses</h1>
          <p className="mt-2 text-base leading-6 text-muted-foreground">Organize your courses and keep your teaching resources connected.</p>
        </div>
        <CourseFormDialog onSaved={handleCreated}>{createButton}</CourseFormDialog>
      </div>

      <section aria-label="Course statistics" className="grid gap-4 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total Courses" value={courses.length} description="All courses in your workspace" icon={BookOpen} iconClassName="bg-indigo-50 text-indigo-700" />
        <StatCard label="Active Courses" value={courses.filter((course) => course.status === "active").length} description="In your current teaching list" icon={CircleCheck} iconClassName="bg-emerald-50 text-emerald-700" />
        <StatCard label="Archived Courses" value={courses.filter((course) => course.status === "archived").length} description="Preserved for future reference" icon={Archive} iconClassName="bg-slate-100 text-slate-600" />
      </section>

      <Card className="gap-5 p-5 shadow-xs ring-border">
        <div className="grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_180px_160px_190px]">
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor="course-search">Search courses</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" aria-hidden="true" />
              <Input id="course-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search course code or name…" className="h-10 pl-9" />
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor="course-semester-filter">Semester</Label>
            <Select value={semesterFilter} onValueChange={(value) => { if (value) setSemesterFilter(value) }} items={semesterItems}>
              <SelectTrigger id="course-semester-filter" className="h-10 w-full data-[size=default]:h-10"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value={allSemesters}>All semesters</SelectItem>{semesters.map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor="course-status-filter">Status</Label>
            <Select value={statusFilter} onValueChange={(value) => { if (value) setStatusFilter(value) }} items={statusItems}>
              <SelectTrigger id="course-status-filter" className="h-10 w-full data-[size=default]:h-10"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">All statuses</SelectItem><SelectItem value="active">Active</SelectItem><SelectItem value="archived">Archived</SelectItem></SelectContent>
            </Select>
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor="course-sort">Sort by</Label>
            <Select value={sort} onValueChange={(value) => { if (value) setSort(value) }} items={sortItems}>
              <SelectTrigger id="course-sort" className="h-10 w-full data-[size=default]:h-10"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="created-desc">Newest first</SelectItem><SelectItem value="name-asc">Course name (A–Z)</SelectItem><SelectItem value="code-asc">Course code (A–Z)</SelectItem></SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <p role="status" className="text-sm text-muted-foreground">{isReady ? `${visibleCourses.length} ${visibleCourses.length === 1 ? "course" : "courses"}${hasFilters ? ` of ${courses.length}` : ""}` : "Loading saved courses…"}</p>
          <div className="flex items-center gap-3">
            {hasFilters && <Button variant="ghost" onClick={clearFilters} className="h-9 gap-1.5 text-muted-foreground"><X aria-hidden="true" />Clear filters</Button>}
            <div role="group" aria-label="Course view" className="flex rounded-lg border bg-white p-1">
              <Button variant={view === "grid" ? "secondary" : "ghost"} size="icon" aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => setView("grid")}><LayoutGrid aria-hidden="true" /></Button>
              <Button variant={view === "list" ? "secondary" : "ghost"} size="icon" aria-label="List view" aria-pressed={view === "list"} onClick={() => setView("list")}><List aria-hidden="true" /></Button>
            </div>
          </div>
        </div>
      </Card>

      {announcement && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{announcement}</p>}

      {visibleCourses.length === 0 ? (
        <Card className="items-center gap-4 px-6 py-12 text-center shadow-xs ring-border">
          <span className="flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">{courses.length === 0 ? <BookOpen aria-hidden="true" /> : <SearchX aria-hidden="true" />}</span>
          <div className="space-y-2">
            <h2 className="text-xl font-semibold">{courses.length === 0 ? "Your course workspace starts here" : "No courses match your filters"}</h2>
            <p className="max-w-md text-base leading-6 text-muted-foreground">{courses.length === 0 ? "Create your first course to begin organizing your teaching and assessment resources." : "Try another course code or name, or clear your filters to see all courses."}</p>
          </div>
          {courses.length === 0 ? <CourseFormDialog onSaved={handleCreated}><Button disabled={!isReady} className="h-10 gap-2 px-4"><Plus aria-hidden="true" />New Course</Button></CourseFormDialog> : <Button variant="outline" onClick={clearFilters} className="h-10 px-4">Clear filters</Button>}
        </Card>
      ) : view === "grid" ? (
        <section aria-label="Course grid" className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visibleCourses.map((course) => <ManagedCourseCard key={course.id} course={course} onChanged={setAnnouncement} onDeleted={focusAfterDeletion} />)}
        </section>
      ) : (
        <Card className="gap-0 py-0 shadow-xs ring-border">
          <p className="px-5 py-3 text-xs text-muted-foreground lg:hidden">Scroll horizontally to see all columns.</p>
          <Table aria-label="Course list" className="min-w-[840px]">
            <TableHeader className="bg-slate-50/80"><TableRow><TableHead scope="col" className="pl-5">Course</TableHead><TableHead scope="col">Department</TableHead><TableHead scope="col">Semester</TableHead><TableHead scope="col">Status</TableHead><TableHead scope="col" className="text-center">Questions</TableHead><TableHead scope="col" className="text-center">Assessments</TableHead><TableHead scope="col" className="pr-5 text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>{visibleCourses.map((course) => <TableRow key={course.id}>
              <TableCell className="max-w-80 py-4 pl-5 whitespace-normal"><Link href={`/courses/${course.id}`} className="rounded font-medium outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"><span className="block break-words text-sm text-primary">{course.code}</span><span className="mt-1 block break-words">{course.title}</span></Link></TableCell>
              <TableCell className="max-w-44 whitespace-normal text-muted-foreground">{course.department}</TableCell><TableCell className="text-muted-foreground">{course.semester}</TableCell><TableCell><CourseStatusBadge status={course.status} /></TableCell><TableCell className="text-center tabular-nums">{course.questionCount}</TableCell><TableCell className="text-center tabular-nums">{course.assessmentCount}</TableCell><TableCell className="pr-5 text-right"><CourseActions course={course} onChanged={setAnnouncement} onDeleted={focusAfterDeletion} /></TableCell>
            </TableRow>)}</TableBody>
          </Table>
        </Card>
      )}
      <p className="text-center text-xs leading-5 text-muted-foreground">Prototype workspace · Course changes are saved in this browser.</p>
    </div>
  )
}
