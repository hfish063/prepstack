import { ActivityCalendar } from "react-activity-calendar"
import { useTheme } from "@/components/theme-provider"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { ActivityRead } from "@/lib/api/generated"

type ActivityGraphProps = {
  activity: ActivityRead[]
}

export default function ActivityGraph({ activity }: ActivityGraphProps) {
  const { resolvedTheme } = useTheme()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity</CardTitle>
        <CardDescription>Messages sent and code submitted</CardDescription>
      </CardHeader>
      <CardContent>
        <ActivityCalendar
          data={activity}
          colorScheme={resolvedTheme}
          labels={{ totalCount: "{{count}} activities in the last year" }}
        />
      </CardContent>
    </Card>
  )
}
