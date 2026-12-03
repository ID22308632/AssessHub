"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, BellOff, ChevronDown, ChevronRight, Settings } from "lucide-react"

import { instructor } from "@/data/mock-data"
import { navigationItems } from "@/lib/navigation"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar"
import { GlobalSearch } from "@/components/shell/global-search"
import { useCourses } from "@/components/courses/course-provider"

export function AppHeader() {
  const pathname = usePathname()
  const { courses } = useCourses()
  const { isMobile, open, openMobile } = useSidebar()
  const isCourseDetails = pathname.startsWith("/courses/")
  const course = isCourseDetails ? courses.find((item) => item.id === pathname.split("/")[2]) : undefined
  const currentPage = isCourseDetails
    ? course?.code ?? "Course details"
    : navigationItems.find((item) => item.href === pathname)?.title ?? "Workspace"

  return (
    <header className="sticky top-0 z-20 flex h-18 shrink-0 items-center justify-between gap-3 border-b bg-card px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger className="size-10 text-muted-foreground" aria-expanded={isMobile ? openMobile : open} />
        <Separator orientation="vertical" className="h-5" />
        <nav aria-label="Breadcrumb" className="min-w-0 overflow-hidden">
          <ol className="flex items-center gap-2 text-sm">
            <li className="hidden lg:block">
              <Link href={isCourseDetails ? "/courses" : "/"} className="rounded text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                {isCourseDetails ? "Courses" : "Workspace"}
              </Link>
            </li>
            <li aria-hidden="true" className="hidden text-slate-400 lg:block">
              <ChevronRight className="size-3.5" />
            </li>
            <li aria-current="page" className="truncate font-medium">{currentPage}</li>
          </ol>
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
        <GlobalSearch />
        <Dialog>
          <DialogTrigger render={<Button variant="ghost" size="icon-lg" className="size-10 text-muted-foreground" aria-label="Notifications" />}>
            <Bell aria-hidden="true" />
          </DialogTrigger>
          <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto p-6 sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Notifications</DialogTitle>
              <DialogDescription>Your workspace updates will appear here.</DialogDescription>
            </DialogHeader>
            <div className="flex flex-col items-center rounded-lg border border-dashed bg-muted/40 px-6 py-8 text-center">
              <span className="mb-3 flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground"><BellOff className="size-5" aria-hidden="true" /></span>
              <p className="text-sm font-medium">Notifications are coming soon</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">This preview is not connected to a live notification feed.</p>
            </div>
          </DialogContent>
        </Dialog>
        <Separator orientation="vertical" className="hidden h-6 sm:block" />
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" className="h-10 gap-2 rounded-full px-1 sm:pr-2" aria-label={`Instructor menu for ${instructor.name}`} />}
          >
            <Avatar className="size-8"><AvatarFallback className="bg-indigo-100 text-xs font-semibold text-indigo-700">{instructor.initials}</AvatarFallback></Avatar>
            <ChevronDown className="hidden size-3.5 text-muted-foreground sm:block" aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={10} className="w-64 p-2">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="px-2 py-2">
                <span className="block text-sm font-medium text-foreground">{instructor.name}</span>
                <span className="mt-1 block font-normal">{instructor.email}</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem render={<Link href="/settings" />} className="gap-2 px-2 py-2.5">
                <Settings aria-hidden="true" />
                Profile &amp; settings
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
