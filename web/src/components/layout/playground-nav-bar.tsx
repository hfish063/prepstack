import { FileText, History } from "lucide-react"
import TabNavBar, { type NavTab } from "./tab-nav-bar"

const TABS: NavTab[] = [
  { segment: "question", label: "Question", icon: FileText },
  { segment: "submissions", label: "Submissions", icon: History },
]

type PlaygroundNavBarProps = {
  problemId: number
}

export default function PlaygroundNavBar({ problemId }: PlaygroundNavBarProps) {
  return <TabNavBar basePath={`/playground/problem/${problemId}`} tabs={TABS} />
}
