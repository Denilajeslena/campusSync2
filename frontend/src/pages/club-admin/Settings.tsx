import { useState } from "react";
import {
  Save,
  Settings as SettingsIcon,
  Bell,
  Users,
  Shield,
  Upload
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

export default function Settings() {
  const { toast } = useToast();

  const [settings, setSettings] = useState({
    name: "Nature Club",
    category: "Environment",
    description: "Promoting sustainability and green initiatives.",
    email: "nature@college.edu",
    location: "Green Block",
    isPublic: true,
    allowGuests: true,
    requireApproval: false,
    maxMembers: 200,
    currentMembers: 92
  });

  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    try {
      setSaving(true);
      await api.put("/club/settings", settings);

      toast({
        title: "Settings Saved",
        description: "Club settings updated successfully"
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to update settings",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Club Settings</h1>
          <p className="text-muted-foreground">
            Manage club configuration and privacy
          </p>
        </div>

        <Button onClick={handleSave} disabled={saving}>
          <Save className="w-4 h-4 mr-2" />
          {saving ? "Saving..." : "Save"}
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* MAIN */}
        <div className="xl:col-span-2 space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <SettingsIcon className="w-5 h-5 text-primary" />
                Basic Info
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <InputField label="Club Name" value={settings.name}
                onChange={(v) => setSettings({ ...settings, name: v })} />
              <InputField label="Category" value={settings.category}
                onChange={(v) => setSettings({ ...settings, category: v })} />
              <textarea
                className="w-full bg-background border border-border rounded-lg p-3 resize-none"
                rows={3}
                value={settings.description}
                onChange={(e) =>
                  setSettings({ ...settings, description: e.target.value })
                }
              />
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                Permissions
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <Toggle label="Public Club"
                checked={settings.isPublic}
                onChange={(v) => setSettings({ ...settings, isPublic: v })} />
              <Toggle label="Allow Guests"
                checked={settings.allowGuests}
                onChange={(v) => setSettings({ ...settings, allowGuests: v })} />
              <Toggle label="Require Approval"
                checked={settings.requireApproval}
                onChange={(v) => setSettings({ ...settings, requireApproval: v })} />
            </CardContent>
          </Card>
        </div>

        {/* SIDEBAR */}
        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                Club Stats
              </CardTitle>
            </CardHeader>

            <CardContent>
              <p className="text-3xl font-bold">
                {settings.currentMembers}
              </p>
              <p className="text-sm text-muted-foreground">
                Members / {settings.maxMembers}
              </p>

              <div className="w-full bg-accent rounded-full h-2 mt-3">
                <div
                  className="bg-primary h-2 rounded-full"
                  style={{
                    width: `${(settings.currentMembers / settings.maxMembers) * 100}%`
                  }}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Club Logo</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <Upload className="mx-auto mb-2 text-muted-foreground" />
              <Button variant="outline">Upload Logo</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* -------- HELPERS -------- */

function InputField({ label, value, onChange }: any) {
  return (
    <div>
      <label className="text-sm font-medium">{label}</label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function Toggle({ label, checked, onChange }: any) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm">{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
    </div>
  );
}
