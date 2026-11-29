import { buttonVariants } from "@/components/ui/button"
import ActivityGraph from "@/features/dashboard/components/activity-graph"
import RecentInterviewsPanel from "@/features/dashboard/components/recent-interviews"
import StatGrid from "@/features/dashboard/components/stat-grid"
import Welcome from "@/features/dashboard/components/welcome"
import {
  getActivityQueryOptions,
  useActivity,
} from "@/features/dashboard/hooks/use-activity"
import {
  getDashboardQueryOptions,
  useDashboard,
} from "@/features/dashboard/hooks/use-dashboard"
import CreateInterviewDialog from "@/features/interviews/components/create-dialog"
import {
  getInterviewsQueryOptions,
  useInterviews,
} from "@/features/interviews/hooks/use-interviews"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Play } from "lucide-react"

export const Route = createFileRoute("/_protected/dashboard")({
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.query(getDashboardQueryOptions()),
      context.queryClient.query(getActivityQueryOptions()),
      context.queryClient.query(
        getInterviewsQueryOptions({ status: "in_progress", limit: 1 })
      ),
      context.queryClient.query(getInterviewsQueryOptions({ limit: 5 })),
    ]),
  component: DashboardPage,
})

function DashboardPage() {
  const { data: dashboardSummary } = useDashboard()
  const { data: activity } = useActivity()
  const { data: inProgressInterviews } = useInterviews({
    status: "in_progress",
    limit: 1,
  })
  const { data: recentInterviews } = useInterviews({ limit: 5 })

  const resumeInterview = inProgressInterviews[0]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Welcome />
        <div className="flex flex-row gap-4">
          {resumeInterview && (
            <Link
              to="/interviews/$interviewId"
              params={{ interviewId: resumeInterview.id }}
              className={buttonVariants({ variant: "success" })}
            >
              <Play /> Resume
            </Link>
          )}
          <CreateInterviewDialog />
        </div>
      </div>
      <StatGrid summary={dashboardSummary} />
      <RecentInterviewsPanel recentInterviews={recentInterviews} />
      <ActivityGraph activity={activity} />
    </div>
  )
}
