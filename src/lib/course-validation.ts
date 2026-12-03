import { assessments } from "@/data/mock-data"
import { getQuestionSnapshot } from "@/lib/question-store"
import type { Course, CourseFieldErrors, CourseInput } from "@/types/assesshub"

export function normalizeCourseInput(input: CourseInput): CourseInput {
  return {
    code: input.code.trim().toUpperCase(),
    title: input.title.trim(),
    department: input.department.trim(),
    semester: input.semester.trim(),
    description: input.description.trim(),
    status: input.status,
  }
}

export function validateCourseInput(
  input: CourseInput,
  courses: Course[],
  excludingId?: string,
): CourseFieldErrors {
  const value = normalizeCourseInput(input)
  const errors: CourseFieldErrors = {}
  const required = [
    ["code", "Course code", 40],
    ["title", "Course name", 160],
    ["department", "Department", 120],
    ["semester", "Semester", 80],
  ] as const

  for (const [field, label, maxLength] of required) {
    if (!value[field]) errors[field] = `${label} is required.`
    else if (value[field].length > maxLength) errors[field] = `${label} must be ${maxLength} characters or fewer.`
  }
  if (value.description.length > 2000) errors.description = "Description must be 2,000 characters or fewer."
  if (value.status !== "active" && value.status !== "archived") errors.status = "Choose a valid course status."

  if (courses.some((course) =>
    course.id !== excludingId &&
    course.code.trim().toUpperCase() === value.code &&
    course.semester.trim().toLowerCase() === value.semester.toLowerCase(),
  )) {
    errors.code = "A course with this code already exists in this semester."
  }
  return errors
}

export function getCourseDeletionReason(course: Course): string | null {
  const questionSnapshot = getQuestionSnapshot()
  if (!questionSnapshot.isReady || !questionSnapshot.canCheckRelationships) {
    return "Question relationships cannot be verified yet. Keep this course or archive it until question data is available."
  }
  const hasDependencies = questionSnapshot.questions.some((question) => question.courseId === course.id) || course.assessmentCount > 0 ||
    assessments.some((assessment) => assessment.courseId === course.id)

  return hasDependencies
    ? "This course has associated questions or assessments and cannot be deleted. Archive it instead."
    : null
}
