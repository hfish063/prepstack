import { Card, CardHeader, CardContent } from "@/components/ui/card"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { getCodingProblemQueryOptions } from "@/features/coding-problems/hooks/use-coding-problem"
import { getLanguageTemplateQueryOptions } from "@/features/coding-problems/hooks/use-language-template"
import { getPreferredLanguage } from "@/features/coding-problems/utils/utils"
import EditorPanel from "@/features/coding-problems/components/editor-panel"
import { useSubmitPhaseCode } from "@/features/submissions/hooks/use-submit-phase-code"
import {
  getPhasesQueryOptions,
  usePhases,
} from "@/features/phases/hooks/use-phases"
import {
  findCurrentPhase,
  findPhaseByType,
} from "@/features/phases/utils/utils"
import {
  createFileRoute,
  Outlet,
  redirect,
  useNavigate,
} from "@tanstack/react-router"
import TechnicalPhaseNavBar from "../../../../../components/layout/technical-nav-bar"
import { Separator } from "@/components/ui/separator"
import EvaluationPrompt from "@/features/evaluations/components/evaluation-prompt"
import { useIsMobile } from "@/hooks/use-mobile"

export const Route = createFileRoute(
  "/_protected/interviews/$interviewId/technical"
)({
  loader: async ({ context, params }) => {
    const phases = await context.queryClient.query(
      getPhasesQueryOptions(params.interviewId)
    )
    const currentPhase = findCurrentPhase(phases)

    if (!currentPhase) return

    if (currentPhase.phaseType !== "technical") {
      throw redirect({
        to: `/interviews/$interviewId/${currentPhase.phaseType}`,
        params: { interviewId: params.interviewId },
      })
    }

    const problemId = currentPhase.codingProblemId

    if (problemId === null) return

    const codingProblem = await context.queryClient.query(
      getCodingProblemQueryOptions(problemId)
    )
    const preferredLanguage = getPreferredLanguage(codingProblem.languages)

    await context.queryClient.query(
      getLanguageTemplateQueryOptions(problemId, preferredLanguage.id)
    )
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { interviewId } = Route.useParams()
  const { data: phases } = usePhases(interviewId)

  const currentPhase = findCurrentPhase(phases)
  const technicalPhase = findPhaseByType(phases, "technical")

  if (!currentPhase || !technicalPhase) {
    return <EvaluationPrompt interviewId={interviewId} />
  }

  if (technicalPhase.codingProblemId === null) {
    return (
      <p className="text-sm text-muted-foreground">
        No coding problem is assigned to this phase.
      </p>
    )
  }

  return (
    <TechnicalPhaseLayout
      interviewId={interviewId}
      phaseId={technicalPhase.id}
      problemId={technicalPhase.codingProblemId}
    />
  )
}

type TechnicalPhaseLayoutProps = {
  interviewId: number
  phaseId: number
  problemId: number
}

function TechnicalPhaseLayout({
  interviewId,
  phaseId,
  problemId,
}: TechnicalPhaseLayoutProps) {
  const navigate = useNavigate()
  const submitCode = useSubmitPhaseCode(phaseId)
  const isMobile = useIsMobile()

  const orientation = isMobile ? "vertical" : "horizontal"

  return (
    // Small screens stack the panels, with a minimum height so the page scrolls instead of squeezing them
    <div className="h-full min-h-[48rem] md:min-h-0">
      {/* Keyed so panel sizes reset when the orientation changes */}
      <ResizablePanelGroup key={orientation} orientation={orientation}>
        <ResizablePanel defaultSize={"50%"}>
          <div className="h-full pb-2 md:p-4">
            <Card className="h-full gap-0 p-0">
              <CardHeader className="px-2 py-2 md:px-6">
                <TechnicalPhaseNavBar interviewId={interviewId} />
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
          <div className="h-full pt-2 md:p-4">
            <EditorPanel
              problemId={problemId}
              draftKey={String(phaseId)}
              submitCode={submitCode}
              onSubmitted={() =>
                navigate({
                  to: "/interviews/$interviewId/technical/submissions",
                  params: { interviewId },
                })
              }
            />
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
