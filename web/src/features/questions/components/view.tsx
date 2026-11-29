import { useState } from "react"
import { ChevronRight } from "lucide-react"
import type { InterviewQuestionRead } from "@/lib/api/generated"
import QuestionMenu from "./menu"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

type QuestionViewProps = {
  phaseId: number
  activeQuestion: InterviewQuestionRead
  questions: InterviewQuestionRead[]
  actions?: React.ReactNode
  children: React.ReactNode
}

export default function QuestionView({
  phaseId,
  activeQuestion,
  questions,
  actions,
  children,
}: QuestionViewProps) {
  const position =
    questions.findIndex((question) => question.id === activeQuestion.id) + 1

  return (
    <div className="flex h-full min-h-0 flex-row gap-4">
      {/* Small screens open the question list from a sheet instead */}
      <aside className="hidden w-64 shrink-0 md:block lg:w-72 xl:w-80">
        <QuestionMenu
          phaseId={phaseId}
          questions={questions}
          activeQuestionId={activeQuestion.id}
        />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <Card size="sm">
          <CardHeader>
            <CardDescription className="flex items-center gap-2">
              <QuestionMenuSheet
                phaseId={phaseId}
                questions={questions}
                activeQuestionId={activeQuestion.id}
              />
              {`Question ${position} of ${questions.length}`}
            </CardDescription>
            <CardTitle className="leading-relaxed break-words">
              {activeQuestion.text}
            </CardTitle>
            {actions && <CardAction>{actions}</CardAction>}
          </CardHeader>
        </Card>
        {children}
      </div>
    </div>
  )
}

type QuestionMenuSheetProps = {
  phaseId: number
  questions: InterviewQuestionRead[]
  activeQuestionId: number
}

function QuestionMenuSheet({
  phaseId,
  questions,
  activeQuestionId,
}: QuestionMenuSheetProps) {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="outline"
            size="icon-sm"
            className="md:hidden"
            aria-label="Show all questions"
          >
            <ChevronRight />
          </Button>
        }
      />
      <SheetContent side="left" className="p-0">
        <SheetTitle className="sr-only">Questions</SheetTitle>
        <QuestionMenu
          phaseId={phaseId}
          questions={questions}
          activeQuestionId={activeQuestionId}
          onQuestionSelect={() => setOpen(false)}
          className="rounded-none shadow-none ring-0"
        />
      </SheetContent>
    </Sheet>
  )
}
