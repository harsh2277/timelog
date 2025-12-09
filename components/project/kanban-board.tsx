"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Play, Clock, GripVertical, Calendar } from "lucide-react"
import type { Task } from "@/lib/types"

interface KanbanBoardProps {
  tasks: Task[]
  onUpdateStatus: (taskId: string, status: Task["status"]) => void
  onStartTimer: (taskId: string) => void
  isTimerRunning: boolean
  activeTaskId?: string
  projectColor: string
}

type ColumnId = "todo" | "in_progress" | "completed"

const columns: { id: ColumnId; title: string; color: string }[] = [
  { id: "todo", title: "To Do", color: "#6b7280" },
  { id: "in_progress", title: "In Progress", color: "#f59e0b" },
  { id: "completed", title: "Completed", color: "#22c55e" },
]

const priorityConfig = {
  low: { color: "bg-slate-500", label: "Low" },
  medium: { color: "bg-amber-500", label: "Medium" },
  high: { color: "bg-rose-500", label: "High" },
}

export function KanbanBoard({
  tasks,
  onUpdateStatus,
  onStartTimer,
  isTimerRunning,
  activeTaskId,
  projectColor,
}: KanbanBoardProps) {
  const [draggedTask, setDraggedTask] = useState<string | null>(null)
  const [dragOverColumn, setDragOverColumn] = useState<ColumnId | null>(null)

  const handleDragStart = (taskId: string) => {
    setDraggedTask(taskId)
  }

  const handleDragOver = (e: React.DragEvent, columnId: ColumnId) => {
    e.preventDefault()
    setDragOverColumn(columnId)
  }

  const handleDragLeave = () => {
    setDragOverColumn(null)
  }

  const handleDrop = (columnId: ColumnId) => {
    if (draggedTask) {
      onUpdateStatus(draggedTask, columnId)
      setDraggedTask(null)
      setDragOverColumn(null)
    }
  }

  const handleDragEnd = () => {
    setDraggedTask(null)
    setDragOverColumn(null)
  }

  const getTasksByStatus = (status: ColumnId) => {
    return tasks
      .filter((task) => task.status === status)
      .sort((a, b) => {
        const priorityOrder = { high: 0, medium: 1, low: 2 }
        if (a.position !== b.position) return a.position - b.position
        return (priorityOrder[a.priority] || 1) - (priorityOrder[b.priority] || 1)
      })
  }

  const formatDueDate = (dateStr: string | null) => {
    if (!dateStr) return null
    const date = new Date(dateStr)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    if (date < today) return { text: "Overdue", className: "text-destructive" }
    if (date.toDateString() === today.toDateString()) return { text: "Today", className: "text-warning" }
    if (date.toDateString() === tomorrow.toDateString()) return { text: "Tomorrow", className: "text-muted-foreground" }
    return {
      text: date.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      className: "text-muted-foreground",
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {columns.map((column) => {
        const columnTasks = getTasksByStatus(column.id)
        const isOver = dragOverColumn === column.id

        return (
          <Card
            key={column.id}
            className={`kanban-column transition-all ${isOver ? "ring-2 ring-primary bg-primary/5" : ""}`}
            onDragOver={(e) => handleDragOver(e, column.id)}
            onDragLeave={handleDragLeave}
            onDrop={() => handleDrop(column.id)}
          >
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-base">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: column.color }} />
                  {column.title}
                </div>
                <Badge variant="secondary" className="font-mono">
                  {columnTasks.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 min-h-[200px]">
              {columnTasks.length === 0 ? (
                <div className="flex h-32 items-center justify-center rounded-lg border-2 border-dashed text-sm text-muted-foreground">
                  Drop tasks here
                </div>
              ) : (
                columnTasks.map((task) => {
                  const dueDate = formatDueDate(task.due_date)
                  const priority = priorityConfig[task.priority] || priorityConfig.medium

                  return (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={() => handleDragStart(task.id)}
                      onDragEnd={handleDragEnd}
                      className={`kanban-card rounded-xl border bg-card p-4 cursor-grab active:cursor-grabbing shadow-sm hover:shadow-md transition-shadow ${
                        draggedTask === task.id ? "dragging opacity-50" : ""
                      } ${activeTaskId === task.id ? "ring-2 ring-primary" : ""}`}
                    >
                      <div className="flex items-start gap-2">
                        <GripVertical className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <div className={`h-2 w-2 rounded-full ${priority.color}`} title={priority.label} />
                            <p className="font-medium truncate">{task.name}</p>
                          </div>
                          {task.description && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{task.description}</p>
                          )}
                          <div className="flex items-center gap-3 mt-2 text-xs">
                            {dueDate && (
                              <span className={`flex items-center gap-1 ${dueDate.className}`}>
                                <Calendar className="h-3 w-3" />
                                {dueDate.text}
                              </span>
                            )}
                            {task.estimated_time && (
                              <span className="flex items-center gap-1 text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {task.estimated_time}min
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      {column.id !== "completed" && (
                        <div className="mt-3 flex justify-end">
                          <Button
                            variant={activeTaskId === task.id ? "default" : "outline"}
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              onStartTimer(task.id)
                            }}
                            disabled={activeTaskId === task.id}
                            className="gap-1.5"
                          >
                            {activeTaskId === task.id ? (
                              <>
                                <Clock className="h-3.5 w-3.5 animate-pulse" />
                                Running
                              </>
                            ) : (
                              <>
                                <Play className="h-3.5 w-3.5" />
                                Start
                              </>
                            )}
                          </Button>
                        </div>
                      )}
                    </div>
                  )
                })
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
