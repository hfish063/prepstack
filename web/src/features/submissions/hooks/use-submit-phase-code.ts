import { submitPhaseCodeApiPhasesPhaseIdSubmitPost } from "@/lib/api/generated"
import type { RunCodeRequest } from "@/lib/api/generated"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { getSubmissionsQueryOptions } from "./use-submissions"

/**
 * Submits code for the coding problem assigned to an interview phase.
 *
 * @param phaseId the technical phase the submission belongs to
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
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: getSubmissionsQueryOptions(phaseId).queryKey,
      }),
  })
}
