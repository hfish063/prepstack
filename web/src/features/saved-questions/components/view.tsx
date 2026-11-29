import { getRouteApi, useNavigate } from "@tanstack/react-router"
import { useSavedQuestions } from "../hooks/use-saved-questions"
import SavedQuestionList from "./list"
import type React from "react"
import CreateSavedQuestionDialog from "./create-dialog"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { DatabasePlus, Search } from "lucide-react"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

const routeApi = getRouteApi("/_protected/question-bank/")

export default function SavedQuestionView() {
  const { data: savedQuestions } = useSavedQuestions()

  const { query = "" } = routeApi.useSearch()
  const normalizedQuery = query.trim().toLowerCase()

  const navigate = useNavigate()

  const filteredQuestions = savedQuestions.filter((question) =>
    question.content.toLowerCase().includes(normalizedQuery)
  )

  const handleSearch = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()

    const value = (new FormData(e.currentTarget).get("query") as string).trim()

    navigate({
      to: "/question-bank",
      search: (prev) => ({ ...prev, query: value }),
    })
  }

  if (savedQuestions.length == 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant={"icon"}>
            <DatabasePlus />
          </EmptyMedia>
          <EmptyTitle>No Questions Yet</EmptyTitle>
          <EmptyDescription>
            You haven't saved any questions yet.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <CreateSavedQuestionDialog />
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-row items-center justify-between gap-4">
        <div className="text-lg font-semibold">Your Questions</div>

        <div className="flex flex-row justify-end gap-4">
          <form role="search" onSubmit={handleSearch}>
            <InputGroup>
              <InputGroupInput
                key={query}
                name="query"
                placeholder="Search questions..."
                defaultValue={query}
              />
              <InputGroupAddon>
                <Search />
              </InputGroupAddon>
            </InputGroup>
          </form>
          <CreateSavedQuestionDialog />
        </div>
      </div>
      <SavedQuestionList savedQuestions={filteredQuestions} />
    </div>
  )
}
