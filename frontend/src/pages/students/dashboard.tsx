
import { useStore } from "@/lib/store";
import { useLocation } from "wouter";
import { format } from "date-fns";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Calendar,
  QrCode,
  Users,
  CalendarDays,
  TrendingUp,
} from "lucide-react";

interface AnalyticsData {
  totalRegisteredEvents: number;
  totalAttendedEvents: number;
  joinedClubsCount: number;
}

interface Event {
  _id: string;
  title: string;
  date: string;
  location: string;
}

export default function StudentDashboard() {
  const { currentUser } = useStore();
  const [, setLocation] = useLocation();

  // ✅ Demo data (no API delay)
  const analytics: AnalyticsData = {
    totalRegisteredEvents: 5,
    totalAttendedEvents: 3,
    joinedClubsCount: 2,
  };

  const upcomingEvents: Event[] = [
    {
      _id: "1",
      title: "Acoustic Night 2026",
      date: "2026-03-15",
      location: "Main Auditorium",
    },
    {
      _id: "2",
      title: "Sports Fest",
      date: "2026-11-12",
      location: "College Ground",
    },
  ];

  const studentName = currentUser?.name || "Student";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="container mx-auto px-6 py-10 space-y-10 min-h-screen"
    >
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back,{" "}
          <span className="text-foreground font-medium">
            {studentName}
          </span>
        </p>
        <p className="text-sm text-muted-foreground">
          {format(new Date(), "EEEE, MMMM do, yyyy")}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <AnimatedStat
          icon={<CalendarDays size={18} />}
          title="Events Registered"
          value={analytics.totalRegisteredEvents}
        />
        <AnimatedStat
          icon={<TrendingUp size={18} />}
          title="Events Attended"
          value={analytics.totalAttendedEvents}
        />
        <AnimatedStat
          icon={<Users size={18} />}
          title="Clubs Joined"
          value={analytics.joinedClubsCount}
        />
      </div>

      {/* Upcoming Events */}
      <div>
        <h2 className="text-xl font-semibold mb-4">
          Upcoming Events
        </h2>

        <div className="space-y-4">
          {upcomingEvents.map((event) => (
            <motion.div
              key={event._id}
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Card className="cursor-pointer border border-border hover:border-purple-500/40 transition">
                <CardContent className="p-5">
                  <h3 className="font-semibold text-lg">
                    {event.title}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {format(new Date(event.date), "PPP")}
                  </p>
                  <p className="text-muted-foreground text-sm">
                    {event.location}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <Button
          onClick={() => setLocation("/student/scan")}
          className="gap-2 bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-90 transition"
        >
          <QrCode className="h-4 w-4" />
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
    </motion.div>
  );
}

/* ---------- Animated Stat Card ---------- */

function AnimatedStat({
  icon,
  title,
  value,
}: {
  icon: React.ReactNode;
  title: string;
  value: number;
}) {
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
      <Card
        className="border border-border hover:border-blue-500/40 transition"
        style={{
          boxShadow:
            '0 0 16px 2px #2563eb55, 0 0 32px 4px #2563eb33', // blue-600 glow
        }}
      >
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">
            {title}
          </CardTitle>
          <div className="text-blue-500">{icon}</div>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">{value}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
