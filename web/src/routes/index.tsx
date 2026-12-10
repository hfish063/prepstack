import { createFileRoute, Link } from "@tanstack/react-router"
import {
  ArrowRight,
  Bookmark,
  CodeXml,
  MessagesSquare,
  Sparkles,
  type LucideIcon,
} from "lucide-react"

import CodeBlock from "@/components/layout/code-block"
import ThemeToggle from "@/components/layout/theme-toggle"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { TooltipProvider } from "@/components/ui/tooltip"

const GITHUB_URL = "https://github.com/hfish063/prepstack"

const FEATURES: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: MessagesSquare,
    title: "Mock interviews",
    description:
      "Behavioral and conceptual phases with an AI interviewer tailored to your role and experience level.",
  },
  {
    icon: CodeXml,
    title: "Coding problems",
    description:
      "Solve problems in the browser, with code executed in a sandbox by your own Judge0 instance.",
  },
  {
    icon: Sparkles,
    title: "Evaluations",
    description:
      "Scored feedback for every phase, plus an overall summary you can download as a PDF report.",
  },
  {
    icon: Bookmark,
    title: "Question bank",
    description:
      "Save questions to revisit later, with example answers, likely follow-ups, and tips.",
  },
]

const REQUIREMENTS = [
  "Python 3.14+",
  "Node.js 20+",
  "Docker",
  "Clerk account",
  "OpenAI API key",
]

const QUICK_START_STEPS: { title: string; code: string }[] = [
  {
    title: "Clone the repository",
    code: `git clone ${GITHUB_URL}.git
cd prepstack`,
  },
  {
    title: "Start Postgres",
    code: `docker run --name prepstack -e POSTGRES_PASSWORD=password -e POSTGRES_DB=prepstack -p 5432:5432 -d postgres`,
  },
  {
    title: "Start Judge0",
    code: `cd judge0
docker compose up -d`,
  },
  {
    title: "Set up the backend",
    code: `cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
python -m app.cli seed`,
  },
  {
    title: "Set up the frontend",
    code: `cd web
npm install
cp .env.example .env.local`,
  },
  {
    title: "Run the application",
    code: `# backend/ (virtualenv activated)
fastapi dev app/main.py

# web/
npm run dev`,
  },
]

export const Route = createFileRoute("/")({
  component: Home,
})

function Home() {
  return (
    <TooltipProvider>
      <div className="min-h-svh bg-background">
        <LandingHeader />
        <main className="mx-auto flex max-w-4xl flex-col gap-16 px-4 py-16">
          <Hero />
          <Features />
          <QuickStart />
        </main>
        <LandingFooter />
      </div>
    </TooltipProvider>
  )
}

function LandingHeader() {
  return (
    <header className="sticky top-0 z-20 border-b bg-background">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-4 px-4">
        <Link to="/" className="font-semibold">
          PrepStack
        </Link>
        <nav className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="hidden sm:inline-flex"
            nativeButton={false}
            render={<a href="#quick-start" />}
          >
            Docs
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="hidden sm:inline-flex"
            nativeButton={false}
            render={<a href={GITHUB_URL} target="_blank" rel="noreferrer" />}
          >
            GitHub
          </Button>
          <ThemeToggle />
          <Button
            size="sm"
            className="ml-1"
            nativeButton={false}
            render={<Link to="/dashboard" />}
          >
            Open app
          </Button>
        </nav>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section className="flex flex-col items-start gap-6">
      <Badge variant="secondary">Open source · Self-hosted</Badge>
      <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
        Interview practice that runs on your own stack.
      </h1>
      <p className="max-w-2xl text-lg text-pretty text-muted-foreground">
        PrepStack simulates real technical interviews, from behavioral questions
        to live coding, and evaluates how you did. Deploy it on your own machine
        with your own API keys.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button nativeButton={false} render={<a href="#quick-start" />}>
          Get started <ArrowRight />
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          render={<a href={GITHUB_URL} target="_blank" rel="noreferrer" />}
        >
          View on GitHub
        </Button>
      </div>
    </section>
  )
}

function Features() {
  return (
    <section className="grid gap-4 sm:grid-cols-2">
      {FEATURES.map((feature) => (
        <Card key={feature.title} size="sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <feature.icon className="size-4 text-muted-foreground" />
              {feature.title}
            </CardTitle>
            <CardDescription>{feature.description}</CardDescription>
          </CardHeader>
        </Card>
      ))}
    </section>
  )
}

function QuickStart() {
  return (
    <section id="quick-start" className="flex scroll-mt-20 flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold tracking-tight">Quick start</h2>
        <p className="text-muted-foreground">
          Fill in the required API keys and environment variables in{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
            backend/.env
          </code>{" "}
          and{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
            web/.env.local
          </code>
          , and set the passwords in{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
            judge0/judge0.conf
          </code>
          . See the README for the full list of environment variables and
          deployment.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {REQUIREMENTS.map((requirement) => (
          <Badge key={requirement} variant="outline">
            {requirement}
          </Badge>
        ))}
      </div>

      <ol className="flex flex-col gap-6">
        {QUICK_START_STEPS.map((step, index) => (
          <li key={step.title} className="flex flex-col gap-2">
            <h3 className="flex items-center gap-2 font-medium">
              <Badge>{index + 1}</Badge>
              {step.title}
            </h3>
            <CodeBlock code={step.code} language="bash" />
          </li>
        ))}
      </ol>

      <p className="text-sm text-muted-foreground">
        Once both servers are running, open{" "}
        <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
          http://localhost:3000
        </code>{" "}
        and sign in. The backend API runs at{" "}
        <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
          http://localhost:8000
        </code>
        .
      </p>
    </section>
  )
}

function LandingFooter() {
  return (
    <footer>
      <Separator />
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-sm text-muted-foreground">
        <p>Built with FastAPI, React, and Judge0.</p>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className="hover:text-foreground"
        >
          GitHub
        </a>
      </div>
    </footer>
  )
}
