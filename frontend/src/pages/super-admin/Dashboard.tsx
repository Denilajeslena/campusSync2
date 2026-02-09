import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useSuperAdminStore } from './store';
import { api } from '@/lib/api';
import { getSocket } from '@/services/socket';
import { useState, useEffect } from 'react';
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
  ArrowDown,
  MapPin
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
  
  const [pendingEvents, setPendingEvents] = useState([]);

  useEffect(() => {
    fetchPendingEvents();
    
    const socket = getSocket();
    socket.on('event:pending', () => {
      fetchPendingEvents();
    });
    
    return () => {
      socket.off('event:pending');
    };
  }, []);

  const fetchPendingEvents = async () => {
    try {
      const response = await api.get('/events/approval/pending');
      setPendingEvents(response.data);
    } catch (error) {
      console.error('Failed to fetch pending events');
    }
  };

  const handleApprove = async (eventId: string) => {
    try {
      await api.patch(`/events/approval/${eventId}/approve`);
      alert('✅ Event approved and published');
      fetchPendingEvents();
    } catch (error) {
      alert('❌ Failed to approve event');
    }
  };

  const handleReject = async (eventId: string) => {
    const reason = prompt('Rejection reason:');
    if (!reason) return;
    
    try {
      await api.patch(`/events/approval/${eventId}/reject`, { reason });
      alert('❌ Event rejected');
      fetchPendingEvents();
    } catch (error) {
      alert('❌ Failed to reject event');
    }
  };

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
              Pending Event Approvals
              {pendingEvents.length > 0 && (
                <Badge variant="destructive" className="ml-2">
                  {pendingEvents.length}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {pendingEvents.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No pending event approvals</p>
              </div>
            ) : (
              pendingEvents.map((event: any) => (
                <div key={event._id} className="p-4 rounded-lg bg-accent/50 border border-border/50 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Calendar className="h-4 w-4 text-primary" />
                        <h4 className="font-semibold">{event.title}</h4>
                        <Badge variant="secondary" className="text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          Awaiting approval
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {event.club?.name || 'Unknown Club'} submitted a new event for approval
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <p className="text-muted-foreground">{event.description}</p>
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t">
                      <div>
                        <p className="text-xs text-muted-foreground">Event Date</p>
                        <p className="font-medium">{new Date(event.date).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Time</p>
                        <p className="font-medium">{event.startTime} - {event.endTime}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Venue</p>
                        <p className="font-medium flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {event.venue}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Capacity</p>
                        <p className="font-medium">{event.maxParticipants || event.capacity || 'N/A'}</p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground pt-2">
                      Submitted {new Date(event.createdAt).toLocaleString()}
                    </p>
                  </div>
                  
                  <div className="flex gap-2 pt-2">
                    <Button 
                      size="sm" 
                      onClick={() => handleApprove(event._id)}
                      className="flex-1"
                    >
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Approve
                    </Button>
                    <Button 
                      size="sm" 
                      variant="destructive"
                      onClick={() => handleReject(event._id)}
                      className="flex-1"
                    >
                      <AlertTriangle className="h-4 w-4 mr-1" />
                      Reject
                    </Button>
                  </div>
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