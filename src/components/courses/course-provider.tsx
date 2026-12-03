"use client"

import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react"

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
  const value = useMemo(() => ({
    ...snapshot,
    createCourse,
    updateCourse,
    setCourseStatus,
    deleteCourse,
  }), [snapshot])

  return <CourseContext.Provider value={value}>{children}</CourseContext.Provider>
}

export function useCourses() {
  const context = useContext(CourseContext)
  if (!context) throw new Error("useCourses must be used within a CourseProvider.")
  return context
}
