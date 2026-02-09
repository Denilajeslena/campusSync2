import { useState, useEffect } from "react";
import {
  Users,
  Activity,
  Calendar,
  BarChart3,
  Plus,
  QrCode,
  ClipboardList,
  TrendingUp,
  TrendingDown,
  Leaf,
  TreePine,
  Recycle,
  Clock,
  Music,
  Mic,
  Guitar,
  Volume2,
} from "lucide-react";
import { useLocation } from "wouter";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/lib/authStore";

const mockAttendanceData = [
  { time: "Tree Plantation", present: 45 },
  { time: "Campus Clean-up", present: 38 },
  { time: "Green Rally", present: 52 },
  { time: "Eco Workshop", present: 29 },
  { time: "Nature Walk", present: 41 },
];

const musicAttendanceData = [
  { time: "Concert Night", present: 85 },
  { time: "Open Mic", present: 62 },
  { time: "Band Practice", present: 45 },
  { time: "Music Workshop", present: 73 },
  { time: "Choir Session", present: 58 },
];

const mockRecentEvents = [
  {
    _id: "1",
    title: "Tree Plantation Drive",
    date: "2024-02-15",
    status: "approved",
    registrations: 45,
  },
  {
    _id: "2", 
    title: "Campus Clean-up",
    date: "2024-02-20",
    status: "upcoming",
    registrations: 38,
  },
  {
    _id: "3",
    title: "Green Awareness Rally",
    date: "2024-02-25",
    status: "pending",
    registrations: 52,
  },
];

const musicRecentEvents = [
  {
    _id: "1",
    title: "Annual Concert Night",
    date: "2024-02-15",
    status: "approved",
    registrations: 85,
  },
  {
    _id: "2", 
    title: "Open Mic Evening",
    date: "2024-02-20",
    status: "upcoming",
    registrations: 62,
  },
  {
    _id: "3",
    title: "Music Workshop",
    date: "2024-02-25",
    status: "pending",
    registrations: 73,
  },
];

const mockActivityFeed = [
  {
    id: 1,
    message: "32 students registered for Tree Plantation Drive",
    timestamp: "2h ago",
    icon: <TreePine className="w-4 h-4 text-green-500" />,
  },
  {
    id: 2,
    message: "Attendance marked for Campus Clean-up",
    timestamp: "5h ago", 
    icon: <Activity className="w-4 h-4 text-blue-500" />,
  },
  {
    id: 3,
    message: "New event approved: Green Awareness Rally",
    timestamp: "Yesterday",
    icon: <Calendar className="w-4 h-4 text-purple-500" />,
  },
  {
    id: 4,
    message: "15 new members joined Nature Club",
    timestamp: "2 days ago",
    icon: <Users className="w-4 h-4 text-orange-500" />,
  },
];

const musicActivityFeed = [
  {
    id: 1,
    message: "45 students registered for Annual Concert Night",
    timestamp: "2h ago",
    icon: <Music className="w-4 h-4 text-purple-400" />,
  },
  {
    id: 2,
    message: "Attendance marked for Open Mic Evening",
    timestamp: "5h ago", 
    icon: <Mic className="w-4 h-4 text-blue-400" />,
  },
  {
    id: 3,
    message: "New event approved: Music Workshop",
    timestamp: "Yesterday",
    icon: <Guitar className="w-4 h-4 text-orange-400" />,
  },
  {
    id: 4,
    message: "18 new members joined Music Club",
    timestamp: "2 days ago",
    icon: <Users className="w-4 h-4 text-pink-400" />,
  },
];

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
  isMusic = false,
}: {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  trend?: "up" | "down";
  trendValue?: string;
  delay?: number;
  isMusic?: boolean;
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
      rotate: isMusic ? [0, -5, 5, 0] : 0,
      transition: { duration: 0.3 }
    }
  };

  const glowClass = isMusic 
    ? 'hover:shadow-lg hover:shadow-purple-500/20 border-white/10' 
    : 'hover:shadow-lg hover:shadow-green-500/20 border-green-100';
  
  const iconBgClass = isMusic 
    ? 'text-purple-400 bg-purple-500/10 border border-purple-500/20' 
    : 'text-green-600 bg-green-50';

  const trendColorClass = trend === 'up' 
    ? (isMusic ? 'text-purple-400' : 'text-green-600') 
    : 'text-red-400';

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate={isVisible ? "visible" : "hidden"}
      whileHover="hover"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <Card className={`transition-all duration-300 cursor-pointer ${glowClass} rounded-xl`}>
        <CardContent className="p-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400 mb-1">{title}</p>
            <p className="text-3xl font-bold text-white">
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
            className={`${iconBgClass} p-3 rounded-full`}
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
  const clubSlug = useAuthStore(state => state.clubSlug);
  const [headerVisible, setHeaderVisible] = useState(false);

  useEffect(() => {
    setHeaderVisible(true);
  }, []);

  if (clubSlug === 'music') {
    return (
      <div className="space-y-8">
        <motion.div 
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <div>
            <h1 className="text-4xl font-bold text-white flex items-center gap-3">
              Music Club Dashboard 
              <motion.span 
                className="text-3xl"
                animate={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              >
                🎵
              </motion.span>
            </h1>
            <p className="text-gray-400 text-lg mt-1">
              Live overview of music club activities
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button 
              onClick={() => setLocation(`/club/${clubSlug}/admin/events/create`)}
              className="bg-purple-600 hover:bg-purple-700 transition-all duration-300"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Event
            </Button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          <StatCard
            title="Registrations"
            value={218}
            icon={<Users className="w-6 h-6" />}
            trend="up"
            trendValue="+15%"
            delay={100}
            isMusic={true}
          />
          <StatCard
            title="Present"
            value={185}
            icon={<Activity className="w-6 h-6" />}
            trend="up"
            trendValue="+12%"
            delay={200}
            isMusic={true}
          />
          <StatCard
            title="Events"
            value={8}
            icon={<Calendar className="w-6 h-6" />}
            trend="up"
            trendValue="+3"
            delay={300}
            isMusic={true}
          />
          <StatCard
            title="Utilization"
            value="85%"
            icon={<BarChart3 className="w-6 h-6" />}
            trend="up"
            trendValue="+8%"
            delay={400}
            isMusic={true}
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <motion.div 
            className="xl:col-span-2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            <Card className="border-white/10 rounded-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <BarChart3 className="w-5 h-5 text-purple-400" />
                  Attendance Trends
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={musicAttendanceData}>
                    <XAxis dataKey="time" stroke="#9CA3AF" />
                    <YAxis allowDecimals={false} stroke="#9CA3AF" />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'rgba(30, 30, 40, 0.95)',
                        border: '1px solid rgba(168, 85, 247, 0.3)',
                        borderRadius: '12px',
                        color: '#fff'
                      }}
                    />
                    <Bar 
                      dataKey="present" 
                      fill="url(#musicGradient)"
                      radius={[6, 6, 0, 0]}
                    />
                    <defs>
                      <linearGradient id="musicGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#A855F7" />
                        <stop offset="100%" stopColor="#7C3AED" />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <Card className="border-white/10 rounded-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Calendar className="w-5 h-5 text-purple-400" />
                  Recent Events
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {musicRecentEvents.map((event, index) => (
                  <motion.div
                    key={event._id}
                    className="flex items-center justify-between border border-white/10 rounded-lg px-4 py-3 cursor-pointer hover:bg-white/5 hover:shadow-md transition-all duration-300"
                    onClick={() => setLocation(`/club/${clubSlug}/admin/events/${event._id}/analytics`)}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.7 + index * 0.1 }}
                    whileHover={{ scale: 1.02, x: 4 }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-500/10 border border-purple-500/20 rounded-full">
                        {event.title.includes('Concert') ? <Music className="w-4 h-4 text-purple-400" /> :
                         event.title.includes('Mic') ? <Mic className="w-4 h-4 text-purple-400" /> :
                         <Guitar className="w-4 h-4 text-purple-400" />}
                      </div>
                      <div>
                        <p className="font-medium text-sm text-white">{event.title}</p>
                        <p className="text-xs text-gray-400">
                          {new Date(event.date).toLocaleDateString()} • {event.registrations} registered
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
                      className={
                        event.status === "approved" 
                          ? "bg-purple-500/20 text-purple-300 hover:bg-purple-500/30 border-purple-500/30"
                          : event.status === "upcoming"
                          ? "bg-blue-500/20 text-blue-300 border-blue-500/30"
                          : "border-gray-500/30 text-gray-400"
                      }
                    >
                      {event.status}
                    </Badge>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          <Card className="border-white/10 rounded-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Activity className="w-5 h-5 text-purple-400" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {musicActivityFeed.map((activity, index) => (
                  <motion.div
                    key={activity.id}
                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-white/5 transition-all duration-300 cursor-pointer"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.9 + index * 0.1 }}
                    whileHover={{ x: 4, backgroundColor: "rgba(255, 255, 255, 0.05)" }}
                  >
                    <motion.div 
                      className="p-2 bg-white/5 rounded-full border border-white/10"
                      whileHover={{ scale: 1.1 }}
                    >
                      {activity.icon}
                    </motion.div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">
                        {activity.message}
                      </p>
                      <div className="flex items-center gap-1 mt-1 text-xs text-gray-400">
                        <Clock className="w-3 h-3" />
                        {activity.timestamp}
                      </div>
                    </div>
                    <div className="w-2 h-2 bg-purple-400 rounded-full opacity-60"></div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (clubSlug !== 'nature') {
    return (
      <div className="space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Club Dashboard</h1>
            <p className="text-muted-foreground">Live overview of your club activity</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setLocation(`/club/${clubSlug}/admin/events/create`)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Event
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard title="Registrations" value={0} icon={<Users />} />
          <StatCard title="Present" value={0} icon={<Activity />} />
          <StatCard title="Events" value={0} icon={<Calendar />} />
          <StatCard title="Utilization" value="0%" icon={<BarChart3 />} />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className={`flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-all duration-1000 ${
        headerVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
      }`}>
        <div>
          <h1 className="text-4xl font-bold text-foreground flex items-center gap-3">
            Nature Club Dashboard 
            <span className="text-3xl">🌿</span>
          </h1>
          <p className="text-muted-foreground text-lg mt-1">
            Live overview of nature club activities
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard
          title="Registrations"
          value={128}
          icon={<Users className="w-6 h-6" />}
          trend="up"
          trendValue="+12%"
          delay={100}
        />
        <StatCard
          title="Present"
          value={94}
          icon={<Activity className="w-6 h-6" />}
          trend="up"
          trendValue="+8%"
          delay={200}
        />
        <StatCard
          title="Events"
          value={6}
          icon={<Calendar className="w-6 h-6" />}
          trend="up"
          trendValue="+2"
          delay={300}
        />
        <StatCard
          title="Utilization"
          value="78%"
          icon={<BarChart3 className="w-6 h-6" />}
          trend="up"
          trendValue="+5%"
          delay={400}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2 border-green-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-green-600" />
              Attendance Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={mockAttendanceData}>
                <XAxis dataKey="time" />
                <YAxis allowDecimals={false} />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#f0fdf4',
                    border: '1px solid #bbf7d0',
                    borderRadius: '8px'
                  }}
                />
                <Bar 
                  dataKey="present" 
                  fill="#16a34a"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-green-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-green-600" />
              Recent Events
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {mockRecentEvents.map((event, index) => (
              <div
                key={event._id}
                className={`flex items-center justify-between border border-green-100 rounded-lg px-4 py-3 cursor-pointer hover:bg-green-50 hover:shadow-md transition-all duration-300`}
                onClick={() => setLocation(`/club/${clubSlug}/admin/events/${event._id}/analytics`)}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-full">
                    {event.title.includes('Tree') ? <TreePine className="w-4 h-4 text-green-600" /> :
                     event.title.includes('Clean') ? <Recycle className="w-4 h-4 text-green-600" /> :
                     <Leaf className="w-4 h-4 text-green-600" />}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{event.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(event.date).toLocaleDateString()} • {event.registrations} registered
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
                  className={
                    event.status === "approved" 
                      ? "bg-green-100 text-green-800 hover:bg-green-200"
                      : event.status === "upcoming"
                      ? "bg-blue-100 text-blue-800"
                      : ""
                  }
                >
                  {event.status}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="border-green-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-green-600" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockActivityFeed.map((activity, index) => (
              <div
                key={activity.id}
                className={`flex items-start gap-3 p-3 rounded-lg hover:bg-green-50 transition-all duration-300`}
              >
                <div className="p-2 bg-white rounded-full border border-green-200">
                  {activity.icon}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">
                    {activity.message}
                  </p>
                  <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {activity.timestamp}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}