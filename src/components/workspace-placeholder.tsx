import Link from "next/link"
import { CircleCheck, Clock3, type LucideIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

interface PlannedFeature {
  title: string
  description: string
}

interface WorkspacePlaceholderProps {
  title: string
  description: string
  icon: LucideIcon
  actionLabel: string
  features: PlannedFeature[]
}

export function WorkspacePlaceholder({
  title,
  description,
  icon: Icon,
  actionLabel,
  features,
}: WorkspacePlaceholderProps) {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Instructor workspace</p>
          <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="max-w-2xl text-base text-muted-foreground">{description}</p>
        </div>
        <Badge variant="secondary" className="h-7 gap-1.5 px-3 text-sm">
          <Clock3 aria-hidden="true" /> Coming soon
        </Badge>
      </div>

      <Card className="mx-auto max-w-3xl shadow-sm ring-border [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(8)]">
        <CardHeader className="items-start gap-4 border-b">
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary/8 text-primary">
            <Icon className="size-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight">Your {title.toLowerCase()} workspace is on its way</h2>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              This section is a preview of what&apos;s planned. These tools are not available yet;
              you can explore the sample courses and assessments on your dashboard.
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="mb-5 text-sm font-semibold">Planned capabilities</h3>
            <ul className="space-y-5">
              {features.map((feature) => (
                <li key={feature.title} className="flex gap-3">
                  <CircleCheck className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium">{feature.title}</p>
                    <p className="text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t pt-6">
            <Button disabled className="h-auto min-h-10 max-w-full whitespace-normal px-4 py-2">
              {actionLabel} · Coming soon
            </Button>
            <Link href="/" className="rounded-md px-2 py-2 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
              Back to dashboard
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
