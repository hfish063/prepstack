import type { ExperienceLevel } from "@/lib/api/generated"

type ExperienceLevelLabelProps = {
  experienceLevel: ExperienceLevel
}

export default function ExperienceLevelLabel({
  experienceLevel,
}: ExperienceLevelLabelProps) {
  let textColor = "text-success"

  if (experienceLevel === "intermediate") {
    textColor = "text-warn"
  } else if (experienceLevel === "advanced") {
    textColor = "text-destructive"
  }

  return (
    <span className={`font-semibold ${textColor}`}>
      {experienceLevel[0].toUpperCase() + experienceLevel.slice(1)}
    </span>
  )
}
