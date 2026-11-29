import { findCodingProblemLanguageTemplateApiCodingProblemsProblemIdTemplateGetOptions } from "@/lib/api/generated/@tanstack/react-query.gen"
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query"

export function getLanguageTemplateQueryOptions(
  problemId: number,
  languageId: number
) {
  return queryOptions(
    findCodingProblemLanguageTemplateApiCodingProblemsProblemIdTemplateGetOptions(
      {
        path: { problem_id: problemId },
        query: { language_id: languageId },
      }
    )
  )
}

export function useLanguageTemplate(problemId: number, languageId: number) {
  return useSuspenseQuery(
    getLanguageTemplateQueryOptions(problemId, languageId)
  )
}
