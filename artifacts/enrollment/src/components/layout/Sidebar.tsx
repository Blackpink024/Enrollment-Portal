import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  UserCheck,
  BookOpen,
  Calendar,
  BarChart3,
  Settings,
  GraduationCap,
  BookOpenText,
  ArrowLeftRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Students", href: "/students", icon: Users },
  { label: "Enrollment Requests", href: "/enrollment-requests", icon: ClipboardList },
  { label: "Enrolled Students", href: "/enrolled-students", icon: UserCheck },
  { label: "Sections / Classes", href: "/sections", icon: BookOpen },
  { label: "Academic Year", href: "/academic-year", icon: Calendar },
  { label: "Reports", href: "/reports", icon: BarChart3 },
  { label: "Curriculum", href: "/curriculum", icon: BookOpenText },
  { label: "Exchange Requests", href: "/exchange-requests", icon: ArrowLeftRight },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-[hsl(224,76%,28%)] text-white shrink-0">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-sm font-semibold leading-tight">Enrollment</div>
            <div className="text-xs text-white/60 leading-tight">System</div>
          </div>
        </div>
        <div className="mt-2 text-[10px] text-white/40 uppercase tracking-wide font-medium">
          SMS Account Fundamentals
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? location === "/"
              : location.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer",
                isActive
                  ? "bg-white/15 text-white"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
