import { useState, useEffect, useCallback } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Search, Plus, Filter, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Student = {
  id: number;
  student_id: string;
  first_name: string;
  last_name: string;
  grade_level: string;
  section: string;
  status: string;
  gender: string;
  email: string | null;
  contact_number: string | null;
  date_of_birth: string | null;
  address: string | null;
  guardian_name: string | null;
};

const gradeOptions = ["All Grades", "Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"];
const statusOptions = ["All Status", "Active", "Inactive", "Pending"];
const GRADES = ["Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"];

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, string> = {
    Active: "bg-green-100 text-green-700 border-green-200",
    Inactive: "bg-gray-100 text-gray-600 border-gray-200",
    Pending: "bg-amber-100 text-amber-700 border-amber-200",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${variants[status] ?? "bg-gray-100 text-gray-600"}`}>
      {status}
    </span>
  );
}

const EMPTY_FORM = {
  firstName: "", lastName: "", gradeLevel: "Grade 7", section: "",
  gender: "Male", status: "Active", email: "", contactNumber: "",
  dateOfBirth: "", address: "", guardianName: "",
};

export default function Students() {
  const { toast } = useToast();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All Grades");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (gradeFilter !== "All Grades") params.set("grade", gradeFilter);
      if (statusFilter !== "All Status") params.set("status", statusFilter);
      const res = await fetch(`/api/students?${params}`);
      const data = await res.json();
      setStudents(data.students ?? []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [search, gradeFilter, statusFilter]);

  useEffect(() => { load(); }, [load]);

  function field(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleAdd() {
    if (!form.firstName.trim() || !form.lastName.trim() || !form.section.trim()) {
      toast({ title: "Required fields missing", description: "First name, last name, and section are required.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          gradeLevel: form.gradeLevel,
          section: form.section.trim(),
          gender: form.gender,
          status: form.status,
          email: form.email.trim() || null,
          contactNumber: form.contactNumber.trim() || null,
          dateOfBirth: form.dateOfBirth || null,
          address: form.address.trim() || null,
          guardianName: form.guardianName.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Failed to add student", description: data.error ?? "Unknown error", variant: "destructive" });
        return;
      }
      toast({ title: "Student added", description: `${form.firstName} ${form.lastName} has been registered.` });
      setAddOpen(false);
      setForm({ ...EMPTY_FORM });
      await load();
    } catch {
      toast({ title: "Network error", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppLayout>
      <div className="max-w-7xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Students</h1>
            <p className="text-muted-foreground mt-1">Manage all student records</p>
          </div>
          <Button className="gap-2" onClick={() => setAddOpen(true)}>
            <Plus className="w-4 h-4" />
            Add Student
          </Button>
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
            <SelectContent>
              {gradeOptions.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              {statusOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">
              {loading ? "Loading…" : `${students.length} student${students.length !== 1 ? "s" : ""} found`}
            </span>
            <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
              <Filter className="w-3.5 h-3.5" />
              Export
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40">
                <tr>
                  {["Student ID", "Name", "Grade Level", "Section", "Gender", "Status", "Action"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {loading && (
                  <tr><td colSpan={7} className="px-4 py-10 text-center text-muted-foreground text-sm"><Loader2 className="w-4 h-4 animate-spin mx-auto" /></td></tr>
                )}
                {!loading && students.map((student) => (
                  <tr key={student.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{student.student_id}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-foreground">{student.first_name} {student.last_name}</div>
                      <div className="text-xs text-muted-foreground">{student.email}</div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{student.grade_level}</td>
                    <td className="px-4 py-3 text-muted-foreground">{student.section}</td>
                    <td className="px-4 py-3 text-muted-foreground">{student.gender}</td>
                    <td className="px-4 py-3"><StatusBadge status={student.status} /></td>
                    <td className="px-4 py-3">
                      <Button variant="ghost" size="sm" className="text-primary text-xs h-7">View</Button>
                    </td>
                  </tr>
                ))}
                {!loading && students.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-10 text-center text-muted-foreground text-sm">No students found matching your filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Student Modal */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Student</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="space-y-1.5">
              <Label>First Name <span className="text-red-500">*</span></Label>
              <Input placeholder="e.g. Maria" value={form.firstName} onChange={(e) => field("firstName", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Last Name <span className="text-red-500">*</span></Label>
              <Input placeholder="e.g. Santos" value={form.lastName} onChange={(e) => field("lastName", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Grade Level <span className="text-red-500">*</span></Label>
              <Select value={form.gradeLevel} onValueChange={(v) => field("gradeLevel", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{GRADES.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Section <span className="text-red-500">*</span></Label>
              <Input placeholder="e.g. 11-STEM-A" value={form.section} onChange={(e) => field("section", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Gender <span className="text-red-500">*</span></Label>
              <Select value={form.gender} onValueChange={(v) => field("gender", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => field("status", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" placeholder="student@email.com" value={form.email} onChange={(e) => field("email", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Contact Number</Label>
              <Input placeholder="09XXXXXXXXX" value={form.contactNumber} onChange={(e) => field("contactNumber", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Date of Birth</Label>
              <Input type="date" value={form.dateOfBirth} onChange={(e) => field("dateOfBirth", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Guardian Name</Label>
              <Input placeholder="e.g. Jose Santos" value={form.guardianName} onChange={(e) => field("guardianName", e.target.value)} />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Address</Label>
              <Input placeholder="e.g. 123 Rizal St., Manila" value={form.address} onChange={(e) => field("address", e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={saving} className="gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Add Student
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
