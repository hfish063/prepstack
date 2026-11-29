import {
  createMessageForQuestionApiQuestionsQuestionIdMessagesPostMutation,
  getMessagesForQuestionApiQuestionsQuestionIdMessagesGetQueryKey,
} from "@/lib/api/generated/@tanstack/react-query.gen"
import { useMutation, useQueryClient } from "@tanstack/react-query"

type SendMessageMutationConfig = Omit<
  ReturnType<
    typeof createMessageForQuestionApiQuestionsQuestionIdMessagesPostMutation
  >,
  "mutationFn"
>

type UseSendMessageOptions = {
  mutationConfig?: SendMessageMutationConfig
}

export function useSendMessage({ mutationConfig }: UseSendMessageOptions = {}) {
  const queryClient = useQueryClient()

  const { onSuccess, ...restConfig } = mutationConfig ?? {}

  return useMutation({
    onSuccess: async (...args) => {
      const [, { path }] = args

      await queryClient.invalidateQueries({
        queryKey:
          getMessagesForQuestionApiQuestionsQuestionIdMessagesGetQueryKey({
            path,
          }),
      })
      onSuccess?.(...args)
    },
    ...restConfig,
    mutationFn:
      createMessageForQuestionApiQuestionsQuestionIdMessagesPostMutation()
        .mutationFn,
  })
}
