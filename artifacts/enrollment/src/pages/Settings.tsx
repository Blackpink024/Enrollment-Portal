import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Link2, Download, Upload } from "lucide-react";

export default function Settings() {
  const { toast } = useToast();
  const [cmsUrl, setCmsUrl] = useState("");
  const [isSavingUrl, setIsSavingUrl] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const [isPushing, setIsPushing] = useState(false);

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
      toast({ title: "CMS URL saved successfully" });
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
        toast({ title: "Pull failed", description: data.error ?? "Unknown error", variant: "destructive" });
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
        toast({ title: "Push failed", description: data.error ?? "Unknown error", variant: "destructive" });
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
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground mt-1">Manage system preferences and configurations</p>
        </div>

        <div className="space-y-6">
          {/* School Information */}
          <div className="bg-white rounded-xl border border-border shadow-sm p-5">
            <h2 className="text-base font-semibold text-foreground mb-4">School Information</h2>
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">School Name</Label>
                <Input defaultValue="Lungsod ng Maynila National High School" className="mt-1.5" />
              </div>
              <div>
                <Label className="text-sm font-medium">School ID</Label>
                <Input defaultValue="302345" className="mt-1.5" />
              </div>
              <div>
                <Label className="text-sm font-medium">Division</Label>
                <Input defaultValue="Division of City Schools — Manila" className="mt-1.5" />
              </div>
              <div>
                <Label className="text-sm font-medium">Address</Label>
                <Input defaultValue="1234 Rizal Avenue, Manila, Metro Manila" className="mt-1.5" />
              </div>
            </div>
          </div>

          {/* Enrollment Settings */}
          <div className="bg-white rounded-xl border border-border shadow-sm p-5">
            <h2 className="text-base font-semibold text-foreground mb-4">Enrollment Configuration</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-foreground">Online Enrollment</div>
                  <div className="text-xs text-muted-foreground mt-0.5">Allow students to submit enrollment requests online</div>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-foreground">Email Notifications</div>
                  <div className="text-xs text-muted-foreground mt-0.5">Send email updates when request status changes</div>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-foreground">Auto-Approve Returning Students</div>
                  <div className="text-xs text-muted-foreground mt-0.5">Automatically approve enrollment for returning students</div>
                </div>
                <Switch />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-foreground">Waitlist Feature</div>
                  <div className="text-xs text-muted-foreground mt-0.5">Enable waitlist when sections reach full capacity</div>
                </div>
                <Switch defaultChecked />
              </div>
            </div>
          </div>

          {/* CMS Integration */}
          <div className="bg-white rounded-xl border border-border shadow-sm p-5">
            <div className="flex items-center gap-2 mb-1">
              <Link2 className="w-4 h-4 text-primary" />
              <h2 className="text-base font-semibold text-foreground">CMS Integration</h2>
            </div>
            <p className="text-xs text-muted-foreground mb-4">
              Connect with the Curriculum Management System to sync programs, subjects, and enrollment data.
            </p>
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">CMS Base URL</Label>
                <div className="flex gap-2 mt-1.5">
                  <Input
                    placeholder="https://curriculum-builder-pro.replit.app"
                    value={cmsUrl}
                    onChange={(e) => setCmsUrl(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={saveCmsUrl} disabled={isSavingUrl} variant="outline" className="shrink-0">
                    {isSavingUrl ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save"}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Enter the base URL of the CMS (no trailing slash).</p>
              </div>
              <Separator />
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={pullCurriculum}
                  disabled={isPulling}
                  variant="outline"
                  className="flex-1 gap-2"
                >
                  {isPulling ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  Pull Curriculum from CMS
                </Button>
                <Button
                  onClick={pushEnrollmentData}
                  disabled={isPushing}
                  className="flex-1 gap-2"
                >
                  {isPushing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  Push Enrollment Data to CMS
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                <strong>Pull:</strong> Downloads programs, subjects &amp; curriculum entries from the CMS and stores them locally.
                <br />
                <strong>Push:</strong> Sends current enrollment records to the CMS's enrollment-data endpoint.
              </p>
            </div>
          </div>

          {/* Account Settings */}
          <div className="bg-white rounded-xl border border-border shadow-sm p-5">
            <h2 className="text-base font-semibold text-foreground mb-4">Account</h2>
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Display Name</Label>
                <Input defaultValue="ADMIN" className="mt-1.5" />
              </div>
              <div>
                <Label className="text-sm font-medium">Email</Label>
                <Input type="email" defaultValue="admin@school.edu.ph" className="mt-1.5" />
              </div>
              <div>
                <Label className="text-sm font-medium">Role</Label>
                <Input defaultValue="Registrar" className="mt-1.5" disabled />
              </div>
            </div>
          </div>

          {/* Save */}
          <div className="flex justify-end gap-3">
            <Button variant="outline">Cancel</Button>
            <Button>Save Changes</Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
