import { buttonVariants } from "@/components/ui/button"
import { createFileRoute, Link } from "@tanstack/react-router"
import { cn } from "cn"
import { ArrowLeft } from "lucide-react"

export const Route = createFileRoute(
  "/_protected/playground/problem/$problemId"
)({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div>
      <Link
        to="/playground"
        className={cn(buttonVariants({ variant: "link" }), "px-0")}
      >
        <ArrowLeft /> All Problems
      </Link>
    </div>
  )
}
