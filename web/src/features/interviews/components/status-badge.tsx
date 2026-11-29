import { Badge } from "@/components/ui/badge"
import type { InterviewStatus } from "@/lib/api/generated"

const INTERVIEW_STATUS_LABELS: Record<InterviewStatus, string> = {
  in_progress: "In Progress",
  completed: "Completed",
}

type InterviewStatusBadgeProps = {
  interviewStatus: InterviewStatus
}

export default function InterviewStatusBadge({
  interviewStatus,
}: InterviewStatusBadgeProps) {
  return (
    <Badge
      className="mr-auto md:mr-2"
      variant={interviewStatus === "completed" ? "success" : "secondary"}
    >
      {INTERVIEW_STATUS_LABELS[interviewStatus]}
    </Badge>
  )
}
