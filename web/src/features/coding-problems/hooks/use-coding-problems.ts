import { findAllCodingProblemsApiCodingProblemsGetOptions } from "@/lib/api/generated/@tanstack/react-query.gen"
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query"

export function getCodingProblemsQueryOptions() {
  return queryOptions(findAllCodingProblemsApiCodingProblemsGetOptions())
}

export function useCodingProblems() {
  return useSuspenseQuery(getCodingProblemsQueryOptions())
}
