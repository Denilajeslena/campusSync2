import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useClubAdminData } from "@/hooks/useClubAdminData";
import { useAuthStore } from "@/lib/authStore";
import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { TrendingUp, Users, Calendar, Target } from "lucide-react";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

// Animated counter component
function AnimatedCounter({ value, duration = 2000 }: { value: number; duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    const increment = end / (duration / 16);
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [value, duration]);

  return <span>{count}</span>;
}

// Animated metric card
function AnimatedMetricCard({ 
  title, 
  value, 
  icon, 
  delay = 0,
  isPercentage = false 
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  delay?: number;
  isPercentage?: boolean;
}) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <Card className={`transition-all duration-700 hover:scale-105 hover:shadow-lg hover:-translate-y-1 ${
      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
    }`}>
      <CardContent className="p-4 flex items-center justify-between">
        <div>
          <p className={`text-sm text-muted-foreground transition-opacity duration-500 ${
            isVisible ? 'opacity-100' : 'opacity-0'
          }`} style={{ transitionDelay: `${delay + 300}ms` }}>
            {title}
          </p>
          <p className="text-2xl font-bold">
            <AnimatedCounter value={value} />
            {isPercentage && '%'}
          </p>
        </div>
        <div className="transition-all duration-300 hover:scale-110 hover:rotate-3">
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}

export default function ClubAnalyticsPage() {
  const clubSlug = useAuthStore(state => state.clubSlug);
  const { club, analytics, loading } = useClubAdminData();
  const [pageVisible, setPageVisible] = useState(false);

  useEffect(() => {
    setPageVisible(true);
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-xl bg-muted" />
        ))}
        <div className="text-center text-muted-foreground">Loading analytics...</div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No analytics data available
      </div>
    );
  }

  return (
    <div className={`space-y-8 transition-all duration-1000 ${
      pageVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
    }`}>
      {/* HEADER */}
      <div className={`transition-all duration-700 ${
        pageVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
      }`}>
        <h1 className="text-3xl font-bold">
          {club?.name || "Club"} Analytics
        </h1>
        <p className="text-muted-foreground">
          Insights and performance metrics for your club
        </p>
      </div>

      {/* KEY METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AnimatedMetricCard
          title="Total Events"
          value={analytics.totalEvents}
          icon={<Calendar className="h-8 w-8 text-blue-500" />}
          delay={100}
        />
        
        <AnimatedMetricCard
          title="Total Registrations"
          value={analytics.totalRegistrations}
          icon={<Users className="h-8 w-8 text-green-500" />}
          delay={200}
        />

        <AnimatedMetricCard
          title="Total Attendance"
          value={analytics.totalAttendance}
          icon={<Target className="h-8 w-8 text-purple-500" />}
          delay={300}
        />

        <AnimatedMetricCard
          title="Utilization Rate"
          value={analytics.utilizationRate}
          icon={<TrendingUp className="h-8 w-8 text-orange-500" />}
          delay={400}
          isPercentage={true}
        />
      </div>

      {/* CHARTS GRID */}
      <div className={`grid grid-cols-1 lg:grid-cols-2 gap-6 transition-all duration-700 ${
        pageVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`} style={{ transitionDelay: '600ms' }}>
        {/* MONTHLY TRENDS */}
        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader>
            <CardTitle>Monthly Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.monthlyStats}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="events" 
                  stroke="#8884d8" 
                  strokeWidth={3}
                  name="Events"
                  dot={{ r: 4, strokeWidth: 2 }}
                  activeDot={{ r: 6, strokeWidth: 2, fill: '#8884d8' }}
                  className="animate-pulse"
                />
                <Line 
                  type="monotone" 
                  dataKey="registrations" 
                  stroke="#82ca9d" 
                  strokeWidth={3}
                  name="Registrations"
                  dot={{ r: 4, strokeWidth: 2 }}
                  activeDot={{ r: 6, strokeWidth: 2, fill: '#82ca9d' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* EVENT PERFORMANCE */}
        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader>
            <CardTitle>Event Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.eventPerformance.slice(0, 5)}>
                <XAxis 
                  dataKey="eventTitle" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  interval={0}
                />
                <YAxis />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                  }}
                />
                <Bar 
                  dataKey="registrations" 
                  fill="#8884d8" 
                  name="Registrations"
                  radius={[4, 4, 0, 0]}
                  className="hover:opacity-80 transition-opacity duration-200"
                />
                <Bar 
                  dataKey="attendance" 
                  fill="#82ca9d" 
                  name="Attendance"
                  radius={[4, 4, 0, 0]}
                  className="hover:opacity-80 transition-opacity duration-200"
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* DETAILED STATS */}
      <div className={`grid grid-cols-1 lg:grid-cols-3 gap-6 transition-all duration-700 ${
        pageVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`} style={{ transitionDelay: '800ms' }}>
        {/* ATTENDANCE RATE */}
        <Card className="hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
          <CardHeader>
            <CardTitle>Attendance Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-4xl font-bold text-green-500 mb-2">
                <AnimatedCounter 
                  value={analytics.totalRegistrations > 0 
                    ? Math.round((analytics.totalAttendance / analytics.totalRegistrations) * 100)
                    : 0} 
                  duration={2500}
                />%
              </div>
              <p className={`text-sm text-muted-foreground transition-opacity duration-500`}
                 style={{ transitionDelay: '1200ms' }}>
                {analytics.totalAttendance} out of {analytics.totalRegistrations} registered attendees
              </p>
            </div>
          </CardContent>
        </Card>

        {/* AVERAGE REGISTRATIONS */}
        <Card className="hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
          <CardHeader>
            <CardTitle>Avg. Registrations per Event</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-500 mb-2">
                <AnimatedCounter 
                  value={analytics.totalEvents > 0 
                    ? Math.round(analytics.totalRegistrations / analytics.totalEvents)
                    : 0}
                  duration={2500}
                />
              </div>
              <p className={`text-sm text-muted-foreground transition-opacity duration-500`}
                 style={{ transitionDelay: '1400ms' }}>
                Based on {analytics.totalEvents} events
              </p>
            </div>
          </CardContent>
        </Card>

        {/* GROWTH INDICATOR */}
        <Card className="hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className={`flex justify-between items-center transition-all duration-500 hover:bg-muted/50 p-2 rounded ${
                pageVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'
              }`} style={{ transitionDelay: '1000ms' }}>
                <span className="text-sm">This Month</span>
                <span className="font-semibold">
                  {analytics.monthlyStats[analytics.monthlyStats.length - 1]?.events || 0} events
                </span>
              </div>
              <div className={`flex justify-between items-center transition-all duration-500 hover:bg-muted/50 p-2 rounded ${
                pageVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'
              }`} style={{ transitionDelay: '1100ms' }}>
                <span className="text-sm">Registrations</span>
                <span className="font-semibold">
                  {analytics.monthlyStats[analytics.monthlyStats.length - 1]?.registrations || 0}
                </span>
              </div>
              <div className={`flex justify-between items-center transition-all duration-500 hover:bg-muted/50 p-2 rounded ${
                pageVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'
              }`} style={{ transitionDelay: '1200ms' }}>
                <span className="text-sm">Utilization</span>
                <span className="font-semibold text-green-500">
                  {analytics.utilizationRate}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* TOP PERFORMING EVENTS */}
      <Card className={`hover:shadow-lg transition-shadow duration-300 ${
        pageVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`} style={{ transitionDelay: '1000ms' }}>
        <CardHeader>
          <CardTitle>Top Performing Events</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics.eventPerformance
              .sort((a, b) => b.attendance - a.attendance)
              .slice(0, 5)
              .map((event, index) => (
                <div 
                  key={index} 
                  className={`flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted/50 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-pointer ${
                    pageVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'
                  }`}
                  style={{ transitionDelay: `${1200 + (index * 100)}ms` }}
                >
                  <div>
                    <h3 className="font-semibold hover:text-primary transition-colors duration-200">{event.eventTitle}</h3>
                    <p className="text-sm text-muted-foreground">
                      {event.registrations} registrations • {event.attendance} attended
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold transition-all duration-300 hover:scale-110">
                      <AnimatedCounter 
                        value={event.registrations > 0 
                          ? Math.round((event.attendance / event.registrations) * 100)
                          : 0}
                        duration={1500}
                      />%
                    </div>
                    <div className="text-xs text-muted-foreground">attendance rate</div>
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}