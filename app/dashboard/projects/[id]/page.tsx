import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import { ProjectDetailContent } from "@/components/project/project-detail-content"

interface ProjectDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch project details
  const { data: project, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (error || !project) {
    notFound()
  }

  // Fetch project tasks
  const { data: tasks } = await supabase
    .from("tasks")
    .select("*")
    .eq("project_id", id)
    .eq("user_id", user.id)
    .eq("is_archived", false)
    .order("created_at", { ascending: false })

  // Fetch time entries for this project's tasks
  const taskIds = tasks?.map((t) => t.id) || []
  let timeEntries: Array<{
    id: string
    task_id: string
    start_time: string
    end_time: string | null
    duration: number | null
    notes: string | null
    task?: { id: string; name: string }
  }> = []

  if (taskIds.length > 0) {
    const { data: entries } = await supabase
      .from("time_entries")
      .select("*, task:tasks(id, name)")
      .in("task_id", taskIds)
      .order("start_time", { ascending: false })

    timeEntries = entries || []
  }

  return <ProjectDetailContent project={project} tasks={tasks || []} timeEntries={timeEntries} userId={user.id} />
}
