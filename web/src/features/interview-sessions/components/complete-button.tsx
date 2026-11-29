import { Button } from "@/components/ui/button"
import { Check } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useState } from "react"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import type { InterviewSessionRead } from "@/lib/api/generated"
import { useCompleteInterview } from "../hooks/use-complete-interview"

type CompleteInterviewButtonProps = {
  interview: InterviewSessionRead
}

export default function CompleteInterviewButton({
  interview,
}: CompleteInterviewButtonProps) {
  const completeInterview = useCompleteInterview({
    mutationConfig: {
      onError: () =>
        toast.add({
          type: "error",
          description: "Failed to complete the interview. Please try again.",
        }),
    },
  })

  const isCompleting = completeInterview.isPending

  const [confirmOpen, setConfirmOpen] = useState(false)

  function handleCompleteInterview() {
    setConfirmOpen(false)
    completeInterview.mutate({ path: { interview_id: interview.id } })
  }

  if (interview.status === "completed") {
    return (
      <Button variant={"outline"} disabled={true}>
        <Check /> Completed
      </Button>
    )
  }

  return (
    <>
      <Button
        variant={"outline"}
        disabled={isCompleting}
        onClick={() => setConfirmOpen(true)}
      >
        {isCompleting ? <Spinner /> : <Check />}
        Complete Interview
      </Button>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Complete interview?</AlertDialogTitle>
            <AlertDialogDescription>
              This will mark every phase as complete. Completed interviews are
              read-only and can no longer be changed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleCompleteInterview}>
              Complete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
