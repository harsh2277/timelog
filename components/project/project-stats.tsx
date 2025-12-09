"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Clock, CheckCircle, PlayCircle, Circle } from "lucide-react"
import { formatTime } from "@/hooks/use-timer"

interface ProjectStatsProps {
  totalTime: number
  totalTasks: number
  completedTasks: number
  inProgressTasks: number
  todoTasks: number
  projectColor: string
}

export function ProjectStats({
  totalTime,
  totalTasks,
  completedTasks,
  inProgressTasks,
  todoTasks,
  projectColor,
}: ProjectStatsProps) {
  const stats = [
    {
      label: "Total Time",
      value: formatTime(totalTime),
      icon: Clock,
      color: projectColor,
    },
    {
      label: "Completed",
      value: completedTasks.toString(),
      icon: CheckCircle,
      color: "#22c55e",
    },
    {
      label: "In Progress",
      value: inProgressTasks.toString(),
      icon: PlayCircle,
      color: "#f59e0b",
    },
    {
      label: "To Do",
      value: todoTasks.toString(),
      icon: Circle,
      color: "#6b7280",
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="stat-card overflow-hidden">
          <CardContent className="p-4 lg:p-6">
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ backgroundColor: `${stat.color}20` }}
              >
                <stat.icon className="h-5 w-5" style={{ color: stat.color }} />
              </div>
              <div>
                <p className="text-2xl font-bold font-mono tabular-nums">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
