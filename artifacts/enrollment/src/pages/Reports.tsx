import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type GradeRow = {
  grade: string;
  sections: number;
  capacity: number;
  totalStudents: number;
  enrolled: number;
};

type RequestRow = {
  status: string;
  count: number;
};

type SectionRow = {
  id: number;
  section_name: string;
  grade_level: string;
  adviser: string;
  room: string;
  enrolled: number;
  capacity: number;
};

type Summary = {
  byGrade: GradeRow[];
  requestsByStatus: RequestRow[];
  allSections: SectionRow[];
};

type Totals = {
  totalStudents: number;
  totalEnrolled: number;
  totalRequests: number;
  overallCapacity: number;
};

export default function Reports() {
  const { toast } = useToast();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [totals, setTotals] = useState<Totals | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/reports-summary").then((r) => r.json()),
      fetch("/api/dashboard-summary").then((r) => r.json()),
    ])
      .then(([s, d]) => {
        setSummary(s);
        const totalRequests = (s.requestsByStatus as RequestRow[]).reduce((a: number, r: RequestRow) => a + r.count, 0);
        const overallCapacity = (s.allSections as SectionRow[]).reduce((a: number, sec: SectionRow) => a + sec.capacity, 0);
        setTotals({
          totalStudents: d.totalStudents,
          totalEnrolled: d.totalEnrolled,
          totalRequests,
          overallCapacity,
        });
      })
      .catch(() => toast({ title: "Failed to load reports", variant: "destructive" }))
      .finally(() => setLoading(false));
  }, [toast]);

  const maxEnrolled = Math.max(...(summary?.byGrade.map((r) => r.enrolled) ?? [1]), 1);
  const maxRequests = Math.max(...(summary?.requestsByStatus.map((r) => r.count) ?? [1]), 1);

  const requestColors: Record<string, string> = {
    Pending: "bg-amber-500",
    Approved: "bg-green-500",
    Rejected: "bg-red-500",
    "For Review": "bg-blue-500",
  };

  return (
    <AppLayout>
      <div className="max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Reports & Analytics</h1>
            <p className="text-muted-foreground mt-1">Enrollment statistics and performance overview</p>
          </div>
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </Button>
        </div>

        {loading && (
          <div className="flex justify-center py-20">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        )}

        {!loading && totals && (
          <>
            {/* Summary cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { label: "Total Students", value: totals.totalStudents, color: "text-blue-600 bg-blue-50 border-blue-100" },
                { label: "Currently Enrolled", value: totals.totalEnrolled, color: "text-green-600 bg-green-50 border-green-100" },
                { label: "Total Requests", value: totals.totalRequests, color: "text-violet-600 bg-violet-50 border-violet-100" },
                { label: "Overall Capacity", value: totals.overallCapacity, color: "text-amber-600 bg-amber-50 border-amber-100" },
              ].map((s) => (
                <div key={s.label} className={`rounded-xl border p-4 ${s.color}`}>
                  <div className="text-3xl font-bold">{s.value}</div>
                  <div className="text-sm font-medium mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Enrollment by Grade bar chart */}
              <div className="bg-white rounded-xl border border-border shadow-sm p-5">
                <h2 className="text-base font-semibold text-foreground mb-4">Enrollment by Grade Level</h2>
                <div className="space-y-3">
                  {summary!.byGrade.map((row) => (
                    <div key={row.grade}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-foreground">{row.grade}</span>
                        <span className="text-sm text-muted-foreground">{row.enrolled} enrolled</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{ width: `${(row.enrolled / maxEnrolled) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Requests by Status bar chart */}
              <div className="bg-white rounded-xl border border-border shadow-sm p-5">
                <h2 className="text-base font-semibold text-foreground mb-4">Requests by Status</h2>
                <div className="space-y-3">
                  {summary!.requestsByStatus.map((row) => (
                    <div key={row.status}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-foreground">{row.status}</span>
                        <span className="text-sm text-muted-foreground">{row.count}</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${requestColors[row.status] ?? "bg-gray-400"}`}
                          style={{ width: `${(row.count / maxRequests) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Enrollment by Grade summary table */}
              <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden lg:col-span-2">
                <div className="px-5 py-3.5 border-b border-border">
                  <h2 className="text-base font-semibold text-foreground">Enrollment Summary by Grade Level</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40">
                      <tr>
                        {["Grade Level", "No. of Sections", "Capacity", "Total Students", "Enrolled", "Fill Rate"].map((h) => (
                          <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {summary!.byGrade.map((row) => {
                        const fillRate = row.capacity > 0 ? Math.round((row.enrolled / row.capacity) * 100) : 0;
                        return (
                          <tr key={row.grade} className="hover:bg-muted/20 transition-colors">
                            <td className="px-4 py-3 font-medium text-foreground">{row.grade}</td>
                            <td className="px-4 py-3 text-muted-foreground text-center">{row.sections}</td>
                            <td className="px-4 py-3 text-muted-foreground text-center">{row.capacity}</td>
                            <td className="px-4 py-3 text-muted-foreground text-center">{row.totalStudents}</td>
                            <td className="px-4 py-3 text-muted-foreground text-center">{row.enrolled}</td>
                            <td className="px-4 py-3">
                              <span className={`text-xs font-medium ${fillRate >= 90 ? "text-red-600" : fillRate >= 70 ? "text-amber-600" : "text-green-600"}`}>
                                {fillRate}%
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Section-level detail table */}
              <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden lg:col-span-2">
                <div className="px-5 py-3.5 border-b border-border">
                  <h2 className="text-base font-semibold text-foreground">Enrollment by Section</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40">
                      <tr>
                        {["Section", "Grade Level", "Adviser", "Room", "Enrolled", "Capacity", "Available", "Fill Rate"].map((h) => (
                          <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {summary!.allSections.map((section) => {
                        const fillRate = section.capacity > 0 ? Math.round((section.enrolled / section.capacity) * 100) : 0;
                        const available = section.capacity - section.enrolled;
                        return (
                          <tr key={section.id} className="hover:bg-muted/20 transition-colors">
                            <td className="px-4 py-3 font-semibold text-foreground">{section.section_name}</td>
                            <td className="px-4 py-3 text-muted-foreground">{section.grade_level}</td>
                            <td className="px-4 py-3 text-muted-foreground">{section.adviser}</td>
                            <td className="px-4 py-3 text-muted-foreground">{section.room}</td>
                            <td className="px-4 py-3 text-center font-medium text-foreground">{section.enrolled}</td>
                            <td className="px-4 py-3 text-center text-muted-foreground">{section.capacity}</td>
                            <td className="px-4 py-3 text-center text-muted-foreground">{available}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden w-16">
                                  <div
                                    className={`h-full rounded-full ${fillRate >= 95 ? "bg-red-500" : fillRate >= 80 ? "bg-amber-500" : "bg-green-500"}`}
                                    style={{ width: `${fillRate}%` }}
                                  />
                                </div>
                                <span className={`text-xs font-medium ${fillRate >= 90 ? "text-red-600" : fillRate >= 70 ? "text-amber-600" : "text-green-600"}`}>
                                  {fillRate}%
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
