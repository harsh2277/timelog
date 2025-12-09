import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ProjectsContent } from "@/components/dashboard/projects-content"

export default async function ProjectsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const [projectsResult, tasksResult, entriesResult] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .eq("user_id", user.id)
      .eq("is_archived", false)
      .order("created_at", { ascending: false }),
    supabase.from("tasks").select("*").eq("user_id", user.id).eq("is_archived", false),
    supabase
      .from("time_entries")
      .select("*, task:tasks(project_id)")
      .eq("user_id", user.id)
      .not("duration", "is", null),
  ])

  return (
    <ProjectsContent
      userId={user.id}
      initialProjects={projectsResult.data || []}
      initialTasks={tasksResult.data || []}
      initialEntries={entriesResult.data || []}
    />
  )
}
