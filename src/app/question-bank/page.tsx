import type { Metadata } from "next"

import { QuestionBank } from "@/components/questions/question-bank"

export const metadata: Metadata = { title: "Question Bank" }

export default async function QuestionBankPage({
  searchParams,
}: {
  searchParams: Promise<{ question?: string | string[] }>
}) {
  const { question } = await searchParams
  return <QuestionBank initialQuestionId={typeof question === "string" ? question : undefined} />
}
