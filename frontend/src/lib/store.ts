import { create } from "zustand";
import { persist } from "zustand/middleware";
import { api } from "@/lib/api";

// =====================
// IMAGE IMPORTS
// =====================
import hackathonImg from "@assets/stock_images/college_students_hac_e706212a.jpg";
import concertImg from "@assets/stock_images/college_music_concer_20da0fc7.jpg";
import roboticsImg from "@assets/stock_images/robotics_club_studen_5b48a21d.jpg";
import campusImg from "@assets/stock_images/university_campus_bu_9aae28f3.jpg";

// =====================
// NOTIFICATION STATE
// =====================
export interface Notification {
  _id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  eventId?: { title: string };
}

interface NotificationState {
  notifications: Notification[];
  setNotifications: (notifications: Notification[]) => void;
  fetchNotifications: (email: string) => Promise<void>;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  setNotifications: (notifications) => set({ notifications }),
  fetchNotifications: async (email) => {
    const apiUrl =
      process.env.NODE_ENV === "development"
        ? "http://localhost:5003/api"
        : "https://campussync.yourdomain.com/api";
    const res = await fetch(`${apiUrl}/student/notifications?email=${email}`);
    const data = await res.json();
    set({ notifications: data });
  },
}));

// =====================
// TYPES
// =====================
export type Role = "student" | "club_admin" | "super_admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  clubName?: string;
  avatar?: string;
  department?: string;
  year?: number;
}



export interface Club {
  id: string;
  name: string;
  description: string;
  category: "Technical" | "Cultural" | "Sports" | "Academic";
  image: string;
  members: number;
  adminId: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  clubId: string;
  clubName: string;
  date: string;
  startTime?: string;
  endTime?: string;
  location: string;
  capacity: number;
  registered: number;
  category: string;
  status: "pending" | "approved" | "rejected";
  createdBy: string;
  createdAt: string;
  registeredStudents: string[];
}

interface AppState {
  // 🔐 AUTH
  currentUser: User | null;

  // DATA
  users: User[];
  clubs: Club[];
  events: Event[];

  // UI STATE
  isLoading: boolean;
  isSettingsOpen: boolean;
  hoverMagnification: number;

  // ACTIONS
  login: (email: string, role: Role, userData?: Partial<User>) => void;
  logout: () => void;
  registerForEvent: (eventId: string, registerNumber: string) => void;
  getEventRegistrations: (eventId: string) => Array<{registerNumber: string; eventTitle: string; registeredAt: string}>;
  createEvent: (
    eventData: Omit<Event, "status" | "registered" | "createdAt" | "registeredStudents">
  ) => Promise<void>;
  approveEvent: (eventId: string) => Promise<void>;
  rejectEvent: (eventId: string) => Promise<void>;
  fetchClubAdminEvents: () => Promise<void>;
  fetchPendingEvents: () => Promise<void>;
  fetchPublishedEvents: () => Promise<void>;
  setLoading: (loading: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setHoverMagnification: (value: number) => void;
}

// =====================
// MOCK DATA
// =====================
const MOCK_USERS: User[] = [
  {
    id: "u1",
    name: "Alex Rivera",
    email: "alex@college.edu",
    role: "student",
    department: "Computer Science",
    year: 3,
  },
  {
    id: "u2",
    name: "Sarah Chen",
    email: "sarah@college.edu",
    role: "club_admin",
    department: "Electronics",
    year: 4,
  },
  {
    id: "u3",
    name: "Super Admin",
    email: "admin@college.edu",
    role: "super_admin",
  },
  {
    id: "u4",
    name: "Emily Johnson",
    email: "emily@college.edu",
    role: "student",
    department: "Information Technology",
    year: 2,
  },
  {
    id: "u5",
    name: "Michael Brown",
    email: "michael@college.edu",
    role: "student",
    department: "Computer Science",
    year: 1,
  },
  {
    id: "u6",
    name: "Jessica Davis",
    email: "jessica@college.edu",
    role: "club_admin",
    department: "Software Engineering",
    year: 3,
  },
  {
    id: "u7",
    name: "Daniel Joseph",
    email: "daniel@college.edu",
    role: "club_admin",
    department: "Commerce",
    year: 3,
  },
  {
    id: "u8",
    name: "Ananya Krishnan",
    email: "ananya@college.edu",
    role: "club_admin",
    department: "Music",
    year: 2,
  },
];

const MOCK_CLUBS: Club[] = [
  {
    id: "c1",
    name: "Nature Club",
    description: "Explore the beauty of nature and environmental conservation.",
    category: "Academic",
    image: roboticsImg,
    members: 145,
    adminId: "u2",
  },
  {
    id: "c2",
    name: "NSS",
    description: "National Service Scheme - Service to society and community development.",
    category: "Academic",
    image: concertImg,
    members: 220,
    adminId: "u2",
  },
  {
    id: "c3",
    name: "KALA - Karunya Art & Cultural Association",
    description: "Celebrating arts and cultural expressions through various performances.",
    category: "Cultural",
    image: hackathonImg,
    members: 156,
    adminId: "u2",
  },
  {
    id: "c4",
    name: "Photography Club",
    description: "Capture moments and explore the art of visual storytelling.",
    category: "Cultural",
    image: campusImg,
    members: 89,
    adminId: "u2",
  },
  {
    id: "c5",
    name: "Music Club",
    description: "For music enthusiasts and performers of all genres.",
    category: "Cultural",
    image: campusImg,
    members: 120,
    adminId: "u2",
  },
  {
    id: "c6",
    name: "Rotaract Club",
    description: "Action-oriented community service and leadership development.",
    category: "Academic",
    image: concertImg,
    members: 95,
    adminId: "u2",
  },
];

const INITIAL_EVENTS: Event[] = [
  {
    id: "e-approved-1",
    title: "Tech Workshop 2025",
    description: "Learn the latest web development technologies",
    clubId: "c1",
    clubName: "Nature Club",
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    startTime: "10:00",
    endTime: "12:00",
    location: "Main Hall",
    capacity: 50,
    registered: 2,
    category: "Workshop",
    status: "approved",
    createdBy: "Sarah Chen",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    registeredStudents: ["22CS001", "22CS002"]
  }
];

const normalizeEvent = (event: any): Event => {
  const clubId =
    typeof event.clubId === "string"
      ? event.clubId
      : event.clubId?._id ?? event.club?._id ?? "";

  const normalizedStatus =
    event.status === "approved" ||
    event.status === "rejected" ||
    event.status === "pending"
      ? event.status
      : event.status === "published"
      ? "approved"
      : "pending";

  return {
    id: event._id ?? event.id ?? `evt-${Date.now()}`,
    title: event.title ?? "",
    description: event.description ?? "",
    clubId,
    clubName: event.club?.name ?? event.clubName ?? event.clubId?.name ?? "Club",
    date: event.date ? new Date(event.date).toISOString() : new Date().toISOString(),
    location: event.location ?? event.venue ?? "",
    capacity: Number(event.capacity ?? event.maxParticipants ?? 0),
    registered: event.registeredStudents?.length ?? event.registered ?? 0,
    registeredStudents: event.registeredStudents ?? [],
    category: event.category ?? "Other",
    status: normalizedStatus,
    createdBy:
      event.createdBy?.name ?? event.createdBy?.email ?? event.createdBy ?? "Club Admin",
    createdAt: event.createdAt ?? new Date().toISOString(),
  };
};

const mergeEvents = (existing: Event[], incoming: Event[]) => {
  const map = new Map<string, Event>();
  existing.forEach((eventItem) => map.set(eventItem.id, eventItem));
  incoming.forEach((eventItem) => map.set(eventItem.id, eventItem));
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};



// =====================
// ZUSTAND STORE
// =====================
export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // 🔐 AUTH (NO AUTO LOGIN)
      currentUser: null,

      // DATA
      users: MOCK_USERS,
      clubs: MOCK_CLUBS,
      events: INITIAL_EVENTS,

      // UI
      isLoading: false,
      isSettingsOpen: false,
      hoverMagnification: 1.05,

      // ACTIONS
      login: (email, role, userData?) => {
        let user: import("@/lib/store").User;
        if (userData && userData.id && userData.name && userData.email && userData.role) {
          user = {
            id: userData.id,
            name: userData.name,
            email: userData.email,
            role: userData.role,
            avatar: userData.avatar || undefined,
            department: userData.department || "General",
            year: userData.year || 1,
            clubName: userData.clubName || undefined,
          };
        } else {
          const found = get().users.find((u) => u.email === email);
          if (found) {
            user = found;
          } else {
            user = {
              id: `u-${Date.now()}`,
              name: email.split("@")[0],
              email,
              role,
              department: "General",
              year: 1,
            };
          }
        }
        set({
          currentUser: user,
        });
      },

      logout: () => {
        localStorage.removeItem("token");
        set({
          currentUser: null,
        });
      },

      registerForEvent: async (eventId, registerNumber) => {
        try {
          const response = await api.post(`/student/events/${eventId}/register`, { registerNumber });
          
          // Update local state
          set((state) => ({
            events: state.events.map((e) =>
              e.id === eventId
                ? { ...e, registeredStudents: [...(e.registeredStudents || []), registerNumber] }
                : e
            ),
          }));
          
          alert('Registered successfully');
        } catch (error: any) {
          const errorMsg = error.response?.data?.message || error.message || 'Registration failed';
          alert(errorMsg);
          throw error;
        }
      },

      getEventRegistrations: (eventId) => {
        const event = get().events.find(e => e.id === eventId);
        if (!event) return [];
        
        return (event.registeredStudents || []).map(regNum => ({
          registerNumber: regNum,
          eventTitle: event.title,
          registeredAt: new Date().toISOString()
        }));
      },

      createEvent: async (eventData) => {
        try {
          const payload = {
            title: eventData.title,
            description: eventData.description,
            category: eventData.category,
            date: eventData.date,
            startTime: eventData.startTime,
            endTime: eventData.endTime,
            venue: eventData.location,
            capacity: eventData.capacity,
          };

          console.log('Creating event with payload:', payload);
          const response = await api.post("/club-admin/events", payload);
          const created = normalizeEvent(response.data?.event ?? response.data);
          set((state) => ({
            events: mergeEvents(state.events, [created]),
          }));
        } catch (error: any) {
          console.error('Create event error:', error.response?.data || error.message);
          throw error;
        }
      },

      approveEvent: async (eventId) => {
        const response = await api.patch(`/events/approval/${eventId}/approve`);
        const updated = normalizeEvent(response.data?.event ?? response.data);
        set((state) => ({
          events: mergeEvents(state.events, [updated]),
        }));
      },

      rejectEvent: async (eventId) => {
        const response = await api.patch(`/events/approval/${eventId}/reject`);
        const updated = normalizeEvent(response.data?.event ?? response.data);
        set((state) => ({
          events: mergeEvents(state.events, [updated]),
        }));
      },

      fetchClubAdminEvents: async () => {
        const response = await api.get("/club-admin/events");
        const mapped = (response.data ?? []).map(normalizeEvent);
        set((state) => ({
          events: mergeEvents(state.events, mapped),
        }));
      },

      fetchPendingEvents: async () => {
        const response = await api.get("/events/approval/pending");
        const mapped = (response.data ?? []).map(normalizeEvent);
        set((state) => ({
          events: mergeEvents(state.events, mapped),
        }));
      },

      fetchPublishedEvents: async () => {
        const response = await api.get("/events");
        const mapped = (response.data ?? []).map(normalizeEvent);
        set((state) => ({
          events: mergeEvents(state.events, mapped),
        }));
      },

      setLoading: (loading) => set({ isLoading: loading }),
      setSettingsOpen: (open) => set({ isSettingsOpen: open }),
      setHoverMagnification: (value) => set({ hoverMagnification: value }),
    }),
    {
      name: "campus-sync-storage",
      partialize: (state) => ({
        currentUser: state.currentUser,
      }),
    }
  )
);
