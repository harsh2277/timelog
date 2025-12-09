"use client"

import { useEffect, useCallback } from "react"
import type { KeyboardShortcuts } from "@/lib/types"
import { isMacOS } from "@/lib/types"

export function useKeyboardShortcuts(
  shortcuts: KeyboardShortcuts,
  handlers: {
    onStartStopTimer?: () => void
    onCreateProject?: () => void
    onCreateTask?: () => void
    onOpenSettings?: () => void
    onOpenStatistics?: () => void
  },
) {
  const parseShortcut = useCallback((shortcut: string) => {
    const parts = shortcut.toLowerCase().split("+")
    return {
      ctrl: parts.includes("ctrl"),
      meta: parts.includes("meta"), // Add meta key for Mac Cmd
      shift: parts.includes("shift"),
      alt: parts.includes("alt"),
      key: parts[parts.length - 1],
    }
  }, [])

  const matchesShortcut = useCallback(
    (e: KeyboardEvent, shortcut: string) => {
      const parsed = parseShortcut(shortcut)
      const key = e.key.toLowerCase()

      // Handle special keys
      const keyMatches =
        key === parsed.key || (parsed.key === "space" && key === " ") || (parsed.key === "," && key === ",")

      const modifierMatches =
        (e.ctrlKey === parsed.ctrl || (parsed.ctrl && e.metaKey && isMacOS())) &&
        (e.metaKey === parsed.meta || (parsed.meta && e.ctrlKey && !isMacOS())) &&
        e.shiftKey === parsed.shift &&
        e.altKey === parsed.alt

      return modifierMatches && keyMatches
    },
    [parseShortcut],
  )

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      const target = e.target as HTMLElement
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) {
        return
      }

      if (matchesShortcut(e, shortcuts.startStopTimer) && handlers.onStartStopTimer) {
        e.preventDefault()
        handlers.onStartStopTimer()
      } else if (matchesShortcut(e, shortcuts.createProject) && handlers.onCreateProject) {
        e.preventDefault()
        handlers.onCreateProject()
      } else if (matchesShortcut(e, shortcuts.createTask) && handlers.onCreateTask) {
        e.preventDefault()
        handlers.onCreateTask()
      } else if (matchesShortcut(e, shortcuts.openSettings) && handlers.onOpenSettings) {
        e.preventDefault()
        handlers.onOpenSettings()
      } else if (matchesShortcut(e, shortcuts.openStatistics) && handlers.onOpenStatistics) {
        e.preventDefault()
        handlers.onOpenStatistics()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [shortcuts, handlers, matchesShortcut])
}

export function formatShortcutDisplay(shortcut: string): string {
  if (!isMacOS()) return shortcut

  return shortcut
    .replace(/Ctrl/gi, "⌘")
    .replace(/Meta/gi, "⌘")
    .replace(/Alt/gi, "⌥")
    .replace(/Shift/gi, "⇧")
    .replace(/\+/g, "")
}
