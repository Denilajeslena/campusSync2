import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { useLocation } from "wouter";
import { api } from "@/lib/api";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

import {
  CalendarDays,
  Users,
  Clock,
  QrCode,
  TrendingUp,
  Activity,
  Calendar
} from "lucide-react";
import StudentNotifications from "@/components/StudentNotifications";

interface AnalyticsData {
  totalRegisteredEvents: number;
  totalAttendedEvents: number;
  joinedClubsCount: number;
}

interface Event {
  _id: string;
  id?: string;
  title: string;
  date: string;
  location: string;
  club?: { name: string };
  image?: string;
}

interface Registration {
  _id: string;
  id?: string;
  event: Event;
  registrationStatus: string;
  attendance: string;
  updatedAt: string;
}

export default function StudentDashboard() {
  const { currentUser } = useStore();
  const [, setLocation] = useLocation();

  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [recentRegistrations, setRecentRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Analytics
        try {
          const analyticsRes = await api.get("/student/analytics");
          setAnalytics(analyticsRes.data || {
            totalRegisteredEvents: 0,
            totalAttendedEvents: 0,
            joinedClubsCount: 0
          });
        } catch (e) {
          console.warn("Analytics fetch failed", e);
          setAnalytics({
            totalRegisteredEvents: 0,
            totalAttendedEvents: 0,
            joinedClubsCount: 0
          });
        }

        // 2. Events
        try {
          // Strictly filter by clubs student is registered in
          const clubsRes = await api.get(`/student/profile/${currentUser.studentId}`);
          const studentClubs = clubsRes.data?.clubs || [];
          const eventsRes = await api.get(`/student/dashboard?studentId=${currentUser.studentId}`);
          const clubEvents = Array.isArray(eventsRes.data?.events) ? eventsRes.data.events : [];
          const filteredEvents = clubEvents.filter((e: Event) => studentClubs.includes(e.club));
          const futureEvents = filteredEvents
            .filter((e: Event) => new Date(e.date) > new Date())
            .sort((a: Event, b: Event) => new Date(a.date).getTime() - new Date(b.date).getTime())
            .slice(0, 3);
          setUpcomingEvents(futureEvents);
        } catch (e) {
          console.warn("Upcoming events fetch failed", e);
          setUpcomingEvents([]);
        }

        // 3. Registrations
        try {
          const activityRes = await api.get("/student/registrations");
          const rawActivity = activityRes.data?.data || activityRes.data;
          const activityList = Array.isArray(rawActivity) ? rawActivity : [];
          setRecentRegistrations(activityList.slice(0, 5));
        } catch (e) {
          console.warn("Registrations fetch failed", e);
          setRecentRegistrations([]);
        }

      } catch (error) {
        console.error("Dashboard global fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // 🔒 Auth guard
  if (!currentUser) {
    return (
      <div className="container mx-auto px-4 py-8 text-center min-h-[50vh] flex flex-col items-center justify-center">
        <h1 className="text-3xl font-bold mb-4">Access Denied</h1>
        <p className="text-muted-foreground mb-6">
          Please log in to view your dashboard.
        </p>
        <Button onClick={() => setLocation("/auth")}>Log In</Button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 animate-pulse space-y-8">
        <div className="h-12 w-1/3 bg-muted rounded"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-32 bg-muted rounded"></div>
          <div className="h-32 bg-muted rounded"></div>
          <div className="h-32 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  // Ensure analytics object exists even if null (though logic above handles it)
  const stats = analytics || { totalRegisteredEvents: 0, totalAttendedEvents: 0, joinedClubsCount: 0 };

  return (
    <div className="container mx-auto px-4 py-8 space-y-8 min-h-screen">

      {/* 🔹 Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">
            Dashboard
          </h1>
          <p className="text-muted-foreground text-lg">
            Welcome back, <span className="text-foreground font-medium">{currentUser.name}</span>
          </p>
          <p className="text-sm text-muted-foreground">
            {format(new Date(), "EEEE, MMMM do, yyyy")}
          </p>
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          <Button
            className="flex-1 md:flex-none gap-2"
            size="lg"
            onClick={() => setLocation("/student/scan")}
          >
            <QrCode className="h-5 w-5" />
            Scan QR
          </Button>
          <Button
            variant="outline"
            className="flex-1 md:flex-none gap-2"
            onClick={() => setLocation("/events")}
          >
            <Calendar className="h-4 w-4" />
            Find Events
          </Button>
        </div>
      </div>

      {/* 🔹 Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">
                  Events Registered
                </p>
                <p className="text-3xl font-bold mt-2">
                  {stats.totalRegisteredEvents}
                </p>
              </div>
              <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
                <CalendarDays className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">
                  Events Attended
                </p>
                <div className="flex items-end gap-2 text-green-600">
                  <p className="text-3xl font-bold mt-2 text-foreground">
                    {stats.totalAttendedEvents}
                  </p>
                </div>
              </div>
              <div className="h-12 w-12 bg-green-500/10 rounded-full flex items-center justify-center">
                <Clock className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">
                  Active Memberships
                </p>
                <p className="text-3xl font-bold mt-2">
                  {stats.joinedClubsCount}
                </p>
              </div>
              <div className="h-12 w-12 bg-indigo-500/10 rounded-full flex items-center justify-center">
                <Users className="h-6 w-6 text-indigo-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 🔹 Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left Column: Notifications & Upcoming */}
        <div className="lg:col-span-2 space-y-8">
          <StudentNotifications />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Upcoming Events
              </h2>
              <Button variant="ghost" size="sm" onClick={() => setLocation("/events")}>View all</Button>
            </div>

            {upcomingEvents && upcomingEvents.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {upcomingEvents.map((event) => (
                  <Card
                    key={event._id || event.id}
                    className="hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-primary"
                    onClick={() => setLocation(`/events`)}
                  >
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <Badge variant="secondary" className="text-xs">
                          {event.club?.name || "Campus Event"}
                        </Badge>
                        <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded">
                          {event.date ? format(new Date(event.date), "MMM d, h:mm a") : "TBD"}
                        </span>
                      </div>
                      <h3 className="font-semibold line-clamp-1 mb-1">{event.title}</h3>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <span className="truncate">{event.location || "Location TBD"}</span>
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="bg-muted/50 border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-8 text-center">
                  <p className="text-muted-foreground">No upcoming events found.</p>
                  <Button variant="link" onClick={() => setLocation("/events")}>Explore events</Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Right Column: Recent Activity */}
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
              <Activity className="h-5 w-5 text-primary" />
              Recent Activity
            </h2>
            <Card>
              <ScrollArea className="h-[400px]">
                <div className="p-4 space-y-4">
                  {recentRegistrations && recentRegistrations.length > 0 ? (
                    recentRegistrations.map((reg) => (
                      <div key={reg._id || reg.id} className="flex items-start gap-4 pb-4 border-b last:border-0 last:pb-0">
                        <div className={`mt-1 h-2 w-2 rounded-full ${reg.registrationStatus === 'approved' ? 'bg-green-500' :
                          reg.registrationStatus === 'rejected' ? 'bg-red-500' : 'bg-yellow-500'
                          }`} />
                        <div className="space-y-1 flex-1">
                          <p className="text-sm font-medium leading-none">{reg.event?.title || "Unknown Event"}</p>
                          <p className="text-xs text-muted-foreground">
                            Status: <span className="capitalize">{reg.registrationStatus}</span>
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {reg.updatedAt ? format(new Date(reg.updatedAt), "PPp") : "-"}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground text-sm">
                      No activity yet.
                    </div>
                  )}
                </div>
              </ScrollArea>
            </Card>
          </div>
        </div>

      </div>
    </div>
  );
}
