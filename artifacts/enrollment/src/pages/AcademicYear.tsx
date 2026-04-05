import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Plus, Calendar, ChevronRight } from "lucide-react";
import { academicYears } from "@/lib/mock-data";

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, string> = {
    Active: "bg-green-100 text-green-700 border-green-200",
    Upcoming: "bg-blue-100 text-blue-700 border-blue-200",
    Completed: "bg-gray-100 text-gray-600 border-gray-200",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${variants[status] ?? "bg-gray-100 text-gray-600"}`}>
      {status === "Active" && <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5" />}
      {status}
    </span>
  );
}

export default function AcademicYear() {
  const activeYear = academicYears.find((y) => y.status === "Active");

  return (
    <AppLayout>
      <div className="max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Academic Year</h1>
            <p className="text-muted-foreground mt-1">Configure academic years, semesters, and enrollment periods</p>
          </div>
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            New Academic Year
          </Button>
        </div>

        {/* Current active period */}
        {activeYear && (
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-5 mb-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <div className="text-xs font-medium text-primary uppercase tracking-wide mb-0.5">Currently Active</div>
              <div className="font-semibold text-foreground text-lg">{activeYear.year} — {activeYear.semester}</div>
              <div className="text-sm text-muted-foreground">
                Classes: {activeYear.startDate} to {activeYear.endDate} &nbsp;|&nbsp;
                Enrollment: {activeYear.enrollmentStart} to {activeYear.enrollmentEnd}
              </div>
            </div>
            <StatusBadge status={activeYear.status} />
          </div>
        )}

        {/* All academic years */}
        <div className="space-y-3">
          {academicYears.map((year) => (
            <div
              key={year.id}
              className="bg-white rounded-xl border border-border shadow-sm p-5 flex items-center gap-4 hover:border-primary/30 transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                <Calendar className="w-5 h-5 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-foreground">{year.year} — {year.semester}</div>
                <div className="text-sm text-muted-foreground mt-1 flex flex-wrap gap-x-4 gap-y-0.5">
                  <span>Classes: {year.startDate} to {year.endDate}</span>
                  <span>Enrollment: {year.enrollmentStart} to {year.enrollmentEnd}</span>
                </div>
              </div>
              <StatusBadge status={year.status} />
              <Button variant="ghost" size="sm" className="shrink-0 text-muted-foreground">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>

        {/* Timeline view */}
        <div className="mt-8">
          <h2 className="text-base font-semibold text-foreground mb-4">Enrollment Timeline</h2>
          <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40">
                  <tr>
                    {["Academic Year", "Semester", "Class Start", "Class End", "Enroll Start", "Enroll End", "Status"].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {academicYears.map((year) => (
                    <tr key={year.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">{year.year}</td>
                      <td className="px-4 py-3 text-muted-foreground">{year.semester}</td>
                      <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{year.startDate}</td>
                      <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{year.endDate}</td>
                      <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{year.enrollmentStart}</td>
                      <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{year.enrollmentEnd}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={year.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
