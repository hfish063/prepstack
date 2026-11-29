import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import ManageInterviewButton from "./manage-button"
import InterviewStatusBadge from "./status-badge"
import type { InterviewSessionRead } from "@/lib/api/generated"
import { Link } from "@tanstack/react-router"
import { parseTopics } from "@/features/interviews/utils/utils"

const MAX_VISIBLE_TOPICS = 3

type InterviewCardProps = {
  interview: InterviewSessionRead
}

export default function InterviewCard({ interview }: InterviewCardProps) {
  const topics = parseTopics(interview.topics)
  const visibleTopics = topics.slice(0, MAX_VISIBLE_TOPICS)
  const hiddenTopicCount = topics.length - visibleTopics.length

  return (
    <Card
      size="sm"
      className="relative h-full transition-colors hover:bg-muted/50"
    >
      <CardHeader>
        <CardTitle className="min-w-0 truncate">
          <Link
            to="/interviews/$interviewId"
            params={{ interviewId: interview.id }}
            className="after:absolute after:inset-0"
          >
            {interview.role}
          </Link>
        </CardTitle>
        <CardDescription className="flex min-w-0 items-center gap-2">
          <span className="truncate">
            <span className="capitalize">{interview.experienceLevel}</span> ·{" "}
            <time dateTime={interview.createdAt}>
              {new Date(interview.createdAt).toLocaleDateString("en-US")}
            </time>
          </span>
          <InterviewStatusBadge interviewStatus={interview.status} />
        </CardDescription>
        <CardAction className="relative z-10">
          <ManageInterviewButton interview={interview} />
        </CardAction>
      </CardHeader>
      <CardContent className="h-5 flex-row items-center gap-1.5 overflow-hidden">
        {visibleTopics.map((topic) => (
          <Badge key={topic} variant="secondary" className="min-w-0 shrink">
            <span className="truncate">{topic}</span>
          </Badge>
        ))}
        {hiddenTopicCount > 0 && (
          <Badge variant="outline">+{hiddenTopicCount}</Badge>
        )}
      </CardContent>
    </Card>
  )
}
