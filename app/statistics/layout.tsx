import type React from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { MobileNav } from "@/components/dashboard/mobile-nav"
import { ThemeProvider } from "@/components/providers/theme-provider"

export default function StatisticsLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider defaultTheme="system">
      <div className="flex min-h-svh bg-muted/30">
        <Sidebar />
        <main className="flex-1 pb-20 lg:pb-0">{children}</main>
        <MobileNav />
      </div>
    </ThemeProvider>
  )
}
