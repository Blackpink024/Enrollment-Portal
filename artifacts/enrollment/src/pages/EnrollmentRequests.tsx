import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, CheckCircle, XCircle, Eye } from "lucide-react";
import { enrollmentRequests } from "@/lib/mock-data";

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, string> = {
    Pending: "bg-amber-100 text-amber-700 border-amber-200",
    Approved: "bg-green-100 text-green-700 border-green-200",
    Rejected: "bg-red-100 text-red-700 border-red-200",
    "For Review": "bg-blue-100 text-blue-700 border-blue-200",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${variants[status] ?? "bg-gray-100 text-gray-600"}`}>
      {status}
    </span>
  );
}

const statusOptions = ["All Status", "Pending", "Approved", "Rejected", "For Review"];
const gradeOptions = ["All Grades", "Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"];

export default function EnrollmentRequests() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [gradeFilter, setGradeFilter] = useState("All Grades");

  const filtered = enrollmentRequests.filter((r) => {
    const matchSearch =
      r.studentName.toLowerCase().includes(search.toLowerCase()) ||
      r.referenceNo.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All Status" || r.status === statusFilter;
    const matchGrade = gradeFilter === "All Grades" || r.gradeLevel === gradeFilter;
    return matchSearch && matchStatus && matchGrade;
  });

  const counts = {
    Pending: enrollmentRequests.filter((r) => r.status === "Pending").length,
    Approved: enrollmentRequests.filter((r) => r.status === "Approved").length,
    Rejected: enrollmentRequests.filter((r) => r.status === "Rejected").length,
    "For Review": enrollmentRequests.filter((r) => r.status === "For Review").length,
  };

  return (
    <AppLayout>
      <div className="max-w-7xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Enrollment Requests</h1>
          <p className="text-muted-foreground mt-1">Review and process incoming enrollment applications</p>
        </div>

        {/* Status summary cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {(Object.entries(counts) as [string, number][]).map(([label, count]) => {
            const styles: Record<string, string> = {
              Pending: "bg-amber-50 border-amber-100 text-amber-700",
              Approved: "bg-green-50 border-green-100 text-green-700",
              Rejected: "bg-red-50 border-red-100 text-red-700",
              "For Review": "bg-blue-50 border-blue-100 text-blue-700",
            };
            return (
              <div key={label} className={`rounded-xl border p-4 ${styles[label]}`}>
                <div className="text-2xl font-bold">{count}</div>
                <div className="text-sm font-medium mt-0.5">{label}</div>
              </div>
            );
          })}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <div className="relative flex-1 min-w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or reference number..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={gradeFilter} onValueChange={setGradeFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {gradeOptions.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border">
            <span className="text-sm font-medium text-foreground">
              {filtered.length} request{filtered.length !== 1 ? "s" : ""}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40">
                <tr>
                  {["Reference No.", "Student Name", "Grade Level", "Preferred Section", "Submitted Date", "Status", "Remarks", "Actions"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((req) => (
                  <tr key={req.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-primary font-medium">{req.referenceNo}</td>
                    <td className="px-4 py-3 font-medium text-foreground">{req.studentName}</td>
                    <td className="px-4 py-3 text-muted-foreground">{req.gradeLevel}</td>
                    <td className="px-4 py-3 text-muted-foreground">{req.preferredSection}</td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{req.submittedDate}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs max-w-36 truncate">
                      {req.remarks || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground">
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                        {req.status === "Pending" || req.status === "For Review" ? (
                          <>
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-green-600">
                              <CheckCircle className="w-3.5 h-3.5" />
                            </Button>
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-red-500">
                              <XCircle className="w-3.5 h-3.5" />
                            </Button>
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-muted-foreground text-sm">
                      No enrollment requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
