import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, CheckCircle2, XCircle, Clock } from "lucide-react";
import { useState, useMemo } from "react";
import { X } from "lucide-react";
// Modal component for details
function ActivityModal({ activity, onClose }: { activity: { id: number; eventName: string; clubName: string; date: string; status: "present" | "absent" | "pending"; image: string; description: string }; onClose: () => void }) {
  if (!activity) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-zinc-950 rounded-2xl shadow-2xl max-w-md w-full p-6 relative border border-white/10 animate-fade-in-up">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors">
          <X className="w-6 h-6" />
        </button>
        <div className="w-full aspect-[16/9] max-h-48 mb-4 overflow-hidden rounded-xl">
          <img
            src={activity.image}
            alt={activity.eventName}
            className="object-cover object-center w-full h-full"
            style={{
              objectFit: 'cover',
              objectPosition: activity.clubName === 'NSS' ? 'center 30%' : 'center',
              width: '100%',
              height: '100%',
              aspectRatio: '16/9',
              maxHeight: '192px',
            }}
          />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">{activity.eventName}</h2>
        <div className="text-gray-400 mb-2">{activity.clubName}</div>
        <div className="flex items-center gap-2 text-gray-400 mb-4">
          <CalendarDays className="w-4 h-4" />
          <span>{formatDate(activity.date)}</span>
        </div>
        <Badge className={`px-3 py-1 border ${statusMap[activity.status].color} font-semibold flex items-center gap-1 rounded-lg text-sm mb-4`}>
          {statusMap[activity.status].icon}
          {statusMap[activity.status].label}
        </Badge>
        <div className="text-gray-300 text-base mt-2 animate-fade-in-up">
          {activity.description}
        </div>
      </div>
    </div>
  );
}
import hackathonImg from "@/assets/stock_images/college_students_hac_e706212a.jpg";
import concertImg from "@/assets/stock_images/college_music_concer_20da0fc7.jpg";
import roboticsImg from "@/assets/stock_images/robotics_club_studen_5b48a21d.jpg";
import campusImg from "@/assets/stock_images/university_campus_bu_9aae28f3.jpg";
import bloodDonationImg from "@/assets/stock_images/bloodDonation.jpg";
import natureImg from "@/assets/stock_images/nature.jpg";

// Dummy data for activities with images, new clubs, and descriptions
const activities = [
  {
    id: 1,
    eventName: "Nature Walk 2025",
    clubName: "Nature Club",
    date: "2025-12-10",
    status: "present" as const,
    image: natureImg,
    description: "Join us for a refreshing walk through the campus gardens and learn about local flora and fauna with the Nature Club!",
  },
  {
    id: 2,
    eventName: "Blood Donation Camp",
    clubName: "NSS",
    date: "2025-11-28",
    status: "absent" as const,
    image: bloodDonationImg,
    description: "Make a difference! Participate in the NSS Blood Donation Camp and help save lives in our community.",
  },
  {
    id: 3,
    eventName: "Kala Fest",
    clubName: "KALA - Karunya Art & Cultural Association",
    date: "2025-12-20",
    status: "pending" as const,
    image: concertImg,
    description: "Experience a vibrant celebration of art, music, and culture at Kala Fest, hosted by KALA!",
  },
];

const statusMap = {
  present: {
    label: "Present",
    color: "bg-emerald-400/10 text-emerald-400 border-emerald-400/30",
    icon: <CheckCircle2 className="w-4 h-4 mr-1" />,
  },
  absent: {
    label: "Absent",
    color: "bg-rose-400/10 text-rose-400 border-rose-400/30",
    icon: <XCircle className="w-4 h-4 mr-1" />,
  },
  pending: {
    label: "Pending",
    color: "bg-amber-400/10 text-amber-400 border-amber-400/30",
    icon: <Clock className="w-4 h-4 mr-1" />,
  },
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function Activities() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"date" | "status">("date");
  const [modalActivity, setModalActivity] = useState<any>(null);

  // Filtering, searching, sorting
  const filteredActivities = useMemo(() => {
    let result = activities;
    if (statusFilter) {
      result = result.filter((a) => a.status === statusFilter);
    }
    if (search.trim()) {
      const s = search.trim().toLowerCase();
      result = result.filter(
        (a) =>
          a.eventName.toLowerCase().includes(s) ||
          a.clubName.toLowerCase().includes(s)
      );
    }
    if (sortBy === "date") {
      result = [...result].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    } else if (sortBy === "status") {
      const order = { present: 0, pending: 1, absent: 2 };
      result = [...result].sort((a, b) => order[a.status] - order[b.status]);
    }
    return result;
  }, [search, statusFilter, sortBy]);

  return (
    <div className="min-h-screen pb-20 pt-16 relative overflow-x-hidden">
      {/* Animated gradient background mesh */}
      <div className="pointer-events-none select-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 w-[600px] h-[600px] -translate-x-1/2 blur-3xl opacity-40 animate-pulse-slow bg-gradient-to-br from-purple-700 via-indigo-600 to-blue-500 rounded-full" />
        <div className="absolute right-0 bottom-0 w-[400px] h-[400px] blur-2xl opacity-30 animate-pulse bg-gradient-to-tr from-blue-500 via-indigo-400 to-purple-500 rounded-full" />
      </div>
      <div className="max-w-3xl mx-auto px-4">
        <div className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-400 via-indigo-400 to-blue-400 bg-clip-text text-transparent mb-2 animate-fade-in">
            My Activities
          </h1>
          <p className="text-gray-400 text-lg font-medium animate-fade-in delay-100">
            Registered events and attendance status
          </p>
        </div>

        {/* Controls: Search, Filter, Sort */}
        <div className="flex flex-col md:flex-row md:items-center gap-4 mb-8 animate-fade-in-up">
          <input
            type="text"
            placeholder="Search by event or club..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 px-4 py-2 rounded-lg bg-zinc-900 border border-white/10 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all"
          />
          <select
            value={statusFilter || ""}
            onChange={e => setStatusFilter(e.target.value || null)}
            className="px-4 py-2 rounded-lg bg-zinc-900 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all"
          >
            <option value="">All Status</option>
            <option value="present">Present</option>
            <option value="pending">Pending</option>
            <option value="absent">Absent</option>
          </select>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as any)}
            className="px-4 py-2 rounded-lg bg-zinc-900 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all"
          >
            <option value="date">Sort by Date</option>
            <option value="status">Sort by Status</option>
          </select>
        </div>

        <div className="space-y-8">
          {filteredActivities.length === 0 && (
            <div className="text-center text-gray-500 py-12 animate-fade-in-up">No activities found.</div>
          )}
          {filteredActivities.map((activity, idx) => {
            const status = statusMap[activity.status];
            return (
              <Card
                key={activity.id}
                onClick={() => setModalActivity(activity)}
                className={
                  `cursor-pointer rounded-xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-xl transition-all duration-300 group overflow-hidden
                  hover:shadow-[0_0_32px_0_rgba(139,92,246,0.25)] hover:border-indigo-400/40
                  hover:scale-[1.025] hover:-translate-y-1
                  active:shadow-[0_0_40px_0_rgba(139,92,246,0.35)] active:scale-[0.98] active:border-indigo-400/60
                  touch-manipulation
                  animate-fade-in-up` +
                  ` delay-${idx * 100}`
                }
                style={{ animationDelay: `${idx * 100}ms` }}
                tabIndex={0}
                aria-label={`View details for ${activity.eventName}`}
              >
                <div className="flex flex-col md:flex-row">
                  <div className="md:w-40 w-full h-32 md:h-auto flex-shrink-0 relative overflow-hidden">
                    <img
                      src={activity.image}
                      alt={activity.eventName}
                      className="object-cover object-center w-full h-full rounded-t-xl md:rounded-l-xl md:rounded-t-none scale-100 group-hover:scale-105 group-active:scale-110 transition-transform duration-500"
                      style={{
                        objectFit: 'cover',
                        objectPosition: activity.clubName === 'NSS' ? 'center 30%' : 'center',
                        width: '100%',
                        height: '100%',
                        aspectRatio: '16/9',
                        maxHeight: '180px',
                      }}
                    />
                    {/* Subtle overlay for image aesthetic */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  </div>
                  <CardContent className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 w-full">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-lg md:text-xl font-semibold text-white truncate">
                          {activity.eventName}
                        </span>
                        {/* Animated dot for present */}
                        {activity.status === 'present' && (
                          <span className="ml-2 inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
                        <span className="transition-colors duration-300 group-hover:text-indigo-300">{activity.clubName}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-400 text-sm">
                        <CalendarDays className="w-4 h-4" />
                        <span>{formatDate(activity.date)}</span>
                      </div>
                    </div>
                    <div className="flex items-center md:justify-end">
                      <Badge
                        className={`px-3 py-1 border ${status.color} font-semibold flex items-center gap-1 rounded-lg text-sm shadow-md transition-all duration-300 group-hover:scale-105 group-hover:shadow-lg`}
                      >
                        {status.icon}
                        {status.label}
                      </Badge>
                    </div>
                  </CardContent>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
      {/* Modal for details */}
      {modalActivity && <ActivityModal activity={modalActivity} onClose={() => setModalActivity(null)} />}
    </div>
  );
}
