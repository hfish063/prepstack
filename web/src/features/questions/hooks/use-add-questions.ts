import { createQuestionsApiQuestionsPhaseIdBatchPostMutation } from "@/lib/api/generated/@tanstack/react-query.gen"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { getQuestionsQueryOptions } from "./use-questions"

type AddQuestionsMutationConfig = Omit<
  ReturnType<typeof createQuestionsApiQuestionsPhaseIdBatchPostMutation>,
  "mutationFn"
>

type UseAddQuestionsOptions = {
  mutationConfig?: AddQuestionsMutationConfig
}

export function useAddQuestions({
  mutationConfig,
}: UseAddQuestionsOptions = {}) {
  const queryClient = useQueryClient()

  const { onSuccess, ...restConfig } = mutationConfig ?? {}

  return useMutation({
    onSuccess: async (data, variables, ...rest) => {
      await queryClient.invalidateQueries({
        queryKey: getQuestionsQueryOptions(variables.path.phase_id).queryKey,
      })
      onSuccess?.(data, variables, ...rest)
    },
    ...restConfig,
    mutationFn:
      createQuestionsApiQuestionsPhaseIdBatchPostMutation().mutationFn,
  })
}
