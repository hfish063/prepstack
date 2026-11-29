import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item"
import type { InterviewSessionRead } from "@/lib/api/generated"
import ManageInterviewButton from "./manage-button"
import { Link } from "@tanstack/react-router"
import { buttonVariants } from "@/components/ui/button"
import { Rocket } from "lucide-react"
import { cn } from "cn"
import { parseTopics } from "@/features/interviews/utils/utils"
import InterviewStatusBadge from "./status-badge"
import ExperienceLevelLabel from "@/features/dashboard/components/experience-level-label"

type InterviewListProps = {
  interviews: InterviewSessionRead[]
}

export default function InterviewList({ interviews }: InterviewListProps) {
  return (
    <ItemGroup className="gap-3">
      {interviews.map((interview) => (
        <InterviewListItem key={interview.id} interview={interview} />
      ))}
    </ItemGroup>
  )
}

type InterviewListItemProps = {
  interview: InterviewSessionRead
}

function InterviewListItem({ interview }: InterviewListItemProps) {
  const topics = parseTopics(interview.topics)

  return (
    <Item variant="outline" className="bg-card">
      <ItemContent className="min-w-0">
        <ItemTitle className="w-full text-base">
          <span className="truncate">{interview.role}</span>
        </ItemTitle>
        <ItemDescription>
          <ExperienceLevelLabel experienceLevel={interview.experienceLevel} /> ·{" "}
          <time dateTime={interview.createdAt}>
            {new Date(interview.createdAt).toLocaleDateString("en-US")}
          </time>
          {topics.length > 0 && <> · {topics.join(", ")}</>}
        </ItemDescription>
      </ItemContent>
      <ItemActions className="w-full sm:w-auto">
        <InterviewStatusBadge interviewStatus={interview.status} />
        <InterviewAction interview={interview} />
        <ManageInterviewButton interview={interview} />
      </ItemActions>
    </Item>
  )
}

type InterviewActionProps = {
  interview: InterviewSessionRead
}

function InterviewAction({ interview }: InterviewActionProps) {
  const className = cn(buttonVariants({ variant: "outline" }), "w-28")

  if (interview.status === "completed") {
    return (
      <Link
        to="/interviews/$interviewId/evaluate"
        params={{ interviewId: interview.id }}
        className={className}
      >
        View Results
      </Link>
    )
  }

  return (
    <Link
      to="/interviews/$interviewId"
      params={{ interviewId: interview.id }}
      className={className}
    >
      <Rocket /> Launch
    </Link>
  )
}
