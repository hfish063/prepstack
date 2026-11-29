import { submitPhaseCodeApiPhasesPhaseIdSubmitPost } from "@/lib/api/generated"
import type { RunCodeRequest } from "@/lib/api/generated"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { getSubmissionsQueryOptions } from "./use-submissions"
import { getActivityApiDashboardActivityGetQueryKey } from "@/lib/api/generated/@tanstack/react-query.gen"

/**
 * Submits code for a technical interview phase,
 * separate from the external code playground submissions.
 *
 * @param phaseId the interview's technical phase the submission belongs to
 */
export function useSubmitPhaseCode(phaseId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (body: RunCodeRequest) => {
      const { data } = await submitPhaseCodeApiPhasesPhaseIdSubmitPost({
        path: { phase_id: phaseId },
        body,
        throwOnError: true,
      })
      return data
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: getSubmissionsQueryOptions(phaseId).queryKey,
        }),
        // Refresh the activity graph data on dashboard page
        queryClient.invalidateQueries({
          queryKey: getActivityApiDashboardActivityGetQueryKey(),
        }),
      ])
    },
  })
}
