export interface Instructor {
  name: string
  firstName: string
  initials: string
  role: string
  department: string
  email: string
}

export type CourseStatus = "active" | "archived"

export interface Course {
  id: string
  code: string
  title: string
  studentCount: number
  /** Derived from actual question records in CourseProvider; legacy saved counts are ignored. */
  questionCount: number
  assessmentCount: number
  color: "indigo" | "sky" | "violet" | "teal"
  semester: string
  department: string
  description: string
  status: CourseStatus
  createdAt: string
}

export type CourseInput = Pick<
  Course,
  "code" | "title" | "department" | "semester" | "description" | "status"
>

export type CourseFieldErrors = Partial<Record<keyof CourseInput, string>>

export type CourseMutationResult =
  | { success: true; course: Course }
  | { success: false; error: string; fieldErrors?: CourseFieldErrors }

export type AssessmentType = "Quiz" | "Midterm" | "Final" | "Assignment"
export type AssessmentStatus = "Published" | "Draft" | "Scheduled"

export interface Assessment {
  id: string
  title: string
  courseId: Course["id"]
  type: AssessmentType
  questionCount: number
  /** ISO calendar date (YYYY-MM-DD), formatted in UTC for consistent rendering. */
  date: string
  status: AssessmentStatus
}
