import ProblemSubmissionsPanel from "@/features/submissions/components/problem-submissions-panel"
import { getProblemSubmissionsQueryOptions } from "@/features/submissions/hooks/use-problem-submissions"
import { createFileRoute } from "@tanstack/react-router"
import { z } from "zod"

const searchSchema = z.object({ submission: z.number().min(0).optional() })

export const Route = createFileRoute(
  "/_protected/playground/problem/$problemId/submissions"
)({
  validateSearch: searchSchema,
  loader: ({ context, params }) =>
    context.queryClient.query(
      getProblemSubmissionsQueryOptions(params.problemId)
    ),
  component: RouteComponent,
})

function RouteComponent() {
  const { problemId } = Route.useParams()
  const { submission } = Route.useSearch()

  return (
    <ProblemSubmissionsPanel problemId={problemId} selectedIndex={submission} />
  )
}
