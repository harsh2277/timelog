"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Clock, CheckCircle, FolderKanban, ListTodo } from "lucide-react"
import { formatTime } from "@/hooks/use-timer"

interface DashboardStatsProps {
  totalTrackedToday: number
  completedTasksToday: number
  activeProjects: number
  pendingTasks: number
}

export function DashboardStats({
  totalTrackedToday,
  completedTasksToday,
  activeProjects,
  pendingTasks,
}: DashboardStatsProps) {
  const stats = [
    {
      label: "Tracked Today",
      value: formatTime(totalTrackedToday),
      icon: Clock,
      color: "#3b82f6",
      bgColor: "#3b82f620",
    },
    {
      label: "Completed Today",
      value: completedTasksToday.toString(),
      icon: CheckCircle,
      color: "#22c55e",
      bgColor: "#22c55e20",
    },
    {
      label: "Active Projects",
      value: activeProjects.toString(),
      icon: FolderKanban,
      color: "#8b5cf6",
      bgColor: "#8b5cf620",
    },
    {
      label: "Pending Tasks",
      value: pendingTasks.toString(),
      icon: ListTodo,
      color: "#f59e0b",
      bgColor: "#f59e0b20",
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="stat-card overflow-hidden border-0 shadow-sm">
          <CardContent className="p-4 lg:p-6">
            <div className="flex items-center gap-4">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-2xl"
                style={{ backgroundColor: stat.bgColor }}
              >
                <stat.icon className="h-6 w-6" style={{ color: stat.color }} />
              </div>
              <div>
                <p className="text-2xl font-bold font-mono tabular-nums lg:text-3xl">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
