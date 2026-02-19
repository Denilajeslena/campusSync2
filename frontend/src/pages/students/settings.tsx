import { useState } from "react";
import { useStore } from "@/lib/store";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Bell, Shield, Palette, Volume2, VolumeX, Moon, Sun, X, Check, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const { currentUser } = useStore();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Settings state (same as before)
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    events: true,
    clubs: false,
    system: true,
  });

  const [privacy, setPrivacy] = useState({
    profileVisible: true,
    showEmail: false,
    showActivity: true,
  });

  const [appearance, setAppearance] = useState({
    theme: "dark",
    soundEnabled: true,
    language: "en",
  });

  const handleSave = () => {
    toast({
      title: "Settings Saved",
      description: "Your preferences have been updated successfully.",
    });
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden pt-20">
      
      {/* 1. Colorful Background for Glass Effect */}
      <div className="absolute inset-0 bg-background">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-secondary/20 rounded-full blur-[120px] animate-pulse delay-1000" />
      </div>

      {/* 2. Floating Glass Card */}
      <div className="relative w-full max-w-4xl bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10 bg-white/5">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setLocation('/')}
              className="text-muted-foreground hover:text-foreground hover:bg-white/10 rounded-full"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-foreground tracking-tight">Settings</h1>
              <p className="text-sm text-gray-400">Manage your preferences</p>
            </div>
          </div>
          <Button 
            onClick={handleSave} 
            className="bg-primary/80 hover:bg-primary text-foreground shadow-lg shadow-primary/20 backdrop-blur-md border border-primary/20 rounded-xl px-6 transition-all hover:scale-105"
          >
            <Check className="h-4 w-4 mr-2" />
            Save Changes
          </Button>
        </div>

        {/* Scrollable Content */}
        <div className="p-8 max-h-[70vh] overflow-y-auto space-y-8 custom-scrollbar">
          
          {/* Notifications Section */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Bell className="h-5 w-5 text-blue-400" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">Notifications</h2>
            </div>
            
            <div className="grid gap-4 bg-white/5 p-6 rounded-2xl border border-white/5">
              {[
                { label: "Email Notifications", desc: "Receive updates via email", key: 'email' },
                { label: "Push Notifications", desc: "Browser notifications", key: 'push' },
                { label: "Event Updates", desc: "Changes to events you joined", key: 'events' }
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between p-2 rounded-xl hover:bg-white/5 transition-colors">
                  <div>
                    <Label className="text-base text-gray-200">{item.label}</Label>
                    <p className="text-sm text-gray-500">{item.desc}</p>
                  </div>
                  <Switch
                    checked={notifications[item.key as keyof typeof notifications]}
                    onCheckedChange={(c) => setNotifications(p => ({ ...p, [item.key]: c }))}
                    className="data-[state=checked]:bg-primary"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Privacy Section */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <Shield className="h-5 w-5 text-purple-400" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">Privacy</h2>
            </div>
            
            <div className="grid gap-4 bg-white/5 p-6 rounded-2xl border border-white/5">
              <div className="flex items-center justify-between p-2">
                <div>
                  <Label className="text-base text-gray-200">Public Profile</Label>
                  <p className="text-sm text-gray-500">Visible to other students</p>
                </div>
                <Switch
                  checked={privacy.profileVisible}
                  onCheckedChange={(c) => setPrivacy(p => ({ ...p, profileVisible: c }))}
                  className="data-[state=checked]:bg-purple-500"
                />
              </div>
            </div>
          </section>

          {/* Appearance Section */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-orange-500/20 rounded-lg">
                <Palette className="h-5 w-5 text-orange-400" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">Appearance</h2>
            </div>
            
            <div className="grid gap-4 bg-white/5 p-6 rounded-2xl border border-white/5">
              <div className="flex items-center justify-between p-2">
                <div>
                  <Label className="text-base text-gray-200">Theme</Label>
                  <p className="text-sm text-gray-500">Select app theme</p>
                </div>
                <Select value={appearance.theme} onValueChange={(v) => setAppearance(p => ({ ...p, theme: v }))}>
                  <SelectTrigger className="w-[180px] bg-black/20 border-white/10 text-foreground backdrop-blur-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-black/90 border-white/10 backdrop-blur-xl text-foreground">
                    <SelectItem value="light"><Sun className="h-4 w-4 inline mr-2" /> Light</SelectItem>
                    <SelectItem value="dark"><Moon className="h-4 w-4 inline mr-2" /> Dark</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}