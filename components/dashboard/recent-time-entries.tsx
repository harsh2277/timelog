"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatTime } from "@/hooks/use-timer"
import { History } from "lucide-react"
import type { TimeEntry, Task, Project } from "@/lib/types"

interface RecentTimeEntriesProps {
  entries: (TimeEntry & { task?: Task & { project?: Project } })[]
}

export function RecentTimeEntries({ entries }: RecentTimeEntriesProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === today.toDateString()) {
      return `Today, ${date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday, ${date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
    }
    return date.toLocaleDateString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
  }

  if (entries.length === 0) {
    return (
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
              <History className="h-4 w-4 text-primary" />
            </div>
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-6">
            No time entries yet. Start tracking to see your activity here.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
            <History className="h-4 w-4 text-primary" />
          </div>
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {entries.slice(0, 5).map((entry) => (
          <div
            key={entry.id}
            className="flex items-center justify-between p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                {entry.task?.project && (
                  <div
                    className="h-2.5 w-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: entry.task.project.color }}
                  />
                )}
                <p className="text-sm font-medium truncate">{entry.task?.name || "Unknown task"}</p>
              </div>
              <p className="text-xs text-muted-foreground">{formatDate(entry.start_time)}</p>
            </div>
            <span className="text-sm font-mono tabular-nums font-medium">
              {entry.duration ? formatTime(entry.duration) : "--:--"}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
