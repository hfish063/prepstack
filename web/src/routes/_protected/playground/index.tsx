import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import CodingProblemTable from "@/features/coding-problems/components/problem-table"
import {
  getCodingProblemsQueryOptions,
  useCodingProblems,
} from "@/features/coding-problems/hooks/use-coding-problems"
import {
  createFileRoute,
  getRouteApi,
  useNavigate,
} from "@tanstack/react-router"
import { CheckCircle, Search, Shuffle } from "lucide-react"
import z from "zod"

const searchSchema = z.object({
  query: z.string().min(1).optional().catch(undefined),
})

export const Route = createFileRoute("/_protected/playground/")({
  validateSearch: searchSchema,
  loader: ({ context }) =>
    context.queryClient.query(getCodingProblemsQueryOptions()),
  component: RouteComponent,
})

const routeApi = getRouteApi("/_protected/playground/")

function RouteComponent() {
  const { query = "" } = routeApi.useSearch()
  const normalizedQuery = query.trim().toLowerCase()

  const navigate = useNavigate()

  const { data: problems } = useCodingProblems()

  // Count solved problems
  let solvedProblemCount = 0
  problems.forEach((problem) => {
    if (problem.solved) {
      solvedProblemCount += 1
    }
  })

  // Select a random problem
  const problemIds = new Set<number>()
  problems.forEach((problem) => problemIds.add(problem.id))

  const chooseRandomProblemId = () => {
    if (problemIds.size === 0) return

    return [...problemIds][Math.floor(Math.random() * problemIds.size)]
  }

  // Apply query param filter(s)
  const filteredProblems = problems.filter((problem) =>
    problem.title.toLowerCase().includes(normalizedQuery)
  )

  const handleSearch = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()

    const value = (new FormData(e.currentTarget).get("query") as string).trim()

    navigate({
      to: "/playground",
      search: (prev) => ({ ...prev, query: value }),
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-semibold">Coding Problems</h1>
      <p className="text-muted-foreground">
        Practice structured coding problems outside of mock interview sessions.
      </p>
      <div className="flex w-full flex-row justify-between gap-4">
        <div className="flex flex-row items-center gap-2 text-muted-foreground">
          <CheckCircle className="size-4" /> {`${solvedProblemCount} solved`}
        </div>
        <div className="flex flex-row items-center gap-4">
          <form
            role="search"
            onSubmit={handleSearch}
            className="w-full sm:w-fit"
          >
            <InputGroup>
              <InputGroupInput
                key={query}
                name="query"
                placeholder="Search problems..."
                defaultValue={query}
              />
              <InputGroupAddon>
                <Search />
              </InputGroupAddon>
            </InputGroup>
          </form>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  className="cursor-pointer"
                  variant={"outline"}
                  size={"icon"}
                  onClick={() => {
                    const randomProblemId = chooseRandomProblemId()
                    if (!randomProblemId) return

                    navigate({
                      to: "/playground/problem/$problemId",
                      params: { problemId: randomProblemId },
                    })
                  }}
                >
                  <Shuffle />
                </Button>
              }
            />
            <TooltipContent>Choose random problem</TooltipContent>
          </Tooltip>
        </div>
      </div>
      <CodingProblemTable codingProblems={filteredProblems} />
    </div>
  )
}
