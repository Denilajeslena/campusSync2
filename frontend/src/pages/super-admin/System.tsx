import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useSuperAdminStore } from "./store";
import {
  Settings,
  Megaphone,
  Shield,
  Lock,
  AlertTriangle,
  Server,
  Database,
  Activity,
  LogOut,
  Bell,
  Users,
  Calendar,
  Building2
} from "lucide-react";

export default function System() {
  const { addActivityLog, activityLogs } = useSuperAdminStore();
  const [announcement, setAnnouncement] = useState("");
  const [features, setFeatures] = useState({
    eventCreation: true,
    clubRegistration: true,
    userRegistration: true,
    notifications: true
  });
  const [actionDialog, setActionDialog] = useState<{
    open: boolean;
    type: string | null;
    title: string;
    description: string;
  }>({ open: false, type: null, title: "", description: "" });

  const systemStatus = [
    { service: "API Server", status: "online", uptime: "99.9%", color: "text-green-500" },
    { service: "Database", status: "online", uptime: "99.8%", color: "text-green-500" },
    { service: "File Storage", status: "online", uptime: "99.7%", color: "text-green-500" },
    { service: "Email Service", status: "maintenance", uptime: "98.5%", color: "text-yellow-500" }
  ];

  const recentActions = activityLogs.slice(0, 8);

  const handleFeatureToggle = (feature: string) => {
    setFeatures(prev => ({
      ...prev,
      [feature]: !prev[feature as keyof typeof prev]
    }));
    
    const action = features[feature as keyof typeof features] ? 'disabled' : 'enabled';
    addActivityLog(`${action} ${feature.replace(/([A-Z])/g, ' $1').toLowerCase()}`, "Super Admin");
  };

  const handleAnnouncement = () => {
    if (!announcement.trim()) return;
    
    addActivityLog(`Sent global announcement: "${announcement.substring(0, 50)}${announcement.length > 50 ? '...' : ''}"`, "Super Admin");
    setAnnouncement("");
    
    setActionDialog({
      open: true,
      type: 'announcement',
      title: 'Announcement Sent',
      description: 'Your announcement has been sent to all users successfully.'
    });
  };

  const handleSecurityAction = (action: string) => {
    const actions = {
      'force-logout-all': {
        title: 'Force Logout All Users',
        description: 'This will immediately log out all users from the platform. They will need to sign in again.'
      },
      'maintenance-mode': {
        title: 'Enable Maintenance Mode',
        description: 'This will put the platform in maintenance mode. Only admins will be able to access the system.'
      },
      'lock-platform': {
        title: 'Lock Platform',
        description: 'This will temporarily lock the platform for all users. This is a serious action.'
      },
      'emergency-shutdown': {
        title: 'Emergency Shutdown',
        description: 'This will initiate an emergency shutdown of the platform. Use only in critical situations.'
      }
    };

    const actionData = actions[action as keyof typeof actions];
    if (actionData) {
      setActionDialog({
        open: true,
        type: action,
        title: actionData.title,
        description: actionData.description
      });
    }
  };

  const confirmSecurityAction = () => {
    if (actionDialog.type && actionDialog.type !== 'announcement') {
      addActivityLog(`Executed security action: ${actionDialog.title}`, "Super Admin");
    }
    setActionDialog({ open: false, type: null, title: "", description: "" });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Settings className="h-8 w-8 text-primary" />
            System Controls
          </h1>
          <p className="text-muted-foreground">Platform-wide settings and administrative controls</p>
        </div>
        <Badge variant="outline" className="bg-green-500/10 text-green-600 gap-1">
          <Activity className="h-3 w-3" />
          System Online
        </Badge>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-primary" />
              Global Announcements
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Type your announcement here..."
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value)}
              rows={4}
            />
            <div className="flex gap-2">
              <Button onClick={handleAnnouncement} disabled={!announcement.trim()}>
                <Megaphone className="h-4 w-4 mr-2" />
                Send Announcement
              </Button>
              <Button variant="outline">
                <Bell className="h-4 w-4 mr-2" />
                Schedule Later
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              Feature Controls
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(features).map(([feature, enabled]) => {
              const icons = {
                eventCreation: Calendar,
                clubRegistration: Building2,
                userRegistration: Users,
                notifications: Bell
              };
              const Icon = icons[feature as keyof typeof icons];
              
              return (
                <div key={feature} className="flex items-center justify-between p-3 rounded-lg bg-accent/30">
                  <div className="flex items-center gap-3">
                    <Icon className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <h4 className="font-semibold capitalize">{feature.replace(/([A-Z])/g, ' $1')}</h4>
                      <p className="text-sm text-muted-foreground">
                        {enabled ? 'Currently enabled' : 'Currently disabled'}
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={enabled}
                    onCheckedChange={() => handleFeatureToggle(feature)}
                  />
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Security Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Button 
                variant="outline" 
                className="h-20 flex-col gap-2"
                onClick={() => handleSecurityAction('force-logout-all')}
              >
                <LogOut className="h-6 w-6" />
                Force Logout All
              </Button>
              <Button 
                variant="outline" 
                className="h-20 flex-col gap-2"
                onClick={() => handleSecurityAction('maintenance-mode')}
              >
                <AlertTriangle className="h-6 w-6" />
                Maintenance Mode
              </Button>
              <Button 
                variant="outline" 
                className="h-20 flex-col gap-2"
                onClick={() => handleSecurityAction('lock-platform')}
              >
                <Lock className="h-6 w-6" />
                Lock Platform
              </Button>
              <Button 
                variant="outline" 
                className="h-20 flex-col gap-2"
                onClick={() => handleSecurityAction('emergency-shutdown')}
              >
                <Shield className="h-6 w-6" />
                Emergency Stop
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="h-5 w-5 text-primary" />
              System Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {systemStatus.map((service, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-accent/30">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${
                    service.status === 'online' ? 'bg-green-500' :
                    service.status === 'maintenance' ? 'bg-yellow-500' : 'bg-red-500'
                  }`} />
                  <div>
                    <h4 className="font-semibold">{service.service}</h4>
                    <p className="text-sm text-muted-foreground">Uptime: {service.uptime}</p>
                  </div>
                </div>
                <Badge variant={
                  service.status === 'online' ? 'default' :
                  service.status === 'maintenance' ? 'secondary' : 'destructive'
                }>
                  {service.status}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Recent System Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentActions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Activity className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No recent system actions</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentActions.map((action) => (
                <div key={action.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-accent/30 transition-colors">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{action.action}</p>
                    <p className="text-xs text-muted-foreground">
                      {action.user} • {new Date(action.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={actionDialog.open} onOpenChange={(open) => setActionDialog({ ...actionDialog, open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{actionDialog.title}</DialogTitle>
            <DialogDescription>
              {actionDialog.description}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setActionDialog({ open: false, type: null, title: "", description: "" })}
            >
              {actionDialog.type === 'announcement' ? 'Close' : 'Cancel'}
            </Button>
            {actionDialog.type !== 'announcement' && (
              <Button 
                variant="destructive"
                onClick={confirmSecurityAction}
              >
                Confirm
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}