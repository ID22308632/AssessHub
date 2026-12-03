"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { BookOpen, CalendarDays, ClipboardList, LibraryBig, Pencil, Users } from "lucide-react"

import { CourseActions } from "@/components/courses/course-actions"
import { CourseFormDialog } from "@/components/courses/course-form-dialog"
import { useCourses } from "@/components/courses/course-provider"
import { CourseStatusBadge } from "@/components/courses/course-status-badge"
import { RecentAssessments } from "@/components/dashboard/recent-assessments"
import { StatCard } from "@/components/dashboard/stat-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { assessments } from "@/data/mock-data"

const createdDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

export function CourseDetails({ courseId }: { courseId: string }) {
  const { courses, isReady } = useCourses()
  const router = useRouter()
  const [message, setMessage] = useState("")
  const course = courses.find((item) => item.id === courseId)

  if (!isReady) {
    return (
      <div aria-busy="true" aria-label="Loading course" className="space-y-6">
        <span className="sr-only">Loading course information.</span>
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    )
  }

  if (!course) {
    return (
      <Card className="mx-auto max-w-2xl py-10 text-center shadow-xs ring-border">
        <CardContent className="space-y-4 px-6">
          <BookOpen className="mx-auto size-10 text-muted-foreground" aria-hidden="true" />
          <h1 className="text-2xl font-semibold tracking-tight">Course not found</h1>
          <p className="text-base text-muted-foreground">This course may have been deleted or isn&apos;t saved in this browser.</p>
          <Link href="/courses" className="inline-block rounded-md px-2 py-2 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">Back to Courses</Link>
        </CardContent>
      </Card>
    )
  }

  const courseAssessments = assessments.filter((assessment) => assessment.courseId === course.id)

  return (
    <div className="space-y-8">
      <div className="space-y-5">
        <Link href="/courses" className="inline-block rounded-sm text-sm font-medium text-muted-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">Back to Courses</Link>
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0 flex-1 basis-72">
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <p className="break-all text-sm font-semibold text-primary">{course.code}</p>
              <CourseStatusBadge status={course.status} />
            </div>
            <h1 className="break-words text-2xl font-semibold tracking-tight sm:text-3xl">{course.title}</h1>
            <p className="mt-3 flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
              <span className="min-w-0 max-w-full [overflow-wrap:anywhere]">{course.department}</span>
              <span className="inline-flex min-w-0 max-w-full items-center gap-1.5"><CalendarDays className="size-4 shrink-0" aria-hidden="true" /><span className="min-w-0 [overflow-wrap:anywhere]">{course.semester}</span></span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <CourseFormDialog course={course} onSaved={() => setMessage("Course information updated.")}>
              <Button variant="outline" className="h-10 bg-card px-4"><Pencil aria-hidden="true" /> Edit course</Button>
            </CourseFormDialog>
            <CourseActions course={course} onChanged={setMessage} onDeleted={() => router.push("/courses")} />
          </div>
        </div>
        {course.status === "archived" && (
          <p className="rounded-lg border bg-slate-100 p-4 text-sm leading-6 text-muted-foreground">This course is archived. Its information, questions, and assessments are retained. You can restore it from the course actions menu.</p>
        )}
        <p role="status" className={message ? "text-sm text-primary" : "sr-only"}>{message}</p>
      </div>

      <section aria-label="Course overview statistics" className="grid gap-4 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Students" value={course.studentCount} description="Enrolled in this course" icon={Users} iconClassName="bg-sky-50 text-sky-700" />
        <StatCard label="Questions" value={course.questionCount} description="Linked to this course" icon={LibraryBig} iconClassName="bg-indigo-50 text-indigo-700" />
        <StatCard label="Assessments" value={course.assessmentCount} description="Linked to this course" icon={ClipboardList} iconClassName="bg-violet-50 text-violet-700" />
      </section>

      <Card className="shadow-xs ring-border [--card-spacing:--spacing(6)]">
        <CardHeader><h2 className="text-lg font-semibold">Course information</h2></CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="mb-2 text-sm font-medium">Description</h3>
            <p className="whitespace-pre-wrap break-words text-base leading-7 text-muted-foreground">{course.description || "No description added yet."}</p>
          </div>
          <dl className="grid gap-5 border-t pt-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div><dt className="text-muted-foreground">Course code</dt><dd className="mt-1 break-all font-medium">{course.code}</dd></div>
            <div><dt className="text-muted-foreground">Department</dt><dd className="mt-1 break-words font-medium">{course.department}</dd></div>
            <div><dt className="text-muted-foreground">Semester</dt><dd className="mt-1 break-words font-medium">{course.semester}</dd></div>
            <div><dt className="text-muted-foreground">Created</dt><dd className="mt-1 font-medium"><time dateTime={course.createdAt}>{createdDateFormatter.format(new Date(course.createdAt))}</time></dd></div>
          </dl>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {[
          { title: "Question Bank", icon: LibraryBig, count: course.questionCount, unit: "questions", action: "Add question", description: "Question authoring and organization will be available in a future phase." },
          { title: "Assessments", icon: ClipboardList, count: course.assessmentCount, unit: "assessments", action: "Create assessment", description: "Assessment creation, editing, and publishing will be available in a future phase." },
        ].map(({ title, icon: Icon, count, unit, action, description }) => (
          <Card key={title} className="shadow-xs ring-border [--card-spacing:--spacing(6)]">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg font-semibold"><Icon className="size-5 text-primary" aria-hidden="true" />{title}</h2>
                <Badge variant="secondary" className="h-6">Coming soon</Badge>
              </div>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col items-start gap-4">
              <p className="text-base font-medium">{count} {unit} linked to this course</p>
              <p className="flex-1 text-sm leading-6 text-muted-foreground">{description}</p>
              <Button disabled variant="outline" className="h-auto min-h-10 max-w-full whitespace-normal bg-card px-4 py-2">{action} · Coming soon</Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {courseAssessments.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">Read-only sample assessments for {course.code}.</p>
          <RecentAssessments assessments={courseAssessments} courses={[course]} totalCount={course.assessmentCount} />
        </div>
      )}
    </div>
  )
}
