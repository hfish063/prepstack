import { toast } from "@/components/ui/toast"
import { useDeleteSubmissions } from "../hooks/use-delete-submissions"
import { useSubmissions } from "../hooks/use-submissions"
import SubmissionsPanel from "./panel"

type PhaseSubmissionsPanelProps = {
  phaseId: number
  selectedIndex?: number
}

export default function PhaseSubmissionsPanel({
  phaseId,
  selectedIndex,
}: PhaseSubmissionsPanelProps) {
  const { data: submissions } = useSubmissions(phaseId)

  const deleteSubmissions = useDeleteSubmissions({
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
      onDelete={() => deleteSubmissions.mutate({ path: { phase_id: phaseId } })}
    />
  )
}
