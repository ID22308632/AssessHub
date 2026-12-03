import type { Metadata } from "next"

import { CourseDetails } from "@/components/courses/course-details"

export const metadata: Metadata = { title: "Course details" }

export default async function CourseDetailsPage({
  params,
}: {
  params: Promise<{ courseId: string }>
}) {
  const { courseId } = await params
  return <CourseDetails courseId={courseId} />
}
