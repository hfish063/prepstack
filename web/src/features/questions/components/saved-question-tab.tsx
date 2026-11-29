import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Spinner } from "@/components/ui/spinner"
import { useSavedQuestions } from "@/features/saved-questions/hooks/use-saved-questions"
import type { SavedQuestionRead } from "@/lib/api/generated"
import { Bookmark, Search } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"

type SavedQuestionTabProps = {
  isAdding: boolean
  onAdd: (texts: string[]) => void
}

export default function SavedQuestionTab({
  isAdding,
  onAdd,
}: SavedQuestionTabProps) {
  const { data: savedQuestions } = useSavedQuestions()
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [query, setQuery] = useState("")

  const normalizedQuery = query.trim().toLowerCase()
  const filteredQuestions = savedQuestions.filter((savedQuestion) =>
    savedQuestion.content.toLowerCase().includes(normalizedQuery)
  )

  const selectedQuestions = savedQuestions.filter((savedQuestion) =>
    selectedIds.has(savedQuestion.id)
  )

  function toggleSelected(id: number) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  if (savedQuestions.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant={"icon"}>
            <Bookmark />
          </EmptyMedia>
          <EmptyTitle>No Saved Questions</EmptyTitle>
          <EmptyDescription>
            Questions you save will appear here.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <InputGroup>
        <InputGroupInput
          placeholder="Search questions..."
          aria-label="Search saved questions"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
      </InputGroup>
      <ScrollArea className="h-72">
        <ItemGroup aria-label="Saved questions">
          {filteredQuestions.map((savedQuestion) => (
            <SavedQuestionItem
              key={savedQuestion.id}
              savedQuestion={savedQuestion}
              selected={selectedIds.has(savedQuestion.id)}
              disabled={isAdding}
              onToggle={() => toggleSelected(savedQuestion.id)}
              onAdd={() => onAdd([savedQuestion.content])}
            />
          ))}
        </ItemGroup>
      </ScrollArea>
      <Button
        disabled={selectedQuestions.length === 0 || isAdding}
        onClick={() => onAdd(selectedQuestions.map(({ content }) => content))}
      >
        {isAdding ? (
          <Spinner />
        ) : (
          `Add Selected Questions (${selectedIds.size})`
        )}
      </Button>
    </div>
  )
}

type SavedQuestionItemProps = {
  savedQuestion: SavedQuestionRead
  selected: boolean
  disabled: boolean
  onToggle: () => void
  onAdd: () => void
}

function SavedQuestionItem({
  savedQuestion,
  selected,
  disabled,
  onToggle,
  onAdd,
}: SavedQuestionItemProps) {
  return (
    <Item
      size="sm"
      variant={"outline"}
      className="cursor-pointer text-left hover:bg-muted/50 has-data-checked:bg-muted"
      render={<label />}
    >
      <ItemMedia>
        <Checkbox
          checked={selected}
          disabled={disabled}
          onCheckedChange={onToggle}
        />
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="line-clamp-2 h-10">
          {savedQuestion.content}
        </ItemTitle>
      </ItemContent>
      <ItemActions>
        <Badge variant={"outline"} className="capitalize">
          {savedQuestion.phaseType}
        </Badge>
        <Button size={"sm"} disabled={disabled} onClick={onAdd}>
          Add
        </Button>
      </ItemActions>
    </Item>
  )
}
