import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Link2, Eye, EyeOff, CheckCircle2 } from "lucide-react";

export default function Settings() {
  const { toast } = useToast();
  const [cmsUrl, setCmsUrl] = useState("");
  const [showUrl, setShowUrl] = useState(false);
  const [isSavingUrl, setIsSavingUrl] = useState(false);
  const [urlSaved, setUrlSaved] = useState(false);

  useEffect(() => {
    fetch("/api/settings/cms-url")
      .then((r) => r.json())
      .then((d) => { if (d.cmsBaseUrl) setCmsUrl(d.cmsBaseUrl); })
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
              Base URL of the Curriculum Management System used for data sync.
            </p>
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
                <Button onClick={saveCmsUrl} disabled={isSavingUrl} variant="outline" className="shrink-0 gap-1.5">
                  {isSavingUrl ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : urlSaved ? (
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  ) : null}
                  {urlSaved ? "Saved" : "Save"}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Enter the base URL with no trailing slash.</p>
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
