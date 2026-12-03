import type { Metadata } from "next"
import { Settings2 } from "lucide-react"

import { WorkspacePlaceholder } from "@/components/workspace-placeholder"

export const metadata: Metadata = { title: "Settings" }

export default function SettingsPage() {
  return (
    <WorkspacePlaceholder
      title="Settings"
      description="Make AssessHub fit the way you teach and work."
      icon={Settings2}
      actionLabel="Edit preferences"
      features={[
        { title: "Instructor profile", description: "Maintain your display name, department, and contact information." },
        { title: "Notification preferences", description: "Choose which course and assessment updates you want to receive." },
        { title: "Workspace preferences", description: "Set your default semester and preferred assessment settings." },
      ]}
    />
  )
}
