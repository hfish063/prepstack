import { deleteProblemSubmissionsApiCodingProblemsProblemIdSubmissionsDeleteMutation } from "@/lib/api/generated/@tanstack/react-query.gen"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { getProblemSubmissionsQueryOptions } from "./use-problem-submissions"

type DeleteProblemSubmissionsMutationConfig = Omit<
  ReturnType<
    typeof deleteProblemSubmissionsApiCodingProblemsProblemIdSubmissionsDeleteMutation
  >,
  "mutationFn"
>

type UseDeleteProblemSubmissionsOptions = {
  mutationConfig?: DeleteProblemSubmissionsMutationConfig
}

export function useDeleteProblemSubmissions({
  mutationConfig,
}: UseDeleteProblemSubmissionsOptions = {}) {
  const queryClient = useQueryClient()

  const { onSuccess, ...restConfig } = mutationConfig ?? {}

  return useMutation({
    onSuccess: async (...args) => {
      const [, variables] = args
      await queryClient.invalidateQueries({
        queryKey: getProblemSubmissionsQueryOptions(variables.path.problem_id)
          .queryKey,
      })
      onSuccess?.(...args)
    },
    ...restConfig,
    mutationFn:
      deleteProblemSubmissionsApiCodingProblemsProblemIdSubmissionsDeleteMutation()
        .mutationFn,
  })
}
