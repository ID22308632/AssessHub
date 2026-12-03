import type { Course } from "@/types/assesshub"
import type { Question, QuestionFieldErrors, QuestionInput } from "@/types/question"

export const questionLimits = {
  topic: 120,
  text: 4000,
  explanation: 4000,
  modelAnswer: 8000,
  expectedAnswer: 500,
  optionText: 500,
  minOptions: 2,
  maxOptions: 10,
  maxMarks: 1000,
} as const

export function normalizeQuestionInput(input: QuestionInput): QuestionInput {
  const common = {
    courseId: input.courseId.trim(),
    topic: input.topic.trim(),
    text: input.text.trim(),
    difficulty: input.difficulty,
    marks: input.marks,
    explanation: input.explanation.trim(),
  }
  switch (input.type) {
    case "multiple-choice":
      return { ...common, type: input.type, options: input.options.map((option) => ({ id: option.id, text: option.text.trim() })), correctOptionId: input.correctOptionId }
    case "multiple-select":
      return { ...common, type: input.type, options: input.options.map((option) => ({ id: option.id, text: option.text.trim() })), correctOptionIds: [...input.correctOptionIds] }
    case "true-false":
      return { ...common, type: input.type, correctAnswer: input.correctAnswer }
    case "classical":
      return { ...common, type: input.type, modelAnswer: input.modelAnswer.trim() }
    case "fill-blank":
      return { ...common, type: input.type, expectedAnswer: input.expectedAnswer.trim() }
  }
}

/** Content validation is also used when reading untrusted persisted JSON. */
export function validateQuestionContent(input: QuestionInput): QuestionFieldErrors {
  const errors: QuestionFieldErrors = {}
  for (const [field, label, maximum] of [
    ["courseId", "Course", 128],
    ["topic", "Topic", questionLimits.topic],
    ["text", "Question text", questionLimits.text],
  ] as const) {
    if (!input[field].trim()) errors[field] = `${label} is required.`
    else if (input[field].trim().length > maximum) errors[field] = `${label} must be ${maximum} characters or fewer.`
  }
  if (!["easy", "medium", "hard"].includes(input.difficulty)) errors.difficulty = "Choose a valid difficulty."
  if (!Number.isFinite(input.marks) || input.marks <= 0 || input.marks > questionLimits.maxMarks) errors.marks = "Marks must be greater than zero and at most 1,000."
  if (input.explanation.trim().length > questionLimits.explanation) errors.explanation = "Explanation must be 4,000 characters or fewer."

  if (input.type === "multiple-choice" || input.type === "multiple-select") {
    if (input.options.length < questionLimits.minOptions || input.options.length > questionLimits.maxOptions) errors.options = "Provide between 2 and 10 answer options."
    const optionIds = new Set<string>()
    const optionTexts = new Set<string>()
    for (const option of input.options) {
      if (!/^[a-zA-Z0-9_-]{1,128}$/.test(option.id) || optionIds.has(option.id)) errors.options = "Answer options must have distinct valid identifiers."
      optionIds.add(option.id)
      const text = option.text.trim()
      if (!text) {
        errors.options = "Every answer option needs text."
        errors[`options.${option.id}`] = "Enter answer option text."
      } else if (text.length > questionLimits.optionText) {
        errors.options = "Answer options must be 500 characters or fewer."
        errors[`options.${option.id}`] = "Use 500 characters or fewer."
      }
      const comparableText = text.replace(/\s+/g, " ").toLowerCase()
      if (text && optionTexts.has(comparableText)) errors.options = "Answer options must be distinct; check for duplicate options."
      optionTexts.add(comparableText)
    }
    if (input.type === "multiple-choice" && !optionIds.has(input.correctOptionId)) errors.correctOptionId = "Select exactly one correct answer."
    if (input.type === "multiple-select") {
      if (!input.correctOptionIds.length || input.correctOptionIds.some((id) => !optionIds.has(id)) || new Set(input.correctOptionIds).size !== input.correctOptionIds.length) errors.correctOptionIds = "Select one or more distinct correct answers from the available options."
    }
  } else if (input.type === "true-false") {
    if (typeof input.correctAnswer !== "boolean") errors.correctAnswer = "Select True or False as the correct answer."
  } else if (input.type === "classical") {
    if (!input.modelAnswer.trim()) errors.modelAnswer = "A model answer is required."
    else if (input.modelAnswer.trim().length > questionLimits.modelAnswer) errors.modelAnswer = "Model answer must be 8,000 characters or fewer."
  } else if (input.type === "fill-blank") {
    if (!input.expectedAnswer.trim()) errors.expectedAnswer = "An expected answer is required."
    else if (input.expectedAnswer.trim().length > questionLimits.expectedAnswer) errors.expectedAnswer = "Expected answer must be 500 characters or fewer."
  } else {
    errors.type = "Choose a valid question type."
  }
  return errors
}

export function validateQuestionInput(input: QuestionInput, courses: Course[], existing?: Question): QuestionFieldErrors {
  const errors = validateQuestionContent(input)
  const course = courses.find((item) => item.id === input.courseId.trim())
  if (!course) errors.courseId = "Choose an existing course."
  else if (course.status === "archived" && existing?.courseId !== course.id) errors.courseId = "New questions cannot be added to archived courses. Choose an active course."
  return errors
}

export function getQuestionDeletionReason(question: Question): string | null {
  return question.assessmentIds.length > 0
    ? "This question is referenced by an assessment and cannot be deleted. Remove the assessment reference through a future assessment-management workflow first."
    : null
}
