"use client"

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react"

import { getQuestionSnapshot, getServerQuestionSnapshot, subscribeToQuestions } from "@/lib/question-store"

import {
  createCourse,
  deleteCourse,
  getCourseSnapshot,
  getServerCourseSnapshot,
  setCourseStatus,
  subscribeToCourses,
  updateCourse,
  type CourseStoreSnapshot,
} from "@/lib/course-store"

interface CourseContextValue extends CourseStoreSnapshot {
  createCourse: typeof createCourse
  updateCourse: typeof updateCourse
  setCourseStatus: typeof setCourseStatus
  deleteCourse: typeof deleteCourse
}

const CourseContext = createContext<CourseContextValue | null>(null)

export function CourseProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribeToCourses, getCourseSnapshot, getServerCourseSnapshot)
  // Load question relationships only after the actual saved courses are known.
  const subscribeQuestions = useCallback(
    (listener: () => void) => subscribeToQuestions(listener, snapshot.courses, snapshot.isReady),
    [snapshot.courses, snapshot.isReady],
  )
  const questionSnapshot = useSyncExternalStore(subscribeQuestions, getQuestionSnapshot, getServerQuestionSnapshot)
  const value = useMemo(() => ({
    ...snapshot,
    isReady: snapshot.isReady && questionSnapshot.isReady,
    courses: snapshot.courses.map((course) => ({
      ...course,
      questionCount: questionSnapshot.questions.filter((question) => question.courseId === course.id).length,
    })),
    createCourse,
    updateCourse,
    setCourseStatus,
    deleteCourse,
  }), [snapshot, questionSnapshot])

  return <CourseContext.Provider value={value}>{children}</CourseContext.Provider>
}

export function useCourses() {
  const context = useContext(CourseContext)
  if (!context) throw new Error("useCourses must be used within a CourseProvider.")
  return context
}
