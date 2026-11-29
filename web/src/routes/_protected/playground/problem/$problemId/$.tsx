import { createFileRoute, redirect } from "@tanstack/react-router"

export const Route = createFileRoute(
  "/_protected/playground/problem/$problemId/$"
)({
  beforeLoad: ({ params }) => {
    throw redirect({
      to: "/playground/problem/$problemId",
      params,
      replace: true,
    })
  },
  component: RouteComponent,
})

function RouteComponent() {
  return <></>
}
