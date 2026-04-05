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
import { Search, Plus } from "lucide-react";
import { sections } from "@/lib/mock-data";

const gradeOptions = ["All Grades", "Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"];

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

export default function Sections() {
  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All Grades");

  const filtered = sections.filter((s) => {
    const matchSearch =
      s.sectionName.toLowerCase().includes(search.toLowerCase()) ||
      s.adviser.toLowerCase().includes(search.toLowerCase()) ||
      s.room.toLowerCase().includes(search.toLowerCase());
    const matchGrade = gradeFilter === "All Grades" || s.gradeLevel === gradeFilter;
    return matchSearch && matchGrade;
  });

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
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Add Section
          </Button>
        </div>

        {/* Stats */}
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

        {/* Filters */}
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
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {gradeOptions.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border">
            <span className="text-sm font-medium text-foreground">
              {filtered.length} section{filtered.length !== 1 ? "s" : ""}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40">
                <tr>
                  {["Section", "Grade Level", "Adviser", "Room", "Schedule", "Capacity", "Status", "Actions"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((section) => (
                  <tr key={section.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3 font-semibold text-foreground">{section.sectionName}</td>
                    <td className="px-4 py-3 text-muted-foreground">{section.gradeLevel}</td>
                    <td className="px-4 py-3 text-muted-foreground">{section.adviser}</td>
                    <td className="px-4 py-3 text-muted-foreground">{section.room}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{section.schedule}</td>
                    <td className="px-4 py-3 w-44">
                      <CapacityBar enrolled={section.enrolled} capacity={section.capacity} />
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${section.status === "Active" ? "bg-green-100 text-green-700 border-green-200" : "bg-gray-100 text-gray-600 border-gray-200"}`}>
                        {section.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Button variant="ghost" size="sm" className="text-primary text-xs h-7">
                        Edit
                      </Button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-muted-foreground text-sm">
                      No sections found.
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
