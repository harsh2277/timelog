"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, FolderPlus, Zap } from "lucide-react"
import type { KeyboardShortcuts } from "@/lib/types"
import { isMacOS } from "@/lib/types"

interface QuickActionsProps {
  shortcuts: KeyboardShortcuts
  onCreateProject: () => void
  onCreateTask: () => void
}

function formatShortcut(shortcut: string) {
  const isMac = isMacOS()

  return shortcut
    .split("+")
    .map((key) => {
      if (isMac) {
        if (key === "Meta" || key === "Ctrl") return "⌘"
        if (key === "Shift") return "⇧"
        if (key === "Alt") return "⌥"
      } else {
        if (key === "Meta") return "Ctrl"
      }
      return key
    })
    .join("")
}

export function QuickActions({ shortcuts, onCreateProject, onCreateTask }: QuickActionsProps) {
  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
            <Zap className="h-4 w-4 text-primary" />
          </div>
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button
          variant="outline"
          className="w-full justify-between h-12 rounded-xl bg-transparent hover:bg-muted"
          onClick={onCreateProject}
        >
          <span className="flex items-center gap-3">
            <FolderPlus className="h-5 w-5" />
            New Project
          </span>
          <kbd className="rounded-lg bg-muted px-2.5 py-1 text-xs font-mono">
            {formatShortcut(shortcuts.createProject)}
          </kbd>
        </Button>
        <Button
          variant="outline"
          className="w-full justify-between h-12 rounded-xl bg-transparent hover:bg-muted"
          onClick={onCreateTask}
        >
          <span className="flex items-center gap-3">
            <Plus className="h-5 w-5" />
            New Task
          </span>
          <kbd className="rounded-lg bg-muted px-2.5 py-1 text-xs font-mono">
            {formatShortcut(shortcuts.createTask)}
          </kbd>
        </Button>
        <div className="pt-3 border-t">
          <p className="text-sm text-muted-foreground">
            Press{" "}
            <kbd className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs">
              {formatShortcut(shortcuts.startStopTimer)}
            </kbd>{" "}
            to start/stop timer
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
