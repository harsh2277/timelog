import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardContent } from "@/components/dashboard/dashboard-content"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch initial data
  const [projectsResult, tasksResult, entriesResult, settingsResult] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .eq("user_id", user.id)
      .eq("is_archived", false)
      .order("created_at", { ascending: false }),
    supabase
      .from("tasks")
      .select("*, project:projects(*)")
      .eq("user_id", user.id)
      .eq("is_archived", false)
      .order("created_at", { ascending: false }),
    supabase
      .from("time_entries")
      .select("*, task:tasks(*, project:projects(*))")
      .eq("user_id", user.id)
      .order("start_time", { ascending: false })
      .limit(10),
    supabase.from("user_settings").select("*").eq("user_id", user.id).maybeSingle(),
  ])

  return (
    <DashboardContent
      userId={user.id}
      initialProjects={projectsResult.data || []}
      initialTasks={tasksResult.data || []}
      initialEntries={entriesResult.data || []}
      initialSettings={settingsResult.data}
    />
  )
}
