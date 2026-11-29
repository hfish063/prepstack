import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Circle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Link } from "@tanstack/react-router"
import DifficultyLabel from "./difficulty"
import type { CodingProblemSummaryRead } from "@/lib/api/generated"

type CodingProblemTableProps = {
  codingProblems: CodingProblemSummaryRead[]
}

export default function CodingProblemTable({
  codingProblems,
}: CodingProblemTableProps) {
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
            <Link
              key={problem.id}
              to="/playground/problem/$problemId"
              params={{ problemId: problem.id }}
              className="contents"
            >
              <TableRow>
                <TableCell>
                  <Button
                    variant={"ghost"}
                    size={"icon-sm"}
                    className="text-muted-foreground"
                  >
                    <Circle />
                  </Button>
                </TableCell>
                <TableCell>{problem.title}</TableCell>
                <TableCell>
                  <DifficultyLabel difficulty={problem.difficulty} />
                </TableCell>
              </TableRow>
            </Link>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}
