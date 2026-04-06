import { useState, useEffect, useCallback } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Search, Download, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type EnrolledStudent = {
  id: number;
  student_id: string;
  student_name: string;
  grade_level: string;
  section: string;
  enrolled_date: string | null;
  academic_year: string;
  semester: string;
  status: string;
};

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, string> = {
    Enrolled: "bg-green-100 text-green-700 border-green-200",
    Dropped: "bg-red-100 text-red-700 border-red-200",
    Transferred: "bg-amber-100 text-amber-700 border-amber-200",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${variants[status] ?? "bg-gray-100 text-gray-600"}`}>
      {status}
    </span>
  );
}

const gradeOptions = ["All Grades", "Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"];
const statusOptions = ["All Status", "Enrolled", "Dropped", "Transferred"];
const semesterOptions = ["All Semesters", "1st Semester", "2nd Semester"];

export default function EnrolledStudents() {
  const { toast } = useToast();
  const [records, setRecords] = useState<EnrolledStudent[]>([]);
  const [allRecords, setAllRecords] = useState<EnrolledStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All Grades");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [semFilter, setSemFilter] = useState("All Semesters");

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (gradeFilter !== "All Grades") params.set("grade", gradeFilter);
      if (statusFilter !== "All Status") params.set("status", statusFilter);
      if (semFilter !== "All Semesters") params.set("semester", semFilter);
      const res = await fetch(`/api/enrolled-students?${params}`);
      const data = await res.json();
      setRecords(data.enrolledStudents ?? []);
    } catch {
      toast({ title: "Failed to load enrolled students", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [search, gradeFilter, statusFilter, semFilter, toast]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    fetch("/api/enrolled-students")
      .then((r) => r.json())
      .then((d) => setAllRecords(d.enrolledStudents ?? []))
      .catch(() => {});
  }, []);

  const totalEnrolled = allRecords.filter((e) => e.status === "Enrolled").length;
  const totalDropped = allRecords.filter((e) => e.status === "Dropped").length;
  const totalTransferred = allRecords.filter((e) => e.status === "Transferred").length;

  return (
    <AppLayout>
      <div className="max-w-7xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Enrolled Students</h1>
            <p className="text-muted-foreground mt-1">View and manage currently enrolled students</p>
          </div>
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Export List
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="rounded-xl border border-green-100 bg-green-50 p-4">
            <div className="text-2xl font-bold text-green-700">{totalEnrolled}</div>
            <div className="text-sm text-green-700 font-medium mt-0.5">Enrolled</div>
          </div>
          <div className="rounded-xl border border-red-100 bg-red-50 p-4">
            <div className="text-2xl font-bold text-red-700">{totalDropped}</div>
            <div className="text-sm text-red-700 font-medium mt-0.5">Dropped</div>
          </div>
          <div className="rounded-xl border border-amber-100 bg-amber-50 p-4">
            <div className="text-2xl font-bold text-amber-700">{totalTransferred}</div>
            <div className="text-sm text-amber-700 font-medium mt-0.5">Transferred</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 mb-5">
          <div className="relative flex-1 min-w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, ID, or section..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={gradeFilter} onValueChange={setGradeFilter}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>{gradeOptions.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={semFilter} onValueChange={setSemFilter}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>{semesterOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>{statusOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </div>

        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border">
            <span className="text-sm font-medium text-foreground">
              {loading ? "Loading…" : `${records.length} record${records.length !== 1 ? "s" : ""}`}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40">
                <tr>
                  {["Student ID", "Name", "Grade Level", "Section", "Academic Year", "Semester", "Enrolled Date", "Status"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {loading && (
                  <tr><td colSpan={8} className="px-4 py-10 text-center"><Loader2 className="w-4 h-4 animate-spin mx-auto text-muted-foreground" /></td></tr>
                )}
                {!loading && records.map((e) => (
                  <tr key={e.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{e.student_id}</td>
                    <td className="px-4 py-3 font-medium text-foreground">{e.student_name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{e.grade_level}</td>
                    <td className="px-4 py-3 text-muted-foreground">{e.section}</td>
                    <td className="px-4 py-3 text-muted-foreground">{e.academic_year}</td>
                    <td className="px-4 py-3 text-muted-foreground">{e.semester}</td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{e.enrolled_date ?? "—"}</td>
                    <td className="px-4 py-3"><StatusBadge status={e.status} /></td>
                  </tr>
                ))}
                {!loading && records.length === 0 && (
                  <tr><td colSpan={8} className="px-4 py-10 text-center text-muted-foreground text-sm">No enrolled students found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
