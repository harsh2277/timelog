"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Play, RotateCcw, Clock, Calendar, Flag } from "lucide-react"
import { formatTime } from "@/hooks/use-timer"
import type { Task, TimeEntry } from "@/lib/types"

interface TimeEntriesTableProps {
  entries: (TimeEntry & { task?: { id: string; name: string } })[]
  tasks: Task[]
  onRestartTimer: (taskId: string) => void
  isTimerRunning: boolean
  activeTaskId?: string
  showTasksOnly?: boolean
}

const priorityConfig = {
  low: { variant: "outline" as const, label: "Low", className: "" },
  medium: {
    variant: "secondary" as const,
    label: "Med",
    className: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  },
  high: { variant: "destructive" as const, label: "High", className: "" },
}

export function TimeEntriesTable({
  entries,
  tasks,
  onRestartTimer,
  isTimerRunning,
  activeTaskId,
  showTasksOnly,
}: TimeEntriesTableProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
    })
  }

  const formatTimeOfDay = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (showTasksOnly) {
    // Group time by tasks
    const taskTimeMap = new Map<string, number>()
    entries.forEach((entry) => {
      if (entry.task_id && entry.duration) {
        const current = taskTimeMap.get(entry.task_id) || 0
        taskTimeMap.set(entry.task_id, current + entry.duration)
      }
    })

    return (
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Tasks Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          {tasks.length === 0 ? (
            <div className="text-center py-12">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">No tasks yet. Create a task to get started.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Task</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total Time</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tasks.map((task) => {
                    const priority = priorityConfig[task.priority] || priorityConfig.medium
                    return (
                      <TableRow key={task.id} className="time-entry-row">
                        <TableCell className="font-medium">{task.name}</TableCell>
                        <TableCell>
                          <Badge variant={priority.variant} className={priority.className}>
                            <Flag className="h-3 w-3 mr-1" />
                            {priority.label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {task.due_date ? (
                            <span className="flex items-center gap-1 text-sm">
                              <Calendar className="h-3.5 w-3.5" />
                              {new Date(task.due_date).toLocaleDateString(undefined, {
                                month: "short",
                                day: "numeric",
                              })}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              task.status === "completed"
                                ? "default"
                                : task.status === "in_progress"
                                  ? "secondary"
                                  : "outline"
                            }
                            className={
                              task.status === "completed"
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200"
                                : task.status === "in_progress"
                                  ? "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"
                                  : ""
                            }
                          >
                            {task.status === "todo"
                              ? "To Do"
                              : task.status === "in_progress"
                                ? "In Progress"
                                : "Completed"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono tabular-nums">
                          {formatTime(taskTimeMap.get(task.id) || 0)}
                        </TableCell>
                        <TableCell className="text-right">
                          {task.status !== "completed" && (
                            <Button
                              variant={activeTaskId === task.id ? "default" : "outline"}
                              size="sm"
                              onClick={() => onRestartTimer(task.id)}
                              disabled={activeTaskId === task.id}
                              className="gap-2"
                            >
                              {activeTaskId === task.id ? (
                                <>
                                  <Clock className="h-4 w-4 animate-pulse" />
                                  Running
                                </>
                              ) : (
                                <>
                                  <Play className="h-4 w-4" />
                                  Start
                                </>
                              )}
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Time Entries
        </CardTitle>
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <div className="text-center py-12">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Clock className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">No time entries yet. Start a timer to track your work.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Task</TableHead>
                  <TableHead>Start Time</TableHead>
                  <TableHead>End Time</TableHead>
                  <TableHead className="text-right">Duration</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.map((entry) => (
                  <TableRow key={entry.id} className="time-entry-row">
                    <TableCell className="whitespace-nowrap">{formatDate(entry.start_time)}</TableCell>
                    <TableCell className="font-medium">{entry.task?.name || "Unknown"}</TableCell>
                    <TableCell className="font-mono">{formatTimeOfDay(entry.start_time)}</TableCell>
                    <TableCell className="font-mono">
                      {entry.end_time ? (
                        formatTimeOfDay(entry.end_time)
                      ) : (
                        <Badge variant="secondary" className="animate-pulse bg-primary/20 text-primary">
                          Running
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {entry.duration ? formatTime(entry.duration) : "--:--"}
                    </TableCell>
                    <TableCell className="text-right">
                      {entry.task_id && entry.end_time && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onRestartTimer(entry.task_id)}
                          disabled={isTimerRunning}
                          className="gap-2 hover:bg-primary/10"
                          title="Restart timer for this task"
                        >
                          <RotateCcw className="h-4 w-4" />
                          <span className="hidden sm:inline">Restart</span>
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
