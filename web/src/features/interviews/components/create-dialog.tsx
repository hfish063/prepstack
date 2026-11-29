import { parseTopics } from "@/features/interviews/utils/utils"
import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Plus, Sparkles } from "lucide-react"
import { Spinner } from "@/components/ui/spinner"
import { useCreateInterview } from "@/features/interviews/hooks/use-create-interview"
import { useRecommendTopics } from "@/features/interviews/hooks/use-recommend-topics"
import type { ExperienceLevel } from "@/lib/api/generated"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

// Mirrors PhaseQuestionConfig bounds on the backend
const QUESTION_COUNT = { min: 1, max: 20, default: 5 }

// Mirrors InterviewSessionCreate bounds on the backend
const MAX_LENGTH = { role: 100, topics: 300, description: 2000 }

const EXPERIENCE_LEVEL_OPTIONS: { value: ExperienceLevel; label: string }[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
]

export default function CreateInterviewDialog() {
  const [open, setOpen] = useState(false)
  const [role, setRole] = useState("")
  const [experienceLevel, setExperienceLevel] =
    useState<ExperienceLevel | null>(null)
  const [topics, setTopics] = useState("")

  const createInterview = useCreateInterview()

  const recommendTopics = useRecommendTopics()

  const loading = createInterview.isPending
  const recommending = recommendTopics.isPending
  const canRecommend = role.trim() !== "" && experienceLevel !== null

  function handleRecommendTopics() {
    if (!canRecommend) return

    // Callbacks passed to mutate() don't fire after reset(), so a late
    // response can't overwrite a form that was closed or cleared.
    recommendTopics.mutate(
      {
        body: { role: role.trim(), experienceLevel },
      },
      {
        onSuccess: (recommended) =>
          setTopics((prev) => mergeTopics(prev, recommended)),
      }
    )
  }

  function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!experienceLevel) return

    const form = new FormData(e.currentTarget)

    createInterview.mutate(
      {
        body: {
          role: role.trim(),
          experienceLevel,
          topics,
          description: (form.get("description") as string) || undefined,
          questionCounts: {
            behavioral: Number(form.get("behavioralCount")),
            conceptual: Number(form.get("conceptualCount")),
          },
        },
      },
      {
        onSuccess: () => {
          setOpen(false)
          resetForm()
        },
      }
    )
  }

  function resetForm() {
    createInterview.reset()
    recommendTopics.reset()
    setRole("")
    setExperienceLevel(null)
    setTopics("")
  }

  function handleOpenChange(next: boolean) {
    if (loading) return
    setOpen(next)
    if (!next) resetForm()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button className={"w-fit"}>
            <Plus />
            Start Interview
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Start a New Interview Session</DialogTitle>
          <DialogDescription>
            Fill out a few quick details and start practicing for your next
            interview!
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FieldGroup>
            <Field>
              <FieldLabel>Target Role</FieldLabel>
              <Input
                name="role"
                placeholder="(e.g. Frontend Developer, Backend Developer)"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                maxLength={MAX_LENGTH.role}
                required
                disabled={loading}
              />
            </Field>
            <Field>
              <FieldLabel id="experienceLevel-label">
                Experience Level
              </FieldLabel>
              <Select
                name="experienceLevel"
                items={EXPERIENCE_LEVEL_OPTIONS}
                value={experienceLevel}
                onValueChange={setExperienceLevel}
                required
                disabled={loading}
              >
                <SelectTrigger
                  aria-labelledby="experienceLevel-label"
                  className="w-full"
                >
                  <SelectValue placeholder="Select your experience level" />
                </SelectTrigger>
                <SelectContent>
                  {EXPERIENCE_LEVEL_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel>Topics</FieldLabel>
              <div className="flex flex-row gap-4">
                <Input
                  name="topics"
                  placeholder="(Comma-separated, e.g. React, Next.js, FastAPI)"
                  value={topics}
                  onChange={(e) => setTopics(e.target.value)}
                  maxLength={MAX_LENGTH.topics}
                  disabled={loading || recommending}
                />
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        type="button"
                        variant={"outline"}
                        size={"icon"}
                        aria-label="Recommend Topics"
                        onClick={handleRecommendTopics}
                        disabled={!canRecommend || loading || recommending}
                      >
                        {recommending ? <Spinner /> : <Sparkles />}
                      </Button>
                    }
                  />
                  <TooltipContent>
                    {canRecommend
                      ? "Recommend Topics"
                      : "Enter a role and experience level to get recommendations"}
                  </TooltipContent>
                </Tooltip>
              </div>
              {recommendTopics.isError && (
                <p className="text-sm text-destructive">
                  Couldn't recommend topics. Please try again.
                </p>
              )}
            </Field>
            <Field>
              <FieldLabel>Description</FieldLabel>
              <Input
                name="description"
                placeholder="(Optional, any notes for this session)"
                maxLength={MAX_LENGTH.description}
                disabled={loading}
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="behavioralCount">
                  Behavioral Questions
                </FieldLabel>
                <Input
                  id="behavioralCount"
                  name="behavioralCount"
                  type="number"
                  min={QUESTION_COUNT.min}
                  max={QUESTION_COUNT.max}
                  defaultValue={QUESTION_COUNT.default}
                  required
                  disabled={loading}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="conceptualCount">
                  Conceptual Questions
                </FieldLabel>
                <Input
                  id="conceptualCount"
                  name="conceptualCount"
                  type="number"
                  min={QUESTION_COUNT.min}
                  max={QUESTION_COUNT.max}
                  defaultValue={QUESTION_COUNT.default}
                  required
                  disabled={loading}
                />
              </Field>
            </div>
          </FieldGroup>
          {createInterview.isError && (
            <p className="text-sm text-destructive">
              Something went wrong. Please try again.
            </p>
          )}
          <Button type="submit" disabled={loading || recommending}>
            {loading ? <Spinner /> : "Create Interview"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/**
 * Appends recommended topics to the current ones, skipping duplicates and
 * any topic that would push the list past the backend length limit.
 */
function mergeTopics(current: string, recommended: string[]) {
  const merged = parseTopics(current)

  for (const topic of recommended) {
    const next = [...merged, topic].join(", ")

    if (!merged.includes(topic) && next.length <= MAX_LENGTH.topics) {
      merged.push(topic)
    }
  }

  return merged.join(", ")
}
