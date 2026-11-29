import CodingProblemTable from "@/features/coding-problems/components/problem-table"
import { getCodingProblemsQueryOptions } from "@/features/coding-problems/hooks/use-coding-problems"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/_protected/playground/")({
  loader: ({ context }) =>
    context.queryClient.query(getCodingProblemsQueryOptions()),
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Coding Problems</h1>
      <p className="text-muted-foreground">
        Practice structured coding problems outside of mock interview sessions.
      </p>
      <CodingProblemTable />
    </div>
  )
}
