import { sampleQuestions } from "@/data/sample-questions"
import { QUESTION_STORAGE_KEY, readQuestionStorage, writeQuestionStorage } from "@/lib/question-storage"
import { getQuestionDeletionReason, normalizeQuestionInput, validateQuestionInput } from "@/lib/question-validation"
import type { Course } from "@/types/assesshub"
import type { Question, QuestionDeleteResult, QuestionFailure, QuestionInput, QuestionMutationResult } from "@/types/question"

export interface QuestionStoreSnapshot {
  questions: Question[]
  isReady: boolean
  storageError: string | null
  canCheckRelationships: boolean
}

// React uses this exact snapshot on the server and during initial hydration.
const serverSnapshot: QuestionStoreSnapshot = {
  questions: sampleQuestions,
  isReady: false,
  storageError: null,
  canCheckRelationships: false,
}
let snapshot = serverSnapshot
let initialized = false
let canMutate = false
let persistenceError: string | null = null
let knownCourses: Course[] | null = null
const listeners = new Set<() => void>()

function relationshipWarning(questions: Question[]) {
  if (!knownCourses) return null
  const courseIds = new Set(knownCourses.map((course) => course.id))
  const orphanCount = questions.filter((question) => !courseIds.has(question.courseId)).length
  return orphanCount
    ? `${orphanCount} saved ${orphanCount === 1 ? "question refers" : "questions refer"} to a course that is not available in this browser. The records have been preserved; edit them to select an existing active course.`
    : null
}

function publish(questions: Question[], canCheckRelationships: boolean) {
  snapshot = {
    questions,
    isReady: true,
    storageError: [persistenceError, relationshipWarning(questions)].filter(Boolean).join(" ") || null,
    // A failed question write leaves the saved collection behind the in-memory
    // collection. Block course deletion until both sources agree again.
    canCheckRelationships: canCheckRelationships && persistenceError === null,
  }
  for (const listener of listeners) listener()
}

function loadQuestions() {
  if (!knownCourses) return
  const result = readQuestionStorage()
  const previousQuestions = initialized ? snapshot.questions : []
  initialized = true
  canMutate = result.kind === "saved" || result.kind === "missing"
  if (result.kind === "missing") {
    const courseIds = new Set(knownCourses.map((course) => course.id))
    const questions = sampleQuestions.filter((question) => courseIds.has(question.courseId))
    persistenceError = writeQuestionStorage(questions)
    publish(questions, true)
  } else if (result.kind === "saved") {
    persistenceError = null
    publish(result.questions, true)
  } else {
    persistenceError = result.error
    publish(previousQuestions, false)
  }
}

function onStorage(event: StorageEvent) {
  if (event.key === QUESTION_STORAGE_KEY || event.key === null) loadQuestions()
}

/** CourseProvider supplies raw courses; QuestionProvider only registers a listener. */
export function subscribeToQuestions(listener: () => void, courses?: Course[], coursesReady = false) {
  const firstSubscriber = listeners.size === 0
  listeners.add(listener)
  if (firstSubscriber) window.addEventListener("storage", onStorage)
  if (coursesReady && courses) {
    knownCourses = courses
    if (!initialized) loadQuestions()
    else {
      const storageError = [persistenceError, relationshipWarning(snapshot.questions)].filter(Boolean).join(" ") || null
      if (storageError !== snapshot.storageError) publish(snapshot.questions, snapshot.canCheckRelationships)
    }
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) window.removeEventListener("storage", onStorage)
  }
}

export function getQuestionSnapshot() {
  return snapshot
}

export function getServerQuestionSnapshot() {
  return serverSnapshot
}

function mutationError(): QuestionFailure | null {
  if (!snapshot.isReady) return { success: false, error: "Questions are still loading. Please try again." }
  if (!canMutate) return { success: false, error: snapshot.storageError ?? "Saved questions cannot be checked safely." }
  return null
}

function commit(questions: Question[]) {
  persistenceError = writeQuestionStorage(questions)
  publish(questions, true)
}

export function createQuestion(input: QuestionInput, courses: Course[]): QuestionMutationResult {
  const blocked = mutationError()
  if (blocked) return blocked
  const fieldErrors = validateQuestionInput(input, courses)
  if (Object.keys(fieldErrors).length) return { success: false, error: "Please correct the highlighted fields.", fieldErrors }
  const timestamp = new Date().toISOString()
  const question = { ...normalizeQuestionInput(input), id: crypto.randomUUID(), createdAt: timestamp, updatedAt: timestamp, assessmentIds: [] } as Question
  commit([...snapshot.questions, question])
  return { success: true, question }
}

export function updateQuestion(id: string, input: QuestionInput, courses: Course[]): QuestionMutationResult {
  const blocked = mutationError()
  if (blocked) return blocked
  const existing = snapshot.questions.find((question) => question.id === id)
  if (!existing) return { success: false, error: "This question no longer exists." }
  const fieldErrors = validateQuestionInput(input, courses, existing)
  if (Object.keys(fieldErrors).length) return { success: false, error: "Please correct the highlighted fields.", fieldErrors }
  if (existing.assessmentIds.length > 0 && input.courseId.trim() !== existing.courseId) return { success: false, error: "A question referenced by an assessment cannot be moved to another course.", fieldErrors: { courseId: "Keep the current course while assessment references exist." } }
  const question = { ...normalizeQuestionInput(input), id: existing.id, createdAt: existing.createdAt, updatedAt: new Date().toISOString(), assessmentIds: [...existing.assessmentIds] } as Question
  commit(snapshot.questions.map((item) => item.id === id ? question : item))
  return { success: true, question }
}

export function duplicateQuestion(id: string, courses: Course[]): QuestionMutationResult {
  const blocked = mutationError()
  if (blocked) return blocked
  const existing = snapshot.questions.find((question) => question.id === id)
  if (!existing) return { success: false, error: "This question no longer exists." }
  // createQuestion validates an active course and generates independent metadata.
  return createQuestion(normalizeQuestionInput(existing), courses)
}

export function deleteQuestions(ids: string[]): QuestionDeleteResult {
  const blocked = mutationError()
  if (blocked) return blocked
  const uniqueIds = [...new Set(ids)]
  if (!uniqueIds.length) return { success: false, error: "Select at least one question to delete." }
  const questions = uniqueIds.map((id) => snapshot.questions.find((question) => question.id === id))
  if (questions.some((question) => !question)) return { success: false, error: "A selected question no longer exists. Review the selection and try again." }
  const referenced = questions.find((question) => question && getQuestionDeletionReason(question))
  if (referenced) return { success: false, error: getQuestionDeletionReason(referenced)! }
  // Every dependency is checked before any record changes; no partial deletion.
  const deletingIds = new Set(uniqueIds)
  commit(snapshot.questions.filter((question) => !deletingIds.has(question.id)))
  return { success: true, deletedIds: uniqueIds }
}
