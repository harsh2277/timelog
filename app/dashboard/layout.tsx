import type React from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { MobileNav } from "@/components/dashboard/mobile-nav"
import { ThemeProvider } from "@/components/providers/theme-provider"
import { InstallPrompt } from "@/components/pwa/install-prompt"
import { OfflineIndicator } from "@/components/pwa/offline-indicator"
import { ServiceWorkerRegister } from "@/components/pwa/service-worker-register"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider defaultTheme="system">
      <ServiceWorkerRegister />
      <OfflineIndicator />
      <div className="flex min-h-svh bg-muted/30">
        <Sidebar />
        <main className="flex-1 pb-20 lg:pb-0">{children}</main>
        <MobileNav />
      </div>
      <InstallPrompt />
    </ThemeProvider>
  )
}
