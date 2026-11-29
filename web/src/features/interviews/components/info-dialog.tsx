import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Info } from "lucide-react"

export default function InterviewInfoDialog() {
  return (
    <Dialog>
      <Tooltip>
        <TooltipTrigger
          render={
            <DialogTrigger
              render={
                <Button variant={"outline"} size={"icon"}>
                  <Info />
                </Button>
              }
            />
          }
        />
        <TooltipContent>Interview info</TooltipContent>
      </Tooltip>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>AI Interview Practice</DialogTitle>
          <DialogDescription>
            Practice structured AI-assisted interview sessions with curated
            questions.
          </DialogDescription>
        </DialogHeader>
        <Card>
          <CardHeader>
            <CardTitle>AI-Assisted</CardTitle>
            <CardDescription>
              An AI interviewer asks follow-up questions and gives hints when
              you get stuck.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>3-Phase Structure</CardTitle>
            <CardDescription>
              Work through behavioral, conceptual, and technical coding phases
              in order.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Detailed Evaluation</CardTitle>
            <CardDescription>
              Get an overall score, per-phase scores, code complexity analysis,
              and feedback on strengths and areas to improve.
            </CardDescription>
          </CardHeader>
        </Card>
      </DialogContent>
    </Dialog>
  )
}
