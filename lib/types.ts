export interface Project {
  id: string
  user_id: string
  name: string
  description: string | null
  color: string
  is_archived: boolean
  created_at: string
  updated_at: string
}

export interface Task {
  id: string
  user_id: string
  project_id: string | null
  name: string
  description: string | null
  status: "todo" | "in_progress" | "completed"
  priority: "low" | "medium" | "high"
  position: number
  due_date: string | null
  estimated_time: number | null
  is_archived: boolean
  created_at: string
  updated_at: string
  project?: Project
}

export interface TimeEntry {
  id: string
  user_id: string
  task_id: string
  project_id: string | null
  start_time: string
  end_time: string | null
  duration: number | null
  notes: string | null
  created_at: string
  task?: Task
  project?: Project
}

export interface UserSettings {
  id: string
  user_id: string
  theme: "light" | "dark" | "system"
  notifications_enabled: boolean
  keyboard_shortcuts: KeyboardShortcuts
  created_at: string
  updated_at: string
}

export interface KeyboardShortcuts {
  startStopTimer: string
  createProject: string
  createTask: string
  openSettings: string
  openStatistics: string
}

export const DEFAULT_SHORTCUTS: KeyboardShortcuts = {
  startStopTimer: "Space",
  createProject: "Ctrl+Shift+P",
  createTask: "Ctrl+Shift+T",
  openSettings: "Ctrl+,",
  openStatistics: "Ctrl+Shift+S",
}

export const MAC_DEFAULT_SHORTCUTS: KeyboardShortcuts = {
  startStopTimer: "Space",
  createProject: "Meta+Shift+P",
  createTask: "Meta+Shift+T",
  openSettings: "Meta+,",
  openStatistics: "Meta+Shift+S",
}

export function isMacOS(): boolean {
  if (typeof window === "undefined") return false
  return navigator.platform.toUpperCase().indexOf("MAC") >= 0 || navigator.userAgent.toUpperCase().indexOf("MAC") >= 0
}

export function getDefaultShortcuts(): KeyboardShortcuts {
  return isMacOS() ? MAC_DEFAULT_SHORTCUTS : DEFAULT_SHORTCUTS
}
