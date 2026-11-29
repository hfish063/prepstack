import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Circle, CircleCheck } from "lucide-react"
import DifficultyLabel from "./difficulty"
import type { CodingProblemSummaryRead } from "@/lib/api/generated"
import { useNavigate } from "@tanstack/react-router"

type CodingProblemTableProps = {
  codingProblems: CodingProblemSummaryRead[]
}

export default function CodingProblemTable({
  codingProblems,
}: CodingProblemTableProps) {
  const navigate = useNavigate()

  if (codingProblems.length == 0) {
    return
  }

  return (
    <Card className="p-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Status</TableHead>
            <TableHead>Problem</TableHead>
            <TableHead>Difficulty</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {codingProblems.map((problem) => (
            <TableRow
              key={problem.id}
              className="cursor-pointer"
              onClick={() =>
                navigate({
                  to: "/playground/problem/$problemId",
                  params: { problemId: problem.id },
                })
              }
            >
              <TableCell>
                {problem.solved ? (
                  <CircleCheck
                    className="size-4 text-success"
                    aria-label="Solved"
                  />
                ) : (
                  <Circle
                    className="size-4 text-muted-foreground"
                    aria-label="Not solved"
                  />
                )}
              </TableCell>
              <TableCell>{problem.title}</TableCell>
              <TableCell>
                <DifficultyLabel difficulty={problem.difficulty} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}
