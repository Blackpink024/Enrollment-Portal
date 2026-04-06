import { useState, useEffect, useCallback } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Plus, Calendar, ChevronRight, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type AcademicYear = {
  id: number;
  year: string;
  semester: string;
  start_date: string | null;
  end_date: string | null;
  enrollment_start: string | null;
  enrollment_end: string | null;
  status: string;
};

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

const EMPTY = { year: "", semester: "1st Semester", startDate: "", endDate: "", enrollmentStart: "", enrollmentEnd: "", status: "Upcoming" };
const SEMESTERS = ["1st Semester", "2nd Semester", "Summer"];

export default function AcademicYear() {
  const { toast } = useToast();
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/academic-years");
      const data = await res.json();
      setAcademicYears(data.academicYears ?? []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function field(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleAdd() {
    if (!form.year.trim() || !form.semester) {
      toast({ title: "Required fields missing", description: "Year and semester are required.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/academic-years", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          year: form.year.trim(),
          semester: form.semester,
          startDate: form.startDate || null,
          endDate: form.endDate || null,
          enrollmentStart: form.enrollmentStart || null,
          enrollmentEnd: form.enrollmentEnd || null,
          status: form.status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Failed to add academic year", description: data.error ?? "Unknown error", variant: "destructive" });
        return;
      }
      toast({ title: "Academic year added", description: `${form.year} — ${form.semester} has been created.` });
      setAddOpen(false);
      setForm({ ...EMPTY });
      await load();
    } catch {
      toast({ title: "Network error", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  const activeYear = academicYears.find((y) => y.status === "Active");

  return (
    <AppLayout>
      <div className="max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Academic Year</h1>
            <p className="text-muted-foreground mt-1">Configure academic years, semesters, and enrollment periods</p>
          </div>
          <Button className="gap-2" onClick={() => { setForm({ ...EMPTY }); setAddOpen(true); }}>
            <Plus className="w-4 h-4" />
            New Academic Year
          </Button>
        </div>

        {loading && (
          <div className="flex justify-center py-16"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
        )}

        {!loading && activeYear && (
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-5 mb-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <div className="text-xs font-medium text-primary uppercase tracking-wide mb-0.5">Currently Active</div>
              <div className="font-semibold text-foreground text-lg">{activeYear.year} — {activeYear.semester}</div>
              <div className="text-sm text-muted-foreground">
                Classes: {activeYear.start_date ?? "—"} to {activeYear.end_date ?? "—"} &nbsp;|&nbsp;
                Enrollment: {activeYear.enrollment_start ?? "—"} to {activeYear.enrollment_end ?? "—"}
              </div>
            </div>
            <StatusBadge status={activeYear.status} />
          </div>
        )}

        {!loading && (
          <div className="space-y-3">
            {academicYears.map((year) => (
              <div key={year.id} className="bg-white rounded-xl border border-border shadow-sm p-5 flex items-center gap-4 hover:border-primary/30 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-foreground">{year.year} — {year.semester}</div>
                  <div className="text-sm text-muted-foreground mt-1 flex flex-wrap gap-x-4 gap-y-0.5">
                    <span>Classes: {year.start_date ?? "—"} to {year.end_date ?? "—"}</span>
                    <span>Enrollment: {year.enrollment_start ?? "—"} to {year.enrollment_end ?? "—"}</span>
                  </div>
                </div>
                <StatusBadge status={year.status} />
                <Button variant="ghost" size="sm" className="shrink-0 text-muted-foreground">
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            ))}
            {academicYears.length === 0 && (
              <p className="text-center text-muted-foreground text-sm py-10">No academic years yet. Click "New Academic Year" to add one.</p>
            )}
          </div>
        )}

        {!loading && academicYears.length > 0 && (
          <div className="mt-8">
            <h2 className="text-base font-semibold text-foreground mb-4">Enrollment Timeline</h2>
            <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/40">
                    <tr>
                      {["Academic Year", "Semester", "Class Start", "Class End", "Enroll Start", "Enroll End", "Status"].map((h) => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {academicYears.map((year) => (
                      <tr key={year.id} className="hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-3 font-medium text-foreground">{year.year}</td>
                        <td className="px-4 py-3 text-muted-foreground">{year.semester}</td>
                        <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{year.start_date ?? "—"}</td>
                        <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{year.end_date ?? "—"}</td>
                        <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{year.enrollment_start ?? "—"}</td>
                        <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{year.enrollment_end ?? "—"}</td>
                        <td className="px-4 py-3"><StatusBadge status={year.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* New Academic Year Modal */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>New Academic Year</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="space-y-1.5">
              <Label>Year <span className="text-red-500">*</span></Label>
              <Input placeholder="e.g. 2025-2026" value={form.year} onChange={(e) => field("year", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Semester <span className="text-red-500">*</span></Label>
              <Select value={form.semester} onValueChange={(v) => field("semester", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{SEMESTERS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => field("status", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Upcoming">Upcoming</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Class Start Date</Label>
              <Input type="date" value={form.startDate} onChange={(e) => field("startDate", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Class End Date</Label>
              <Input type="date" value={form.endDate} onChange={(e) => field("endDate", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Enrollment Start</Label>
              <Input type="date" value={form.enrollmentStart} onChange={(e) => field("enrollmentStart", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Enrollment End</Label>
              <Input type="date" value={form.enrollmentEnd} onChange={(e) => field("enrollmentEnd", e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={saving} className="gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Academic Year
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
