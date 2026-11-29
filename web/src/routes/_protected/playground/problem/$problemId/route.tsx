import PlaygroundNavBar from "@/components/layout/playground-nav-bar"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { Separator } from "@/components/ui/separator"
import EditorPanel from "@/features/coding-problems/components/editor-panel"
import { getCodingProblemQueryOptions } from "@/features/coding-problems/hooks/use-coding-problem"
import { getLanguageTemplateQueryOptions } from "@/features/coding-problems/hooks/use-language-template"
import { useSubmitCode } from "@/features/coding-problems/hooks/use-submit-code"
import { getPreferredLanguage } from "@/features/coding-problems/utils/utils"
import { isNotFoundError } from "@/lib/api/errors"
import {
  createFileRoute,
  Link,
  notFound,
  Outlet,
  redirect,
  useNavigate,
} from "@tanstack/react-router"
import { cn } from "cn"
import { ArrowLeft } from "lucide-react"

export const Route = createFileRoute(
  "/_protected/playground/problem/$problemId"
)({
  params: {
    parse: ({ problemId }) => {
      const id = Number(problemId)
      if (!Number.isInteger(id) || id < 0) throw redirect({ to: "/playground" })
      return { problemId: id }
    },
    stringify: ({ problemId }) => ({ problemId: String(problemId) }),
  },
  loader: async ({ context, params }) => {
    const { problemId } = params

    try {
      const codingProblem = await context.queryClient.query(
        getCodingProblemQueryOptions(problemId)
      )
      const preferredLanguage = getPreferredLanguage(codingProblem.languages)

      await context.queryClient.query(
        getLanguageTemplateQueryOptions(problemId, preferredLanguage.id)
      )
    } catch (error) {
      if (isNotFoundError(error)) {
        throw notFound({
          data: {
            message: "The requested coding problem does not exist.",
          },
        })
      }

      throw error
    }
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { problemId } = Route.useParams()
  const navigate = useNavigate()
  const submitCode = useSubmitCode(problemId)

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <Link
        to="/playground"
        className={cn(buttonVariants({ variant: "link" }), "w-min px-0")}
      >
        <ArrowLeft /> All Problems
      </Link>
      <div className="min-h-0 flex-1">
        <ResizablePanelGroup orientation="horizontal">
          <ResizablePanel defaultSize={"50%"}>
            <div className="h-full p-4">
              <Card className="h-full gap-0 p-0">
                <CardHeader className="px-6 py-2">
                  <PlaygroundNavBar problemId={problemId} />
                </CardHeader>
                <Separator />
                <CardContent className="h-full min-h-0 flex-1 p-0">
                  <Outlet />
                </CardContent>
              </Card>
            </div>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={"50%"}>
            <div className="h-full p-4">
              <EditorPanel
                problemId={problemId}
                draftKey={`playground-${problemId}`}
                submitCode={submitCode}
                onSubmitted={() =>
                  navigate({
                    to: "/playground/problem/$problemId/submissions",
                    params: { problemId },
                  })
                }
              />
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  )
}
