import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus } from "lucide-react"
import { useAddQuestion } from "../hooks/use-add-question"
import { useAddQuestions } from "../hooks/use-add-questions"
import CustomQuestionTab from "./custom-question-tab"
import SavedQuestionTab from "./saved-question-tab"

type AddQuestionDialogProps = {
  phaseId: number
}

export default function AddQuestionDialog({ phaseId }: AddQuestionDialogProps) {
  const [open, setOpen] = useState(false)

  const mutationConfig = { onSuccess: () => setOpen(false) }
  const addQuestion = useAddQuestion({ mutationConfig })
  const addQuestions = useAddQuestions({ mutationConfig })

  const isAdding = addQuestion.isPending || addQuestions.isPending
  const isError = addQuestion.isError || addQuestions.isError

  function handleAddQuestion(text: string, saveToQuestionBank: boolean) {
    addQuestion.mutate({
      path: { phase_id: phaseId },
      body: { text, saveToQuestionBank },
    })
  }

  function handleAddQuestions(texts: string[]) {
    addQuestions.mutate({ path: { phase_id: phaseId }, body: { texts } })
  }

  function handleOpenChange(next: boolean) {
    if (isAdding) return
    setOpen(next)
    if (!next) {
      addQuestion.reset()
      addQuestions.reset()
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button variant={"outline"} className="w-full">
            <Plus /> Add Question
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Question to Interview</DialogTitle>
        </DialogHeader>
        <Tabs defaultValue={"saved"}>
          <TabsList variant={"line"}>
            <TabsTrigger value={"saved"}>From Question Bank</TabsTrigger>
            <TabsTrigger value={"custom"}>Add Manually</TabsTrigger>
          </TabsList>
          <TabsContent value={"saved"}>
            <SavedQuestionTab isAdding={isAdding} onAdd={handleAddQuestions} />
          </TabsContent>
          <TabsContent value={"custom"}>
            <CustomQuestionTab isAdding={isAdding} onAdd={handleAddQuestion} />
          </TabsContent>
        </Tabs>
        {isError && (
          <p className="text-sm text-destructive">
            Something went wrong. Please try again.
          </p>
        )}
      </DialogContent>
    </Dialog>
  )
}
