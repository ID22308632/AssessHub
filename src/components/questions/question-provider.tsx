"use client"

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react"

import { useCourses } from "@/components/courses/course-provider"
import { createQuestion, deleteQuestions, duplicateQuestion, getQuestionSnapshot, getServerQuestionSnapshot, subscribeToQuestions, updateQuestion, type QuestionStoreSnapshot } from "@/lib/question-store"
import type { QuestionInput } from "@/types/question"

interface QuestionContextValue extends QuestionStoreSnapshot {
  createQuestion: (input: QuestionInput) => ReturnType<typeof createQuestion>
  updateQuestion: (id: string, input: QuestionInput) => ReturnType<typeof updateQuestion>
  duplicateQuestion: (id: string) => ReturnType<typeof duplicateQuestion>
  deleteQuestions: typeof deleteQuestions
}

const QuestionContext = createContext<QuestionContextValue | null>(null)

export function QuestionProvider({ children }: { children: ReactNode }) {
  const { courses, isReady: coursesReady } = useCourses()
  const snapshot = useSyncExternalStore(subscribeToQuestions, getQuestionSnapshot, getServerQuestionSnapshot)
  const create = useCallback((input: QuestionInput) => createQuestion(input, courses), [courses])
  const update = useCallback((id: string, input: QuestionInput) => updateQuestion(id, input, courses), [courses])
  const duplicate = useCallback((id: string) => duplicateQuestion(id, courses), [courses])
  const value = useMemo(() => ({
    ...snapshot,
    isReady: coursesReady && snapshot.isReady,
    createQuestion: create,
    updateQuestion: update,
    duplicateQuestion: duplicate,
    deleteQuestions,
  }), [snapshot, coursesReady, create, update, duplicate])

  return <QuestionContext.Provider value={value}>{children}</QuestionContext.Provider>
}

export function useQuestions() {
  const context = useContext(QuestionContext)
  if (!context) throw new Error("useQuestions must be used within a QuestionProvider.")
  return context
}
