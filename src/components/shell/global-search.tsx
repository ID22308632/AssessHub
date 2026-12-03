"use client"

import { useState } from "react"
import Link from "next/link"
import { BookOpen, ClipboardList, LibraryBig, Search } from "lucide-react"

import { assessments } from "@/data/mock-data"
import { useCourses } from "@/components/courses/course-provider"
import { useQuestions } from "@/components/questions/question-provider"
import { questionTypeLabels } from "@/types/question"
import { navigationItems } from "@/lib/navigation"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

interface SearchResult {
  id: string
  title: string
  description: string
  href: string
  kind: "page" | "course" | "assessment" | "question"
}

export function GlobalSearch() {
  const { courses } = useCourses()
  const { questions } = useQuestions()
  const searchItems: SearchResult[] = [
    ...navigationItems.map((item) => ({
      id: `page-${item.href}`,
      title: item.title,
      description: "Workspace page",
      href: item.href,
      kind: "page" as const,
    })),
    ...courses.map((course) => ({
      id: `course-${course.id}`,
      title: `${course.code} — ${course.title}`,
      description: `${course.semester} · ${course.status === "active" ? "Active" : "Archived"} course`,
      href: `/courses/${course.id}`,
      kind: "course" as const,
    })),
    ...questions.map((question) => ({
      id: `question-${question.id}`,
      title: question.text,
      description: `${courses.find((course) => course.id === question.courseId)?.code ?? "Unavailable course"} · ${question.topic} · ${questionTypeLabels[question.type]}`,
      href: `/question-bank?question=${encodeURIComponent(question.id)}`,
      kind: "question" as const,
    })),
    ...assessments.filter((assessment) => courses.some((course) => course.id === assessment.courseId)).map((assessment) => ({
      id: `assessment-${assessment.id}`,
      title: assessment.title,
      description: `${courses.find((course) => course.id === assessment.courseId)?.code ?? ""} · Sample assessment · Open Assessments`,
      href: "/assessments",
      kind: "assessment" as const,
    })),
  ]

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const normalizedQuery = query.trim().toLowerCase()
  const results = searchItems.filter((item) => `${item.title} ${item.description}`.toLowerCase().includes(normalizedQuery)).slice(0, 8)

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) setQuery("")
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={<Button variant="outline" className="size-10 border-transparent bg-transparent px-0 text-muted-foreground lg:w-52 lg:justify-start lg:gap-2 lg:border-border lg:bg-muted/40 lg:px-3 xl:w-64" aria-label="Search workspace" />}
      >
        <Search aria-hidden="true" />
        <span className="hidden font-normal lg:inline">Search workspace…</span>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100svh-2rem)] gap-5 overflow-y-auto p-5 sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Search workspace</DialogTitle>
          <DialogDescription>Find courses, questions, sample assessments, and workspace pages.</DialogDescription>
        </DialogHeader>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            aria-label="Search pages, courses, questions, and assessments"
            placeholder="Search by text, topic, or course code…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-10 pl-9"
          />
        </div>
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground" aria-live="polite">
            {normalizedQuery ? `${results.length} ${results.length === 1 ? "result" : "results"}${results.length === 8 ? " shown" : ""}` : "Browse workspace"}
          </p>
          <ul className="max-h-[min(50svh,360px)] space-y-1 overflow-y-auto">
            {results.map((item) => {
              const Icon = item.kind === "assessment" ? ClipboardList : item.kind === "course" ? BookOpen : item.kind === "question" ? LibraryBig : Search
              return (
                <li key={item.id}>
                  <Link href={item.href} onClick={() => handleOpenChange(false)} className="flex items-center gap-3 rounded-lg p-3 outline-none hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted/40 text-muted-foreground"><Icon className="size-4" aria-hidden="true" /></span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{item.title}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{item.description}</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
          {results.length === 0 && (
            <p className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">No matches. Try a course code such as CMPE431.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
