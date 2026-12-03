import type { Assessment, Course, Instructor } from "@/types/assesshub"
import { sampleQuestions } from "@/data/sample-questions"

// Prototype seed content. Course changes are persisted locally by the course store.
export const semester = "Fall 2026"

export const instructor: Instructor = {
  name: "Dr. Alex Morgan",
  firstName: "Alex",
  initials: "AM",
  role: "Instructor",
  department: "Computer Engineering",
  email: "alex.morgan@example.edu",
}

export const courses: Course[] = [
  {
    id: "cmpe431",
    code: "CMPE431",
    title: "Computer Network Design and Application",
    studentCount: 48,
    questionCount: sampleQuestions.filter((question) => question.courseId === "cmpe431").length,
    assessmentCount: 4,
    color: "indigo",
    semester,
    department: "Computer Engineering",
    description: "Explore network architecture, routing, switching, and practical network design.",
    status: "active",
    createdAt: "2026-08-25T08:00:00.000Z",
  },
  {
    id: "swen301",
    code: "SWEN301",
    title: "Software Design and Architecture",
    studentCount: 36,
    questionCount: sampleQuestions.filter((question) => question.courseId === "swen301").length,
    assessmentCount: 3,
    color: "sky",
    semester,
    department: "Software Engineering",
    description: "Study software design principles, architectural patterns, and maintainable systems.",
    status: "active",
    createdAt: "2026-08-26T08:00:00.000Z",
  },
  {
    id: "engi401",
    code: "ENGI401",
    title: "Project Management",
    studentCount: 52,
    questionCount: sampleQuestions.filter((question) => question.courseId === "engi401").length,
    assessmentCount: 2,
    color: "violet",
    semester,
    department: "Engineering",
    description: "Develop the planning, resource management, and risk assessment skills used in engineering projects.",
    status: "active",
    createdAt: "2026-08-27T08:00:00.000Z",
  },
  {
    id: "itec427",
    code: "ITEC427",
    title: "Human-Computer Interaction",
    studentCount: 41,
    questionCount: sampleQuestions.filter((question) => question.courseId === "itec427").length,
    assessmentCount: 3,
    color: "teal",
    semester,
    department: "Information Technology",
    description: "Investigate user research, interaction design, and usability evaluation.",
    status: "active",
    createdAt: "2026-08-28T08:00:00.000Z",
  },
]

export const assessments: Assessment[] = [
  { id: "a01", title: "Network Design Fundamentals", courseId: "cmpe431", type: "Quiz", questionCount: 15, date: "2026-12-02", status: "Published" },
  { id: "a02", title: "Architectural Patterns", courseId: "swen301", type: "Midterm", questionCount: 25, date: "2026-12-01", status: "Draft" },
  { id: "a03", title: "Usability Evaluation", courseId: "itec427", type: "Assignment", questionCount: 8, date: "2026-11-30", status: "Published" },
  { id: "a04", title: "Project Planning & Risk", courseId: "engi401", type: "Quiz", questionCount: 12, date: "2026-11-28", status: "Scheduled" },
  { id: "a05", title: "Routing & Switching", courseId: "cmpe431", type: "Midterm", questionCount: 30, date: "2026-11-26", status: "Draft" },
  { id: "a06", title: "Design Principles", courseId: "swen301", type: "Quiz", questionCount: 10, date: "2026-11-24", status: "Published" },
  { id: "a07", title: "Interaction Design", courseId: "itec427", type: "Quiz", questionCount: 15, date: "2026-11-20", status: "Published" },
  { id: "a08", title: "Network Security", courseId: "cmpe431", type: "Assignment", questionCount: 10, date: "2026-11-18", status: "Published" },
  { id: "a09", title: "Software Architecture Review", courseId: "swen301", type: "Assignment", questionCount: 12, date: "2026-11-16", status: "Published" },
  { id: "a10", title: "Resource & Cost Management", courseId: "engi401", type: "Midterm", questionCount: 20, date: "2026-11-14", status: "Published" },
  { id: "a11", title: "User Research Methods", courseId: "itec427", type: "Assignment", questionCount: 8, date: "2026-11-12", status: "Published" },
  { id: "a12", title: "Network Design Final", courseId: "cmpe431", type: "Final", questionCount: 35, date: "2026-11-10", status: "Draft" },
]
