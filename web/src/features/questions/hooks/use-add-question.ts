import { createQuestionApiQuestionsPhaseIdPostMutation } from "@/lib/api/generated/@tanstack/react-query.gen"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { getSavedQuestionsQueryOptions } from "@/features/saved-questions/hooks/use-saved-questions"
import { getQuestionsQueryOptions } from "./use-questions"

type AddQuestionMutationConfig = Omit<
  ReturnType<typeof createQuestionApiQuestionsPhaseIdPostMutation>,
  "mutationFn"
>

type UseAddQuestionOptions = {
  mutationConfig?: AddQuestionMutationConfig
}

export function useAddQuestion({ mutationConfig }: UseAddQuestionOptions = {}) {
  const queryClient = useQueryClient()

  const { onSuccess, ...restConfig } = mutationConfig ?? {}

  return useMutation({
    onSuccess: async (data, variables, ...rest) => {
      await queryClient.invalidateQueries({
        queryKey: getQuestionsQueryOptions(variables.path.phase_id).queryKey,
      })
      if (variables.body.saveToQuestionBank) {
        await queryClient.invalidateQueries({
          queryKey: getSavedQuestionsQueryOptions().queryKey,
        })
      }
      onSuccess?.(data, variables, ...rest)
    },
    ...restConfig,
    mutationFn: createQuestionApiQuestionsPhaseIdPostMutation().mutationFn,
  })
}
