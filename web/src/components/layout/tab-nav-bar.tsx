import type { LucideIcon } from "lucide-react"
import { Tabs, TabsList } from "@/components/ui/tabs"
import { cn } from "cn"
import { Link, useLocation } from "@tanstack/react-router"

export type NavTab = {
  segment: string
  label: string
  icon: LucideIcon
}

type TabNavBarProps = {
  /** Path the tab segments are appended to, e.g. `/interviews/1/technical` */
  basePath: string
  tabs: NavTab[]
}

export default function TabNavBar({ basePath, tabs }: TabNavBarProps) {
  const location = useLocation()

  const currentPath = location.pathname

  const activeTab = currentPath.replace(`${basePath}/`, "")

  return (
    <Tabs value={activeTab}>
      <TabsList variant={"line"}>
        {tabs.map((tab) => {
          const href = `${basePath}/${tab.segment}`
          const isActive = currentPath === href

          return (
            <Link
              key={tab.segment}
              to={href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "inline-flex items-center gap-2 border-b-2 px-4 py-4 font-semibold transition-colors",
                isActive
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              <tab.icon className="size-4" />
              {tab.label}
            </Link>
          )
        })}
      </TabsList>
    </Tabs>
  )
}
