import type { Metadata } from "next"
import { ClipboardList } from "lucide-react"

import { WorkspacePlaceholder } from "@/components/workspace-placeholder"

export const metadata: Metadata = { title: "Assessments" }

export default function AssessmentsPage() {
  return (
    <WorkspacePlaceholder
      title="Assessments"
      description="Prepare meaningful quizzes, assignments, and exams from one workspace."
      icon={ClipboardList}
      actionLabel="Create assessment"
      features={[
        { title: "Build an assessment", description: "Choose a course, select questions, and define the assessment format." },
        { title: "Refine your drafts", description: "Review questions and marking before an assessment is ready to publish." },
        { title: "Schedule and publish", description: "Set availability dates and manage the assessment lifecycle." },
      ]}
    />
  )
}
