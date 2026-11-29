import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
} from "@/components/ui/item"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { InterviewQuestionRead } from "@/lib/api/generated"
import { Link } from "@tanstack/react-router"
import { cn } from "cn"
import AddQuestionDialog from "./add-dialog"

type QuestionMenuProps = {
  phaseId: number
  questions: InterviewQuestionRead[]
  activeQuestionId: number
  onQuestionSelect?: () => void
  className?: string
}

export default function QuestionMenu({
  phaseId,
  questions,
  activeQuestionId,
  onQuestionSelect,
  className,
}: QuestionMenuProps) {
  return (
    <Card size="sm" className={cn("h-full", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Questions
          <Badge
            variant="secondary"
            aria-label={`${questions.length} questions`}
          >
            {questions.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="min-h-0 flex-1 px-2">
        <ScrollArea className="h-full">
          <ItemGroup className="gap-1">
            {questions.map((question) => (
              <QuestionMenuItem
                key={question.id}
                question={question}
                active={question.id === activeQuestionId}
                onSelect={onQuestionSelect}
              />
            ))}
          </ItemGroup>
        </ScrollArea>
      </CardContent>
      <CardFooter>
        <AddQuestionDialog phaseId={phaseId} />
      </CardFooter>
    </Card>
  )
}

type QuestionMenuItemProps = {
  question: InterviewQuestionRead
  active: boolean
  onSelect?: () => void
}

function QuestionMenuItem({
  question,
  active,
  onSelect,
}: QuestionMenuItemProps) {
  return (
    <Item
      size="sm"
      variant={active ? "muted" : "default"}
      aria-current={active ? "page" : undefined}
      className="items-start"
      render={
        <Link
          to="."
          search={(prev) => ({ ...prev, question: question.id })}
          onClick={onSelect}
        />
      }
    >
      <ItemMedia>
        <Badge variant={active ? "default" : "outline"}>
          {question.ordinal}
        </Badge>
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemDescription className={cn(active && "text-foreground")}>
          {question.text}
        </ItemDescription>
      </ItemContent>
    </Item>
  )
}
