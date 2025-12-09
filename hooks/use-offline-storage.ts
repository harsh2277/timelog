"use client"

import { useState, useEffect, useCallback } from "react"

interface OfflineEntry {
  id: string
  type: "time_entry" | "task" | "project"
  action: "create" | "update" | "delete"
  data: Record<string, unknown>
  timestamp: number
}

const STORAGE_KEY = "timetrack-offline-queue"

export function useOfflineStorage() {
  const [queue, setQueue] = useState<OfflineEntry[]>([])
  const [isOnline, setIsOnline] = useState(true)

  useEffect(() => {
    // Load queue from localStorage
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        setQueue(JSON.parse(stored))
      } catch {
        localStorage.removeItem(STORAGE_KEY)
      }
    }

    setIsOnline(navigator.onLine)

    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  // Save queue to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(queue))
  }, [queue])

  const addToQueue = useCallback((entry: Omit<OfflineEntry, "id" | "timestamp">) => {
    const newEntry: OfflineEntry = {
      ...entry,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    }
    setQueue((prev) => [...prev, newEntry])
    return newEntry
  }, [])

  const removeFromQueue = useCallback((id: string) => {
    setQueue((prev) => prev.filter((e) => e.id !== id))
  }, [])

  const clearQueue = useCallback(() => {
    setQueue([])
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  return {
    queue,
    isOnline,
    addToQueue,
    removeFromQueue,
    clearQueue,
    hasPendingChanges: queue.length > 0,
  }
}
