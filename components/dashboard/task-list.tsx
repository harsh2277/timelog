"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Play, MoreHorizontal, Pencil, Trash2, CheckCircle, ListTodo } from "lucide-react"
import type { Task, Project } from "@/lib/types"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

interface TaskListProps {
  tasks: (Task & { project?: Project })[]
  activeTaskId?: string
  onStartTimer: (taskId: string) => void
  onEditTask: (task: Task) => void
  onDeleteTask: (taskId: string) => void
  onCompleteTask: (taskId: string) => void
}

export function TaskList({
  tasks,
  activeTaskId,
  onStartTimer,
  onEditTask,
  onDeleteTask,
  onCompleteTask,
}: TaskListProps) {
  const getStatusBadge = (status: Task["status"]) => {
    switch (status) {
      case "todo":
        return (
          <Badge variant="secondary" className="rounded-lg">
            To Do
          </Badge>
        )
      case "in_progress":
        return <Badge className="rounded-lg bg-warning text-warning-foreground hover:bg-warning/90">In Progress</Badge>
      case "completed":
        return <Badge className="rounded-lg bg-success text-success-foreground hover:bg-success/90">Completed</Badge>
    }
  }

  if (tasks.length === 0) {
    return (
      <Card className="border-0 shadow-sm">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
            <ListTodo className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="text-lg font-medium text-muted-foreground">No tasks yet</p>
          <p className="text-sm text-muted-foreground mt-1">Create your first task to get started!</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
            <ListTodo className="h-4 w-4 text-primary" />
          </div>
          Active Tasks
          <Badge variant="secondary" className="ml-auto rounded-lg font-mono">
            {tasks.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {tasks.map((task) => (
          <div
            key={task.id}
            className={`flex items-center justify-between gap-4 rounded-xl border p-4 transition-all ${
              task.id === activeTaskId
                ? "border-primary bg-primary/5 shadow-sm"
                : "hover:bg-muted/50 hover:border-muted-foreground/20"
            }`}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1.5">
                {task.project && (
                  <>
                    <div
                      className="h-2.5 w-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: task.project.color }}
                    />
                    <span className="text-xs text-muted-foreground truncate font-medium">{task.project.name}</span>
                  </>
                )}
              </div>
              <p className="font-medium truncate">{task.name}</p>
              <div className="mt-2 flex items-center gap-2 flex-wrap">
                {getStatusBadge(task.status)}
                {task.estimated_time && (
                  <span className="text-xs text-muted-foreground">Est: {task.estimated_time}min</span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              {task.status !== "completed" && (
                <Button
                  variant={task.id === activeTaskId ? "default" : "outline"}
                  size="icon"
                  className="h-10 w-10 rounded-xl"
                  onClick={() => onStartTimer(task.id)}
                  disabled={task.id === activeTaskId}
                >
                  <Play className="h-4 w-4" />
                </Button>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="rounded-xl">
                  <DropdownMenuItem onClick={() => onEditTask(task)} className="rounded-lg">
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  {task.status !== "completed" && (
                    <DropdownMenuItem onClick={() => onCompleteTask(task.id)} className="rounded-lg">
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Mark Complete
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem className="text-destructive rounded-lg" onClick={() => onDeleteTask(task.id)}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
