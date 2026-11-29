import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { InterviewSessionRead } from "@/lib/api/generated"
import { useNavigate } from "@tanstack/react-router"
import { Filter, GitBranch } from "lucide-react"
import ExperienceLevelLabel from "./experience-level-label"
import InterviewStatusBadge from "@/features/interviews/components/status-badge"

type RecentInterviewsPanelProps = {
  recentInterviews: InterviewSessionRead[]
}

export default function RecentInterviewsPanel({
  recentInterviews,
}: RecentInterviewsPanelProps) {
  return (
    <Card className="gap-0 p-0">
      <CardHeader className="flex flex-row items-center justify-between gap-4 p-6">
        <CardTitle className="flex flex-row items-center gap-2">
          <GitBranch className="hidden size-4 md:block" /> Recent Interviews
        </CardTitle>
        <div className="flex flex-row items-center gap-2 text-muted-foreground">
          <Filter className="hidden size-4 md:block" /> Showing latest 5
          interviews
        </div>
      </CardHeader>
      <Separator />
      <RecentInterviewsTable recentInterviews={recentInterviews} />
    </Card>
  )
}

function RecentInterviewsTable({
  recentInterviews,
}: RecentInterviewsPanelProps) {
  const navigate = useNavigate()
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="text-xs font-semibold text-muted-foreground">
            Role
          </TableHead>
          <TableHead className="text-xs font-semibold text-muted-foreground">
            Experience Level
          </TableHead>
          <TableHead className="text-xs font-semibold text-muted-foreground">
            Status
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {recentInterviews.map((interview) => (
          <TableRow
            key={interview.id}
            className="cursor-pointer"
            onClick={() =>
              navigate({
                to: "/interviews/$interviewId",
                params: { interviewId: interview.id },
              })
            }
          >
            <TableCell>
              <div className="flex flex-col gap-1">
                <p>{interview.role}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(interview.createdAt).toLocaleDateString()}
                </p>
              </div>
            </TableCell>
            <TableCell>
              <ExperienceLevelLabel
                experienceLevel={interview.experienceLevel}
              />
            </TableCell>
            <TableCell>
              <InterviewStatusBadge interviewStatus={interview.status} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
