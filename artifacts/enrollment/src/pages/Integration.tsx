import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Link2, Download, Upload, Eye, EyeOff, CheckCircle2 } from "lucide-react";

export default function Integration() {
  const { toast } = useToast();
  const [cmsUrl, setCmsUrl] = useState("");
  const [showUrl, setShowUrl] = useState(false);
  const [isSavingUrl, setIsSavingUrl] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const [isPushing, setIsPushing] = useState(false);
  const [urlSaved, setUrlSaved] = useState(false);

  useEffect(() => {
    fetch("/api/settings/cms-url")
      .then((r) => r.json())
      .then((d) => {
        if (d.cmsBaseUrl) setCmsUrl(d.cmsBaseUrl);
      })
      .catch(() => {});
  }, []);

  async function saveCmsUrl() {
    if (!cmsUrl.trim()) {
      toast({ title: "URL is required", variant: "destructive" });
      return;
    }
    setIsSavingUrl(true);
    try {
      const res = await fetch("/api/settings/cms-url", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cmsBaseUrl: cmsUrl.trim() }),
      });
      if (!res.ok) throw new Error("Failed to save");
      setUrlSaved(true);
      toast({ title: "CMS URL saved successfully" });
      setTimeout(() => setUrlSaved(false), 2000);
    } catch {
      toast({ title: "Failed to save CMS URL", variant: "destructive" });
    } finally {
      setIsSavingUrl(false);
    }
  }

  async function pullCurriculum() {
    setIsPulling(true);
    try {
      const res = await fetch("/api/integrations/curriculum/pull", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        const detail = data.detail ? ` — ${JSON.stringify(data.detail)}` : "";
        toast({
          title: "Pull failed",
          description: (data.error ?? "Unknown error") + detail,
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Curriculum pulled successfully",
        description: `${data.programs} programs · ${data.subjects} subjects · ${data.curriculumEntries} entries`,
      });
    } catch {
      toast({ title: "Network error", description: "Could not reach the API server", variant: "destructive" });
    } finally {
      setIsPulling(false);
    }
  }

  async function pushEnrollmentData() {
    setIsPushing(true);
    try {
      const res = await fetch("/api/integrations/enrollment-data/push", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        const detail = data.detail ? ` — ${JSON.stringify(data.detail)}` : "";
        toast({
          title: "Push failed",
          description: (data.error ?? "Unknown error") + detail,
          variant: "destructive",
        });
        return;
      }
      const msg = data.message ?? `Sent to CMS (received: ${data.received ?? "?"})`;
      toast({ title: "Enrollment data pushed", description: msg });
    } catch {
      toast({ title: "Network error", description: "Could not reach the API server", variant: "destructive" });
    } finally {
      setIsPushing(false);
    }
  }

  return (
    <AppLayout>
      <div className="max-w-2xl">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold text-foreground">CMS Integration</h1>
          </div>
          <p className="text-muted-foreground mt-1">
            Connect with the Curriculum Management System to sync programs, subjects, and enrollment data.
          </p>
        </div>

        <div className="space-y-5">
          {/* Connection config */}
          <div className="bg-white rounded-xl border border-border shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <Link2 className="w-4 h-4 text-primary" />
              <h2 className="text-base font-semibold text-foreground">Connection Settings</h2>
            </div>
            <div className="space-y-3">
              <div>
                <Label className="text-sm font-medium">CMS Base URL</Label>
                <div className="flex gap-2 mt-1.5">
                  <div className="relative flex-1">
                    <Input
                      type={showUrl ? "text" : "password"}
                      placeholder="https://curriculum-builder-pro.replit.app"
                      value={cmsUrl}
                      onChange={(e) => setCmsUrl(e.target.value)}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowUrl((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      tabIndex={-1}
                    >
                      {showUrl ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <Button
                    onClick={saveCmsUrl}
                    disabled={isSavingUrl}
                    variant="outline"
                    className="shrink-0 gap-1.5"
                  >
                    {isSavingUrl ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : urlSaved ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : null}
                    {urlSaved ? "Saved" : "Save"}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Enter the base URL of the Curriculum Management System (no trailing slash).
                </p>
              </div>
            </div>
          </div>

          {/* Sync actions */}
          <div className="bg-white rounded-xl border border-border shadow-sm p-5">
            <h2 className="text-base font-semibold text-foreground mb-1">Sync Actions</h2>
            <p className="text-xs text-muted-foreground mb-4">
              Use these actions to manually sync data between systems.
            </p>
            <Separator className="mb-4" />
            <div className="space-y-4">
              {/* Pull */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-foreground">Pull Curriculum from CMS</div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    Downloads programs, subjects &amp; curriculum entries from the CMS and stores them locally.
                  </div>
                </div>
                <Button
                  onClick={pullCurriculum}
                  disabled={isPulling}
                  variant="outline"
                  className="shrink-0 gap-2"
                >
                  {isPulling ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  Pull
                </Button>
              </div>
              <Separator />
              {/* Push */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-foreground">Push Enrollment Data to CMS</div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    Sends current enrollment records to the CMS's enrollment-data endpoint.
                  </div>
                </div>
                <Button
                  onClick={pushEnrollmentData}
                  disabled={isPushing}
                  className="shrink-0 gap-2"
                >
                  {isPushing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  Push
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
