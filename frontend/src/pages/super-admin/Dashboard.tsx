import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useSuperAdminStore } from './store';
import {
  Users,
  Calendar,
  Building2,
  TrendingUp,
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  Activity,
  Crown,
  ArrowUp,
  ArrowDown
} from 'lucide-react';

export default function SuperAdminDashboard() {
  const { 
    clubAdmins, 
    students, 
    events, 
    clubs,
    pendingRequests, 
    activityLogs 
  } = useSuperAdminStore();

  const stats = [
    {
      title: "Total Students",
      value: students.length,
      change: "+12%",
      changeType: "increase",
      icon: Users,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      subtitle: `${students.filter(s => s.status === 'active').length} active`
    },
    {
      title: "Club Admins", 
      value: clubAdmins.length,
      change: "+5%",
      changeType: "increase",
      icon: Shield,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      subtitle: `${clubAdmins.filter(a => a.status === 'active').length} active`
    },
    {
      title: "Active Clubs",
      value: clubs.filter(c => c.status === 'active').length,
      change: "+8%",
      changeType: "increase",
      icon: Building2,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
      subtitle: `${clubs.length} total clubs`
    },
    {
      title: "Live Events",
      value: events.filter(e => e.status === 'upcoming' || e.status === 'live').length,
      change: "+23%",
      changeType: "increase",
      icon: Calendar,
      color: "text-yellow-500",
      bgColor: "bg-yellow-500/10",
      subtitle: `${events.filter(e => e.status === 'live').length} live now`
    }
  ];

  const recentActivity = activityLogs.slice(0, 5);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Crown className="h-8 w-8 text-yellow-500" />
            Super Admin Dashboard
          </h1>
          <p className="text-muted-foreground">Complete campus oversight and control</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            <Shield className="h-4 w-4 mr-2" />
            Security Center
          </Button>
          <Button variant="outline" size="sm">
            <AlertTriangle className="h-4 w-4 mr-2" />
            System Alerts
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          const ChangeIcon = stat.changeType === 'increase' ? ArrowUp : ArrowDown;
          return (
            <Card key={index} className="glass-card hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`${stat.bgColor} p-2 rounded-lg`}>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="flex items-center gap-1 mt-1">
                  <ChangeIcon className={`h-3 w-3 ${stat.changeType === 'increase' ? 'text-green-500' : 'text-red-500'}`} />
                  <p className={`text-xs font-medium ${stat.changeType === 'increase' ? 'text-green-500' : 'text-red-500'}`}>
                    {stat.change}
                  </p>
                  <p className="text-xs text-muted-foreground">from last month</p>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Pending Approvals
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {pendingRequests.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No pending approvals</p>
              </div>
            ) : (
              pendingRequests.slice(0, 5).map((request) => (
                <div key={request.id} className="flex items-center justify-between p-3 rounded-lg bg-accent/50 border border-border/50">
                  <div>
                    <h4 className="font-semibold">{request.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {request.type} • {request.requester}
                    </p>
                  </div>
                  <Badge variant="secondary">
                    <Clock className="h-3 w-3 mr-1" />
                    Pending
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentActivity.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Activity className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No recent activity</p>
              </div>
            ) : (
              recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-accent/30 transition-colors">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">
                      {activity.user} • {new Date(activity.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="glass-card">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button variant="outline" className="h-20 flex-col gap-2">
              <Users className="h-6 w-6" />
              Manage Users
            </Button>
            <Button variant="outline" className="h-20 flex-col gap-2">
              <Building2 className="h-6 w-6" />
              Club Oversight
            </Button>
            <Button variant="outline" className="h-20 flex-col gap-2">
              <Shield className="h-6 w-6" />
              Security Actions
            </Button>
            <Button variant="outline" className="h-20 flex-col gap-2">
              <TrendingUp className="h-6 w-6" />
              View Analytics
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}