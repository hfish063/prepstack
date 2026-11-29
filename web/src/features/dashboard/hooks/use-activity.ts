import { getActivityApiDashboardActivityGetOptions } from "@/lib/api/generated/@tanstack/react-query.gen"
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query"

const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone

export function getActivityQueryOptions() {
  return queryOptions(
    getActivityApiDashboardActivityGetOptions({ query: { timezone } })
  )
}

export function useActivity() {
  return useSuspenseQuery(getActivityQueryOptions())
}
