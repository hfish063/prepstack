import { submitCodeApiCodingProblemsProblemIdSubmitPost } from "@/lib/api/generated"
import type { RunCodeRequest } from "@/lib/api/generated"
import {
  findProblemSubmissionsApiCodingProblemsProblemIdSubmissionsGetQueryKey,
  getActivityApiDashboardActivityGetQueryKey,
} from "@/lib/api/generated/@tanstack/react-query.gen"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { getCodingProblemsQueryOptions } from "./use-coding-problems"

/**
 * Submits playground code for a problem, outside of any interview.
 *
 * @param problemId the problem the code is submitted against
 */
export function useSubmitCode(problemId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (body: RunCodeRequest) => {
      const { data } = await submitCodeApiCodingProblemsProblemIdSubmitPost({
        path: { problem_id: problemId },
        body,
        throwOnError: true,
      })
      return data
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey:
            findProblemSubmissionsApiCodingProblemsProblemIdSubmissionsGetQueryKey(
              { path: { problem_id: problemId } }
            ),
        }),
        // Refreshes the solved status shown in the problem table
        queryClient.invalidateQueries({
          queryKey: getCodingProblemsQueryOptions().queryKey,
        }),
        // Refreshes the activity graph data on dashboard page
        queryClient.invalidateQueries({
          queryKey: getActivityApiDashboardActivityGetQueryKey(),
        }),
      ]),
  })
}
