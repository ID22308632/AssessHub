import { normalizeCourseInput, validateCourseInput } from "@/lib/course-validation"
import type { Course } from "@/types/assesshub"

export const COURSE_STORAGE_KEY = "assesshub.courses.v1"

type CourseStorageResult =
  | { kind: "missing" }
  | { kind: "saved"; courses: Course[] }
  | { kind: "invalid"; error: string }
  | { kind: "unavailable"; error: string }

const unavailableMessage = "Browser storage is unavailable. Changes will only last in this tab."
const invalidMessage = "Saved courses could not be read. Changes are blocked to protect the saved data. Restore valid course data or remove this app's saved course data in your browser to continue."

function isCourse(value: unknown): value is Course {
  if (!value || typeof value !== "object") return false
  const course = value as Record<string, unknown>
  const textFields = ["id", "code", "title", "department", "semester", "description", "createdAt"]
  if (textFields.some((field) => typeof course[field] !== "string")) return false
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(course.id as string)) return false
  if (course.status !== "active" && course.status !== "archived") return false
  if (!["indigo", "sky", "violet", "teal"].includes(course.color as string)) return false
  if (["studentCount", "questionCount", "assessmentCount"].some((field) =>
    !Number.isSafeInteger(course[field]) || (course[field] as number) < 0,
  )) return false
  if (!Number.isFinite(Date.parse(course.createdAt as string))) return false
  return Object.keys(validateCourseInput(value as Course, [])).length === 0
}

export function readCourseStorage(): CourseStorageResult {
  let raw: string | null
  try {
    raw = window.localStorage.getItem(COURSE_STORAGE_KEY)
  } catch {
    return { kind: "unavailable", error: unavailableMessage }
  }
  if (raw === null) return { kind: "missing" }

  try {
    const value: unknown = JSON.parse(raw)
    if (!value || typeof value !== "object") return { kind: "invalid", error: invalidMessage }
    const data = value as Record<string, unknown>
    if (data.version !== 1 || !Array.isArray(data.courses) || !data.courses.every(isCourse)) {
      return { kind: "invalid", error: invalidMessage }
    }

    const courses = data.courses.map((course) => ({ ...course, ...normalizeCourseInput(course) }))
    const ids = new Set<string>()
    const codes = new Set<string>()
    for (const course of courses) {
      const codeAndSemester = JSON.stringify([course.code, course.semester.toLowerCase()])
      if (ids.has(course.id) || codes.has(codeAndSemester)) return { kind: "invalid", error: invalidMessage }
      ids.add(course.id)
      codes.add(codeAndSemester)
    }
    return { kind: "saved", courses }
  } catch {
    return { kind: "invalid", error: invalidMessage }
  }
}

export function writeCourseStorage(courses: Course[]): string | null {
  try {
    window.localStorage.setItem(COURSE_STORAGE_KEY, JSON.stringify({ version: 1, courses }))
    return null
  } catch {
    return "Course changes could not be saved to browser storage. They will only last in this tab."
  }
}
