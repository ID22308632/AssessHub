"use client"

import type { CSSProperties, ReactNode } from "react"

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AppHeader } from "@/components/shell/app-header"
import { AppSidebar } from "@/components/shell/app-sidebar"
import { CourseProvider } from "@/components/courses/course-provider"
import { CourseStorageNotice } from "@/components/courses/course-storage-notice"
import { QuestionProvider } from "@/components/questions/question-provider"
import { QuestionStorageNotice } from "@/components/questions/question-storage-notice"

interface AppShellProps {
  children: ReactNode
}

export function AppShell({ children }: AppShellProps) {
  return (
    <CourseProvider>
      <QuestionProvider>
        <TooltipProvider delay={300}>
          <SidebarProvider
            style={{
              "--sidebar-width": "16rem",
              "--sidebar-width-icon": "4.5rem",
            } as CSSProperties}
          >
            <a
              href="#main-content"
              className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground focus:translate-y-0"
            >
              Skip to content
            </a>
            <AppSidebar />
            <SidebarInset className="min-w-0">
              <AppHeader />
              <div id="main-content" tabIndex={-1} className="flex-1 scroll-mt-18 outline-none">
                <div className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
                  <CourseStorageNotice />
                  <QuestionStorageNotice />
                  {children}
                </div>
              </div>
            </SidebarInset>
          </SidebarProvider>
        </TooltipProvider>
      </QuestionProvider>
    </CourseProvider>
  )
}
