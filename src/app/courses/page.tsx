import type { Metadata } from "next"

import { CourseManagement } from "@/components/courses/course-management"

export const metadata: Metadata = { title: "Courses" }

export default function CoursesPage() {
  return <CourseManagement />
}
