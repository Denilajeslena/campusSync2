import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useStore } from "@/lib/store";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import { Sun, Moon, Monitor, Bell, Volume2, VolumeX, Globe, Clock, Accessibility, Contrast, LogOut, Info } from "lucide-react";

const APP_NAME = "CampusSync";
const APP_VERSION = "1.0.0";

const themeOptions = [
  { label: "System", value: "system", icon: <Monitor className="w-4 h-4 mr-2" /> },
  { label: "Dark", value: "dark", icon: <Moon className="w-4 h-4 mr-2" /> },
  { label: "Light", value: "light", icon: <Sun className="w-4 h-4 mr-2" /> },
];
const fontSizeOptions = [
  { label: "Small", value: "small" },
  { label: "Medium", value: "medium" },
  { label: "Large", value: "large" },
];
const timeFormatOptions = [
  { label: "12-hour", value: "12h" },
  { label: "24-hour", value: "24h" },
];
const landingPageOptions = [
  { label: "Dashboard", value: "dashboard" },
  { label: "Events", value: "events" },
];

// Utility to persist and restore settings from localStorage
function usePersistentSetting<T>(key: string, defaultValue: T): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(() => {
    const stored = localStorage.getItem(key);
    return stored !== null ? JSON.parse(stored) : defaultValue;
  });
  React.useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}

export default function GeneralSettings() {
  // Appearance
  const [theme, setThemeRaw] = usePersistentSetting("settings_theme", "dark");
  // Only allow theme toggle for authenticated pages
  // Only allow theme toggle for authenticated pages
  const setTheme = (value: string) => {
    setThemeRaw(value);
    if (currentUser) {
      localStorage.setItem('settings_theme', JSON.stringify(value));
      const root = document.documentElement;
      if (value === 'light') {
        root.classList.add('light');
        root.classList.remove('dark');
      } else {
        root.classList.add('dark');
        root.classList.remove('light');
      }
    }
  };
  const [fontSize, setFontSize] = usePersistentSetting("settings_fontSize", "medium");

  // Apply theme and font size responsively
  // Only allow theme toggle on dashboard and subpages
  // Theme toggling: if signed in, apply theme everywhere; if not, force light mode
  const currentUser = useStore((s) => s.currentUser);
  React.useEffect(() => {
    const root = document.documentElement;
    const isAuthenticated = !!currentUser;
    if (!isAuthenticated) {
      root.classList.add("dark");
      root.classList.remove("light");
    } else {
      if (theme === "dark") {
        root.classList.add("dark");
        root.classList.remove("light");
      } else if (theme === "light") {
        root.classList.add("light");
        root.classList.remove("dark");
      } else {
        root.classList.remove("dark");
        root.classList.remove("light");
      }
    }
    // Font size always applies
    if (fontSize === "small") {
      root.style.fontSize = "14px";
    } else if (fontSize === "large") {
      root.style.fontSize = "18px";
    } else {
      root.style.fontSize = "16px";
    }
    return () => {
      root.style.fontSize = "";
    };
  }, [theme, fontSize, currentUser]);
  // Language & Region
  const [language] = usePersistentSetting("settings_language", "English");
  const [timeFormat, setTimeFormat] = usePersistentSetting("settings_timeFormat", "12h");
  // Notifications
  const [notifications, setNotifications] = usePersistentSetting("settings_notifications", true);
  const [soundAlerts, setSoundAlerts] = usePersistentSetting("settings_soundAlerts", true);
  // Accessibility
  const [reduceAnimations, setReduceAnimations] = usePersistentSetting("settings_reduceAnimations", false);
  const [highContrast, setHighContrast] = usePersistentSetting("settings_highContrast", false);
  // App Behavior
  const [landingPage, setLandingPage] = usePersistentSetting("settings_landingPage", "dashboard");
  const [confirmLogout, setConfirmLogout] = usePersistentSetting("settings_confirmLogout", true);

  return (
    <div className="min-h-screen pb-20 pt-16 flex flex-col items-center">
      <div className="max-w-2xl w-full px-4">
        <div className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-400 via-indigo-400 to-blue-400 bg-clip-text text-transparent mb-2">
            General Settings
          </h1>
          <p className="text-gray-400 text-lg font-medium">
            Customize how the app looks and behaves
          </p>
        </div>

        {/* Appearance */}
        <Card className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-xl mb-8 hover:shadow-[0_0_32px_0_rgba(139,92,246,0.15)] transition-all duration-300">
          <CardContent className="p-8">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Sun className="w-5 h-5 text-indigo-400" /> Appearance
            </h2>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <label className="block text-gray-400 font-medium mb-2">Theme</label>
                {currentUser && (
                  <div className="flex gap-3">
                    {themeOptions.filter(opt => opt.value !== 'system').map(opt => (
                      <Button
                        key={opt.value}
                        variant={theme === opt.value ? "default" : "secondary"}
                        className={`flex items-center px-4 py-2 rounded-lg transition-all duration-200 ${theme === opt.value ? "bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 text-white" : "bg-zinc-900 text-gray-300"}`}
                        onClick={() => setTheme(opt.value)}
                      >
                        {opt.icon}{opt.label}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex-1">
                <label className="block text-gray-400 font-medium mb-2">Font Size</label>
                <Select value={fontSize} onValueChange={setFontSize}>
                  <SelectTrigger className="w-full">
                    <SelectValue>{fontSizeOptions.find(opt => opt.value === fontSize)?.label}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {fontSizeOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Language & Region */}
        <Card className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-xl mb-8 hover:shadow-[0_0_32px_0_rgba(139,92,246,0.15)] transition-all duration-300">
          <CardContent className="p-8">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Globe className="w-5 h-5 text-indigo-400" /> Language & Region
            </h2>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <label className="block text-gray-400 font-medium mb-2">Language</label>
                <Select value={language} onValueChange={() => {}} disabled>
                  <SelectTrigger className="w-full">
                    <SelectValue>English</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="English">English</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1">
                <label className="block text-gray-400 font-medium mb-2">Time Format</label>
                <Select value={timeFormat} onValueChange={setTimeFormat}>
                  <SelectTrigger className="w-full">
                    <SelectValue>{timeFormatOptions.find(opt => opt.value === timeFormat)?.label}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {timeFormatOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-xl mb-8 hover:shadow-[0_0_32px_0_rgba(139,92,246,0.15)] transition-all duration-300">
          <CardContent className="p-8">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Bell className="w-5 h-5 text-indigo-400" /> Notifications
            </h2>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1 flex items-center gap-4">
                <Switch checked={notifications} onCheckedChange={setNotifications} />
                <span className="text-gray-400">Enable notifications</span>
              </div>
              <div className="flex-1 flex items-center gap-4">
                <Switch checked={soundAlerts} onCheckedChange={setSoundAlerts} />
                <span className="text-gray-400">Sound alerts</span>
                {soundAlerts ? <Volume2 className="w-4 h-4 text-indigo-400" /> : <VolumeX className="w-4 h-4 text-gray-500" />}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Accessibility */}
        <Card className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-xl mb-8 hover:shadow-[0_0_32px_0_rgba(139,92,246,0.15)] transition-all duration-300">
          <CardContent className="p-8">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Accessibility className="w-5 h-5 text-indigo-400" /> Accessibility
            </h2>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1 flex items-center gap-4">
                <Switch checked={reduceAnimations} onCheckedChange={setReduceAnimations} />
                <span className="text-gray-400">Reduce animations</span>
              </div>
              <div className="flex-1 flex items-center gap-4">
                <Switch checked={highContrast} onCheckedChange={setHighContrast} />
                <span className="text-gray-400">High contrast mode</span>
                {highContrast && <Contrast className="w-4 h-4 text-indigo-400" />}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* App Behavior */}
        <Card className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-xl mb-8 hover:shadow-[0_0_32px_0_rgba(139,92,246,0.15)] transition-all duration-300">
          <CardContent className="p-8">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-400" /> App Behavior
            </h2>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <label className="block text-gray-400 font-medium mb-2">Default landing page</label>
                <Select value={landingPage} onValueChange={setLandingPage}>
                  <SelectTrigger className="w-full">
                    <SelectValue>{landingPageOptions.find(opt => opt.value === landingPage)?.label}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {landingPageOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1 flex items-center gap-4 mt-6 md:mt-0">
                <Switch checked={confirmLogout} onCheckedChange={setConfirmLogout} />
                <span className="text-gray-400">Confirm before logout</span>
                <LogOut className="w-4 h-4 text-indigo-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* About */}
        <Card className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-xl mb-8 hover:shadow-[0_0_32px_0_rgba(139,92,246,0.15)] transition-all duration-300">
          <CardContent className="p-8">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Info className="w-5 h-5 text-indigo-400" /> About
            </h2>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <div className="text-gray-400 font-medium mb-1">App Name</div>
                <div className="text-white font-bold text-lg">{APP_NAME}</div>
              </div>
              <div className="flex-1">
                <div className="text-gray-400 font-medium mb-1">Version</div>
                <div className="text-white font-bold text-lg">{APP_VERSION}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
