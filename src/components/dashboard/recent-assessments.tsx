"use client"

import Link from "next/link"
import { Eye, FileText } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import type { Assessment, Course } from "@/types/assesshub"

interface RecentAssessmentsProps {
  assessments: Assessment[]
  courses: Course[]
  totalCount: number
}

interface AssessmentDetailsProps {
  assessment: Assessment
  course: Course | undefined
}

const statusStyles: Record<Assessment["status"], string> = {
  Published: "border-emerald-200 bg-emerald-50 text-emerald-800",
  Draft: "border-amber-200 bg-amber-50 text-amber-800",
  Scheduled: "border-indigo-200 bg-indigo-50 text-indigo-700",
}

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

function formatDate(date: string) {
  return dateFormatter.format(new Date(`${date}T12:00:00Z`))
}

function AssessmentStatus({ status }: { status: Assessment["status"] }) {
  return <Badge variant="outline" className={cn("h-7 px-2.5 text-sm font-medium", statusStyles[status])}>{status}</Badge>
}

function AssessmentDetails({ assessment, course }: AssessmentDetailsProps) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="ghost" size="icon" className="size-9 text-slate-500" aria-label={`View details for ${assessment.title}`} />}>
        <Eye className="size-4" aria-hidden="true" />
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100svh-2rem)] gap-6 overflow-y-auto p-6 sm:max-w-lg">
        <DialogHeader className="gap-3 pr-5">
          <div className="flex size-11 items-center justify-center rounded-xl bg-indigo-50 text-primary">
            <FileText className="size-5" aria-hidden="true" />
          </div>
          <DialogTitle className="text-xl leading-7 font-semibold">{assessment.title}</DialogTitle>
          <DialogDescription>A read-only preview of this sample assessment.</DialogDescription>
        </DialogHeader>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-5 text-sm">
          <div className="col-span-2">
            <dt className="text-muted-foreground">Course</dt>
            <dd className="mt-1 font-medium">{course ? `${course.code} — ${course.title}` : assessment.courseId}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Assessment type</dt>
            <dd className="mt-1 font-medium">{assessment.type}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Questions</dt>
            <dd className="mt-1 font-medium">{assessment.questionCount}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Date</dt>
            <dd className="mt-1 font-medium"><time dateTime={assessment.date}>{formatDate(assessment.date)}</time></dd>
          </div>
          <div>
            <dt className="mb-1 text-muted-foreground">Status</dt>
            <dd><AssessmentStatus status={assessment.status} /></dd>
          </div>
        </dl>
        <p className="rounded-lg border bg-slate-50 p-3 text-sm leading-6 text-muted-foreground">
          Editing and publishing tools are coming soon.
        </p>
        <DialogFooter showCloseButton className="-mx-6 -mb-6 p-4" />
      </DialogContent>
    </Dialog>
  )
}

export function RecentAssessments({ assessments, courses, totalCount }: RecentAssessmentsProps) {
  return (
    <section aria-labelledby="recent-assessments-heading" className="min-w-0">
      <Card className="gap-0 py-0 shadow-xs ring-border">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
          <div>
            <h2 id="recent-assessments-heading" className="text-lg font-semibold tracking-tight">Recent assessments</h2>
            <p className="mt-1 text-sm text-muted-foreground">Your latest assessments across all courses.</p>
          </div>
          <Button variant="outline" nativeButton={false} role="link" render={<Link href="/assessments" />} className="h-9 bg-white px-3">
            View all assessments
          </Button>
        </CardHeader>
        <p className="px-5 pb-3 text-xs text-muted-foreground lg:hidden">Scroll horizontally to see all columns.</p>
        <Table className="min-w-[860px]" aria-label="Recent assessments">
          <TableHeader className="border-t bg-slate-50/80">
            <TableRow className="hover:bg-transparent">
              <TableHead scope="col" className="h-11 pl-6 text-sm font-medium text-slate-500">Assessment title</TableHead>
              <TableHead scope="col" className="text-sm font-medium text-slate-500">Course</TableHead>
              <TableHead scope="col" className="text-sm font-medium text-slate-500">Type</TableHead>
              <TableHead scope="col" className="text-center text-sm font-medium text-slate-500">Questions</TableHead>
              <TableHead scope="col" className="text-sm font-medium text-slate-500">Date</TableHead>
              <TableHead scope="col" className="text-sm font-medium text-slate-500">Status</TableHead>
              <TableHead scope="col" className="pr-6 text-right text-sm font-medium text-slate-500">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {assessments.map((assessment) => {
              const course = courses.find((item) => item.id === assessment.courseId)
              return (
                <TableRow key={assessment.id}>
                  <TableCell className="max-w-72 py-4 pl-6 font-medium whitespace-normal">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-slate-50 text-slate-400">
                        <FileText className="size-4" aria-hidden="true" />
                      </span>
                      <span>{assessment.title}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium text-slate-600">{course?.code ?? assessment.courseId}</TableCell>
                  <TableCell className="text-slate-600">{assessment.type}</TableCell>
                  <TableCell className="text-center tabular-nums text-slate-600">{assessment.questionCount}</TableCell>
                  <TableCell className="text-slate-600"><time dateTime={assessment.date}>{formatDate(assessment.date)}</time></TableCell>
                  <TableCell><AssessmentStatus status={assessment.status} /></TableCell>
                  <TableCell className="pr-5 text-right"><AssessmentDetails assessment={assessment} course={course} /></TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t bg-slate-50/50 px-6 py-3 text-sm text-muted-foreground">
          <span>Showing {assessments.length} of {totalCount} assessments</span>
          <span>Sample data</span>
        </div>
      </Card>
    </section>
  )
}
