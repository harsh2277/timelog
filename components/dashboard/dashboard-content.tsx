"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { useTimer } from "@/hooks/use-timer"
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts"
import { TimerDisplay } from "./timer-display"
import { TaskList } from "./task-list"
import { QuickActions } from "./quick-actions"
import { RecentTimeEntries } from "./recent-time-entries"
import { CreateProjectDialog } from "./create-project-dialog"
import { CreateTaskDialog } from "./create-task-dialog"
import { DashboardStats } from "./dashboard-stats"
import { ProjectCard } from "./project-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FolderKanban, ArrowRight } from "lucide-react"
import type { Project, Task, TimeEntry, UserSettings, KeyboardShortcuts } from "@/lib/types"
import { DEFAULT_SHORTCUTS } from "@/lib/types"
import Link from "next/link"

interface DashboardContentProps {
  userId: string
  initialProjects: Project[]
  initialTasks: (Task & { project?: Project })[]
  initialEntries: (TimeEntry & { task?: Task & { project?: Project } })[]
  initialSettings: UserSettings | null
}

export function DashboardContent({
  userId,
  initialProjects,
  initialTasks,
  initialEntries,
  initialSettings,
}: DashboardContentProps) {
  const router = useRouter()
  const [projects, setProjects] = useState(initialProjects)
  const [tasks, setTasks] = useState(initialTasks)
  const [entries, setEntries] = useState(initialEntries)
  const [showProjectDialog, setShowProjectDialog] = useState(false)
  const [showTaskDialog, setShowTaskDialog] = useState(false)
  const [editTask, setEditTask] = useState<Task | null>(null)
  const [editProject, setEditProject] = useState<Project | null>(null)

  const shortcuts: KeyboardShortcuts = initialSettings?.keyboard_shortcuts || DEFAULT_SHORTCUTS

  const { activeEntry, elapsedSeconds, startTimer, stopTimer, completeTask, isRunning } = useTimer(userId)

  const refreshData = useCallback(async () => {
    const supabase = createClient()
    const [projectsResult, tasksResult, entriesResult] = await Promise.all([
      supabase
        .from("projects")
        .select("*")
        .eq("user_id", userId)
        .eq("is_archived", false)
        .order("created_at", { ascending: false }),
      supabase
        .from("tasks")
        .select("*, project:projects(*)")
        .eq("user_id", userId)
        .eq("is_archived", false)
        .order("created_at", { ascending: false }),
      supabase
        .from("time_entries")
        .select("*, task:tasks(*, project:projects(*))")
        .eq("user_id", userId)
        .order("start_time", { ascending: false })
        .limit(10),
    ])
    setProjects(projectsResult.data || [])
    setTasks(tasksResult.data || [])
    setEntries(entriesResult.data || [])
  }, [userId])

  const handleStartTimer = useCallback(
    async (taskId: string) => {
      await startTimer(taskId)
      refreshData()
    },
    [startTimer, refreshData],
  )

  const handleStopTimer = useCallback(async () => {
    await stopTimer()
    refreshData()
  }, [stopTimer, refreshData])

  const handleCompleteTask = useCallback(async () => {
    await completeTask()
    refreshData()
  }, [completeTask, refreshData])

  const handleDeleteTask = useCallback(
    async (taskId: string) => {
      const supabase = createClient()
      await supabase.from("tasks").delete().eq("id", taskId)
      refreshData()
    },
    [refreshData],
  )

  const handleMarkComplete = useCallback(
    async (taskId: string) => {
      const supabase = createClient()
      await supabase.from("tasks").update({ status: "completed" }).eq("id", taskId)
      refreshData()
    },
    [refreshData],
  )

  const handleDeleteProject = useCallback(
    async (projectId: string) => {
      const supabase = createClient()
      await supabase.from("projects").delete().eq("id", projectId)
      refreshData()
    },
    [refreshData],
  )

  const handleArchiveProject = useCallback(
    async (projectId: string) => {
      const supabase = createClient()
      await supabase.from("projects").update({ is_archived: true }).eq("id", projectId)
      refreshData()
    },
    [refreshData],
  )

  // Calculate stats
  const totalTrackedToday = entries
    .filter((e) => {
      const entryDate = new Date(e.start_time).toDateString()
      const today = new Date().toDateString()
      return entryDate === today
    })
    .reduce((acc, e) => acc + (e.duration || 0), 0)

  const completedTasksToday = tasks.filter((t) => {
    const taskDate = new Date(t.updated_at).toDateString()
    const today = new Date().toDateString()
    return t.status === "completed" && taskDate === today
  }).length

  // Keyboard shortcuts
  useKeyboardShortcuts(shortcuts, {
    onStartStopTimer: () => {
      if (isRunning) {
        handleStopTimer()
      } else if (tasks.length > 0) {
        const task = tasks.find((t) => t.status !== "completed")
        if (task) handleStartTimer(task.id)
      }
    },
    onCreateProject: () => setShowProjectDialog(true),
    onCreateTask: () => setShowTaskDialog(true),
    onOpenSettings: () => router.push("/settings"),
    onOpenStatistics: () => router.push("/statistics"),
  })

  const activeTasks = tasks.filter((t) => t.status !== "completed")

  // Calculate project stats
  const getProjectStats = (projectId: string) => {
    const projectTasks = tasks.filter((t) => t.project_id === projectId)
    const completedTasks = projectTasks.filter((t) => t.status === "completed").length
    const projectEntries = entries.filter((e) => e.task?.project_id === projectId)
    const totalTime = projectEntries.reduce((acc, e) => acc + (e.duration || 0), 0)
    return { taskCount: projectTasks.length, completedTasks, totalTime }
  }

  return (
    <div className="p-4 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold lg:text-4xl">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here's your productivity overview.</p>
      </div>

      {/* Stats Cards */}
      <DashboardStats
        totalTrackedToday={totalTrackedToday}
        completedTasksToday={completedTasksToday}
        activeProjects={projects.length}
        pendingTasks={activeTasks.length}
      />

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Timer Display */}
          <TimerDisplay
            isRunning={isRunning}
            elapsedSeconds={elapsedSeconds}
            taskName={activeEntry?.task?.name}
            projectName={activeEntry?.task?.project?.name}
            projectColor={activeEntry?.task?.project?.color}
            onStop={handleStopTimer}
            onComplete={handleCompleteTask}
          />

          {/* Task List */}
          <TaskList
            tasks={activeTasks}
            activeTaskId={activeEntry?.task_id}
            onStartTimer={handleStartTimer}
            onEditTask={(task) => {
              setEditTask(task)
              setShowTaskDialog(true)
            }}
            onDeleteTask={handleDeleteTask}
            onCompleteTask={handleMarkComplete}
          />

          {/* Projects Preview */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <FolderKanban className="h-5 w-5" />
                Active Projects
              </CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard/projects" className="gap-2">
                  View All
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {projects.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No projects yet. Create your first project to get started.
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {projects.slice(0, 4).map((project) => {
                    const stats = getProjectStats(project.id)
                    return (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        taskCount={stats.taskCount}
                        completedTasks={stats.completedTasks}
                        totalTime={stats.totalTime}
                        onEdit={() => {
                          setEditProject(project)
                          setShowProjectDialog(true)
                        }}
                        onDelete={() => handleDeleteProject(project.id)}
                        onArchive={() => handleArchiveProject(project.id)}
                      />
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {/* Quick Actions */}
          <QuickActions
            shortcuts={shortcuts}
            onCreateProject={() => setShowProjectDialog(true)}
            onCreateTask={() => setShowTaskDialog(true)}
          />

          {/* Recent Activity */}
          <RecentTimeEntries entries={entries} />
        </div>
      </div>

      {/* Dialogs */}
      <CreateProjectDialog
        open={showProjectDialog}
        onOpenChange={(open) => {
          setShowProjectDialog(open)
          if (!open) setEditProject(null)
        }}
        userId={userId}
        editProject={editProject}
        onSuccess={refreshData}
      />

      <CreateTaskDialog
        open={showTaskDialog}
        onOpenChange={(open) => {
          setShowTaskDialog(open)
          if (!open) setEditTask(null)
        }}
        userId={userId}
        projects={projects}
        editTask={editTask}
        onSuccess={refreshData}
      />
    </div>
  )
}
