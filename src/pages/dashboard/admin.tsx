import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";
import { CheckCircle, XCircle, AlertCircle, BarChart3, Users, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminDashboard() {
  const { currentUser, events, clubs, users } = useStore();
  const { toast } = useToast();

  // Mock pending events
  const pendingEvents = [
    { ...events[0], id: 'p1', title: 'Debate Championship', status: 'pending', clubId: 'c2' },
    { ...events[1], id: 'p2', title: 'Startup Weekend', status: 'pending', clubId: 'c1' }
  ];

  const handleAction = (action: 'approve' | 'reject', eventTitle: string) => {
    toast({
      title: action === 'approve' ? "Event Approved" : "Event Rejected",
      description: `${eventTitle} has been ${action}ed.`,
      variant: action === 'approve' ? "default" : "destructive"
    });
  };

  if (!currentUser || currentUser.role !== 'admin') {
    return null;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">System Administration</h2>
          <p className="text-muted-foreground">Overview of campus activities and approvals.</p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
            <Calendar className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{events.length + 12}</div>
            <p className="text-xs text-muted-foreground">+4 this week</p>
          </CardContent>
        </Card>
        <Card className="bg-secondary/5 border-secondary/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Clubs</CardTitle>
            <Users className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{clubs.length}</div>
            <p className="text-xs text-muted-foreground">100% active</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <AlertCircle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingEvents.length}</div>
            <p className="text-xs text-muted-foreground">Action required</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2,450</div>
            <p className="text-xs text-muted-foreground">+180 this month</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Pending Approvals */}
        <Card className="lg:col-span-2 glass-card">
          <CardHeader>
            <CardTitle>Pending Approvals</CardTitle>
            <CardDescription>Review and approve event requests from clubs.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingEvents.map((event, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border rounded-lg gap-4">
                  <div className="flex gap-4">
                    <div className="h-12 w-12 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center font-bold border border-orange-200">
                      ?
                    </div>
                    <div>
                      <h4 className="font-semibold">{event.title}</h4>
                      <p className="text-sm text-muted-foreground">
                        Proposed by <span className="font-medium text-foreground">{clubs.find(c => c.id === event.clubId)?.name}</span>
                      </p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                        <span>{format(new Date(event.date), 'PPP')}</span>
                        <span>{event.location}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <Button size="sm" variant="outline" className="flex-1 sm:flex-none text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/20" onClick={() => handleAction('reject', event.title)}>
                      <XCircle className="h-4 w-4 mr-1" /> Reject
                    </Button>
                    <Button size="sm" className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700 text-white" onClick={() => handleAction('approve', event.title)}>
                      <CheckCircle className="h-4 w-4 mr-1" /> Approve
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity / Logs */}
        <Card>
          <CardHeader>
            <CardTitle>System Logs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { user: 'Alex Rivera', action: 'registered for', target: 'Hackathon 2025', time: '2 mins ago' },
                { user: 'Sarah Chen', action: 'created event', target: 'Robotics Workshop', time: '1 hour ago' },
                { user: 'System', action: 'sent notifications for', target: 'Spring Concert', time: '3 hours ago' },
                { user: 'Admin User', action: 'approved', target: 'AI Seminar', time: '5 hours ago' },
              ].map((log, i) => (
                <div key={i} className="flex gap-3 text-sm border-b last:border-0 pb-3 last:pb-0">
                  <div className="min-w-[4px] rounded-full bg-muted-foreground/20" />
                  <div>
                    <p>
                      <span className="font-semibold">{log.user}</span> {log.action} <span className="font-medium text-primary">{log.target}</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">{log.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}