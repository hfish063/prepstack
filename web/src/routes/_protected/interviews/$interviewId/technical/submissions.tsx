import {
  getPhasesQueryOptions,
  usePhases,
} from "@/features/phases/hooks/use-phases"
import { findPhaseByType } from "@/features/phases/utils/utils"
import PhaseSubmissionsPanel from "@/features/submissions/components/phase-submissions-panel"
import { getSubmissionsQueryOptions } from "@/features/submissions/hooks/use-submissions"
import { createFileRoute } from "@tanstack/react-router"
import { z } from "zod"

const searchSchema = z.object({ submission: z.number().min(0).optional() })

export const Route = createFileRoute(
  "/_protected/interviews/$interviewId/technical/submissions"
)({
  validateSearch: searchSchema,
  loader: async ({ context, params }) => {
    const phases = await context.queryClient.query(
      getPhasesQueryOptions(params.interviewId)
    )
    const technicalPhase = findPhaseByType(phases, "technical")

    if (technicalPhase) {
      await context.queryClient.query(
        getSubmissionsQueryOptions(technicalPhase.id)
      )
    }
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { interviewId } = Route.useParams()
  const { submission } = Route.useSearch()
  const { data: phases } = usePhases(interviewId)

  const technicalPhase = findPhaseByType(phases, "technical")

  if (!technicalPhase) return

  return (
    <PhaseSubmissionsPanel
      phaseId={technicalPhase.id}
      selectedIndex={submission}
    />
  )
}
