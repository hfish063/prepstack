import { getProblemSubmissionsApiCodingProblemsProblemIdSubmissionsGetOptions } from "@/lib/api/generated/@tanstack/react-query.gen"
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query"

export function getProblemSubmissionsQueryOptions(problemId: number) {
  return queryOptions(
    getProblemSubmissionsApiCodingProblemsProblemIdSubmissionsGetOptions({
      path: { problem_id: problemId },
    })
  )
}

export function useProblemSubmissions(problemId: number) {
  return useSuspenseQuery(getProblemSubmissionsQueryOptions(problemId))
}
