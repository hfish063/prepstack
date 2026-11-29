import InterviewGrid from "./grid"
import { LayoutGrid, List, Search } from "lucide-react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { InterviewSessionRead, InterviewStatus } from "@/lib/api/generated"
import { getRouteApi } from "@tanstack/react-router"
import InterviewList from "./list"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"

const routeApi = getRouteApi("/_protected/interviews/")

const STATUS_TABS: { value: InterviewStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
]

type InterviewsViewProps = { interviews: InterviewSessionRead[] }

export default function InterviewsView({ interviews }: InterviewsViewProps) {
  const { query = "", view = "list", status = "all" } = routeApi.useSearch()
  const navigate = routeApi.useNavigate()

  const normalizedQuery = query.trim().toLowerCase()

  const filteredInterviews = interviews.filter(
    (interview) =>
      (status === "all" || interview.status === status) &&
      interview.role.toLowerCase().includes(normalizedQuery)
  )

  function handleSearch(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()

    const value = (new FormData(e.currentTarget).get("query") as string).trim()

    navigate({
      to: "/interviews",
      search: (prev) => ({ ...prev, query: value || undefined }),
    })
  }

  function toggleView() {
    navigate({
      search: (prev) => ({ ...prev, view: view === "list" ? "grid" : "list" }),
    })
  }

  function changeStatus(value: unknown) {
    const tab = STATUS_TABS.find((tab) => tab.value === value)

    navigate({
      search: (prev) => ({
        ...prev,
        status: tab?.value === "all" ? undefined : tab?.value,
      }),
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-row items-center justify-between gap-4">
        <div className="text-lg font-semibold">Your Interviews</div>
        <div className="flex flex-row gap-4">
          <form role="search" onSubmit={handleSearch}>
            <InputGroup>
              <InputGroupInput
                key={query}
                name="query"
                placeholder="Search interviews..."
                defaultValue={query}
              />
              <InputGroupAddon>
                <Search />
              </InputGroupAddon>
            </InputGroup>
          </form>
          <Tabs value={status} onValueChange={changeStatus}>
            <TabsList>
              {STATUS_TABS.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Tabs value={view} onValueChange={toggleView}>
            <TabsList>
              <TabsTrigger value={"list"}>
                <List />
              </TabsTrigger>
              <TabsTrigger value={"grid"}>
                <LayoutGrid />
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>
      {view === "list" ? (
        <InterviewList interviews={filteredInterviews} />
      ) : (
        <InterviewGrid interviews={filteredInterviews} />
      )}
    </div>
  )
}
