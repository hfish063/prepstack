import type { Difficulty } from "@/lib/api/generated"

type DifficultyLabel = {
  difficulty: Difficulty
}

export default function DifficultyLabel({ difficulty }: DifficultyLabel) {
  let textColor = "text-success"

  if (difficulty == "medium") {
    textColor = "text-warn"
  } else if (difficulty == "hard") {
    textColor = "text-destructive"
  }

  return (
    <p className={`font-semibold ${textColor}`}>
      {difficulty[0].toUpperCase() + difficulty.slice(1)}
    </p>
  )
}
