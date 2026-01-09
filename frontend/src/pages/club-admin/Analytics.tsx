import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp, 
  Calendar, 
  Users, 
  Target, 
  Clock, 
  Award,
  BarChart3,
  PieChart,
  Activity
} from "lucide-react";
import { useStore } from "@/lib/store";

export default function Analytics() {
  const { events, clubs } = useStore();
  
  // Calculate analytics data
  const totalEvents = events.length;
  const completedEvents = events.filter(e => e.status === "past").length;
  const upcomingEvents = events.filter(e => e.status === "upcoming").length;
  const totalRegistrations = events.reduce((sum, e) => sum + e.registered, 0);
  const avgAttendance = Math.round(totalRegistrations / totalEvents);
  const totalCapacity = events.reduce((sum, e) => sum + e.capacity, 0);
  const utilizationRate = Math.round((totalRegistrations / totalCapacity) * 100);

  // Category breakdown
  const categoryStats = events.reduce((acc, event) => {
    acc[event.category] = (acc[event.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const mostPopularCategory = Object.entries(categoryStats)
    .sort(([,a], [,b]) => b - a)[0]?.[0] || "Workshop";

  // Mock time-based data
  const monthlyData = [
    { month: "Jan", events: 3, registrations: 145 },
    { month: "Feb", events: 4, registrations: 189 },
    { month: "Mar", events: 6, registrations: 234 },
    { month: "Apr", events: 5, registrations: 198 },
    { month: "May", events: 7, registrations: 267 },
    { month: "Jun", events: 4, registrations: 156 }
  ];

  const peakTimes = [
    { time: "2:00 PM - 4:00 PM", percentage: 35 },
    { time: "10:00 AM - 12:00 PM", percentage: 28 },
    { time: "6:00 PM - 8:00 PM", percentage: 22 },
    { time: "4:00 PM - 6:00 PM", percentage: 15 }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Performance Analytics</h1>
          <p className="text-muted-foreground text-sm lg:text-base">Track your club's growth and engagement metrics</p>
        </div>
        <Badge className="bg-primary/10 text-primary border-primary/20 self-start sm:self-auto">
          <Activity className="w-3 h-3 mr-1" />
          Live Data
        </Badge>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
          <TabsTrigger value="engagement">Engagement</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6">
            <Card className="glass-card border-border/50">
              <CardContent className="p-4 lg:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Events</p>
                    <p className="text-2xl font-bold text-foreground">{totalEvents}</p>
                    <p className="text-xs text-green-500 font-medium">+12% this month</p>
                  </div>
                  <div className="bg-blue-500/10 p-3 rounded-lg">
                    <Calendar className="w-6 h-6 text-blue-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card border-border/50">
              <CardContent className="p-4 lg:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Registrations</p>
                    <p className="text-2xl font-bold text-foreground">{totalRegistrations}</p>
                    <p className="text-xs text-green-500 font-medium">+18% this month</p>
                  </div>
                  <div className="bg-green-500/10 p-3 rounded-lg">
                    <Users className="w-6 h-6 text-green-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card border-border/50">
              <CardContent className="p-4 lg:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Avg. Attendance</p>
                    <p className="text-2xl font-bold text-foreground">{avgAttendance}</p>
                    <p className="text-xs text-green-500 font-medium">+5% this month</p>
                  </div>
                  <div className="bg-purple-500/10 p-3 rounded-lg">
                    <TrendingUp className="w-6 h-6 text-purple-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card border-border/50">
              <CardContent className="p-4 lg:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Utilization Rate</p>
                    <p className="text-2xl font-bold text-foreground">{utilizationRate}%</p>
                    <p className="text-xs text-green-500 font-medium">+3% this month</p>
                  </div>
                  <div className="bg-orange-500/10 p-3 rounded-lg">
                    <Target className="w-6 h-6 text-orange-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Monthly Performance */}
            <Card className="glass-card border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  Monthly Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {monthlyData.map((data, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{data.month}</span>
                        <span className="text-muted-foreground">{data.events} events, {data.registrations} registrations</span>
                      </div>
                      <div className="w-full bg-accent/30 rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all duration-500" 
                          style={{ width: `${(data.registrations / 300) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Category Breakdown */}
            <Card className="glass-card border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-primary" />
                  Event Categories
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(categoryStats).map(([category, count], index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${
                          index === 0 ? 'bg-blue-500' :
                          index === 1 ? 'bg-green-500' :
                          index === 2 ? 'bg-purple-500' :
                          'bg-orange-500'
                        }`} />
                        <span className="text-sm font-medium">{category}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">{count} events</span>
                        <Badge variant="outline" className="text-xs">
                          {Math.round((count / totalEvents) * 100)}%
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="events" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="glass-card border-border/50">
              <CardHeader>
                <CardTitle>Event Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Completed</span>
                  <Badge variant="default">{completedEvents}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Upcoming</span>
                  <Badge variant="secondary">{upcomingEvents}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Success Rate</span>
                  <Badge variant="outline">{Math.round((completedEvents / totalEvents) * 100)}%</Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card border-border/50">
              <CardHeader>
                <CardTitle>Popular Category</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">{mostPopularCategory}</div>
                  <p className="text-sm text-muted-foreground">Most organized event type</p>
                </div>
                <div className="pt-4 border-t border-border/50">
                  <p className="text-xs text-muted-foreground text-center">
                    {categoryStats[mostPopularCategory]} out of {totalEvents} events
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card border-border/50">
              <CardHeader>
                <CardTitle>Capacity Utilization</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-500 mb-2">{utilizationRate}%</div>
                  <p className="text-sm text-muted-foreground">Average capacity filled</p>
                </div>
                <div className="w-full bg-accent/30 rounded-full h-3">
                  <div 
                    className="bg-green-500 h-3 rounded-full transition-all duration-500" 
                    style={{ width: `${utilizationRate}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="engagement" className="space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card className="glass-card border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  Peak Registration Times
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {peakTimes.map((time, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{time.time}</span>
                        <span className="text-muted-foreground">{time.percentage}%</span>
                      </div>
                      <div className="w-full bg-accent/30 rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all duration-500" 
                          style={{ width: `${time.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-primary" />
                  Top Performing Events
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {events.slice(0, 4).map((event, index) => (
                    <div key={event.id} className="flex items-center justify-between p-3 rounded-lg bg-accent/30">
                      <div>
                        <p className="font-medium text-sm">{event.title}</p>
                        <p className="text-xs text-muted-foreground">{event.category}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{Math.round((event.registered / event.capacity) * 100)}%</p>
                        <p className="text-xs text-muted-foreground">{event.registered}/{event.capacity}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle>Growth Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-500 mb-1">+23%</div>
                  <p className="text-sm text-muted-foreground">Event Creation</p>
                  <p className="text-xs text-muted-foreground">vs last month</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-500 mb-1">+18%</div>
                  <p className="text-sm text-muted-foreground">Registration Rate</p>
                  <p className="text-xs text-muted-foreground">vs last month</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-500 mb-1">+12%</div>
                  <p className="text-sm text-muted-foreground">Attendance Rate</p>
                  <p className="text-xs text-muted-foreground">vs last month</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-500 mb-1">+8%</div>
                  <p className="text-sm text-muted-foreground">Member Engagement</p>
                  <p className="text-xs text-muted-foreground">vs last month</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle>Insights & Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                  <h4 className="font-medium text-green-500 mb-2">✓ Strong Performance</h4>
                  <p className="text-sm text-muted-foreground">Your {mostPopularCategory.toLowerCase()} events have the highest attendance rate. Consider organizing more in this category.</p>
                </div>
                <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                  <h4 className="font-medium text-blue-500 mb-2">📈 Growth Opportunity</h4>
                  <p className="text-sm text-muted-foreground">Peak registration time is 2-4 PM. Schedule important announcements during this window for maximum reach.</p>
                </div>
                <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                  <h4 className="font-medium text-orange-500 mb-2">⚡ Quick Win</h4>
                  <p className="text-sm text-muted-foreground">Your capacity utilization is {utilizationRate}%. Consider smaller venues for better atmosphere and cost efficiency.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}