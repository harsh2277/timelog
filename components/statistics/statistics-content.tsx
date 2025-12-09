"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Download, Clock, Calendar, TrendingUp, Target } from "lucide-react"
import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, Pie, PieChart, Cell, Tooltip, Legend } from "recharts"
import type { Project, Task, TimeEntry } from "@/lib/types"
import { formatTime } from "@/hooks/use-timer"

interface StatisticsContentProps {
  userId: string
  projects: Project[]
  tasks: (Task & { project?: Project })[]
  entries: (TimeEntry & { task?: Task & { project?: Project } })[]
}

function CustomBarTooltip({
  active,
  payload,
  label,
}: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border bg-background px-3 py-2 text-sm shadow-xl">
      <p className="font-medium">{label}</p>
      <p className="text-muted-foreground">{payload[0].value.toFixed(2)} hours</p>
    </div>
  )
}

export function StatisticsContent({ projects, tasks, entries }: StatisticsContentProps) {
  const [dateRange, setDateRange] = useState("7")

  // Filter entries by date range
  const filteredEntries = useMemo(() => {
    const now = new Date()
    const daysAgo = Number.parseInt(dateRange)
    const cutoff = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000)
    return entries.filter((e) => new Date(e.start_time) >= cutoff && e.duration)
  }, [entries, dateRange])

  // Calculate total time tracked
  const totalSeconds = useMemo(() => {
    return filteredEntries.reduce((sum, e) => sum + (e.duration || 0), 0)
  }, [filteredEntries])

  // Calculate daily time data for bar chart
  const dailyData = useMemo(() => {
    const days = Number.parseInt(dateRange)
    const data: { date: string; hours: number; label: string }[] = []

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split("T")[0]
      const label = date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })

      const dayEntries = filteredEntries.filter((e) => e.start_time.split("T")[0] === dateStr)
      const totalHours = dayEntries.reduce((sum, e) => sum + (e.duration || 0), 0) / 3600

      data.push({ date: dateStr, hours: Math.round(totalHours * 100) / 100, label })
    }

    return data
  }, [filteredEntries, dateRange])

  // Calculate project breakdown for pie chart
  const projectData = useMemo(() => {
    const projectTimes: Record<string, { name: string; color: string; seconds: number }> = {}

    filteredEntries.forEach((entry) => {
      const projectId = entry.task?.project?.id || "no-project"
      const projectName = entry.task?.project?.name || "No Project"
      const projectColor = entry.task?.project?.color || "#94a3b8"

      if (!projectTimes[projectId]) {
        projectTimes[projectId] = { name: projectName, color: projectColor, seconds: 0 }
      }
      projectTimes[projectId].seconds += entry.duration || 0
    })

    return Object.values(projectTimes)
      .map((p) => ({
        name: p.name,
        value: Math.round((p.seconds / 3600) * 100) / 100,
        color: p.color,
      }))
      .sort((a, b) => b.value - a.value)
  }, [filteredEntries])

  // Task completion stats
  const taskStats = useMemo(() => {
    const completed = tasks.filter((t) => t.status === "completed").length
    const inProgress = tasks.filter((t) => t.status === "in_progress").length
    const todo = tasks.filter((t) => t.status === "todo").length
    return { completed, inProgress, todo, total: tasks.length }
  }, [tasks])

  // Average daily hours
  const avgDailyHours = useMemo(() => {
    const days = Number.parseInt(dateRange)
    const totalHours = totalSeconds / 3600
    return Math.round((totalHours / days) * 10) / 10
  }, [totalSeconds, dateRange])

  // Export to CSV
  const exportToCSV = () => {
    const headers = ["Date", "Task", "Project", "Start Time", "End Time", "Duration (seconds)", "Notes"]
    const rows = filteredEntries.map((entry) => [
      entry.start_time.split("T")[0],
      entry.task?.name || "",
      entry.task?.project?.name || "",
      entry.start_time,
      entry.end_time || "",
      entry.duration || "",
      entry.notes || "",
    ])

    const csv = [headers.join(","), ...rows.map((row) => row.map((cell) => `"${cell}"`).join(","))].join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `time-entries-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold lg:text-3xl">Statistics</h1>
          <p className="text-muted-foreground">Track your productivity and time spent</p>
        </div>
        <div className="flex gap-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="14">Last 14 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={exportToCSV}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <Clock className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatTime(totalSeconds)}</p>
              <p className="text-sm text-muted-foreground">Total Time</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-2/10">
              <Calendar className="h-6 w-6 text-chart-2" />
            </div>
            <div>
              <p className="text-2xl font-bold">{avgDailyHours}h</p>
              <p className="text-sm text-muted-foreground">Avg. Daily</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-3/10">
              <TrendingUp className="h-6 w-6 text-chart-3" />
            </div>
            <div>
              <p className="text-2xl font-bold">{filteredEntries.length}</p>
              <p className="text-sm text-muted-foreground">Time Entries</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-4/10">
              <Target className="h-6 w-6 text-chart-4" />
            </div>
            <div>
              <p className="text-2xl font-bold">{taskStats.completed}</p>
              <p className="text-sm text-muted-foreground">Tasks Done</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Daily Hours Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Time Tracked</CardTitle>
            <CardDescription>Hours tracked each day</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyData}>
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                    interval={dailyData.length > 14 ? 2 : 0}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                  <Tooltip content={<CustomBarTooltip />} />
                  <Bar dataKey="hours" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Project Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Time by Project</CardTitle>
            <CardDescription>Distribution of tracked time across projects</CardDescription>
          </CardHeader>
          <CardContent>
            {projectData.length > 0 ? (
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={projectData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                      labelLine={false}
                    >
                      {projectData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => [`${value.toFixed(1)}h`, "Time"]}
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                No data available for this period
              </div>
            )}
          </CardContent>
        </Card>

        {/* Task Status Breakdown */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Task Overview</CardTitle>
            <CardDescription>Status of all your tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg border p-4 text-center">
                <p className="text-3xl font-bold text-muted-foreground">{taskStats.todo}</p>
                <p className="text-sm text-muted-foreground">To Do</p>
              </div>
              <div className="rounded-lg border border-primary/50 bg-primary/5 p-4 text-center">
                <p className="text-3xl font-bold text-primary">{taskStats.inProgress}</p>
                <p className="text-sm text-muted-foreground">In Progress</p>
              </div>
              <div className="rounded-lg border border-green-500/50 bg-green-500/5 p-4 text-center">
                <p className="text-3xl font-bold text-green-600">{taskStats.completed}</p>
                <p className="text-sm text-muted-foreground">Completed</p>
              </div>
            </div>
            <div className="mt-4">
              <div className="flex h-3 overflow-hidden rounded-full bg-muted">
                {taskStats.total > 0 && (
                  <>
                    <div
                      className="bg-muted-foreground/30"
                      style={{ width: `${(taskStats.todo / taskStats.total) * 100}%` }}
                    />
                    <div
                      className="bg-primary"
                      style={{ width: `${(taskStats.inProgress / taskStats.total) * 100}%` }}
                    />
                    <div
                      className="bg-green-500"
                      style={{ width: `${(taskStats.completed / taskStats.total) * 100}%` }}
                    />
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
