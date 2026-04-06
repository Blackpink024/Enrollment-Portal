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
import { Search, Plus, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Section = {
  id: number;
  section_name: string;
  grade_level: string;
  adviser: string;
  room: string;
  capacity: number;
  enrolled: number;
  schedule: string | null;
  status: string;
};

const gradeOptions = ["All Grades", "Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"];
const GRADES = ["Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"];

function CapacityBar({ enrolled, capacity }: { enrolled: number; capacity: number }) {
  const pct = Math.min(100, (enrolled / capacity) * 100);
  const color = pct >= 95 ? "bg-red-500" : pct >= 80 ? "bg-amber-500" : "bg-green-500";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-muted-foreground whitespace-nowrap">{enrolled}/{capacity}</span>
    </div>
  );
}

const EMPTY = { sectionName: "", gradeLevel: "Grade 7", adviser: "", room: "", capacity: "40", schedule: "", status: "Active" };

export default function Sections() {
  const { toast } = useToast();
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All Grades");
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Section | null>(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (gradeFilter !== "All Grades") params.set("grade", gradeFilter);
      const res = await fetch(`/api/sections?${params}`);
      const data = await res.json();
      setSections(data.sections ?? []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [search, gradeFilter]);

  useEffect(() => { load(); }, [load]);

  function field(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function openEdit(s: Section) {
    setEditTarget(s);
    setForm({
      sectionName: s.section_name,
      gradeLevel: s.grade_level,
      adviser: s.adviser,
      room: s.room,
      capacity: String(s.capacity),
      schedule: s.schedule ?? "",
      status: s.status,
    });
    setEditOpen(true);
  }

  async function handleAdd() {
    if (!form.sectionName.trim() || !form.adviser.trim() || !form.room.trim()) {
      toast({ title: "Required fields missing", description: "Section name, adviser, and room are required.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/sections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sectionName: form.sectionName.trim(),
          gradeLevel: form.gradeLevel,
          adviser: form.adviser.trim(),
          room: form.room.trim(),
          capacity: parseInt(form.capacity, 10) || 40,
          schedule: form.schedule.trim() || null,
          status: form.status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Failed to add section", description: data.error ?? "Unknown error", variant: "destructive" });
        return;
      }
      toast({ title: "Section added", description: `${form.sectionName} has been created.` });
      setAddOpen(false);
      setForm({ ...EMPTY });
      await load();
    } catch {
      toast({ title: "Network error", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  async function handleEdit() {
    if (!editTarget) return;
    if (!form.sectionName.trim() || !form.adviser.trim() || !form.room.trim()) {
      toast({ title: "Required fields missing", description: "Section name, adviser, and room are required.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/sections/${editTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sectionName: form.sectionName.trim(),
          gradeLevel: form.gradeLevel,
          adviser: form.adviser.trim(),
          room: form.room.trim(),
          capacity: parseInt(form.capacity, 10) || 40,
          schedule: form.schedule.trim() || null,
          status: form.status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Failed to update section", description: data.error ?? "Unknown error", variant: "destructive" });
        return;
      }
      toast({ title: "Section updated", description: `${form.sectionName} has been updated.` });
      setEditOpen(false);
      setEditTarget(null);
      await load();
    } catch {
      toast({ title: "Network error", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  const totalCapacity = sections.reduce((a, s) => a + s.capacity, 0);
  const totalEnrolled = sections.reduce((a, s) => a + s.enrolled, 0);
  const available = totalCapacity - totalEnrolled;

  return (
    <AppLayout>
      <div className="max-w-7xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Sections / Classes</h1>
            <p className="text-muted-foreground mt-1">Manage class sections, advisers, and capacity</p>
          </div>
          <Button className="gap-2" onClick={() => { setForm({ ...EMPTY }); setAddOpen(true); }}>
            <Plus className="w-4 h-4" />
            Add Section
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
            <div className="text-2xl font-bold text-blue-700">{sections.length}</div>
            <div className="text-sm text-blue-700 font-medium mt-0.5">Total Sections</div>
          </div>
          <div className="rounded-xl border border-green-100 bg-green-50 p-4">
            <div className="text-2xl font-bold text-green-700">{totalEnrolled}</div>
            <div className="text-sm text-green-700 font-medium mt-0.5">Total Enrolled</div>
          </div>
          <div className="rounded-xl border border-amber-100 bg-amber-50 p-4">
            <div className="text-2xl font-bold text-amber-700">{available}</div>
            <div className="text-sm text-amber-700 font-medium mt-0.5">Available Slots</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 mb-5">
          <div className="relative flex-1 min-w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by section, adviser, or room..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={gradeFilter} onValueChange={setGradeFilter}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>{gradeOptions.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
          </Select>
        </div>

        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border">
            <span className="text-sm font-medium text-foreground">
              {loading ? "Loading…" : `${sections.length} section${sections.length !== 1 ? "s" : ""}`}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40">
                <tr>
                  {["Section", "Grade Level", "Adviser", "Room", "Schedule", "Capacity", "Status", "Actions"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {loading && (
                  <tr><td colSpan={8} className="px-4 py-10 text-center text-muted-foreground text-sm"><Loader2 className="w-4 h-4 animate-spin mx-auto" /></td></tr>
                )}
                {!loading && sections.map((section) => (
                  <tr key={section.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3 font-semibold text-foreground">{section.section_name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{section.grade_level}</td>
                    <td className="px-4 py-3 text-muted-foreground">{section.adviser}</td>
                    <td className="px-4 py-3 text-muted-foreground">{section.room}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{section.schedule ?? "—"}</td>
                    <td className="px-4 py-3 w-44">
                      <CapacityBar enrolled={section.enrolled} capacity={section.capacity} />
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${section.status === "Active" ? "bg-green-100 text-green-700 border-green-200" : "bg-gray-100 text-gray-600 border-gray-200"}`}>
                        {section.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Button variant="ghost" size="sm" className="text-primary text-xs h-7" onClick={() => openEdit(section)}>
                        Edit
                      </Button>
                    </td>
                  </tr>
                ))}
                {!loading && sections.length === 0 && (
                  <tr><td colSpan={8} className="px-4 py-10 text-center text-muted-foreground text-sm">No sections found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Section Form Modal (shared for add + edit) */}
      {[
        { open: addOpen, onOpenChange: setAddOpen, title: "Add New Section", onSubmit: handleAdd, label: "Add Section" },
        { open: editOpen, onOpenChange: (v: boolean) => { setEditOpen(v); if (!v) setEditTarget(null); }, title: "Edit Section", onSubmit: handleEdit, label: "Save Changes" },
      ].map(({ open, onOpenChange, title, onSubmit, label }) => (
        <Dialog key={title} open={open} onOpenChange={onOpenChange}>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
            <div className="grid grid-cols-2 gap-4 py-2">
              <div className="col-span-2 space-y-1.5">
                <Label>Section Name <span className="text-red-500">*</span></Label>
                <Input placeholder="e.g. 11-STEM-A" value={form.sectionName} onChange={(e) => field("sectionName", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Grade Level <span className="text-red-500">*</span></Label>
                <Select value={form.gradeLevel} onValueChange={(v) => field("gradeLevel", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{GRADES.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(v) => field("status", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Adviser <span className="text-red-500">*</span></Label>
                <Input placeholder="e.g. Mrs. Santos" value={form.adviser} onChange={(e) => field("adviser", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Room <span className="text-red-500">*</span></Label>
                <Input placeholder="e.g. Room 101" value={form.room} onChange={(e) => field("room", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Capacity</Label>
                <Input type="number" min={1} placeholder="40" value={form.capacity} onChange={(e) => field("capacity", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Schedule</Label>
                <Input placeholder="e.g. Mon-Fri 7:00AM-3:00PM" value={form.schedule} onChange={(e) => field("schedule", e.target.value)} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button onClick={onSubmit} disabled={saving} className="gap-2">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {label}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ))}
    </AppLayout>
  );
}
