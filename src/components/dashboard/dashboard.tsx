"use client"

import Link from "next/link"
import { BookOpen, CalendarDays, ClipboardList, FilePenLine, LibraryBig, Plus } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { assessments, instructor, semester } from "@/data/mock-data"
import { useCourses } from "@/components/courses/course-provider"
import { useQuestions } from "@/components/questions/question-provider"

import { CourseCard } from "./course-card"
import { QuickActions } from "./quick-actions"
import { RecentAssessments } from "./recent-assessments"
import { StatCard } from "./stat-card"

export function Dashboard() {
  const { courses } = useCourses()
  const { questions } = useQuestions()
  const courseAssessments = assessments.filter((assessment) => courses.some((course) => course.id === assessment.courseId))
  const questionCount = questions.length
  const assessmentCount = courses.reduce((total, course) => total + course.assessmentCount, 0)
  const draftCount = courseAssessments.filter((assessment) => assessment.status === "Draft").length
  const recentAssessments = [...courseAssessments].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
        <div>
          <p className="mb-2 text-sm font-medium text-primary">INSTRUCTOR WORKSPACE</p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Welcome back, {instructor.firstName}.</h1>
          <p className="mt-2 text-base leading-6 text-muted-foreground">Here’s an overview of your courses and assessments.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:justify-end">
          <Badge variant="outline" className="h-9 gap-2 rounded-lg bg-white px-3 text-sm font-medium text-slate-600">
            <CalendarDays className="size-4! text-slate-400" aria-hidden="true" />
            {semester}
          </Badge>
          <div className="flex flex-col items-start gap-1.5 sm:items-end">
            <Button disabled className="h-9 gap-2 px-3 disabled:opacity-70">
              <Plus className="size-4" aria-hidden="true" />
              Create assessment
            </Button>
            <span className="text-xs text-muted-foreground">Coming soon</span>
          </div>
        </div>
      </div>

      <section aria-label="Dashboard statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Courses" value={courses.length} description="Courses in your workspace" icon={BookOpen} iconClassName="bg-indigo-50 text-indigo-700" />
        <StatCard label="Total Questions" value={questionCount} description="In your shared question bank" icon={LibraryBig} iconClassName="bg-sky-50 text-sky-700" />
        <StatCard label="Total Assessments" value={assessmentCount} description="Across all of your courses" icon={ClipboardList} iconClassName="bg-violet-50 text-violet-700" />
        <StatCard label="Draft Assessments" value={draftCount} description="Waiting for your next steps" icon={FilePenLine} iconClassName="bg-amber-50 text-amber-700" />
      </section>

      <div className="grid items-stretch gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-labelledby="my-courses-heading" className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2 id="my-courses-heading" className="text-lg font-semibold tracking-tight">My Courses</h2>
              <Badge variant="secondary" className="h-6 min-w-6 px-1.5 text-sm text-slate-600">{courses.length}</Badge>
            </div>
            <Button nativeButton={false} role="link" render={<Link href="/courses" />} variant="ghost" className="h-9 px-2 text-primary">
              View all courses
            </Button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {courses.map((course) => <CourseCard key={course.id} course={course} />)}
            {courses.length === 0 && (
              <div className="col-span-full rounded-xl border border-dashed bg-card px-6 py-10 text-center">
                <BookOpen className="mx-auto mb-3 size-7 text-muted-foreground" aria-hidden="true" />
                <h3 className="font-semibold">No courses yet</h3>
                <p className="mt-2 text-sm text-muted-foreground">Create your first course using Quick actions.</p>
              </div>
            )}
          </div>
        </section>
        <QuickActions />
      </div>

      <RecentAssessments assessments={recentAssessments} courses={courses} totalCount={assessmentCount} />
      <p className="text-center text-xs leading-5 text-muted-foreground">
        AssessHub prototype · Courses and questions are saved in this browser. Assessment content is sample data.
      </p>
    </div>
  )
}
