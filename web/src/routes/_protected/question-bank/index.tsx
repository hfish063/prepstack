import { Spinner } from "@/components/ui/spinner"
import SavedQuestionView from "@/features/saved-questions/components/view"
import { getSavedQuestionsQueryOptions } from "@/features/saved-questions/hooks/use-saved-questions"
import { createFileRoute } from "@tanstack/react-router"
import { Suspense } from "react"
import z from "zod"

const searchSchema = z.object({
  query: z.string().min(1).optional().catch(undefined),
})

export const Route = createFileRoute("/_protected/question-bank/")({
  loader: ({ context }) =>
    context.queryClient.query(getSavedQuestionsQueryOptions()),
  validateSearch: searchSchema,
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-semibold">Question Bank</h1>
      <p className="text-muted-foreground">
        Load your previously saved AI-generated questions
      </p>

      <Suspense fallback={<Spinner />}>
        <SavedQuestionView />
      </Suspense>
    </div>
  )
}
