import { useState, useEffect, useCallback } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Search, CheckCircle, XCircle, Eye, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type EnrollmentRequest = {
  id: number;
  reference_no: string;
  student_name: string;
  grade_level: string;
  preferred_section: string | null;
  submitted_date: string | null;
  status: string;
  remarks: string | null;
};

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
  const { toast } = useToast();
  const [requests, setRequests] = useState<EnrollmentRequest[]>([]);
  const [allRequests, setAllRequests] = useState<EnrollmentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [gradeFilter, setGradeFilter] = useState("All Grades");
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [viewTarget, setViewTarget] = useState<EnrollmentRequest | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const res = await fetch("/api/enrollment-requests");
      const data = await res.json();
      setAllRequests(data.requests ?? []);
    } catch {
      // ignore
    }
  }, []);

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (gradeFilter !== "All Grades") params.set("grade", gradeFilter);
      if (statusFilter !== "All Status") params.set("status", statusFilter);
      const res = await fetch(`/api/enrollment-requests?${params}`);
      const data = await res.json();
      setRequests(data.requests ?? []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [search, gradeFilter, statusFilter]);

  useEffect(() => { loadAll(); }, [loadAll]);
  useEffect(() => { load(); }, [load]);

  async function updateStatus(id: number, status: "Approved" | "Rejected") {
    setActionLoading(id);
    try {
      const res = await fetch(`/api/enrollment-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: `Failed to ${status.toLowerCase()} request`, description: data.error ?? "Unknown error", variant: "destructive" });
        return;
      }
      toast({ title: `Request ${status.toLowerCase()}`, description: `The enrollment request has been ${status.toLowerCase()}.` });
      await Promise.all([load(), loadAll()]);
    } catch {
      toast({ title: "Network error", variant: "destructive" });
    } finally {
      setActionLoading(null);
    }
  }

  const counts = {
    Pending: allRequests.filter((r) => r.status === "Pending").length,
    Approved: allRequests.filter((r) => r.status === "Approved").length,
    Rejected: allRequests.filter((r) => r.status === "Rejected").length,
    "For Review": allRequests.filter((r) => r.status === "For Review").length,
  };

  return (
    <AppLayout>
      <div className="max-w-7xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Enrollment Requests</h1>
          <p className="text-muted-foreground mt-1">Review and process incoming enrollment applications</p>
        </div>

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
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>{gradeOptions.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>{statusOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </div>

        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border">
            <span className="text-sm font-medium text-foreground">
              {loading ? "Loading…" : `${requests.length} request${requests.length !== 1 ? "s" : ""}`}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40">
                <tr>
                  {["Reference No.", "Student Name", "Grade Level", "Preferred Section", "Submitted Date", "Status", "Remarks", "Actions"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {loading && (
                  <tr><td colSpan={8} className="px-4 py-10 text-center text-muted-foreground text-sm"><Loader2 className="w-4 h-4 animate-spin mx-auto" /></td></tr>
                )}
                {!loading && requests.map((req) => (
                  <tr key={req.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-primary font-medium">{req.reference_no}</td>
                    <td className="px-4 py-3 font-medium text-foreground">{req.student_name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{req.grade_level}</td>
                    <td className="px-4 py-3 text-muted-foreground">{req.preferred_section ?? "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{req.submitted_date ?? "—"}</td>
                    <td className="px-4 py-3"><StatusBadge status={req.status} /></td>
                    <td className="px-4 py-3 text-muted-foreground text-xs max-w-36 truncate">{req.remarks || "—"}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground"
                          onClick={() => setViewTarget(req)}
                          title="View details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                        {(req.status === "Pending" || req.status === "For Review") && (
                          <>
                            <Button
                              variant="ghost" size="sm" className="h-7 w-7 p-0 text-green-600"
                              disabled={actionLoading === req.id}
                              onClick={() => updateStatus(req.id, "Approved")}
                              title="Approve"
                            >
                              {actionLoading === req.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
                            </Button>
                            <Button
                              variant="ghost" size="sm" className="h-7 w-7 p-0 text-red-500"
                              disabled={actionLoading === req.id}
                              onClick={() => updateStatus(req.id, "Rejected")}
                              title="Reject"
                            >
                              {actionLoading === req.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {!loading && requests.length === 0 && (
                  <tr><td colSpan={8} className="px-4 py-10 text-center text-muted-foreground text-sm">No enrollment requests found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* View Details Modal */}
      <Dialog open={!!viewTarget} onOpenChange={(v) => { if (!v) setViewTarget(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Enrollment Request Details</DialogTitle>
          </DialogHeader>
          {viewTarget && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Reference No.</span>
                <span className="font-mono font-medium text-primary">{viewTarget.reference_no}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Student Name</span>
                <span className="font-medium">{viewTarget.student_name}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Grade Level</span>
                <span>{viewTarget.grade_level}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Preferred Section</span>
                <span>{viewTarget.preferred_section ?? "—"}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Submitted Date</span>
                <span>{viewTarget.submitted_date ?? "—"}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={viewTarget.status} />
              </div>
              <div className="py-2">
                <span className="text-muted-foreground block mb-1">Remarks</span>
                <p className="text-foreground">{viewTarget.remarks || "No remarks"}</p>
              </div>
              {(viewTarget.status === "Pending" || viewTarget.status === "For Review") && (
                <div className="flex gap-2 pt-2">
                  <Button
                    className="flex-1 gap-1.5 bg-green-600 hover:bg-green-700"
                    disabled={actionLoading === viewTarget.id}
                    onClick={async () => { await updateStatus(viewTarget.id, "Approved"); setViewTarget(null); }}
                  >
                    <CheckCircle className="w-4 h-4" /> Approve
                  </Button>
                  <Button
                    variant="destructive" className="flex-1 gap-1.5"
                    disabled={actionLoading === viewTarget.id}
                    onClick={async () => { await updateStatus(viewTarget.id, "Rejected"); setViewTarget(null); }}
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
