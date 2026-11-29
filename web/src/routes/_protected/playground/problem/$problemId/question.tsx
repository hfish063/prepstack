import ProblemPanel from "@/features/coding-problems/components/problem-panel"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute(
  "/_protected/playground/problem/$problemId/question"
)({
  component: RouteComponent,
})

function RouteComponent() {
  const { problemId } = Route.useParams()

  return <ProblemPanel problemId={problemId} />
}
