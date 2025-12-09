"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { createClient } from "@/lib/supabase/client"
import type { TimeEntry } from "@/lib/types"

function useDocumentTitle(isRunning: boolean, elapsedSeconds: number, taskName?: string) {
  const originalTitle = useRef<string>("TimeTrack")

  useEffect(() => {
    if (typeof window === "undefined") return

    if (isRunning) {
      const formattedTime = formatTime(elapsedSeconds)
      const title = taskName ? `${formattedTime} - ${taskName} | TimeTrack` : `${formattedTime} | TimeTrack`
      document.title = title

      // Update dock badge on macOS (via Badge API)
      if ("setAppBadge" in navigator) {
        const minutes = Math.floor(elapsedSeconds / 60)
        if (minutes > 0) {
          ;(navigator as Navigator & { setAppBadge: (n: number) => void }).setAppBadge(minutes)
        }
      }
    } else {
      document.title = originalTitle.current
      // Clear badge when not running
      if ("clearAppBadge" in navigator) {
        ;(navigator as Navigator & { clearAppBadge: () => void }).clearAppBadge()
      }
    }

    return () => {
      document.title = originalTitle.current
      if ("clearAppBadge" in navigator) {
        ;(navigator as Navigator & { clearAppBadge: () => void }).clearAppBadge()
      }
    }
  }, [isRunning, elapsedSeconds, taskName])
}

export function useTimer(userId: string) {
  const [activeEntry, setActiveEntry] = useState<TimeEntry | null>(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const taskName = activeEntry?.task?.name

  useDocumentTitle(!!activeEntry, elapsedSeconds, taskName)

  // Load active time entry on mount
  useEffect(() => {
    const loadActiveEntry = async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from("time_entries")
        .select("*, task:tasks(*)")
        .eq("user_id", userId)
        .is("end_time", null)
        .order("start_time", { ascending: false })
        .limit(1)
        .single()

      if (data) {
        setActiveEntry(data)
        const startTime = new Date(data.start_time).getTime()
        const now = Date.now()
        setElapsedSeconds(Math.floor((now - startTime) / 1000))
      }
      setIsLoading(false)
    }

    loadActiveEntry()
  }, [userId])

  // Timer interval
  useEffect(() => {
    if (activeEntry) {
      intervalRef.current = setInterval(() => {
        const startTime = new Date(activeEntry.start_time).getTime()
        const now = Date.now()
        setElapsedSeconds(Math.floor((now - startTime) / 1000))
      }, 1000)
    } else {
      setElapsedSeconds(0)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [activeEntry])

  const startTimer = useCallback(
    async (taskId: string) => {
      const supabase = createClient()

      // Stop any existing timer first
      if (activeEntry) {
        await stopTimer()
      }

      const { data, error } = await supabase
        .from("time_entries")
        .insert({
          user_id: userId,
          task_id: taskId,
          start_time: new Date().toISOString(),
        })
        .select("*, task:tasks(*)")
        .single()

      if (!error && data) {
        setActiveEntry(data)
        setElapsedSeconds(0)

        // Update task status to in_progress
        await supabase.from("tasks").update({ status: "in_progress" }).eq("id", taskId)

        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("Timer Started", {
            body: `Now tracking: ${data.task?.name || "Task"}`,
            icon: "/icon-192x192.png",
            tag: "timer-start",
          })
        }
      }

      return { data, error }
    },
    [userId, activeEntry],
  )

  const stopTimer = useCallback(async () => {
    if (!activeEntry) return { data: null, error: null }

    const supabase = createClient()
    const endTime = new Date()
    const startTime = new Date(activeEntry.start_time)
    const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000)

    const { data, error } = await supabase
      .from("time_entries")
      .update({
        end_time: endTime.toISOString(),
        duration,
      })
      .eq("id", activeEntry.id)
      .select()
      .single()

    if (!error) {
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("Timer Stopped", {
          body: `Tracked ${formatTime(duration)} on ${activeEntry.task?.name || "Task"}`,
          icon: "/icon-192x192.png",
          tag: "timer-stop",
        })
      }

      setActiveEntry(null)
      setElapsedSeconds(0)
    }

    return { data, error }
  }, [activeEntry])

  const completeTask = useCallback(async () => {
    if (!activeEntry) return { data: null, error: null }

    const supabase = createClient()
    const taskId = activeEntry.task_id

    // Stop the timer first
    await stopTimer()

    // Mark task as completed
    const { data, error } = await supabase
      .from("tasks")
      .update({ status: "completed" })
      .eq("id", taskId)
      .select()
      .single()

    return { data, error }
  }, [activeEntry, stopTimer])

  return {
    activeEntry,
    elapsedSeconds,
    isLoading,
    startTimer,
    stopTimer,
    completeTask,
    isRunning: !!activeEntry,
  }
}

export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  if (hours > 0) {
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }
  return `${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
}
