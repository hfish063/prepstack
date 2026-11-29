import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item"
import type { SavedQuestionRead } from "@/lib/api/generated"
import AnalyzeSavedQuestionButton from "./analyze-button"
import ManageSavedQuestionButton from "./manage-button"

type SavedQuestionCardProps = {
  savedQuestion: SavedQuestionRead
}

export default function SavedQuestionCard({
  savedQuestion,
}: SavedQuestionCardProps) {
  return (
    <Item variant="outline" className="bg-card">
      <ItemContent className="min-w-0">
        <ItemTitle className="line-clamp-none w-full">
          <span className="line-clamp-3 break-words">
            {savedQuestion.content}
          </span>
        </ItemTitle>
        <ItemDescription className="line-clamp-1">
          <span className="capitalize">{savedQuestion.phaseType}</span> ·{" "}
          <time dateTime={savedQuestion.createdAt}>
            {new Date(savedQuestion.createdAt).toLocaleDateString("en-US")}
          </time>
        </ItemDescription>
      </ItemContent>
      <ItemActions className="w-full justify-end sm:w-auto">
        <AnalyzeSavedQuestionButton
          savedQuestionId={savedQuestion.id}
          isAnalyzed={savedQuestion.analysis != null}
        />
        <ManageSavedQuestionButton savedQuestion={savedQuestion} />
      </ItemActions>
    </Item>
  )
}
