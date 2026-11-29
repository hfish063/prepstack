import { BookText, FileText, History } from "lucide-react"
import TabNavBar, { type NavTab } from "./tab-nav-bar"

const TABS: NavTab[] = [
  { segment: "question", label: "Question", icon: FileText },
  { segment: "submissions", label: "Submissions", icon: History },
  { segment: "notes", label: "Notes", icon: BookText },
]

type TechnicalPhaseNavBarProps = {
  interviewId: number
}

export default function TechnicalPhaseNavBar({
  interviewId,
}: TechnicalPhaseNavBarProps) {
  return (
    <TabNavBar basePath={`/interviews/${interviewId}/technical`} tabs={TABS} />
  )
}
