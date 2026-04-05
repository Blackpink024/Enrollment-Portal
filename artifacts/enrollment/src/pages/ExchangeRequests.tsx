import { useEffect, useState, useCallback } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Check,
  X,
  RefreshCw,
  Loader2,
  Clock,
  CircleCheck,
  CircleX,
  Send,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";

type ExchangeRequest = {
  id: number;
  direction: "incoming" | "outgoing";
  request_type: string;
  system_name: string;
  callback_url: string | null;
  origin_request_id: number | null;
  status: "pending" | "approved" | "rejected";
  message: string | null;
  requested_at: string | null;
  resolved_at: string | null;
  created_at: string;
};

const REQUEST_TYPE_LABELS: Record<string, string> = {
  send_curriculum: "Send Curriculum",
  pull_enrollment: "Pull Enrollment",
  send_enrollment: "Send Enrollment",
  pull_schedules: "Pull Schedules",
};

const REQUEST_TYPE_DESCRIPTIONS: Record<string, string> = {
  send_curriculum: "CMS wants to push curriculum data to us",
  pull_enrollment: "CMS wants to pull our enrollment data",
  send_enrollment: "We send our enrollment data to the CMS",
  pull_schedules: "We pull schedule data from the CMS",
};

function StatusBadge({ status }: { status: string }) {
  if (status === "pending") return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
      <Clock className="w-3 h-3" /> Pending
    </span>
  );
  if (status === "approved") return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
      <CircleCheck className="w-3 h-3" /> Approved
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
      <CircleX className="w-3 h-3" /> Rejected
    </span>
  );
}

function formatTime(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-US", {
    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

export default function ExchangeRequests() {
  const { toast } = useToast();
  const [requests, setRequests] = useState<ExchangeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"incoming" | "outgoing" | "new">("incoming");
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [retryLoading, setRetryLoading] = useState<number | null>(null);
  const [newType, setNewType] = useState<"send_enrollment" | "pull_schedules">("send_enrollment");
  const [isCreating, setIsCreating] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/integrations/exchange-requests");
      const data = await res.json();
      setRequests(data.requests ?? []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, [load]);

  const incoming = requests.filter((r) => r.direction === "incoming");
  const outgoing = requests.filter((r) => r.direction === "outgoing");
  const pendingCount = incoming.filter((r) => r.status === "pending").length;

  async function approve(id: number) {
    setActionLoading(id);
    try {
      const res = await fetch(`/api/integrations/exchange-requests/${id}/approve`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Approve failed", description: data.error ?? "Unknown error", variant: "destructive" });
        return;
      }
      toast({ title: "Request approved", description: "Status callback sent to CMS." });
      await load();
    } catch {
      toast({ title: "Network error", variant: "destructive" });
    } finally {
      setActionLoading(null);
    }
  }

  async function reject(id: number) {
    setActionLoading(id);
    try {
      const res = await fetch(`/api/integrations/exchange-requests/${id}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: "Rejected by admin" }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Reject failed", description: data.error ?? "Unknown error", variant: "destructive" });
        return;
      }
      toast({ title: "Request rejected", description: "Status callback sent to CMS." });
      await load();
    } catch {
      toast({ title: "Network error", variant: "destructive" });
    } finally {
      setActionLoading(null);
    }
  }

  async function retryNotify(id: number) {
    setRetryLoading(id);
    try {
      const res = await fetch(`/api/integrations/exchange-requests/${id}/retry-notify`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Retry failed", description: data.error ?? "Unknown error", variant: "destructive" });
        return;
      }
      if (data.notified) {
        toast({ title: "CMS notified", description: "The CMS has received the request and is pending approval." });
      } else {
        toast({ title: "CMS still unreachable", description: data.notifyError ?? "Notification failed. Try again later.", variant: "destructive" });
      }
      await load();
    } catch {
      toast({ title: "Network error", variant: "destructive" });
    } finally {
      setRetryLoading(null);
    }
  }

  async function createOutgoing() {
    setIsCreating(true);
    try {
      const res = await fetch("/api/integrations/exchange-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestType: newType }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Failed to create request", description: data.error ?? "Unknown error", variant: "destructive" });
        return;
      }
      if (data.notified === false) {
        toast({
          title: "Request saved — CMS not notified yet",
          description: "The request is pending. Use the Retry button to notify the CMS when it's available.",
        });
      } else {
        toast({ title: "Request sent to CMS", description: "Waiting for CMS admin to approve." });
      }
      setTab("outgoing");
      await load();
    } catch {
      toast({ title: "Network error", variant: "destructive" });
    } finally {
      setIsCreating(false);
    }
  }

  const tabs = [
    { key: "incoming" as const, label: "Incoming", count: pendingCount },
    { key: "outgoing" as const, label: "Outgoing", count: null },
    { key: "new" as const, label: "New Request", count: null },
  ];

  return (
    <AppLayout>
      <div className="max-w-5xl">
        {/* Header */}
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Exchange Requests</h1>
            <p className="text-muted-foreground mt-1">
              Review and manage data exchange requests with the Curriculum Management System.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={load} className="gap-2 shrink-0">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-0 border-b border-border mb-5">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px flex items-center gap-2 ${
                tab === t.key
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
              {t.count != null && t.count > 0 && (
                <span className="bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {loading && (
          <div className="flex justify-center py-16">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        )}

        {/* Incoming tab */}
        {!loading && tab === "incoming" && (
          <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border flex items-center gap-2">
              <ArrowDownToLine className="w-4 h-4 text-primary" />
              <h2 className="text-base font-semibold">Incoming Requests</h2>
              <span className="ml-auto text-xs text-muted-foreground">{incoming.length} total</span>
            </div>
            {incoming.length === 0 ? (
              <div className="px-5 py-12 text-center text-sm text-muted-foreground">
                No incoming requests yet. The CMS will send requests here when it wants to exchange data.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {incoming.map((r) => (
                  <div key={r.id} className="px-5 py-4 flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-semibold text-foreground">
                          {REQUEST_TYPE_LABELS[r.request_type] ?? r.request_type}
                        </span>
                        <StatusBadge status={r.status} />
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {REQUEST_TYPE_DESCRIPTIONS[r.request_type]} · From: <span className="font-medium">{r.system_name}</span>
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        Received {formatTime(r.created_at)}
                        {r.resolved_at && ` · Resolved ${formatTime(r.resolved_at)}`}
                        {r.message && <span className="text-red-600"> · {r.message}</span>}
                      </div>
                    </div>
                    {r.status === "pending" && (
                      <div className="flex gap-2 shrink-0">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => reject(r.id)}
                          disabled={actionLoading === r.id}
                          className="gap-1.5 text-red-600 border-red-200 hover:bg-red-50"
                        >
                          {actionLoading === r.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <X className="w-3.5 h-3.5" />}
                          Reject
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => approve(r.id)}
                          disabled={actionLoading === r.id}
                          className="gap-1.5"
                        >
                          {actionLoading === r.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                          Approve
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Outgoing tab */}
        {!loading && tab === "outgoing" && (
          <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border flex items-center gap-2">
              <ArrowUpFromLine className="w-4 h-4 text-primary" />
              <h2 className="text-base font-semibold">Outgoing Requests</h2>
              <span className="ml-auto text-xs text-muted-foreground">{outgoing.length} total</span>
            </div>
            {outgoing.length === 0 ? (
              <div className="px-5 py-12 text-center text-sm text-muted-foreground">
                No outgoing requests yet. Use the "New Request" tab to initiate an exchange.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {outgoing.map((r) => {
                  const unnotified = r.status === "pending" && r.message !== null;
                  return (
                    <div key={r.id} className="px-5 py-4 flex items-start gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center flex-wrap gap-2 mb-0.5">
                          <span className="text-sm font-semibold text-foreground">
                            {REQUEST_TYPE_LABELS[r.request_type] ?? r.request_type}
                          </span>
                          <StatusBadge status={r.status} />
                          {unnotified && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                              <AlertTriangle className="w-3 h-3" /> CMS not notified
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {REQUEST_TYPE_DESCRIPTIONS[r.request_type]} · Request ID: <span className="font-mono">{r.id}</span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          Sent {formatTime(r.created_at)}
                          {r.resolved_at && ` · Resolved ${formatTime(r.resolved_at)}`}
                          {unnotified && r.message && (
                            <span className="text-amber-600"> · {r.message}</span>
                          )}
                          {!unnotified && r.message && (
                            <span className="text-red-600"> · {r.message}</span>
                          )}
                        </div>
                      </div>
                      {unnotified && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => retryNotify(r.id)}
                          disabled={retryLoading === r.id}
                          className="gap-1.5 shrink-0 text-amber-700 border-amber-200 hover:bg-amber-50"
                        >
                          {retryLoading === r.id
                            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            : <RotateCcw className="w-3.5 h-3.5" />}
                          Retry
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* New Request tab */}
        {!loading && tab === "new" && (
          <div className="bg-white rounded-xl border border-border shadow-sm p-5 max-w-lg">
            <h2 className="text-base font-semibold text-foreground mb-1">Initiate a New Request</h2>
            <p className="text-xs text-muted-foreground mb-5">
              Send a data exchange request to the CMS. The CMS admin must approve it before the transfer occurs.
            </p>

            <div className="space-y-3 mb-5">
              {(["send_enrollment", "pull_schedules"] as const).map((type) => (
                <label
                  key={type}
                  className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                    newType === type
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-muted/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="requestType"
                    value={type}
                    checked={newType === type}
                    onChange={() => setNewType(type)}
                    className="mt-0.5 accent-primary"
                  />
                  <div>
                    <div className="text-sm font-medium text-foreground">{REQUEST_TYPE_LABELS[type]}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{REQUEST_TYPE_DESCRIPTIONS[type]}</div>
                  </div>
                </label>
              ))}
            </div>

            <Button onClick={createOutgoing} disabled={isCreating} className="gap-2 w-full">
              {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Send Request to CMS
            </Button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
