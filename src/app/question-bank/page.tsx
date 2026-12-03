import type { Metadata } from "next"
import { LibraryBig } from "lucide-react"

import { WorkspacePlaceholder } from "@/components/workspace-placeholder"

export const metadata: Metadata = { title: "Question Bank" }

export default function QuestionBankPage() {
  return (
    <WorkspacePlaceholder
      title="Question Bank"
      description="Build a reusable library of questions for every course you teach."
      icon={LibraryBig}
      actionLabel="Create question"
      features={[
        { title: "Write and organize questions", description: "Group questions by course, topic, type, and difficulty." },
        { title: "Define answers and marks", description: "Add answer options, correct responses, and grading guidance." },
        { title: "Reuse your best material", description: "Find existing questions and add them to new assessments." },
      ]}
    />
  )
}
