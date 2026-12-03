import type { LucideIcon } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface StatCardProps {
  label: string
  value: number
  description: string
  icon: LucideIcon
  iconClassName: string
}

export function StatCard({
  label,
  value,
  description,
  icon: Icon,
  iconClassName,
}: StatCardProps) {
  return (
    <Card className="py-5 shadow-xs ring-border">
      <CardContent className="px-5">
        <div className="flex items-center justify-between gap-3">
          <p className="font-medium text-muted-foreground">{label}</p>
          <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", iconClassName)}>
            <Icon className="size-5" aria-hidden="true" />
          </div>
        </div>
        <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  )
}
