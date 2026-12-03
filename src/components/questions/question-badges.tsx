import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { difficultyLabels, questionTypeLabels, type Difficulty, type QuestionType } from "@/types/question"

export function QuestionTypeBadge({ type }: { type: QuestionType }) {
  return (
    <Badge variant="secondary" className="h-7 rounded-md px-2 text-sm font-medium">
      {questionTypeLabels[type]}
    </Badge>
  )
}

const difficultyStyles: Record<Difficulty, string> = {
  easy: "border-emerald-200 bg-emerald-50 text-emerald-800",
  medium: "border-amber-200 bg-amber-50 text-amber-800",
  hard: "border-rose-200 bg-rose-50 text-rose-800",
}

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return (
    <Badge variant="outline" className={cn("h-7 rounded-md px-2 text-sm font-medium", difficultyStyles[difficulty])}>
      {difficultyLabels[difficulty]}
    </Badge>
  )
}
