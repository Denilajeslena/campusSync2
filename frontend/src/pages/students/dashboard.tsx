import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { useLocation } from "wouter";
import { api } from "@/lib/api";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

import {
  CalendarDays,
  Users,
  Clock,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import StudentNotifications from "@/components/StudentNotifications";

export default function StudentDashboard() {
  const { currentUser } = useStore();
  const { hoverMagnification } = useStore();
  const [, setLocation] = useLocation();

  const [analytics, setAnalytics] = useState<{
    totalRegisteredEvents: number;
    totalAttendedEvents: number;
  } | null>(null);

  // 🔹 Fetch analytics from backend
  useEffect(() => {
    api
      .get("/student/analytics")
      .then((res) => {
        setAnalytics(res.data);
      })
      .catch(() => {
        setAnalytics({
          totalRegisteredEvents: 0,
          totalAttendedEvents: 0,
        });
      });
  }, []);

  // 🔒 Auth guard
  if (!currentUser) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-3xl font-bold mb-4">Access Denied</h1>
        <p className="text-muted-foreground mb-6">
          Please log in to view your dashboard.
        </p>
        <Button onClick={() => setLocation("/auth")}>Log In</Button>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-muted-foreground">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8 min-h-screen">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">
          Welcome back, {currentUser.name}!
        </h1>
        <p className="text-muted-foreground text-lg">
          {currentUser.department &&
            `${currentUser.department} • Year ${currentUser.year}`}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/30 hover:border-purple-500/50" onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = `scale(${hoverMagnification})`}} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = 'scale(1)'}}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">
                  Registered Events
                </p>
                <p className="text-3xl font-bold">
                  {analytics.totalRegisteredEvents}
                </p>
              </div>
              <CalendarDays className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/30 hover:border-purple-500/50" onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = `scale(${hoverMagnification})`}} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = 'scale(1)'}}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">
                  Attended Events
                </p>
                <p className="text-3xl font-bold">
                  {analytics.totalAttendedEvents}
                </p>
              </div>
              <Clock className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/30 hover:border-purple-500/50" onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = `scale(${hoverMagnification})`}} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = 'scale(1)'}}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">
                  Joined Clubs
                </p>
                <p className="text-3xl font-bold">—</p>
              </div>
              <Users className="h-8 w-8 text-secondary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Notifications Section */}
      <StudentNotifications />

      {/* Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/30 hover:scale-[1.05] hover:border-purple-500/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5" />
              Events
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Browse and register for upcoming events.
            </p>
            <Button
              className="w-full justify-between"
              onClick={() => setLocation("/events")}
            >
              View Events
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>

        <Card className="transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/30 hover:border-purple-500/50" onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = `scale(${hoverMagnification})`}} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = 'scale(1)'}}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Clubs
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Explore and join student clubs.
            </p>
            <Button
              className="w-full justify-between"
              onClick={() => setLocation("/clubs")}
            >
              Explore Clubs
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Status */}
      <Card className="bg-muted/40 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/30 hover:border-purple-500/50" onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = `scale(${hoverMagnification})`}} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = 'scale(1)'}}>
        <CardContent className="pt-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">
              Attendance Status
            </p>
            <Badge variant="secondary" className="mt-1">
              {analytics.totalAttendedEvents > 0
                ? "Active Participant"
                : "No attendance yet"}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
