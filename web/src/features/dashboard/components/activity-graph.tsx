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
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "lucide-react"

type ActivityGraphProps = {
  activity: ActivityRead[]
}

export default function ActivityGraph({ activity }: ActivityGraphProps) {
  const { resolvedTheme } = useTheme()

  let activeDays = 0
  activity.forEach((activity) => {
    if (activity.count > 0) {
      activeDays += 1
    }
  })

  return (
    <Card>
      <CardHeader className="flex flex-row justify-between gap-4">
        <div className="flex flex-col gap-2">
          <CardTitle>Submission & Practice Activity</CardTitle>
          <CardDescription>
            Daily problem-solving frequency and mock interview sessions.
          </CardDescription>
        </div>
        <Badge>
          <Calendar /> {`${activeDays} active days`}
        </Badge>
      </CardHeader>
      <Separator />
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
