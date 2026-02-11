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
    // Use a safe fallback for API URL
    const apiUrl = process.env.NODE_ENV === 'development'
      ? 'http://localhost:5003/api'
      : 'https://campussync.yourdomain.com/api';
    const res = await fetch(`${apiUrl}/student/notifications?email=${email}`);
    const data = await res.json();
    set({ notifications: data });
  },
}));
import { create } from "zustand";
import { persist } from "zustand/middleware";

// =====================
// IMAGE IMPORTS
// =====================
import hackathonImg from "@assets/stock_images/college_students_hac_e706212a.jpg";
import concertImg from "@assets/stock_images/college_music_concer_20da0fc7.jpg";
import roboticsImg from "@assets/stock_images/robotics_club_studen_5b48a21d.jpg";
import campusImg from "@assets/stock_images/university_campus_bu_9aae28f3.jpg";

// =====================
// TYPES
// =====================
export type Role = "student" | "club_admin" | "super_admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  department?: string;
  year?: number;
}

export interface Registration {
  id: string;
  userId: string;
  eventId: string;
  registeredAt: string;
  attendance?: "present" | "absent";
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
  date: string;
  location: string;
  capacity: number;
  registered: number;
  image: string;
  category: "Workshop" | "Competition" | "Seminar" | "Social";
  status: "upcoming" | "live" | "past" | "cancelled";
  qrCode: string;
}

interface AppState {
  // 🔐 AUTH
  currentUser: User | null;

  // DATA
  users: User[];
  clubs: Club[];
  events: Event[];
  registrations: Registration[];

  // UI STATE
  isLoading: boolean;
  isSettingsOpen: boolean;
  hoverMagnification: number;

  // ACTIONS
  login: (email: string, role: Role, userData?: Partial<User>) => void;
  logout: () => void;
  registerEvent: (eventId: string) => void;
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
  }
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
  }
];

const MOCK_EVENTS: Event[] = [
  {
    id: "e1",
    title: "Annual Hackathon 2025",
    description: "48 hours of non-stop coding, coffee, and creativity. Build innovative solutions and compete for amazing prizes.",
    clubId: "c3",
    date: "2025-04-15T09:00:00",
    location: "Main Auditorium",
    capacity: 300,
    registered: 150,
    image: hackathonImg,
    category: "Competition",
    status: "upcoming",
    qrCode: "HACK2025",
  },
  {
    id: "e2",
    title: "Robotics Workshop",
    description: "Learn to build your first autonomous robot with Arduino and sensors.",
    clubId: "c1",
    date: "2025-03-20T14:00:00",
    location: "Lab 304",
    capacity: 50,
    registered: 45,
    image: roboticsImg,
    category: "Workshop",
    status: "upcoming",
    qrCode: "ROBOT2025",
  },
  {
    id: "e3",
    title: "Spring Concert",
    description: "Live performances by the college band and guest artists.",
    clubId: "c2",
    date: "2025-05-01T18:00:00",
    location: "Open Air Theatre",
    capacity: 1000,
    registered: 800,
    image: concertImg,
    category: "Social",
    status: "upcoming",
    qrCode: "SPRING2025",
  },
  {
    id: "e4",
    title: "AI Seminar",
    description: "Guest lecture on the future of Generative AI and its applications.",
    clubId: "c1",
    date: "2025-03-10T11:00:00",
    location: "Seminar Hall A",
    capacity: 100,
    registered: 98,
    image: campusImg,
    category: "Seminar",
    status: "past",
    qrCode: "AI2025",
  },
  {
    id: "e5",
    title: "Web Development Bootcamp",
    description: "Learn React, Node.js, and MongoDB in this intensive 3-day bootcamp.",
    clubId: "c1",
    date: "2025-04-05T10:00:00",
    location: "Computer Lab 2",
    capacity: 40,
    registered: 35,
    image: hackathonImg,
    category: "Workshop",
    status: "upcoming",
    qrCode: "WEBDEV2025",
  },
  {
    id: "e6",
    title: "Cultural Night 2025",
    description: "Showcase of diverse cultures through music, dance, and food.",
    clubId: "c2",
    date: "2025-03-25T19:00:00",
    location: "Main Auditorium",
    capacity: 500,
    registered: 420,
    image: concertImg,
    category: "Social",
    status: "upcoming",
    qrCode: "CULTURE2025",
  },
  {
    id: "e7",
    title: "Startup Pitch Competition",
    description: "Present your startup ideas to industry experts and investors.",
    clubId: "c3",
    date: "2025-04-20T14:00:00",
    location: "Innovation Hub",
    capacity: 80,
    registered: 65,
    image: campusImg,
    category: "Competition",
    status: "upcoming",
    qrCode: "STARTUP2025",
  },
  {
    id: "e8",
    title: "Photography Workshop",
    description: "Master the art of digital photography and photo editing.",
    clubId: "c2",
    date: "2025-03-15T13:00:00",
    location: "Art Studio",
    capacity: 25,
    registered: 22,
    image: campusImg,
    category: "Workshop",
    status: "upcoming",
    qrCode: "PHOTO2025",
  }
];

const MOCK_REGISTRATIONS: Registration[] = [
  { id: "r1", userId: "u1", eventId: "e1", registeredAt: "2025-01-01", attendance: "present" },
  { id: "r2", userId: "u2", eventId: "e2", registeredAt: "2025-01-02", attendance: "present" },
  { id: "r3", userId: "u3", eventId: "e1", registeredAt: "2025-01-03", attendance: "absent" }
];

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
      events: MOCK_EVENTS,
      registrations: MOCK_REGISTRATIONS,

      // UI
      isLoading: false,
      isSettingsOpen: false,
      hoverMagnification: 1.05,

      // ACTIONS

      login: (email, role, userData?) => {
        // Ensure all required fields for User are present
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
        localStorage.removeItem('token');
        set({
          currentUser: null,
        });
      },

      registerEvent: (eventId) => {
        set((state) => ({
          events: state.events.map((e) =>
            e.id === eventId
              ? {
                  ...e,
                  registered: Math.min(
                    e.registered + 1,
                    e.capacity
                  ),
                }
              : e
          ),
        }));
      },

      setLoading: (loading) => set({ isLoading: loading }),
      setSettingsOpen: (open) => set({ isSettingsOpen: open }),
      setHoverMagnification: (value) => set({ hoverMagnification: value }),
    }),
    {
      name: "campus-sync-storage",
      // ✅ Persist ONLY auth state (safe)
      partialize: (state) => ({
        currentUser: state.currentUser,
      }),
    }
  )
);
