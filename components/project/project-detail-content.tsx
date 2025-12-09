"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Plus, Clock, ListTodo, Columns3, Settings } from "lucide-react"
import type { Project, Task, TimeEntry } from "@/lib/types"
import { TimeEntriesTable } from "./time-entries-table"
import { KanbanBoard } from "./kanban-board"
import { ProjectStats } from "./project-stats"
import { CreateTaskDialog } from "@/components/dashboard/create-task-dialog"
import { useTimer } from "@/hooks/use-timer"

interface ProjectDetailContentProps {
  project: Project
  tasks: Task[]
  timeEntries: (TimeEntry & { task?: { id: string; name: string } })[]
  userId: string
}

export function ProjectDetailContent({
  project,
  tasks: initialTasks,
  timeEntries: initialEntries,
  userId,
}: ProjectDetailContentProps) {
  const router = useRouter()
  const [tasks, setTasks] = useState(initialTasks)
  const [timeEntries, setTimeEntries] = useState(initialEntries)
  const [showTaskDialog, setShowTaskDialog] = useState(false)
  const [activeTab, setActiveTab] = useState("overview")

  const { startTimer, isRunning, activeEntry } = useTimer(userId)

  const refreshData = useCallback(async () => {
    const supabase = createClient()

    const { data: updatedTasks } = await supabase
      .from("tasks")
      .select("*")
      .eq("project_id", project.id)
      .eq("user_id", userId)
      .eq("is_archived", false)
      .order("position", { ascending: true })
      .order("created_at", { ascending: false })

    const taskIds = updatedTasks?.map((t) => t.id) || []
    let entries: typeof timeEntries = []

    if (taskIds.length > 0) {
      const { data } = await supabase
        .from("time_entries")
        .select("*, task:tasks(id, name)")
        .in("task_id", taskIds)
        .order("start_time", { ascending: false })

      entries = data || []
    }

    setTasks(updatedTasks || [])
    setTimeEntries(entries)
  }, [project.id, userId])

  const handleRestartTimer = useCallback(
    async (taskId: string) => {
      await startTimer(taskId)
      refreshData()
    },
    [startTimer, refreshData],
  )

  const handleUpdateTaskStatus = useCallback(
    async (taskId: string, status: Task["status"]) => {
      const supabase = createClient()
      await supabase.from("tasks").update({ status, updated_at: new Date().toISOString() }).eq("id", taskId)
      refreshData()
    },
    [refreshData],
  )

  const totalTime = timeEntries.reduce((acc, entry) => acc + (entry.duration || 0), 0)
  const completedTasks = tasks.filter((t) => t.status === "completed").length
  const inProgressTasks = tasks.filter((t) => t.status === "in_progress").length
  const todoTasks = tasks.filter((t) => t.status === "todo").length

  return (
    <div className="p-4 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-xl">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="h-6 w-6 rounded-lg shadow-sm" style={{ backgroundColor: project.color }} />
            <div>
              <h1 className="text-2xl font-bold lg:text-3xl">{project.name}</h1>
              {project.description && <p className="text-muted-foreground">{project.description}</p>}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="rounded-xl bg-transparent">
            <Settings className="h-4 w-4" />
          </Button>
          <Button onClick={() => setShowTaskDialog(true)} className="gap-2 rounded-xl">
            <Plus className="h-4 w-4" />
            Add Task
          </Button>
        </div>
      </div>

      {/* Stats */}
      <ProjectStats
        totalTime={totalTime}
        totalTasks={tasks.length}
        completedTasks={completedTasks}
        inProgressTasks={inProgressTasks}
        todoTasks={todoTasks}
        projectColor={project.color}
      />

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid rounded-xl p-1">
          <TabsTrigger value="overview" className="gap-2 rounded-lg">
            <Clock className="h-4 w-4" />
            <span className="hidden sm:inline">Time Log</span>
          </TabsTrigger>
          <TabsTrigger value="tasks" className="gap-2 rounded-lg">
            <ListTodo className="h-4 w-4" />
            <span className="hidden sm:inline">Tasks</span>
          </TabsTrigger>
          <TabsTrigger value="kanban" className="gap-2 rounded-lg">
            <Columns3 className="h-4 w-4" />
            <span className="hidden sm:inline">Kanban</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <TimeEntriesTable
            entries={timeEntries}
            tasks={tasks}
            onRestartTimer={handleRestartTimer}
            isTimerRunning={isRunning}
            activeTaskId={activeEntry?.task_id}
          />
        </TabsContent>

        <TabsContent value="tasks" className="mt-6">
          <TimeEntriesTable
            entries={timeEntries}
            tasks={tasks}
            onRestartTimer={handleRestartTimer}
            isTimerRunning={isRunning}
            activeTaskId={activeEntry?.task_id}
            showTasksOnly
          />
        </TabsContent>

        <TabsContent value="kanban" className="mt-6">
          <KanbanBoard
            tasks={tasks}
            onUpdateStatus={handleUpdateTaskStatus}
            onStartTimer={handleRestartTimer}
            isTimerRunning={isRunning}
            activeTaskId={activeEntry?.task_id}
            projectColor={project.color}
          />
        </TabsContent>
      </Tabs>

      {/* Create Task Dialog */}
      <CreateTaskDialog
        open={showTaskDialog}
        onOpenChange={setShowTaskDialog}
        userId={userId}
        projects={[project]}
        defaultProjectId={project.id}
        onSuccess={refreshData}
      />
    </div>
  )
}
