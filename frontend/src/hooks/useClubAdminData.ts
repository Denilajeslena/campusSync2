import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/authStore";

export interface ClubData {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  memberCount?: number;
}

export interface EventData {
  _id: string;
  id?: string;
  title: string;
  description?: string;
  date: string;
  venue?: string;
  capacity?: number;
  registrationCount?: number;
  status?: "draft" | "pending" | "approved" | "rejected" | "completed";
}

export interface RegistrationData {
  _id: string;
  eventId: string;
  eventTitle: string;
  studentName: string;
  studentEmail: string;
  phone?: string;
  department?: string;
  year?: string;
  location?: string;
  interestTags?: string[];
  pastEventsAttended?: number;
  participationScore?: number;
  registeredAt: string;
  status: "pending" | "approved" | "rejected" | "checked-in";
  attendance?: "pending" | "present" | "absent";
  attended?: boolean;
}

export interface AdminRegistrationData {
  _id: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email: string;
  department?: string;
  year?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  approvedAt?: string;
  rejectedAt?: string;
}

export interface AdminAnalyticsData {
  totalRegistrations: number;
  approvedCount: number;
  pendingCount: number;
  rejectedCount: number;
  departmentDistribution: Array<{ name: string; value: number }>;
  registrationsPerEvent: Array<{ name: string; value: number }>;
  attendanceTrend: Array<{ day: string; value: number }>;
  avgApprovalTime: number;
}

export interface AnalyticsData {
  totalEvents: number;
  totalRegistrations: number;
  totalAttendance: number;
  utilizationRate: number;
  monthlyStats: { month: string; events: number; registrations: number }[];
  eventPerformance: { eventTitle: string; registrations: number; attendance: number }[];
}

const emptyAdminAnalytics: AdminAnalyticsData = {
  totalRegistrations: 0,
  approvedCount: 0,
  pendingCount: 0,
  rejectedCount: 0,
  departmentDistribution: [],
  registrationsPerEvent: [],
  attendanceTrend: [],
  avgApprovalTime: 0
};

function buildClubAnalytics(events: EventData[], registrations: RegistrationData[]): AnalyticsData {
  const byMonth = new Map<string, { month: string; events: number; registrations: number }>();

  for (const event of events) {
    const month = new Date(event.date).toLocaleDateString("en", { month: "short" });
    const current = byMonth.get(month) || { month, events: 0, registrations: 0 };
    current.events += 1;
    byMonth.set(month, current);
  }

  for (const registration of registrations) {
    const month = new Date(registration.registeredAt).toLocaleDateString("en", { month: "short" });
    const current = byMonth.get(month) || { month, events: 0, registrations: 0 };
    current.registrations += 1;
    byMonth.set(month, current);
  }

  const eventPerformance = events.map((event) => {
    const eventId = event._id || event.id || "";
    const eventRegistrations = registrations.filter((r) => r.eventId === eventId);
    const attendance = eventRegistrations.filter((r) => r.attended || r.attendance === "present").length;
    return {
      eventTitle: event.title,
      registrations: eventRegistrations.length,
      attendance
    };
  });

  const totalRegistrations = registrations.length;
  const totalAttendance = registrations.filter((r) => r.attended || r.attendance === "present").length;
  const utilizationRate = totalRegistrations > 0 ? Math.round((totalAttendance / totalRegistrations) * 100) : 0;

  return {
    totalEvents: events.length,
    totalRegistrations,
    totalAttendance,
    utilizationRate,
    monthlyStats: Array.from(byMonth.values()),
    eventPerformance
  };
}

export const useClubAdminData = () => {
  const clubSlug = useAuthStore((state) => state.clubSlug);
  const role = useAuthStore((state) => state.role);

  const [club, setClub] = useState<ClubData | null>(null);
  const [events, setEvents] = useState<EventData[]>([]);
  const [registrations, setRegistrations] = useState<RegistrationData[]>([]);
  const [adminRegistrations, setAdminRegistrations] = useState<AdminRegistrationData[]>([]);
  const [adminAnalytics, setAdminAnalytics] = useState<AdminAnalyticsData>(emptyAdminAnalytics);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      if (role === "super_admin") {
        const response = await api.get("/admin/registrations?status=pending");
        console.log("[FRONTEND] admin registrations:", response.data);
        setAdminRegistrations(Array.isArray(response.data) ? response.data : []);

        try {
          const analyticsRes = await api.get("/admin/analytics");
          setAdminAnalytics(analyticsRes.data || emptyAdminAnalytics);
        } catch (analyticsError) {
          console.error("[HOOK][CLUB_ADMIN_DATA] admin analytics fetch failed:", analyticsError);
          setAdminAnalytics(emptyAdminAnalytics);
        }

        setClub(null);
        setEvents([]);
        setRegistrations([]);
        return;
      }

      const clubRes = await api.get("/club-admin/my-club");
      setClub(clubRes.data);

      const eventsRes = await api.get(`/club-admin/${clubSlug}/events`);
      const eventsData = Array.isArray(eventsRes.data) ? eventsRes.data : [];
      setEvents(eventsData);

      const registrationResults = await Promise.all(
        eventsData.map(async (event: any) => {
          const eventId = event._id || event.id;
          if (!eventId) return [];
          const response = await api.get(`/club-admin/events/${eventId}/registrations`);
          const rows = Array.isArray(response.data) ? response.data : [];
          return rows.map((reg: any) => ({
            _id: reg._id,
            eventId: String(reg.event),
            eventTitle: event.title,
            studentName: reg.formData?.name || "Unknown Student",
            studentEmail: reg.formData?.email || "",
            phone: reg.formData?.phone || "",
            department: reg.formData?.department || "",
            year: reg.formData?.year || "",
            location: reg.formData?.location || "On-Campus",
            interestTags: reg.formData?.interestTags || [],
            pastEventsAttended: reg.pastEventsAttended || 0,
            participationScore: reg.participationScore || 0,
            registeredAt: reg.submittedAt || reg.createdAt,
            status: reg.registrationStatus || "pending",
            attendance: reg.attendance || "pending",
            attended: reg.attendance === "present"
          })) as RegistrationData[];
        })
      );

      const flatRegistrations = registrationResults.flat();
      setRegistrations(flatRegistrations);

      const derivedAdminAnalytics: AdminAnalyticsData = {
        totalRegistrations: flatRegistrations.length,
        approvedCount: flatRegistrations.filter((r) => r.status === "approved" || r.status === "checked-in").length,
        pendingCount: flatRegistrations.filter((r) => r.status === "pending").length,
        rejectedCount: flatRegistrations.filter((r) => r.status === "rejected").length,
        departmentDistribution: Object.entries(
          flatRegistrations.reduce((acc: Record<string, number>, row) => {
            const key = row.department || "Unknown";
            acc[key] = (acc[key] || 0) + 1;
            return acc;
          }, {})
        ).map(([name, value]) => ({ name, value })),
        registrationsPerEvent: Object.entries(
          flatRegistrations.reduce((acc: Record<string, number>, row) => {
            const key = row.eventTitle || "Unknown Event";
            acc[key] = (acc[key] || 0) + 1;
            return acc;
          }, {})
        ).map(([name, value]) => ({ name, value })),
        attendanceTrend: [],
        avgApprovalTime: 0
      };

      setAdminAnalytics(derivedAdminAnalytics);
      setAdminRegistrations([]);
    } catch (err: any) {
      console.error("[HOOK][CLUB_ADMIN_DATA] fetch failed:", err);
      setError(err.response?.data?.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [clubSlug, role]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const approveStudent = useCallback(async (id: string) => {
    await api.patch(`/admin/approve/${id}`);
    await fetchData();
  }, [fetchData]);

  const rejectStudent = useCallback(async (id: string) => {
    await api.patch(`/admin/reject/${id}`);
    await fetchData();
  }, [fetchData]);

  const analytics = useMemo(() => buildClubAnalytics(events, registrations), [events, registrations]);

  return {
    club,
    events,
    registrations,
    analytics,
    adminRegistrations,
    adminAnalytics,
    loading,
    error,
    refresh: fetchData,
    approveStudent,
    rejectStudent
  };
};
