import { useMutation, useQueryClient } from "@tanstack/react-query"

import {
  deleteInterviewSessionApiInterviewsDeleteInterviewIdDeleteMutation,
  findAllInterviewSessionsApiInterviewsAllGetQueryKey,
} from "@/lib/api/generated/@tanstack/react-query.gen"

type DeleteInterviewMutationConfig = Omit<
  ReturnType<
    typeof deleteInterviewSessionApiInterviewsDeleteInterviewIdDeleteMutation
  >,
  "mutationFn"
>

type UseDeleteInterviewOptions = {
  mutationConfig?: DeleteInterviewMutationConfig
}

export function useDeleteInterview({
  mutationConfig,
}: UseDeleteInterviewOptions = {}) {
  const queryClient = useQueryClient()

  const { onSuccess, ...restConfig } = mutationConfig ?? {}

  return useMutation({
    onSuccess: async (...args) => {
      await queryClient.invalidateQueries({
        queryKey: findAllInterviewSessionsApiInterviewsAllGetQueryKey(),
      })
      onSuccess?.(...args)
    },
    ...restConfig,
    mutationFn:
      deleteInterviewSessionApiInterviewsDeleteInterviewIdDeleteMutation()
        .mutationFn,
  })
}
