import { useState } from "react";
import { Save, Upload, Settings as SettingsIcon, Bell, Users, Shield, Palette } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function Settings() {
  const [clubSettings, setClubSettings] = useState({
    name: "Tech Innovators",
    description: "A community of passionate technologists, innovators, and creators building the future through code, hardware, and collaboration.",
    contactEmail: "contact@techinnovators.edu",
    website: "https://techinnovators.college.edu",
    location: "Engineering Building, Room 304",
    founded: "2020-09-15",
    category: "Technology",
    isPublic: true,
    allowGuestEvents: true,
    requireApproval: false,
    maxMembers: 200,
    currentMembers: 156
  });

  const [notifications, setNotifications] = useState({
    newMembers: true,
    eventRegistrations: true,
    eventReminders: true,
    weeklyDigest: true,
    adminUpdates: false
  });

  const [socialLinks, setSocialLinks] = useState({
    discord: "https://discord.gg/techinnovators",
    instagram: "@techinnovators_college",
    linkedin: "tech-innovators-club",
    github: "techinnovators-club"
  });

  const handleSave = () => {
    console.log("Settings saved:", { clubSettings, notifications, socialLinks });
    // Handle save logic here
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Club Settings</h1>
          <p className="text-muted-foreground text-sm lg:text-base">Manage your club information and preferences</p>
        </div>
        <Button onClick={handleSave} className="gap-2 self-start sm:self-auto">
          <Save className="w-4 h-4" />
          Save Changes
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
        {/* Main Settings */}
        <div className="xl:col-span-2 space-y-4 lg:space-y-6">
          {/* Basic Information */}
          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <SettingsIcon className="w-5 h-5 text-primary" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Club Name</label>
                  <Input
                    value={clubSettings.name}
                    onChange={(e) => setClubSettings({...clubSettings, name: e.target.value})}
                    placeholder="Enter club name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Category</label>
                  <Input
                    value={clubSettings.category}
                    onChange={(e) => setClubSettings({...clubSettings, category: e.target.value})}
                    placeholder="e.g., Technology, Sports, Arts"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Description</label>
                <textarea
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                  rows={4}
                  value={clubSettings.description}
                  onChange={(e) => setClubSettings({...clubSettings, description: e.target.value})}
                  placeholder="Describe your club's mission and activities"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Contact Email</label>
                  <Input
                    type="email"
                    value={clubSettings.contactEmail}
                    onChange={(e) => setClubSettings({...clubSettings, contactEmail: e.target.value})}
                    placeholder="contact@club.edu"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Website</label>
                  <Input
                    value={clubSettings.website}
                    onChange={(e) => setClubSettings({...clubSettings, website: e.target.value})}
                    placeholder="https://yourclub.edu"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Location</label>
                <Input
                  value={clubSettings.location}
                  onChange={(e) => setClubSettings({...clubSettings, location: e.target.value})}
                  placeholder="Meeting location"
                />
              </div>
            </CardContent>
          </Card>

          {/* Privacy & Permissions */}
          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                Privacy & Permissions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 lg:p-4 rounded-lg bg-accent/50 border border-border/50 gap-3">
                <div>
                  <h4 className="font-medium text-foreground">Public Club</h4>
                  <p className="text-sm text-muted-foreground">Allow anyone to discover and join your club</p>
                </div>
                <input
                  type="checkbox"
                  checked={clubSettings.isPublic}
                  onChange={(e) => setClubSettings({...clubSettings, isPublic: e.target.checked})}
                  className="w-4 h-4 text-primary bg-background border-border rounded focus:ring-primary flex-shrink-0"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 lg:p-4 rounded-lg bg-accent/50 border border-border/50 gap-3">
                <div>
                  <h4 className="font-medium text-foreground">Guest Events</h4>
                  <p className="text-sm text-muted-foreground">Allow non-members to attend events</p>
                </div>
                <input
                  type="checkbox"
                  checked={clubSettings.allowGuestEvents}
                  onChange={(e) => setClubSettings({...clubSettings, allowGuestEvents: e.target.checked})}
                  className="w-4 h-4 text-primary bg-background border-border rounded focus:ring-primary flex-shrink-0"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 lg:p-4 rounded-lg bg-accent/50 border border-border/50 gap-3">
                <div>
                  <h4 className="font-medium text-foreground">Require Approval</h4>
                  <p className="text-sm text-muted-foreground">Manually approve new member requests</p>
                </div>
                <input
                  type="checkbox"
                  checked={clubSettings.requireApproval}
                  onChange={(e) => setClubSettings({...clubSettings, requireApproval: e.target.checked})}
                  className="w-4 h-4 text-primary bg-background border-border rounded focus:ring-primary flex-shrink-0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Maximum Members</label>
                <Input
                  type="number"
                  value={clubSettings.maxMembers}
                  onChange={(e) => setClubSettings({...clubSettings, maxMembers: parseInt(e.target.value)})}
                  placeholder="200"
                />
              </div>
            </CardContent>
          </Card>

          {/* Social Links */}
          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-primary" />
                Social Media Links
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Discord</label>
                  <Input
                    value={socialLinks.discord}
                    onChange={(e) => setSocialLinks({...socialLinks, discord: e.target.value})}
                    placeholder="https://discord.gg/yourserver"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Instagram</label>
                  <Input
                    value={socialLinks.instagram}
                    onChange={(e) => setSocialLinks({...socialLinks, instagram: e.target.value})}
                    placeholder="@yourclub"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">LinkedIn</label>
                  <Input
                    value={socialLinks.linkedin}
                    onChange={(e) => setSocialLinks({...socialLinks, linkedin: e.target.value})}
                    placeholder="your-club-page"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">GitHub</label>
                  <Input
                    value={socialLinks.github}
                    onChange={(e) => setSocialLinks({...socialLinks, github: e.target.value})}
                    placeholder="your-organization"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4 lg:space-y-6">
          {/* Club Stats */}
          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                Club Statistics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-foreground">{clubSettings.currentMembers}</p>
                <p className="text-sm text-muted-foreground">Current Members</p>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Capacity</span>
                  <span className="text-foreground">{Math.round((clubSettings.currentMembers / clubSettings.maxMembers) * 100)}%</span>
                </div>
                <div className="w-full bg-accent rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${(clubSettings.currentMembers / clubSettings.maxMembers) * 100}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50">
                <div className="text-center">
                  <p className="text-base lg:text-lg font-bold text-foreground">24</p>
                  <p className="text-xs text-muted-foreground">Total Events</p>
                </div>
                <div className="text-center">
                  <p className="text-base lg:text-lg font-bold text-foreground">4.8</p>
                  <p className="text-xs text-muted-foreground">Rating</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-primary" />
                Notifications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(notifications).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between">
                  <span className="text-sm text-foreground capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={(e) => setNotifications({...notifications, [key]: e.target.checked})}
                    className="w-4 h-4 text-primary bg-background border-border rounded focus:ring-primary flex-shrink-0"
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Club Logo */}
          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle>Club Logo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground mb-2">Upload club logo</p>
                <Button variant="outline" size="sm">
                  Choose File
                </Button>
                <p className="text-xs text-muted-foreground mt-2">PNG, JPG up to 5MB</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}