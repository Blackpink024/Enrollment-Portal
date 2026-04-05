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
  CheckCircle,
  Clock,
} from "lucide-react";
import { students, enrollmentRequests, enrolledStudents, sections, academicYears } from "@/lib/mock-data";

const moduleCards = [
  {
    title: "Student Registration",
    description: "Register and manage student records and personal information.",
    icon: Users,
    href: "/students",
    color: "bg-blue-50 text-blue-600",
    borderColor: "border-blue-100",
  },
  {
    title: "Enrollment Requests",
    description: "Review and process incoming enrollment applications.",
    icon: ClipboardList,
    href: "/enrollment-requests",
    color: "bg-violet-50 text-violet-600",
    borderColor: "border-violet-100",
  },
  {
    title: "Enrolled Students",
    description: "View and manage currently enrolled students per section.",
    icon: UserCheck,
    href: "/enrolled-students",
    color: "bg-green-50 text-green-600",
    borderColor: "border-green-100",
  },
  {
    title: "Section Management",
    description: "Manage class sections, advisers, rooms, and capacities.",
    icon: BookOpen,
    href: "/sections",
    color: "bg-orange-50 text-orange-600",
    borderColor: "border-orange-100",
  },
  {
    title: "Academic Year Setup",
    description: "Configure academic years, semesters, and enrollment periods.",
    icon: Calendar,
    href: "/academic-year",
    color: "bg-teal-50 text-teal-600",
    borderColor: "border-teal-100",
  },
  {
    title: "Reports & Analytics",
    description: "Generate enrollment reports and analytics by grade and section.",
    icon: BarChart3,
    href: "/reports",
    color: "bg-rose-50 text-rose-600",
    borderColor: "border-rose-100",
  },
];

const activeYear = academicYears.find((y) => y.status === "Active");
const totalStudents = students.length;
const activeStudents = students.filter((s) => s.status === "Active").length;
const pendingRequests = enrollmentRequests.filter((r) => r.status === "Pending").length;
const approvedRequests = enrollmentRequests.filter((r) => r.status === "Approved").length;
const totalEnrolled = enrolledStudents.filter((s) => s.status === "Enrolled").length;
const totalSections = sections.filter((s) => s.status === "Active").length;

const statsCards = [
  { label: "Total Students", value: totalStudents, icon: Users, color: "text-blue-600 bg-blue-50" },
  { label: "Active Students", value: activeStudents, icon: UserCheck, color: "text-green-600 bg-green-50" },
  { label: "Pending Requests", value: pendingRequests, icon: Clock, color: "text-amber-600 bg-amber-50" },
  { label: "Approved Requests", value: approvedRequests, icon: CheckCircle, color: "text-violet-600 bg-violet-50" },
  { label: "Currently Enrolled", value: totalEnrolled, icon: ClipboardList, color: "text-teal-600 bg-teal-50" },
  { label: "Active Sections", value: totalSections, icon: BookOpen, color: "text-rose-600 bg-rose-50" },
];

export default function Dashboard() {
  return (
    <AppLayout>
      <div className="max-w-6xl">
        {/* Page heading */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Enrollment System</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back, ADMIN. Here's what's happening today.
          </p>
          {activeYear && (
            <div className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <div className="w-1.5 h-1.5 rounded-full bg-primary" />
              {activeYear.year} — {activeYear.semester} (Active)
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {statsCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className="shadow-sm">
                <CardContent className="p-4">
                  <div className={`w-9 h-9 rounded-lg ${stat.color} flex items-center justify-center mb-3`}>
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Module heading */}
        <div className="mb-4">
          <h2 className="text-base font-semibold text-foreground">System Modules</h2>
          <p className="text-sm text-muted-foreground">Select a module to get started</p>
        </div>

        {/* Module cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {moduleCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link key={card.title} href={card.href}>
                <Card className={`shadow-sm hover:shadow-md transition-shadow cursor-pointer border ${card.borderColor}`}>
                  <CardContent className="p-5">
                    <div className={`w-10 h-10 rounded-lg ${card.color} flex items-center justify-center mb-3`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-foreground mb-1">{card.title}</h3>
                    <p className="text-sm text-muted-foreground leading-snug">{card.description}</p>
                    <div className="mt-3 flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                      <span className="text-xs text-green-600 font-medium">Active</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
