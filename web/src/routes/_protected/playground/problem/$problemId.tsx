import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/_protected/playground/problem/$problemId',
)({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_protected/playground/problem/$problemId"!</div>
}
