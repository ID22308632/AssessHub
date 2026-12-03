"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BookOpenCheck, X } from "lucide-react"

import { instructor } from "@/data/mock-data"
import { navigationItems } from "@/lib/navigation"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

export function AppSidebar() {
  const pathname = usePathname()
  const { setOpenMobile } = useSidebar()

  return (
    <Sidebar collapsible="icon" className="border-sidebar-border">
      <SidebarHeader className="h-18 flex-row items-center justify-between border-b border-sidebar-border px-5 group-data-[collapsible=icon]:px-[18px]">
        <Link
          href="/"
          aria-label="AssessHub dashboard"
          onClick={() => setOpenMobile(false)}
          className="flex min-w-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500 text-white">
            <BookOpenCheck className="size-5" aria-hidden="true" />
          </span>
          <span className="text-xl font-semibold tracking-tight text-white group-data-[collapsible=icon]:hidden">
            Assess<span className="text-indigo-300">Hub</span>
          </span>
        </Link>
        <Button
          variant="ghost"
          size="icon-lg"
          className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-white md:hidden"
          aria-label="Close navigation"
          onClick={() => setOpenMobile(false)}
        >
          <X aria-hidden="true" />
        </Button>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="px-3 pt-6 group-data-[collapsible=icon]:px-5">
          <SidebarGroupLabel className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-slate-400">
            Workspace
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <nav aria-label="Main navigation">
              <SidebarMenu className="gap-1.5">
                {navigationItems.map((item) => {
                  const active = item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`)
                  const Icon = item.icon

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        render={<Link href={item.href} />}
                        isActive={active}
                        tooltip={item.title}
                        aria-current={active ? "page" : undefined}
                        aria-label={item.title}
                        onClick={() => setOpenMobile(false)}
                        className="h-11 gap-3 rounded-lg px-3 text-sm text-slate-300 data-active:bg-indigo-500/15 data-active:text-indigo-200 data-active:shadow-[inset_3px_0_0_0_#818cf8] [&_svg]:size-[18px]"
                      >
                        <Icon aria-hidden="true" />
                        <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3 group-data-[collapsible=icon]:px-4">
        <Link
          href="/settings"
          aria-label={`Profile and settings for ${instructor.name}`}
          onClick={() => setOpenMobile(false)}
          className="flex items-center gap-3 rounded-lg p-2 outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        >
          <Avatar className="size-9 shrink-0">
            <AvatarFallback className="bg-slate-700 font-medium text-slate-100">
              {instructor.initials}
            </AvatarFallback>
          </Avatar>
          <span className="min-w-0 group-data-[collapsible=icon]:hidden">
            <span className="block truncate text-sm font-medium text-slate-100">{instructor.name}</span>
            <span className="mt-0.5 block text-xs text-slate-400">{instructor.role}</span>
          </span>
        </Link>
      </SidebarFooter>
    </Sidebar>
  )
}
