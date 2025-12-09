"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Play, Square, CheckCircle, Timer } from "lucide-react"
import { formatTime } from "@/hooks/use-timer"

interface TimerDisplayProps {
  isRunning: boolean
  elapsedSeconds: number
  taskName?: string
  projectName?: string
  projectColor?: string
  onStop: () => void
  onComplete: () => void
}

export function TimerDisplay({
  isRunning,
  elapsedSeconds,
  taskName,
  projectName,
  projectColor,
  onStop,
  onComplete,
}: TimerDisplayProps) {
  if (!isRunning) {
    return (
      <Card className="border-dashed border-2 bg-muted/30">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-muted">
            <Play className="h-10 w-10 text-muted-foreground" />
          </div>
          <p className="text-xl font-semibold text-muted-foreground">No active timer</p>
          <p className="text-muted-foreground mt-2">Select a task below to start tracking your time</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="overflow-hidden border-0 shadow-lg bg-gradient-to-br from-primary/10 via-background to-background">
      <CardContent className="py-8 lg:py-10">
        <div className="flex flex-col items-center gap-8 md:flex-row md:justify-between">
          <div className="flex items-center gap-4 text-center md:text-left">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-2xl"
              style={{ backgroundColor: `${projectColor || "#3b82f6"}20` }}
            >
              <Timer className="h-7 w-7" style={{ color: projectColor || "#3b82f6" }} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                {projectColor && <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: projectColor }} />}
                <span className="text-sm text-muted-foreground font-medium">{projectName || "No Project"}</span>
              </div>
              <h3 className="text-xl font-semibold lg:text-2xl">{taskName}</h3>
            </div>
          </div>

          <div className="flex items-center gap-8">
            <div className="text-center">
              <p className="font-mono text-5xl font-bold tabular-nums tracking-tight lg:text-6xl timer-active">
                {formatTime(elapsedSeconds)}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">Time elapsed</p>
            </div>

            <div className="flex flex-col gap-3">
              <Button
                variant="outline"
                size="lg"
                className="h-14 w-14 rounded-2xl bg-transparent"
                onClick={onStop}
                title="Stop timer (Space)"
              >
                <Square className="h-6 w-6" />
              </Button>
              <Button
                size="lg"
                className="h-14 w-14 rounded-2xl bg-success hover:bg-success/90"
                onClick={onComplete}
                title="Complete task"
              >
                <CheckCircle className="h-6 w-6" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
