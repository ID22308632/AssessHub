import { courses as seedCourses } from "@/data/mock-data"
import { COURSE_STORAGE_KEY, readCourseStorage, writeCourseStorage } from "@/lib/course-storage"
import { getCourseDeletionReason, normalizeCourseInput, validateCourseInput } from "@/lib/course-validation"
import type { Course, CourseInput, CourseMutationResult, CourseStatus } from "@/types/assesshub"

export interface CourseStoreSnapshot {
  courses: Course[]
  isReady: boolean
  storageError: string | null
}

// The same object is used during SSR and initial hydration. Browser data is read
// only when React subscribes, after that initial render has matched the server.
const serverSnapshot: CourseStoreSnapshot = {
  courses: seedCourses,
  isReady: false,
  storageError: null,
}
let snapshot = serverSnapshot
let initialized = false
let invalidStoredData = false
let persistenceReadable = false
const listeners = new Set<() => void>()

function publish(nextSnapshot: CourseStoreSnapshot) {
  snapshot = nextSnapshot
  for (const listener of listeners) listener()
}

function loadCourses() {
  const result = readCourseStorage()
  const previousCourses = initialized ? snapshot.courses : []
  initialized = true
  invalidStoredData = result.kind === "invalid"
  persistenceReadable = result.kind !== "unavailable"

  if (result.kind === "missing") {
    publish({ courses: seedCourses, isReady: true, storageError: writeCourseStorage(seedCourses) })
  } else if (result.kind === "saved") {
    publish({ courses: result.courses, isReady: true, storageError: null })
  } else {
    publish({ courses: previousCourses, isReady: true, storageError: result.error })
  }
}

function onStorage(event: StorageEvent) {
  if (event.key === COURSE_STORAGE_KEY || event.key === null) loadCourses()
}

export function subscribeToCourses(listener: () => void) {
  const firstSubscriber = listeners.size === 0
  listeners.add(listener)
  if (firstSubscriber) {
    window.addEventListener("storage", onStorage)
    // Recheck healthy storage after a provider remount, but preserve unsaved
    // in-memory changes when the browser has already reported a storage error.
    if (!initialized || !snapshot.storageError || invalidStoredData) loadCourses()
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) window.removeEventListener("storage", onStorage)
  }
}

export function getCourseSnapshot() {
  return snapshot
}

export function getServerCourseSnapshot() {
  return serverSnapshot
}

function mutationError(): CourseMutationResult | null {
  if (!snapshot.isReady) return { success: false, error: "Courses are still loading. Please try again." }
  if (invalidStoredData) return { success: false, error: snapshot.storageError ?? "Saved course data is invalid." }
  return null
}

function commit(courses: Course[], course: Course): CourseMutationResult {
  // A successful write does not prove an earlier failed read had no saved data.
  // Stay in memory until a successful load establishes what is safe to replace.
  const storageError = persistenceReadable
    ? writeCourseStorage(courses)
    : "Saved courses could not be read. Changes will only last in this tab. Refresh when browser storage is available again."
  publish({ courses, isReady: true, storageError })
  return { success: true, course }
}

export function createCourse(input: CourseInput): CourseMutationResult {
  const blocked = mutationError()
  if (blocked) return blocked
  const fieldErrors = validateCourseInput(input, snapshot.courses)
  if (Object.keys(fieldErrors).length) return { success: false, error: "Please correct the highlighted fields.", fieldErrors }

  const colors: Course["color"][] = ["indigo", "sky", "violet", "teal"]
  const course: Course = {
    ...normalizeCourseInput(input),
    id: crypto.randomUUID(),
    studentCount: 0,
    questionCount: 0,
    assessmentCount: 0,
    color: colors[snapshot.courses.length % colors.length],
    createdAt: new Date().toISOString(),
  }
  return commit([...snapshot.courses, course], course)
}

export function updateCourse(id: string, input: CourseInput): CourseMutationResult {
  const blocked = mutationError()
  if (blocked) return blocked
  const existing = snapshot.courses.find((course) => course.id === id)
  if (!existing) return { success: false, error: "This course no longer exists." }
  const fieldErrors = validateCourseInput(input, snapshot.courses, id)
  if (Object.keys(fieldErrors).length) return { success: false, error: "Please correct the highlighted fields.", fieldErrors }

  const course = { ...existing, ...normalizeCourseInput(input) }
  return commit(snapshot.courses.map((item) => item.id === id ? course : item), course)
}

export function setCourseStatus(id: string, status: CourseStatus): CourseMutationResult {
  const existing = snapshot.courses.find((course) => course.id === id)
  if (!existing) return { success: false, error: "This course no longer exists." }
  return updateCourse(id, { ...existing, status })
}

export function deleteCourse(id: string): CourseMutationResult {
  const blocked = mutationError()
  if (blocked) return blocked
  const course = snapshot.courses.find((item) => item.id === id)
  if (!course) return { success: false, error: "This course no longer exists." }
  const reason = getCourseDeletionReason(course)
  if (reason) return { success: false, error: reason }
  return commit(snapshot.courses.filter((item) => item.id !== id), course)
}
