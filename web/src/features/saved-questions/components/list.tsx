import type { SavedQuestionRead } from "@/lib/api/generated"
import SavedQuestionCard from "./card"

type SavedQuestionListProps = {
  savedQuestions: SavedQuestionRead[]
}

export default function SavedQuestionList({
  savedQuestions,
}: SavedQuestionListProps) {
  return (
    <div className="flex flex-col gap-4">
      {savedQuestions.map((savedQuestion) => (
        <SavedQuestionCard
          key={savedQuestion.id}
          savedQuestion={savedQuestion}
        />
      ))}
    </div>
  )
}
