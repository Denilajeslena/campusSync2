import { Calendar, Users, TrendingUp, Clock, Star, Award, Zap, Target } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/lib/store";
import { useLocation } from "wouter";
import PendingRegistrations from "@/components/PendingRegistrations";

export default function Dashboard() {
  const { events, clubs } = useStore();
  const [, setLocation] = useLocation();
  
  const upcomingEvents = events.filter(e => e.status === "upcoming").slice(0, 3);
  const totalMembers = clubs.reduce((sum, club) => sum + club.members, 0);
  const avgAttendance = Math.round((events.reduce((sum, e) => sum + (e.registered / e.capacity * 100), 0) / events.length));
  
  const stats = [
    {
      title: "Total Events",
      value: events.length.toString(),
      change: "+12%",
      icon: Calendar,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "Active Members",
      value: totalMembers.toString(),
      change: "+8%",
      icon: Users,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
    {
      title: "Event Attendance",
      value: `${avgAttendance}%`,
      change: "+5%",
      icon: TrendingUp,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
    {
      title: "Club Rating",
      value: "4.8",
      change: "+0.2",
      icon: Star,
      color: "text-yellow-500",
      bgColor: "bg-yellow-500/10",
    },
  ];

  const recentActivity = [
    { action: "New member joined", user: "Alex Rivera", time: "2 hours ago", type: "member" },
    { action: "Event approved", event: "AI Workshop", time: "4 hours ago", type: "event" },
    { action: "Registration milestone", event: "50+ signups for Robotics Competition", time: "1 day ago", type: "milestone" },
    { action: "Feedback received", event: "4.9★ rating for last workshop", time: "2 days ago", type: "feedback" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm lg:text-base">Welcome back, Sarah! Here's what's happening with Tech Innovators.</p>
        </div>
        <Badge className="bg-primary/10 text-primary border-primary/20 self-start sm:self-auto">
          <Zap className="w-3 h-3 mr-1" />
          Club Admin
        </Badge>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="glass-card border-border/50 hover:border-primary/50 transition-all duration-300">
              <CardContent className="p-4 lg:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                    <p className="text-xl lg:text-2xl font-bold text-foreground">{stat.value}</p>
                    <p className="text-xs text-green-500 font-medium">{stat.change} from last month</p>
                  </div>
                  <div className={`${stat.bgColor} p-2 lg:p-3 rounded-lg`}>
                    <Icon className={`w-5 h-5 lg:w-6 lg:h-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Pending Registrations Section */}
      <PendingRegistrations />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6">
        {/* Upcoming Events */}
        <Card className="glass-card border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              Upcoming Events
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {upcomingEvents.map((event, index) => (
              <div key={event.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 lg:p-4 rounded-lg bg-accent/50 border border-border/50 gap-3 sm:gap-0">
                <div className="flex-1">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1">
                    <h4 className="font-semibold text-foreground">{event.title}</h4>
                    <Badge variant="default" className="text-xs self-start">
                      {event.status}
                    </Badge>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(event.date).toLocaleDateString()} at {new Date(event.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {event.registered} registered
                    </span>
                  </div>
                </div>
                <Badge variant="outline" className="ml-0 sm:ml-4 self-start">
                  {event.category}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="glass-card border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-start gap-3 p-3 rounded-lg hover:bg-accent/30 transition-colors">
                <div className={`w-2 h-2 rounded-full mt-2 ${
                  activity.type === "member" ? "bg-green-500" :
                  activity.type === "event" ? "bg-blue-500" :
                  activity.type === "milestone" ? "bg-purple-500" :
                  "bg-yellow-500"
                }`} />
                <div className="flex-1">
                  <p className="text-sm text-foreground">
                    <span className="font-medium">{activity.action}</span>
                    {activity.user && <span className="text-primary"> {activity.user}</span>}
                    {activity.event && <span className="text-primary"> {activity.event}</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">{activity.time}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="glass-card border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5 text-primary" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-3 gap-4">
            <button 
              className="p-4 rounded-lg bg-primary/10 hover:bg-primary/20 border border-primary/20 transition-colors text-left"
              onClick={() => setLocation('/club-admin/events')}
            >
              <Calendar className="w-6 h-6 text-primary mb-2" />
              <h4 className="font-semibold text-foreground">Create Event</h4>
              <p className="text-sm text-muted-foreground">Schedule a new club event</p>
            </button>
            <button 
              className="p-4 rounded-lg bg-green-500/10 hover:bg-green-500/20 border border-green-500/20 transition-colors text-left"
              onClick={() => setLocation('/club-admin/members')}
            >
              <Users className="w-6 h-6 text-green-500 mb-2" />
              <h4 className="font-semibold text-foreground">Invite Members</h4>
              <p className="text-sm text-muted-foreground">Send club invitations</p>
            </button>
            <button 
              className="p-4 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 transition-colors text-left"
              onClick={() => setLocation('/club-admin/analytics')}
            >
              <TrendingUp className="w-6 h-6 text-purple-500 mb-2" />
              <h4 className="font-semibold text-foreground">View Analytics</h4>
              <p className="text-sm text-muted-foreground">Check club performance</p>
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}