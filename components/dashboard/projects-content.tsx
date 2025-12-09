"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Plus, FolderKanban } from "lucide-react"
import { ProjectCard } from "./project-card"
import { CreateProjectDialog } from "./create-project-dialog"
import type { Project, Task, TimeEntry } from "@/lib/types"

interface ProjectsContentProps {
  userId: string
  initialProjects: Project[]
  initialTasks: Task[]
  initialEntries: (TimeEntry & { task?: { project_id: string | null } })[]
}

export function ProjectsContent({ userId, initialProjects, initialTasks, initialEntries }: ProjectsContentProps) {
  const router = useRouter()
  const [projects, setProjects] = useState(initialProjects)
  const [tasks, setTasks] = useState(initialTasks)
  const [entries, setEntries] = useState(initialEntries)
  const [showProjectDialog, setShowProjectDialog] = useState(false)
  const [editProject, setEditProject] = useState<Project | null>(null)

  const refreshData = useCallback(async () => {
    const supabase = createClient()
    const [projectsResult, tasksResult, entriesResult] = await Promise.all([
      supabase
        .from("projects")
        .select("*")
        .eq("user_id", userId)
        .eq("is_archived", false)
        .order("created_at", { ascending: false }),
      supabase.from("tasks").select("*").eq("user_id", userId).eq("is_archived", false),
      supabase
        .from("time_entries")
        .select("*, task:tasks(project_id)")
        .eq("user_id", userId)
        .not("duration", "is", null),
    ])
    setProjects(projectsResult.data || [])
    setTasks(tasksResult.data || [])
    setEntries(entriesResult.data || [])
  }, [userId])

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

  const getProjectStats = (projectId: string) => {
    const projectTasks = tasks.filter((t) => t.project_id === projectId)
    const completedTasks = projectTasks.filter((t) => t.status === "completed").length
    const projectEntries = entries.filter((e) => e.task?.project_id === projectId)
    const totalTime = projectEntries.reduce((sum, e) => sum + (e.duration || 0), 0)
    return { taskCount: projectTasks.length, completedTasks, totalTime }
  }

  return (
    <div className="p-4 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold lg:text-4xl">Projects</h1>
          <p className="text-muted-foreground mt-1">Organize your work into projects</p>
        </div>
        <Button onClick={() => setShowProjectDialog(true)} size="lg" className="gap-2">
          <Plus className="h-5 w-5" />
          New Project
        </Button>
      </div>

      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed py-20 text-center">
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-muted">
            <FolderKanban className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="mb-2 text-xl font-semibold">No projects yet</h3>
          <p className="mb-6 text-muted-foreground max-w-sm">
            Create your first project to start organizing your tasks and tracking time.
          </p>
          <Button onClick={() => setShowProjectDialog(true)} size="lg" className="gap-2">
            <Plus className="h-5 w-5" />
            Create Project
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const { taskCount, completedTasks, totalTime } = getProjectStats(project.id)
            return (
              <ProjectCard
                key={project.id}
                project={project}
                taskCount={taskCount}
                completedTasks={completedTasks}
                totalTime={totalTime}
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
    </div>
  )
}
