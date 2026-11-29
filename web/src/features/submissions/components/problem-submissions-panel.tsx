import { toast } from "@/components/ui/toast"
import { useDeleteProblemSubmissions } from "../hooks/use-delete-problem-submissions"
import { useProblemSubmissions } from "../hooks/use-problem-submissions"
import SubmissionsPanel from "./panel"

type ProblemSubmissionsPanelProps = {
  problemId: number
  selectedIndex?: number
}

export default function ProblemSubmissionsPanel({
  problemId,
  selectedIndex,
}: ProblemSubmissionsPanelProps) {
  const { data: submissions } = useProblemSubmissions(problemId)

  const deleteSubmissions = useDeleteProblemSubmissions({
    mutationConfig: {
      onError: () =>
        toast.add({
          type: "error",
          description: "Error clearing submissions. Please try again.",
        }),
    },
  })

  return (
    <SubmissionsPanel
      submissions={submissions}
      selectedIndex={selectedIndex}
      isDeleting={deleteSubmissions.isPending}
      onDelete={() =>
        deleteSubmissions.mutate({ path: { problem_id: problemId } })
      }
    />
  )
}
