"use client"

import { useState } from "react"
import { BookPlus, FilePlus2, ListPlus, Plus } from "lucide-react"

import { CourseFormDialog } from "@/components/courses/course-form-dialog"
import { useCourses } from "@/components/courses/course-provider"
import { QuestionEditor } from "@/components/questions/question-editor"
import { useQuestions } from "@/components/questions/question-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card"

const actions = [
  { kind: "course", title: "Create a course", description: "Set up your next learning space", icon: BookPlus, available: true },
  { kind: "question", title: "Add a question", description: "Build your reusable question bank", icon: ListPlus, available: true },
  { kind: "assessment", title: "Create an assessment", description: "Put your questions into practice", icon: FilePlus2, available: false },
]

export function QuickActions() {
  const { courses, isReady } = useCourses()
  const { isReady: questionsReady } = useQuestions()
  const hasActiveCourse = courses.some((course) => course.status === "active")
  const [message, setMessage] = useState("")

  return (
    <Card className="h-full gap-5 py-5 shadow-xs ring-border">
      <CardHeader className="gap-1.5 px-5">
        <div className="flex items-center gap-2">
          <Plus className="size-4 text-primary" aria-hidden="true" />
          <h2 className="text-lg font-semibold tracking-tight">Quick actions</h2>
        </div>
        <CardDescription>Start something new for your courses.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3 px-5">
        {actions.map(({ kind, title, description, icon: Icon, available }) => (
          <div key={title} className="rounded-xl border bg-slate-50/50 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="flex size-9 items-center justify-center rounded-lg border bg-white text-slate-500">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <Badge variant={available ? "secondary" : "outline"} className="h-6 px-2 text-xs">
                {available ? "Available" : "Coming soon"}
              </Badge>
            </div>
            {kind === "course" ? (
              <CourseFormDialog onSaved={(course) => setMessage(`${course.code} was created.`)}>
                <Button disabled={!isReady} variant="ghost" className="h-auto justify-start p-0 text-sm font-semibold text-primary">
                  {title}
                </Button>
              </CourseFormDialog>
            ) : kind === "question" ? (
              <QuestionEditor onSaved={(question) => setMessage(`Question added to ${courses.find((course) => course.id === question.courseId)?.code ?? "your course"}.`)}>
                <Button disabled={!questionsReady || !hasActiveCourse} variant="ghost" className="h-auto justify-start p-0 text-sm font-semibold text-primary">
                  {title}
                </Button>
              </QuestionEditor>
            ) : (
              <Button disabled variant="ghost" className="h-auto justify-start p-0 text-sm font-semibold disabled:opacity-100">
                {title}
              </Button>
            )}
            <p className="mt-1 text-sm leading-5 text-muted-foreground">{kind === "question" && !hasActiveCourse ? "Create or restore an active course to add questions." : description}</p>
          </div>
        ))}
        <p role="status" className="mt-auto break-words pt-1 text-sm leading-5 text-muted-foreground">
          {message || "Assessment creation tools are coming soon."}
        </p>
      </CardContent>
    </Card>
  )
}
