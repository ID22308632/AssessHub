import { normalizeQuestionInput, validateQuestionContent } from "@/lib/question-validation"
import type { Question } from "@/types/question"

export const QUESTION_STORAGE_KEY = "assesshub.questions.v1"

export type QuestionStorageResult =
  | { kind: "missing" }
  | { kind: "saved"; questions: Question[] }
  | { kind: "invalid"; error: string }
  | { kind: "unavailable"; error: string }

const invalidMessage = "Saved questions could not be read. Question changes and course deletion are blocked to protect the saved data. Restore valid data or remove only this app's saved question data in your browser to continue."
const unavailableMessage = "Question storage is unavailable. Question changes and course deletion are blocked until saved relationships can be checked. Refresh when browser storage is available again."
const validId = (value: unknown): value is string => typeof value === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(value)
const isStringArray = (value: unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === "string")

function isCanonicalDate(value: string) {
  const timestamp = Date.parse(value)
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString() === value
}

function isQuestion(value: unknown): value is Question {
  if (!value || typeof value !== "object") return false
  const record = value as Record<string, unknown>
  if (!validId(record.id) || !validId(record.courseId)) return false
  if (["topic", "text", "explanation", "createdAt", "updatedAt"].some((field) => typeof record[field] !== "string")) return false
  if (!isCanonicalDate(record.createdAt as string) || !isCanonicalDate(record.updatedAt as string)) return false
  if (!isStringArray(record.assessmentIds) || !record.assessmentIds.every(validId) || new Set(record.assessmentIds).size !== record.assessmentIds.length) return false
  if (typeof record.marks !== "number" || typeof record.difficulty !== "string") return false

  if (record.type === "multiple-choice" || record.type === "multiple-select") {
    if (!Array.isArray(record.options) || !record.options.every((option) => {
      if (!option || typeof option !== "object") return false
      return validId(option.id) && typeof option.text === "string"
    })) return false
    if (record.type === "multiple-choice" && typeof record.correctOptionId !== "string") return false
    if (record.type === "multiple-select" && !isStringArray(record.correctOptionIds)) return false
  } else if (record.type === "true-false") {
    if (typeof record.correctAnswer !== "boolean") return false
  } else if (record.type === "classical") {
    if (typeof record.modelAnswer !== "string") return false
  } else if (record.type === "fill-blank") {
    if (typeof record.expectedAnswer !== "string") return false
  } else return false

  return Object.keys(validateQuestionContent(value as Question)).length === 0
}

export function readQuestionStorage(): QuestionStorageResult {
  let raw: string | null
  try {
    raw = window.localStorage.getItem(QUESTION_STORAGE_KEY)
  } catch {
    return { kind: "unavailable", error: unavailableMessage }
  }
  if (raw === null) return { kind: "missing" }

  try {
    const data: unknown = JSON.parse(raw)
    if (!data || typeof data !== "object") return { kind: "invalid", error: invalidMessage }
    const envelope = data as Record<string, unknown>
    if (envelope.version !== 1 || !Array.isArray(envelope.questions) || !envelope.questions.every(isQuestion)) return { kind: "invalid", error: invalidMessage }
    const ids = new Set<string>()
    for (const question of envelope.questions) {
      if (ids.has(question.id)) return { kind: "invalid", error: invalidMessage }
      ids.add(question.id)
    }
    // Keep every valid record, including orphaned course references. A warning
    // in the store lets the instructor repair them without silent data loss.
    return {
      kind: "saved",
      questions: envelope.questions.map((question) => ({ ...question, ...normalizeQuestionInput(question) } as Question)),
    }
  } catch {
    return { kind: "invalid", error: invalidMessage }
  }
}

export function writeQuestionStorage(questions: Question[]): string | null {
  try {
    window.localStorage.setItem(QUESTION_STORAGE_KEY, JSON.stringify({ version: 1, questions }))
    return null
  } catch {
    return "Question changes could not be saved to browser storage. They will only last in this tab."
  }
}
