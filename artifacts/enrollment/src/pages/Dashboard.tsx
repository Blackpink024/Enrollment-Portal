import { Link } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import {
  Users,
  ClipboardList,
  UserCheck,
  BookOpen,
  Calendar,
  BarChart3,
  Settings,
  Info,
} from "lucide-react";
import { students, enrollmentRequests, enrolledStudents, sections, academicYears } from "@/lib/mock-data";

const moduleCards = [
  {
    title: "Student Registration",
    description: "Register and manage student records and personal information.",
    icon: Users,
    href: "/students",
  },
  {
    title: "Enrollment Requests",
    description: "Review and process incoming enrollment applications.",
    icon: ClipboardList,
    href: "/enrollment-requests",
  },
  {
    title: "Enrolled Students",
    description: "View and manage currently enrolled students per section.",
    icon: UserCheck,
    href: "/enrolled-students",
  },
  {
    title: "Section Management",
    description: "Manage class sections, advisers, rooms, and capacities.",
    icon: BookOpen,
    href: "/sections",
  },
  {
    title: "Academic Year Setup",
    description: "Configure academic years, semesters, and enrollment periods.",
    icon: Calendar,
    href: "/academic-year",
  },
  {
    title: "Reports & Analytics",
    description: "Generate enrollment reports and analytics by grade and section.",
    icon: BarChart3,
    href: "/reports",
  },
];

export default function Dashboard() {
  const activeYear = academicYears.find((y) => y.status === "Active");
  const totalStudents = students.length;
  const totalSections = sections.filter((s) => s.status === "Active").length;
  const totalEnrolled = enrolledStudents.filter((s) => s.status === "Enrolled").length;

  return (
    <AppLayout>
      <div className="max-w-6xl flex flex-col gap-6">
        {/* Page heading */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">Enrollment System</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back, ADMIN. Here's what's happening today.
          </p>
        </div>

        {/* Module heading */}
        <div>
          <h2 className="text-sm font-semibold text-foreground">System Modules</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Select a module to get started</p>
        </div>

        {/* Module cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 -mt-3">
          {moduleCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link key={card.title} href={card.href}>
                <Card className="shadow-sm hover:shadow-md transition-all cursor-pointer border border-border hover:border-primary/20">
                  <CardContent className="p-5">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground mb-1.5">{card.title}</h3>
                    <p className="text-sm text-muted-foreground leading-snug">{card.description}</p>
                    <div className="mt-4 flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                      <span className="text-xs text-green-600 font-medium">Active</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* System Active blue banner */}
        <div className="rounded-xl bg-primary px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <Info className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-white font-semibold text-sm">System Active</p>
              <p className="text-white/75 text-xs mt-0.5">
                {totalStudents} students &middot; {totalSections} sections &middot; {totalEnrolled} currently enrolled
                {activeYear ? ` · ${activeYear.year} ${activeYear.semester}` : ""}
              </p>
            </div>
          </div>
          <Link href="/settings">
            <div className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 transition-colors flex items-center justify-center cursor-pointer">
              <Settings className="w-4 h-4 text-white" />
            </div>
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}
