import { useStore } from "@/lib/store";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Bell, Palette, Moon, Sun, X, Check, Globe, LayoutDashboard, Shield, Zap } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function SettingsModal() {
  const { isSettingsOpen, setSettingsOpen, hoverMagnification, setHoverMagnification } = useStore();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState('notifications');
  const [notifications, setNotifications] = useState({ email: true, push: true });
  const [appearance, setAppearance] = useState({ theme: 'dark' });

  const handleSave = () => {
    toast({ title: "Settings Saved", description: "Your preferences have been updated." });
    setSettingsOpen(false);
  };

  const menuItems = [
    { id: 'general', label: 'General', icon: LayoutDashboard },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Palette },
  ];

  return (
    <Dialog open={isSettingsOpen} onOpenChange={setSettingsOpen}>
      {/* Added [&>button]:hidden to hide the default X button */}
      <DialogContent className="[&>button]:hidden max-w-4xl w-[90vw] h-[80vh] p-0 border-none bg-transparent shadow-2xl sm:rounded-[24px] overflow-hidden focus:outline-none">
        
        {/* Main Container - Dark Theme Match */}
        <div className="w-full h-full flex flex-col bg-[#0f0f12] border border-white/10 rounded-[24px] overflow-hidden relative">
          
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 left-0 w-full h-[300px] bg-gradient-to-b from-[#6366f1]/10 to-transparent pointer-events-none" />

          {/* Header */}
          <div className="flex items-center justify-between px-8 py-6 border-b border-white/5 relative z-10">
            <div>
              <DialogTitle className="text-2xl font-bold text-foreground tracking-tight flex items-center gap-3">
                <Globe className="w-6 h-6 text-[#6366f1]" />
                Settings & Preferences
              </DialogTitle>
              <p className="text-gray-400 text-sm mt-1">Manage your app experience</p>
            </div>
            
            {/* Custom Close Button */}
            <Button 
              variant="ghost" 
              onClick={() => setSettingsOpen(false)}
              className="rounded-full h-10 w-10 p-0 hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Content Layout */}
          <div className="flex-1 overflow-hidden flex relative z-10">
            
            {/* Sidebar */}
            <div className="w-64 p-6 border-r border-white/5 bg-white/[0.02]">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4 px-3">Menu</p>
              <div className="space-y-1">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                      activeTab === item.id 
                        ? 'bg-[#1e1e24] text-foreground border border-white/10 shadow-lg' 
                        : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                    }`}
                  >
                    <item.icon className={`w-4 h-4 ${activeTab === item.id ? 'text-[#6366f1]' : ''}`} />
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-y-auto p-8 bg-[#0f0f12] custom-scrollbar">
              <div className="max-w-2xl mx-auto space-y-6">
                
                {activeTab === 'notifications' && (
                  <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="bg-[#18181b] rounded-2xl border border-white/5 p-6 mb-6">
                      <div className="flex items-center gap-4 mb-6">
                         <div className="p-3 bg-blue-500/10 rounded-xl">
                           <Bell className="w-6 h-6 text-blue-500" />
                         </div>
                         <div>
                           <h2 className="text-lg font-bold text-foreground">Notifications</h2>
                           <p className="text-gray-400 text-sm">Control how we communicate with you</p>
                         </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between p-4 rounded-xl hover:bg-white/[0.02] transition-colors">
                          <div>
                            <Label className="text-foreground text-base font-medium">Email Updates</Label>
                            <p className="text-gray-500 text-sm mt-0.5">Receive summaries of top events</p>
                          </div>
                          <Switch 
                            checked={notifications.email} 
                            onCheckedChange={(c) => setNotifications(p => ({...p, email: c}))} 
                            className="data-[state=checked]:bg-[#6366f1]" 
                          />
                        </div>
                        <div className="w-full h-px bg-white/5 my-2" />
                        <div className="flex items-center justify-between p-4 rounded-xl hover:bg-white/[0.02] transition-colors">
                          <div>
                            <Label className="text-foreground text-base font-medium">Push Notifications</Label>
                            <p className="text-gray-500 text-sm mt-0.5">Get instant alerts on browser</p>
                          </div>
                          <Switch 
                            checked={notifications.push} 
                            onCheckedChange={(c) => setNotifications(p => ({...p, push: c}))} 
                            className="data-[state=checked]:bg-[#6366f1]" 
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'appearance' && (
                  <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="bg-[#18181b] rounded-2xl border border-white/5 p-6">
                       <div className="flex items-center gap-4 mb-6">
                          <div className="p-3 bg-orange-500/10 rounded-xl">
                            <Palette className="w-6 h-6 text-orange-500" />
                          </div>
                          <div>
                            <h2 className="text-lg font-bold text-foreground">Appearance</h2>
                            <p className="text-gray-400 text-sm">Customize your visual experience</p>
                          </div>
                       </div>
                       <div className="space-y-4">
                         <div className="flex items-center justify-between p-4 rounded-xl hover:bg-white/[0.02] transition-colors">
                          <div>
                            <Label className="text-foreground text-base font-medium">Theme Mode</Label>
                            <p className="text-gray-500 text-sm mt-0.5">Select your preferred theme</p>
                          </div>
                          <Select value={appearance.theme} onValueChange={(v) => setAppearance({theme: v})}>
                            <SelectTrigger className="w-32 bg-[#27272a] border-white/5 text-foreground h-9 rounded-lg"><SelectValue /></SelectTrigger>
                            <SelectContent className="bg-[#18181b] text-foreground border-white/10 rounded-xl">
                              <SelectItem value="dark"><Moon className="w-4 h-4 mr-2 inline" /> Dark</SelectItem>
                              <SelectItem value="light"><Sun className="w-4 h-4 mr-2 inline" /> Light</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="w-full h-px bg-white/5" />
                        
                        <div className="p-4 rounded-xl hover:bg-white/[0.02] transition-colors">
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <Label className="text-foreground text-base font-medium flex items-center gap-2">
                                <Zap className="w-4 h-4 text-yellow-400" />
                                Hover Magnification
                              </Label>
                              <p className="text-gray-500 text-sm mt-0.5">Adjust card zoom on hover</p>
                            </div>
                            <span className="text-foreground font-semibold bg-[#27272a] px-3 py-1 rounded-lg text-sm">
                              {(hoverMagnification * 100 - 100).toFixed(0)}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min="1"
                            max="1.2"
                            step="0.01"
                            value={hoverMagnification}
                            onChange={(e) => setHoverMagnification(parseFloat(e.target.value))}
                            className="w-full h-2 bg-[#27272a] rounded-lg appearance-none cursor-pointer accent-[#6366f1]"
                            style={{
                              background: `linear-gradient(to right, #6366f1 0%, #6366f1 ${(hoverMagnification - 1) * 500}%, #27272a ${(hoverMagnification - 1) * 500}%, #27272a 100%)`
                            }}
                          />
                          <div className="flex justify-between text-xs text-gray-500 mt-2">
                            <span>1.00x (No zoom)</span>
                            <span>1.20x (Max zoom)</span>
                          </div>
                        </div>
                       </div>
                    </div>
                  </div>
                )}
                
                {activeTab === 'general' && (
                  <div className="flex flex-col items-center justify-center h-64 text-center animate-in fade-in slide-in-from-right-4 duration-300">
                    <Shield className="w-12 h-12 text-gray-600 mb-4" />
                    <h3 className="text-foreground font-medium">General Settings</h3>
                    <p className="text-gray-500 text-sm mt-2">Account and security options coming soon.</p>
                  </div>
                )}

              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-8 py-5 border-t border-white/5 bg-[#0f0f12] flex justify-end gap-3 relative z-10">
            <Button variant="ghost" onClick={() => setSettingsOpen(false)} className="text-muted-foreground hover:text-foreground rounded-xl hover:bg-white/5">Cancel</Button>
            <Button onClick={handleSave} className="bg-[#6366f1] hover:bg-[#5558e6] text-foreground px-6 rounded-xl shadow-lg shadow-[#6366f1]/20 font-medium">
              <Check className="w-4 h-4 mr-2" /> Save Changes
            </Button>
          </div>

        </div>
      </DialogContent>
    </Dialog>
  );
}