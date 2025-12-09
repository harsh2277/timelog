import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { StatisticsContent } from "@/components/statistics/statistics-content"

export default async function StatisticsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch data for statistics
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const [projectsResult, tasksResult, entriesResult] = await Promise.all([
    supabase.from("projects").select("*").eq("user_id", user.id).eq("is_archived", false),
    supabase.from("tasks").select("*, project:projects(*)").eq("user_id", user.id),
    supabase
      .from("time_entries")
      .select("*, task:tasks(*, project:projects(*))")
      .eq("user_id", user.id)
      .gte("start_time", thirtyDaysAgo.toISOString())
      .order("start_time", { ascending: false }),
  ])

  return (
    <StatisticsContent
      userId={user.id}
      projects={projectsResult.data || []}
      tasks={tasksResult.data || []}
      entries={entriesResult.data || []}
    />
  )
}
