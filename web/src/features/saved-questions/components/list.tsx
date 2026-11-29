import type { SavedQuestionRead } from "@/lib/api/generated"
import { ItemGroup } from "@/components/ui/item"
import SavedQuestionCard from "./card"

type SavedQuestionListProps = {
  savedQuestions: SavedQuestionRead[]
}

export default function SavedQuestionList({
  savedQuestions,
}: SavedQuestionListProps) {
  return (
    <ItemGroup className="gap-3">
      {savedQuestions.map((savedQuestion) => (
        <SavedQuestionCard
          key={savedQuestion.id}
          savedQuestion={savedQuestion}
        />
      ))}
    </ItemGroup>
  )
}
