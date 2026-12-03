export type QuestionType = "multiple-choice" | "multiple-select" | "true-false" | "classical" | "fill-blank"
export type Difficulty = "easy" | "medium" | "hard"

export interface QuestionOption {
  id: string
  text: string
}

interface QuestionBase {
  id: string
  courseId: string
  topic: string
  text: string
  difficulty: Difficulty
  marks: number
  explanation: string
  createdAt: string
  updatedAt: string
  /** References are retained on edit and checked before individual or bulk deletion. */
  assessmentIds: string[]
}

export interface MultipleChoiceQuestion extends QuestionBase {
  type: "multiple-choice"
  options: QuestionOption[]
  correctOptionId: string
}

export interface MultipleSelectQuestion extends QuestionBase {
  type: "multiple-select"
  options: QuestionOption[]
  correctOptionIds: string[]
}

export interface TrueFalseQuestion extends QuestionBase {
  type: "true-false"
  correctAnswer: boolean
}

export interface ClassicalQuestion extends QuestionBase {
  type: "classical"
  modelAnswer: string
}

export interface FillBlankQuestion extends QuestionBase {
  type: "fill-blank"
  expectedAnswer: string
}

export type Question = MultipleChoiceQuestion | MultipleSelectQuestion | TrueFalseQuestion | ClassicalQuestion | FillBlankQuestion
type InputOf<T> = T extends Question ? Omit<T, "id" | "createdAt" | "updatedAt" | "assessmentIds"> : never
export type QuestionInput = InputOf<Question>
export type QuestionFieldErrors = Partial<Record<string, string>>
export type QuestionFailure = { success: false; error: string; fieldErrors?: QuestionFieldErrors }
export type QuestionMutationResult = { success: true; question: Question } | QuestionFailure
export type QuestionDeleteResult = { success: true; deletedIds: string[] } | QuestionFailure

export const questionTypeLabels: Record<QuestionType, string> = {
  "multiple-choice": "Multiple Choice",
  "multiple-select": "Multiple Select",
  "true-false": "True / False",
  classical: "Classical",
  "fill-blank": "Fill in the Blank",
}

export const difficultyLabels: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
}
