import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { useLocation } from "wouter";
import { api } from "@/lib/api";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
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
  Calendar,
  ArrowRight,
  BookOpen,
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
  const { currentUser, hoverMagnification } = useStore();
  const [, setLocation] = useLocation();

  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [recentRegistrations, setRecentRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Analytics
        try {
          const res = await api.get("/student/analytics");
          setAnalytics(res.data);
        } catch {
          setAnalytics({
            totalRegisteredEvents: 0,
            totalAttendedEvents: 0,
            joinedClubsCount: 0,
          });
        }

        // Events
        try {
          const res = await api.get("/events");
          const events = res.data?.data || res.data || [];
          const future = events
            .filter((e: Event) => new Date(e.date) > new Date())
            .sort(
              (a: Event, b: Event) =>
                new Date(a.date).getTime() - new Date(b.date).getTime()
            )
            .slice(0, 3);
          setUpcomingEvents(future);
        } catch {
          setUpcomingEvents([]);
        }

        // Activity
        try {
          const res = await api.get("/student/registrations");
          const activity = res.data?.data || res.data || [];
          setRecentRegistrations(activity.slice(0, 5));
        } catch {
          setRecentRegistrations([]);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (!currentUser) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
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
      <div className="container mx-auto px-4 py-8 animate-pulse space-y-6">
        <div className="h-10 w-1/3 bg-muted rounded" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-32 bg-muted rounded" />
          <div className="h-32 bg-muted rounded" />
          <div className="h-32 bg-muted rounded" />
        </div>
      </div>
    );
  }

  const stats = analytics || {
    totalRegisteredEvents: 0,
    totalAttendedEvents: 0,
    joinedClubsCount: 0,
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-8 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back,{" "}
            <span className="font-medium text-foreground">
              {currentUser.name}
            </span>
          </p>
          <p className="text-sm text-muted-foreground">
            {format(new Date(), "EEEE, MMMM do, yyyy")}
          </p>
        </div>

        <div className="flex gap-3">
          <Button onClick={() => setLocation("/student/scan")} className="gap-2">
            <QrCode className="h-5 w-5" />
            Scan QR
          </Button>
          <Button
            variant="outline"
            onClick={() => setLocation("/events")}
            className="gap-2"
          >
            <Calendar className="h-4 w-4" />
            Find Events
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            label: "Events Registered",
            value: stats.totalRegisteredEvents,
            icon: CalendarDays,
          },
          {
            label: "Events Attended",
            value: stats.totalAttendedEvents,
            icon: Clock,
          },
          {
            label: "Active Memberships",
            value: stats.joinedClubsCount,
            icon: Users,
          },
        ].map(({ label, value, icon: Icon }) => (
          <Card
            key={label}
            className="transition hover:shadow-xl"
            onMouseEnter={(e) =>
              (e.currentTarget.style.transform = `scale(${hoverMagnification})`)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.transform = "scale(1)")
            }
          >
            <CardContent className="pt-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="text-3xl font-bold mt-1">{value}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Icon className="h-6 w-6 text-primary" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left */}
        <div className="lg:col-span-2 space-y-8">
          <StudentNotifications />

          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Upcoming Events
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation("/events")}
              >
                View all
              </Button>
            </div>

            {upcomingEvents.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {upcomingEvents.map((event) => (
                  <Card
                    key={event._id || event.id}
                    className="cursor-pointer border-l-4 border-l-primary"
                    onClick={() => setLocation("/events")}
                  >
                    <CardContent className="p-4">
                      <div className="flex justify-between mb-2">
                        <Badge variant="secondary">
                          {event.club?.name || "Campus Event"}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(event.date), "MMM d, h:mm a")}
                        </span>
                      </div>
                      <h3 className="font-semibold line-clamp-1">
                        {event.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {event.location || "Location TBD"}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="bg-muted/40">
                <CardContent className="py-8 text-center text-muted-foreground">
                  No upcoming events.
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Right */}
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <Activity className="h-5 w-5 text-primary" />
            Recent Activity
          </h2>
          <Card>
            <ScrollArea className="h-[420px]">
              <div className="p-4 space-y-4">
                {recentRegistrations.length > 0 ? (
                  recentRegistrations.map((reg) => (
                    <div
                      key={reg._id || reg.id}
                      className="flex gap-3 pb-3 border-b last:border-0"
                    >
                      <div
                        className={`h-2 w-2 mt-2 rounded-full ${
                          reg.registrationStatus === "approved"
                            ? "bg-green-500"
                            : reg.registrationStatus === "rejected"
                            ? "bg-red-500"
                            : "bg-yellow-500"
                        }`}
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium">
                          {reg.event?.title || "Unknown Event"}
                        </p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {reg.registrationStatus}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(reg.updatedAt), "PPp")}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-center text-muted-foreground py-8">
                    No activity yet.
                  </p>
                )}
              </div>
            </ScrollArea>
          </Card>
        </div>
      </div>
    </div>
  );
}
