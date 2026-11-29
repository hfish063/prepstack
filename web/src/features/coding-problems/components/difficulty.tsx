import type { Difficulty } from "@/lib/api/generated"

type DifficultyLabel = {
  difficulty: Difficulty
}

export default function DifficultyLabel({ difficulty }: DifficultyLabel) {
  let textColor = "confirmation"

  if (difficulty == "medium") {
    textColor = "warning"
  } else if (difficulty == "hard") {
    textColor = "destructive"
  }

  return (
    <p className={`font-semibold text-${textColor}`}>
      {difficulty[0].toUpperCase() + difficulty.slice(1)}
    </p>
  )
}
