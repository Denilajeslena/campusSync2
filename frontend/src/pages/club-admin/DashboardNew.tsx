import { useState, useEffect } from "react";
import {
  Users,
  Activity,
  Calendar,
  BarChart3,
  Plus,
  Clock,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { useLocation } from "wouter";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/lib/authStore";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

interface DashboardStats {
  totalEvents: number;
  upcomingEvents: number;
  pastEvents: number;
  pendingRegistrations: number;
}

interface Event {
  _id: string;
  title: string;
  date: string;
  status: string;
  capacity: number;
}

interface ClubInfo {
  _id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
}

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

function StatCard({
  title,
  value,
  icon,
  trend,
  trendValue,
  delay = 0,
}: {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  trend?: "up" | "down";
  trendValue?: string;
  delay?: number;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  const cardVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { 
        duration: 0.6, 
        ease: [0.22, 1, 0.36, 1],
        delay: delay / 1000
      }
    },
    hover: {
      y: -8,
      scale: 1.02,
      transition: { duration: 0.3, ease: "easeOut" }
    }
  };

  const iconVariants = {
    hover: {
      scale: 1.1,
      transition: { duration: 0.3 }
    }
  };

  const trendColorClass = trend === 'up' ? 'text-green-600' : 'text-red-400';

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate={isVisible ? "visible" : "hidden"}
      whileHover="hover"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <Card className="transition-all duration-300 cursor-pointer hover:shadow-lg rounded-xl">
        <CardContent className="p-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-1">{title}</p>
            <p className="text-3xl font-bold">
              {typeof value === 'number' ? <AnimatedCounter value={value} /> : value}
            </p>
            {trend && trendValue && (
              <div className={`flex items-center mt-2 text-sm ${trendColorClass}`}>
                {trend === 'up' ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                {trendValue}
              </div>
            )}
          </div>
          <motion.div 
            className="text-primary bg-primary/10 p-3 rounded-full"
            variants={iconVariants}
            animate={isHovered ? "hover" : ""}
          >
            {icon}
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function ClubAdminDashboard() {
  const [location, setLocation] = useLocation();
  const { clubSlug, token } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [clubInfo, setClubInfo] = useState<ClubInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!token || !clubSlug) return;

      try {
        const headers = { Authorization: `Bearer ${token}` };

        const [statsRes, eventsRes, clubRes] = await Promise.all([
          axios.get(`${API_URL}/club-admin/dashboard/stats`, { headers }),
          axios.get(`${API_URL}/club-admin/events?limit=5`, { headers }),
          axios.get(`${API_URL}/club-admin/my-club`, { headers }),
        ]);

        setStats(statsRes.data);
        setEvents(eventsRes.data.slice(0, 5));
        setClubInfo(clubRes.data);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, clubSlug]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <motion.div 
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <div>
          <h1 className="text-4xl font-bold flex items-center gap-3">
            {clubInfo?.name || "Club"} Dashboard
          </h1>
          <p className="text-muted-foreground text-lg mt-1">
            {clubInfo?.description || "Manage your club events and activities"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button 
            onClick={() => setLocation(`/club/${clubSlug}/admin/events/create`)}
            className="transition-all duration-300"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Event
          </Button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard
          title="Total Events"
          value={stats?.totalEvents || 0}
          icon={<Calendar className="w-6 h-6" />}
          delay={100}
        />
        <StatCard
          title="Upcoming Events"
          value={stats?.upcomingEvents || 0}
          icon={<Activity className="w-6 h-6" />}
          delay={200}
        />
        <StatCard
          title="Past Events"
          value={stats?.pastEvents || 0}
          icon={<BarChart3 className="w-6 h-6" />}
          delay={300}
        />
        <StatCard
          title="Pending Registrations"
          value={stats?.pendingRegistrations || 0}
          icon={<Users className="w-6 h-6" />}
          delay={400}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.5 }}
      >
        <Card className="rounded-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Recent Events
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {events.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No events yet. Create your first event!</p>
                <Button 
                  onClick={() => setLocation(`/club/${clubSlug}/admin/events/create`)}
                  className="mt-4"
                  variant="outline"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Event
                </Button>
              </div>
            ) : (
              events.map((event, index) => (
                <motion.div
                  key={event._id}
                  className="flex items-center justify-between border rounded-lg px-4 py-3 cursor-pointer hover:bg-accent transition-all duration-300"
                  onClick={() => setLocation(`/club/${clubSlug}/admin/events/${event._id}`)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.6 + index * 0.1 }}
                  whileHover={{ scale: 1.02, x: 4 }}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-full">
                      <Calendar className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{event.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(event.date).toLocaleDateString()} • Capacity: {event.capacity}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      event.status === "approved"
                        ? "default"
                        : event.status === "pending"
                        ? "secondary"
                        : "outline"
                    }
                  >
                    {event.status}
                  </Badge>
                </motion.div>
              ))
            )}
          </CardContent>
        </Card>
      </motion.div>

      {events.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          <Card className="rounded-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                  variant="outline"
                  className="h-auto py-4 flex flex-col items-center gap-2"
                  onClick={() => setLocation(`/club/${clubSlug}/admin/events`)}
                >
                  <Calendar className="w-6 h-6" />
                  <span>View All Events</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-auto py-4 flex flex-col items-center gap-2"
                  onClick={() => setLocation(`/club/${clubSlug}/admin/registrations`)}
                >
                  <Users className="w-6 h-6" />
                  <span>Manage Registrations</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-auto py-4 flex flex-col items-center gap-2"
                  onClick={() => setLocation(`/club/${clubSlug}/admin/analytics`)}
                >
                  <BarChart3 className="w-6 h-6" />
                  <span>View Analytics</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
