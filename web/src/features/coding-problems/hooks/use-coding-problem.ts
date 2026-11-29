import { findCodingProblemApiCodingProblemsProblemIdGetOptions } from "@/lib/api/generated/@tanstack/react-query.gen"
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query"

export function getCodingProblemQueryOptions(problemId: number) {
  return queryOptions(
    findCodingProblemApiCodingProblemsProblemIdGetOptions({
      path: { problem_id: problemId },
    })
  )
}

export function useCodingProblem(problemId: number) {
  return useSuspenseQuery(getCodingProblemQueryOptions(problemId))
}
