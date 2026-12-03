import {
  BookOpen,
  ClipboardList,
  LayoutDashboard,
  LibraryBig,
  Settings2,
  type LucideIcon,
} from "lucide-react"

export interface NavigationItem {
  title: string
  href: string
  icon: LucideIcon
}

export const navigationItems: NavigationItem[] = [
  { title: "Dashboard", href: "/", icon: LayoutDashboard },
  { title: "Courses", href: "/courses", icon: BookOpen },
  { title: "Question Bank", href: "/question-bank", icon: LibraryBig },
  { title: "Assessments", href: "/assessments", icon: ClipboardList },
  { title: "Settings", href: "/settings", icon: Settings2 },
]
