"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { useTheme } from "@/components/providers/theme-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Moon, Sun, Monitor, Keyboard, Bell, Save, RotateCcw, Laptop, Download } from "lucide-react"
import type { UserSettings, KeyboardShortcuts } from "@/lib/types"
import { getDefaultShortcuts, isMacOS } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"
import { formatShortcutDisplay } from "@/hooks/use-keyboard-shortcuts"
import { InstallButton } from "@/components/pwa/install-button"

interface SettingsContentProps {
  userId: string
  userEmail: string
  initialSettings: UserSettings | null
}

export function SettingsContent({ userId, userEmail, initialSettings }: SettingsContentProps) {
  const { theme, setTheme } = useTheme()
  const { toast } = useToast()
  const [isSaving, setIsSaving] = useState(false)
  const [notifications, setNotifications] = useState(initialSettings?.notifications_enabled ?? true)
  const [shortcuts, setShortcuts] = useState<KeyboardShortcuts>(
    initialSettings?.keyboard_shortcuts || getDefaultShortcuts(),
  )
  const [editingShortcut, setEditingShortcut] = useState<string | null>(null)
  const [isMac, setIsMac] = useState(false)

  useEffect(() => {
    setIsMac(isMacOS())
  }, [])

  // Sync theme with settings
  useEffect(() => {
    if (initialSettings?.theme) {
      setTheme(initialSettings.theme)
    }
  }, [initialSettings?.theme, setTheme])

  const requestNotificationPermission = async () => {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission()
      if (permission === "granted") {
        toast({
          title: "Notifications enabled",
          description: "You'll receive timer notifications.",
        })
      }
    }
  }

  useEffect(() => {
    if (notifications && "Notification" in window && Notification.permission === "default") {
      requestNotificationPermission()
    }
  }, [notifications])

  const saveSettings = async () => {
    setIsSaving(true)
    const supabase = createClient()

    const settingsData = {
      user_id: userId,
      theme: theme,
      notifications_enabled: notifications,
      keyboard_shortcuts: shortcuts,
      updated_at: new Date().toISOString(),
    }

    if (initialSettings) {
      await supabase.from("user_settings").update(settingsData).eq("user_id", userId)
    } else {
      await supabase.from("user_settings").insert(settingsData)
    }

    setIsSaving(false)
    toast({
      title: "Settings saved",
      description: "Your preferences have been updated.",
    })
  }

  const resetShortcuts = () => {
    setShortcuts(getDefaultShortcuts())
    toast({
      title: "Shortcuts reset",
      description: `Keyboard shortcuts have been reset to ${isMac ? "macOS" : "Windows/Linux"} defaults.`,
    })
  }

  const handleShortcutKeyDown = (e: React.KeyboardEvent, shortcutKey: keyof KeyboardShortcuts) => {
    e.preventDefault()
    const parts: string[] = []

    if (e.metaKey && isMac) parts.push("Meta")
    if (e.ctrlKey && !isMac) parts.push("Ctrl")
    if (e.ctrlKey && isMac && !e.metaKey) parts.push("Ctrl")
    if (e.shiftKey) parts.push("Shift")
    if (e.altKey) parts.push("Alt")

    let key = e.key
    if (key === " ") key = "Space"
    else if (key.length === 1) key = key.toUpperCase()
    else if (key === "Escape") {
      setEditingShortcut(null)
      return
    }

    if (!["Control", "Shift", "Alt", "Meta"].includes(e.key)) {
      parts.push(key)
    }

    if (parts.length > 0 && !["Control", "Shift", "Alt", "Meta"].includes(e.key)) {
      setShortcuts((prev) => ({ ...prev, [shortcutKey]: parts.join("+") }))
      setEditingShortcut(null)
    }
  }

  const shortcutLabels: Record<keyof KeyboardShortcuts, string> = {
    startStopTimer: "Start/Stop Timer",
    createProject: "Create Project",
    createTask: "Create Task",
    openSettings: "Open Settings",
    openStatistics: "Open Statistics",
  }

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold lg:text-3xl">Settings</h1>
        <p className="text-muted-foreground">Customize your TimeTrack experience</p>
      </div>

      <div className="max-w-2xl space-y-6">
        {/* Account */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Account</CardTitle>
            <CardDescription>Your account information</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={userEmail} disabled className="bg-muted" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Download className="h-5 w-5" />
              App Installation
            </CardTitle>
            <CardDescription>Install TimeTrack as a standalone app</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="font-medium">Progressive Web App</p>
                <p className="text-sm text-muted-foreground">
                  Install TimeTrack for offline access and a native app experience
                </p>
              </div>
              <InstallButton />
            </div>
            <div className="rounded-lg bg-muted p-4 text-sm">
              <p className="font-medium mb-2">Benefits of installing:</p>
              <ul className="space-y-1 text-muted-foreground">
                <li>• Works offline with local data sync</li>
                <li>• Faster loading and better performance</li>
                <li>• Native app experience on your device</li>
                <li>• Quick access from your home screen or dock</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Laptop className="h-5 w-5" />
              Platform
            </CardTitle>
            <CardDescription>Detected platform settings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                {isMac ? (
                  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                  </svg>
                ) : (
                  <Monitor className="h-6 w-6" />
                )}
              </div>
              <div>
                <p className="font-medium">{isMac ? "macOS" : "Windows / Linux"}</p>
                <p className="text-sm text-muted-foreground">
                  {isMac ? "Using ⌘ Command key for shortcuts" : "Using Ctrl key for shortcuts"}
                </p>
              </div>
            </div>
            {isMac && (
              <p className="mt-4 text-sm text-muted-foreground">
                Timer is displayed in your browser tab and dock when running. Install as PWA for the best experience.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sun className="h-5 w-5" />
              Appearance
            </CardTitle>
            <CardDescription>Customize the look and feel</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label>Theme</Label>
              <Select value={theme} onValueChange={(value: "light" | "dark" | "system") => setTheme(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">
                    <div className="flex items-center gap-2">
                      <Sun className="h-4 w-4" />
                      Light
                    </div>
                  </SelectItem>
                  <SelectItem value="dark">
                    <div className="flex items-center gap-2">
                      <Moon className="h-4 w-4" />
                      Dark
                    </div>
                  </SelectItem>
                  <SelectItem value="system">
                    <div className="flex items-center gap-2">
                      <Monitor className="h-4 w-4" />
                      System
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bell className="h-5 w-5" />
              Notifications
            </CardTitle>
            <CardDescription>Manage notification preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="notifications">Enable Notifications</Label>
                <p className="text-sm text-muted-foreground">Get reminders and alerts</p>
              </div>
              <Switch id="notifications" checked={notifications} onCheckedChange={setNotifications} />
            </div>
            {notifications && "Notification" in (typeof window !== "undefined" ? window : {}) && (
              <Button variant="outline" size="sm" onClick={requestNotificationPermission}>
                Request Permission
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Keyboard Shortcuts */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Keyboard className="h-5 w-5" />
                  Keyboard Shortcuts
                </CardTitle>
                <CardDescription>
                  Customize your shortcuts for quick actions
                  {isMac && " (⌘ = Command)"}
                </CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={resetShortcuts}>
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {(Object.keys(shortcuts) as Array<keyof KeyboardShortcuts>).map((key) => (
              <div key={key} className="flex items-center justify-between">
                <Label>{shortcutLabels[key]}</Label>
                <div className="flex items-center gap-2">
                  {editingShortcut === key ? (
                    <Input
                      className="w-48 text-center font-mono"
                      value="Press keys..."
                      onKeyDown={(e) => handleShortcutKeyDown(e, key)}
                      onBlur={() => setEditingShortcut(null)}
                      autoFocus
                      readOnly
                    />
                  ) : (
                    <Button
                      variant="outline"
                      className="w-48 font-mono bg-transparent"
                      onClick={() => setEditingShortcut(key)}
                    >
                      {formatShortcutDisplay(shortcuts[key])}
                    </Button>
                  )}
                </div>
              </div>
            ))}
            <p className="text-xs text-muted-foreground">Click a shortcut to edit. Press Escape to cancel.</p>
          </CardContent>
        </Card>

        <Separator />

        <div className="flex justify-end">
          <Button onClick={saveSettings} disabled={isSaving}>
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </div>

      <Toaster />
    </div>
  )
}
