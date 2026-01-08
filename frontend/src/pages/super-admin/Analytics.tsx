import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSuperAdminStore } from "./store";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  Calendar,
  Building2,
  Activity,
  Download,
  ArrowUp,
  ArrowDown
} from "lucide-react";

export default function Analytics() {
  const { clubAdmins, students, events, activityLogs } = useSuperAdminStore();

  const stats = [
    {
      title: "User Growth",
      value: "+23%",
      subtitle: "This month",
      trend: "up",
      icon: Users,
      color: "text-green-500"
    },
    {
      title: "Event Participation",
      value: "87%",
      subtitle: "Average attendance",
      trend: "up",
      icon: Calendar,
      color: "text-blue-500"
    },
    {
      title: "Club Activity",
      value: "+15%",
      subtitle: "Events created",
      trend: "up",
      icon: Building2,
      color: "text-purple-500"
    },
    {
      title: "Platform Engagement",
      value: "92%",
      subtitle: "Active users",
      trend: "down",
      icon: Activity,
      color: "text-yellow-500"
    }
  ];

  const engagementData = [
    { day: "Mon", value: 65 },
    { day: "Tue", value: 78 },
    { day: "Wed", value: 82 },
    { day: "Thu", value: 74 },
    { day: "Fri", value: 89 },
    { day: "Sat", value: 56 },
    { day: "Sun", value: 43 }
  ];

  const userDistribution = [
    { label: "Students", count: students.length, percentage: 85, color: "bg-blue-500" },
    { label: "Club Admins", count: clubAdmins.length, percentage: 12, color: "bg-purple-500" },
    { label: "Super Admins", count: 1, percentage: 3, color: "bg-yellow-500" }
  ];

  const eventStatusData = [
    { status: "Upcoming", count: events.filter(e => e.status === 'upcoming').length, color: "bg-blue-500" },
    { status: "Live", count: events.filter(e => e.status === 'live').length, color: "bg-green-500" },
    { status: "Flagged", count: events.filter(e => e.status === 'flagged').length, color: "bg-yellow-500" },
    { status: "Cancelled", count: events.filter(e => e.status === 'cancelled').length, color: "bg-red-500" }
  ];

  const recentMetrics = [
    { metric: "Daily Active Users", value: "1,234", change: "+5.2%" },
    { metric: "Event Registrations", value: "456", change: "+12.1%" },
    { metric: "Club Memberships", value: "789", change: "+8.7%" },
    { metric: "Platform Sessions", value: "2,345", change: "+15.3%" }
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <BarChart3 className="h-8 w-8 text-primary" />
            Analytics & Insights
          </h1>
          <p className="text-muted-foreground">Platform performance and user engagement metrics</p>
        </div>
        <Button>
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          const TrendIcon = stat.trend === 'up' ? TrendingUp : TrendingDown;
          return (
            <Card key={index} className="glass-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="flex items-center gap-1 mt-1">
                  <TrendIcon className={`h-3 w-3 ${stat.trend === 'up' ? 'text-green-500' : 'text-red-500'}`} />
                  <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Weekly Engagement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {engagementData.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm font-medium w-12">{item.day}</span>
                  <div className="flex-1 mx-4">
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${item.value}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-sm text-muted-foreground w-12 text-right">{item.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Key Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentMetrics.map((metric, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-accent/30">
                <div>
                  <h4 className="font-semibold">{metric.metric}</h4>
                  <p className="text-2xl font-bold">{metric.value}</p>
                </div>
                <div className="text-right">
                  <Badge variant="outline" className="text-green-600 gap-1">
                    <ArrowUp className="h-3 w-3" />
                    {metric.change}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="glass-card">
          <CardHeader>
            <CardTitle>User Distribution</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {userDistribution.map((item, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{item.label}</span>
                  <span className="text-muted-foreground">{item.count} ({item.percentage}%)</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className={`${item.color} h-2 rounded-full transition-all duration-300`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Event Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {eventStatusData.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-accent/30">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${item.color}`} />
                  <span className="font-medium">{item.status}</span>
                </div>
                <span className="text-lg font-bold">{item.count}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="glass-card">
        <CardHeader>
          <CardTitle>Platform Health</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 rounded-lg bg-accent/30">
              <div className="text-2xl font-bold text-green-500">99.9%</div>
              <div className="text-sm text-muted-foreground">System Uptime</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-accent/30">
              <div className="text-2xl font-bold text-blue-500">{students.length + clubAdmins.length}</div>
              <div className="text-sm text-muted-foreground">Active Sessions</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-accent/30">
              <div className="text-2xl font-bold text-yellow-500">0.1%</div>
              <div className="text-sm text-muted-foreground">Error Rate</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-accent/30">
              <div className="text-2xl font-bold text-purple-500">120ms</div>
              <div className="text-sm text-muted-foreground">Response Time</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {activityLogs.length > 0 && (
        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Recent Activity Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activityLogs.slice(0, 10).map((log) => (
                <div key={log.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-accent/30 transition-colors">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{log.action}</p>
                    <p className="text-xs text-muted-foreground">
                      {log.user} • {new Date(log.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}