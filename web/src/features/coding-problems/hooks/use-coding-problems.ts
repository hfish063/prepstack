import { findAllCodingProblemsApiCodingProblemsAllGetOptions } from "@/lib/api/generated/@tanstack/react-query.gen"
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query"

export function getCodingProblemsQueryOptions() {
  return queryOptions(findAllCodingProblemsApiCodingProblemsAllGetOptions())
}

export function useCodingProblems() {
  return useSuspenseQuery(getCodingProblemsQueryOptions())
}
