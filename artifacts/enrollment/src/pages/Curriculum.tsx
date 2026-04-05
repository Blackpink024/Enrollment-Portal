import { useEffect, useState, useCallback } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { BookOpenText, Layers, Download, Upload, Loader2, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Program = { id: number; code: string; name: string; college: string | null; years: number | null };
type Subject = { id: number; code: string; name: string };
type CurriculumEntry = { id: number; programId: number | null; subjectId: number | null; yearLevel: number | null; semester: number | null };

export default function Curriculum() {
  const { toast } = useToast();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [entries, setEntries] = useState<CurriculumEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPulling, setIsPulling] = useState(false);
  const [isPushing, setIsPushing] = useState(false);

  const loadCurriculum = useCallback(() => {
    setLoading(true);
    setError(null);
    fetch("/api/integrations/curriculum")
      .then((r) => r.json())
      .then((d) => {
        setPrograms(d.programs ?? []);
        setSubjects(d.subjects ?? []);
        setEntries(d.curriculumEntries ?? []);
      })
      .catch(() => setError("Failed to load curriculum data from the API."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { loadCurriculum(); }, [loadCurriculum]);

  async function handlePull() {
    setIsPulling(true);
    try {
      const res = await fetch("/api/integrations/curriculum/pull", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Pull failed", description: data.error ?? "Unknown error", variant: "destructive" });
        return;
      }
      toast({
        title: "Curriculum refreshed",
        description: `${data.programs} programs · ${data.subjects} subjects · ${data.curriculumEntries} entries`,
      });
      loadCurriculum();
    } catch {
      toast({ title: "Network error", description: "Could not reach the API server", variant: "destructive" });
    } finally {
      setIsPulling(false);
    }
  }

  async function handlePush() {
    setIsPushing(true);
    try {
      const res = await fetch("/api/integrations/enrollment-data/push", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Push failed", description: data.error ?? "Unknown error", variant: "destructive" });
        return;
      }
      toast({
        title: "Enrollment data ready",
        description: `${data.sent} enrollment records are available for the CMS to read.`,
      });
    } catch {
      toast({ title: "Network error", description: "Could not reach the API server", variant: "destructive" });
    } finally {
      setIsPushing(false);
    }
  }

  const isEmpty = !loading && programs.length === 0 && subjects.length === 0;

  return (
    <AppLayout>
      <div className="max-w-6xl">
        {/* Header */}
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Curriculum Data</h1>
            <p className="text-muted-foreground mt-1">
              Programs and subjects received from the Curriculum Management System
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button variant="outline" onClick={handlePull} disabled={isPulling} className="gap-2">
              {isPulling ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Pull
            </Button>
            <Button onClick={handlePush} disabled={isPushing} className="gap-2">
              {isPushing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              Push
            </Button>
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        )}

        {error && !loading && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-5 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-red-700">Error loading curriculum data</p>
              <p className="text-xs text-red-600 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {isEmpty && !error && (
          <div className="bg-white rounded-xl border border-border shadow-sm p-10 text-center">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <BookOpenText className="w-6 h-6 text-muted-foreground" />
            </div>
            <h2 className="text-base font-semibold text-foreground mb-1">No curriculum data yet</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Curriculum data will appear here once the CMS pushes it, or click Pull to refresh.
            </p>
            <Button variant="outline" onClick={handlePull} disabled={isPulling} className="gap-2">
              {isPulling ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Pull Now
            </Button>
          </div>
        )}

        {!loading && !error && !isEmpty && (
          <div className="space-y-6">
            {/* Programs */}
            <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
              <div className="px-5 py-3.5 border-b border-border flex items-center gap-2">
                <Layers className="w-4 h-4 text-primary" />
                <h2 className="text-base font-semibold text-foreground">Programs</h2>
                <span className="ml-auto text-xs text-muted-foreground">{programs.length} record{programs.length !== 1 ? "s" : ""}</span>
              </div>
              {programs.length === 0 ? (
                <div className="px-5 py-8 text-center text-sm text-muted-foreground">No programs received yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40">
                      <tr>
                        {["ID", "Code", "Program Name", "College", "Duration"].map((h) => (
                          <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {programs.map((p) => (
                        <tr key={p.id} className="hover:bg-muted/20 transition-colors">
                          <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{p.id}</td>
                          <td className="px-4 py-3 font-semibold text-foreground">{p.code}</td>
                          <td className="px-4 py-3 text-foreground">{p.name}</td>
                          <td className="px-4 py-3 text-muted-foreground">{p.college ?? "—"}</td>
                          <td className="px-4 py-3 text-muted-foreground">{p.years ? `${p.years} yr${p.years > 1 ? "s" : ""}` : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Subjects */}
            <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
              <div className="px-5 py-3.5 border-b border-border flex items-center gap-2">
                <BookOpenText className="w-4 h-4 text-primary" />
                <h2 className="text-base font-semibold text-foreground">Subjects</h2>
                <span className="ml-auto text-xs text-muted-foreground">{subjects.length} record{subjects.length !== 1 ? "s" : ""}</span>
              </div>
              {subjects.length === 0 ? (
                <div className="px-5 py-8 text-center text-sm text-muted-foreground">No subjects received yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40">
                      <tr>
                        {["ID", "Code", "Subject Name"].map((h) => (
                          <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {subjects.map((s) => (
                        <tr key={s.id} className="hover:bg-muted/20 transition-colors">
                          <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{s.id}</td>
                          <td className="px-4 py-3 font-semibold text-foreground">{s.code}</td>
                          <td className="px-4 py-3 text-foreground">{s.name}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Curriculum Entries */}
            {entries.length > 0 && (
              <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
                <div className="px-5 py-3.5 border-b border-border flex items-center gap-2">
                  <Layers className="w-4 h-4 text-primary" />
                  <h2 className="text-base font-semibold text-foreground">Curriculum Entries</h2>
                  <span className="ml-auto text-xs text-muted-foreground">{entries.length} record{entries.length !== 1 ? "s" : ""}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40">
                      <tr>
                        {["ID", "Program", "Subject", "Year Level", "Semester"].map((h) => (
                          <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {entries.map((e) => {
                        const prog = programs.find((p) => p.id === e.programId);
                        const subj = subjects.find((s) => s.id === e.subjectId);
                        return (
                          <tr key={e.id} className="hover:bg-muted/20 transition-colors">
                            <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{e.id}</td>
                            <td className="px-4 py-3 text-foreground">{prog ? `${prog.code} — ${prog.name}` : (e.programId ?? "—")}</td>
                            <td className="px-4 py-3 text-foreground">{subj ? `${subj.code} — ${subj.name}` : (e.subjectId ?? "—")}</td>
                            <td className="px-4 py-3 text-muted-foreground">{e.yearLevel ? `Year ${e.yearLevel}` : "—"}</td>
                            <td className="px-4 py-3 text-muted-foreground">{e.semester ? `Semester ${e.semester}` : "—"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
