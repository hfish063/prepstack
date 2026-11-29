import { useMutation } from "@tanstack/react-query"

import { recommendTopicsApiInterviewsTopicsRecommendPostMutation } from "@/lib/api/generated/@tanstack/react-query.gen"

type RecommendTopicsMutationConfig = Omit<
  ReturnType<typeof recommendTopicsApiInterviewsTopicsRecommendPostMutation>,
  "mutationFn"
>

type UseRecommendTopicsOptions = {
  mutationConfig?: RecommendTopicsMutationConfig
}

export function useRecommendTopics({
  mutationConfig,
}: UseRecommendTopicsOptions = {}) {
  return useMutation({
    ...mutationConfig,
    mutationFn:
      recommendTopicsApiInterviewsTopicsRecommendPostMutation().mutationFn,
  })
}
