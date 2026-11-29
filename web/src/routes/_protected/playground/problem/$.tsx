import { createFileRoute, redirect } from "@tanstack/react-router"

export const Route = createFileRoute("/_protected/playground/problem/$")({
  beforeLoad: () => {
    throw redirect({ to: "/playground" })
  },
  component: RouteComponent,
})

function RouteComponent() {
  return <></>
}
