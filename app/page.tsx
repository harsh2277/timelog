import type React from "react"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Clock, Timer, BarChart3, Keyboard, Moon, Download, Smartphone } from "lucide-react"

export default async function HomePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    redirect("/dashboard")
  }

  return (
    <div className="min-h-svh bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Clock className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">TimeTrack</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild>
              <Link href="/auth/login">Sign in</Link>
            </Button>
            <Button asChild>
              <Link href="/auth/sign-up">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
          Track Your Time,
          <br />
          <span className="text-primary">Boost Your Productivity</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg text-muted-foreground">
          A powerful, offline-ready PWA for tracking time across projects and tasks. With keyboard shortcuts,
          statistics, and seamless sync.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button size="lg" asChild>
            <Link href="/auth/sign-up">Start Tracking Free</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/auth/login">Sign In</Link>
          </Button>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-24">
        <h2 className="mb-12 text-center text-3xl font-bold">Everything You Need</h2>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <FeatureCard
            icon={Timer}
            title="Precise Time Tracking"
            description="Start, stop, and complete timers with a single click. Track time down to the second."
          />
          <FeatureCard
            icon={BarChart3}
            title="Insightful Statistics"
            description="Visualize your productivity with detailed charts and reports on time spent."
          />
          <FeatureCard
            icon={Keyboard}
            title="Keyboard Shortcuts"
            description="Power users love our customizable shortcuts for lightning-fast actions."
          />
          <FeatureCard
            icon={Moon}
            title="Dark Mode"
            description="Easy on the eyes with automatic dark mode that follows your system preference."
          />
          <FeatureCard
            icon={Download}
            title="Export Your Data"
            description="Export time logs as CSV for reporting, invoicing, or backup purposes."
          />
          <FeatureCard
            icon={Smartphone}
            title="Works Offline"
            description="Install as a PWA and track time even without an internet connection."
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/30 py-12">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <div className="flex items-center justify-center gap-2">
            <Clock className="h-5 w-5" />
            <span className="font-semibold">TimeTrack</span>
          </div>
          <p className="mt-2">Track your time, own your productivity.</p>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType
  title: string
  description: string
}) {
  return (
    <div className="rounded-lg border bg-card p-6 shadow-sm transition-shadow hover:shadow-md">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
        <Icon className="h-6 w-6 text-primary" />
      </div>
      <h3 className="mb-2 font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  )
}
