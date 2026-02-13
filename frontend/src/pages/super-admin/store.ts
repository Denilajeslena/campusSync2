import { create } from "zustand";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  clubName: string;
  status: "active" | "suspended";
  joinedDate: string;
}

export interface StudentUser {
  id: string;
  name: string;
  status: "active" | "inactive";
}

export interface EventRecord {
  id: string;
  title: string;
  clubName: string;
  date: string;
  status: "upcoming" | "live" | "flagged" | "cancelled";
  attendees: number;
}

export interface ClubRecord {
  id: string;
  name: string;
  adminName: string;
  adminEmail: string;
  description: string;
  memberCount: number;
  eventCount: number;
  status: "active" | "suspended";
  createdDate: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  user: string;
  timestamp: string;
}

export interface PendingRequest {
  id: string;
  type: string;
  requestedBy: string;
  createdAt: string;
}

interface SuperAdminState {
  clubAdmins: AdminUser[];
  students: StudentUser[];
  events: EventRecord[];
  clubs: ClubRecord[];
  pendingRequests: PendingRequest[];
  activityLogs: ActivityLog[];
  dismissClubAdmin: (id: string) => void;
  suspendClubAdmin: (id: string) => void;
  activateClubAdmin: (id: string) => void;
  cancelEvent: (id: string) => void;
  flagEvent: (id: string) => void;
  suspendClub: (id: string) => void;
  activateClub: (id: string) => void;
  addActivityLog: (action: string, user: string) => void;
}

const MOCK_CLUB_ADMINS: AdminUser[] = [
  {
    id: "ca1",
    name: "Sarah Chen",
    email: "sarah@college.edu",
    clubName: "Nature Club",
    status: "active",
    joinedDate: "2023-09-15",
  },
  {
    id: "ca2",
    name: "Alex Rivera",
    email: "alex@college.edu",
    clubName: "NSS",
    status: "active",
    joinedDate: "2023-10-22",
  },
  {
    id: "ca3",
    name: "Emily Johnson",
    email: "emily@college.edu",
    clubName: "KALA",
    status: "active",
    joinedDate: "2023-11-05",
  },
  {
    id: "ca4",
    name: "Michael Brown",
    email: "michael@college.edu",
    clubName: "Photography Club",
    status: "active",
    joinedDate: "2024-01-10",
  },
  {
    id: "ca5",
    name: "Daniel Joseph",
    email: "daniel@college.edu",
    clubName: "Rotaract Club",
    status: "active",
    joinedDate: "2024-02-05",
  },
  {
    id: "ca6",
    name: "Ananya Krishnan",
    email: "ananya@college.edu",
    clubName: "Music Club",
    status: "active",
    joinedDate: "2024-02-20",
  },
];

const MOCK_STUDENTS: StudentUser[] = [
  { id: "st1", name: "Ajay Kumar", status: "active" },
  { id: "st2", name: "Priya Das", status: "active" },
  { id: "st3", name: "Divya T", status: "inactive" },
  { id: "st4", name: "Rahul S", status: "active" },
  { id: "st5", name: "Asha V", status: "active" },
];

const MOCK_EVENTS: EventRecord[] = [
  {
    id: "ev1",
    title: "Freshers Meetup",
    clubName: "NSS",
    date: "2026-02-15",
    status: "upcoming",
    attendees: 120,
  },
  {
    id: "ev2",
    title: "Photography Walk",
    clubName: "Photography Club",
    date: "2026-02-12",
    status: "live",
    attendees: 45,
  },
  {
    id: "ev3",
    title: "Music Night",
    clubName: "Music Club",
    date: "2026-02-20",
    status: "flagged",
    attendees: 200,
  },
  {
    id: "ev4",
    title: "Tree Plantation",
    clubName: "Nature Club",
    date: "2026-02-05",
    status: "cancelled",
    attendees: 0,
  },
];

const MOCK_CLUBS: ClubRecord[] = [
  {
    id: "cl1",
    name: "Nature Club",
    adminName: "Sarah Chen",
    adminEmail: "sarah@college.edu",
    description: "Campus nature awareness and eco activities.",
    memberCount: 120,
    eventCount: 6,
    status: "active",
    createdDate: "2022-08-14",
  },
  {
    id: "cl2",
    name: "Photography Club",
    adminName: "Michael Brown",
    adminEmail: "michael@college.edu",
    description: "Photography workshops and exhibitions.",
    memberCount: 80,
    eventCount: 4,
    status: "active",
    createdDate: "2023-01-10",
  },
  {
    id: "cl3",
    name: "Music Club",
    adminName: "Ananya Krishnan",
    adminEmail: "ananya@college.edu",
    description: "Live performances, practice sessions, and bands.",
    memberCount: 95,
    eventCount: 8,
    status: "suspended",
    createdDate: "2023-06-01",
  },
];

const MOCK_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: "log1",
    action: "Approved event Music Night",
    user: "Super Admin",
    timestamp: "2026-02-10T10:15:00.000Z",
  },
  {
    id: "log2",
    action: "Suspended club Music Club",
    user: "Super Admin",
    timestamp: "2026-02-09T16:40:00.000Z",
  },
  {
    id: "log3",
    action: "Flagged event Photography Walk",
    user: "Super Admin",
    timestamp: "2026-02-08T09:05:00.000Z",
  },
];

export const useSuperAdminStore = create<SuperAdminState>((set, get) => ({
  clubAdmins: MOCK_CLUB_ADMINS,
  students: MOCK_STUDENTS,
  events: MOCK_EVENTS,
  clubs: MOCK_CLUBS,
  pendingRequests: [],
  activityLogs: MOCK_ACTIVITY_LOGS,

  dismissClubAdmin: (id) =>
    set((state) => ({
      clubAdmins: state.clubAdmins.filter((a) => a.id !== id),
    })),

  suspendClubAdmin: (id) =>
    set((state) => ({
      clubAdmins: state.clubAdmins.map((a) =>
        a.id === id ? { ...a, status: "suspended" } : a
      ),
    })),

  activateClubAdmin: (id) =>
    set((state) => ({
      clubAdmins: state.clubAdmins.map((a) =>
        a.id === id ? { ...a, status: "active" } : a
      ),
    })),

  cancelEvent: (id) =>
    set((state) => ({
      events: state.events.map((event) =>
        event.id === id ? { ...event, status: "cancelled" } : event
      ),
    })),

  flagEvent: (id) =>
    set((state) => ({
      events: state.events.map((event) =>
        event.id === id ? { ...event, status: "flagged" } : event
      ),
    })),

  suspendClub: (id) =>
    set((state) => ({
      clubs: state.clubs.map((club) =>
        club.id === id ? { ...club, status: "suspended" } : club
      ),
    })),

  activateClub: (id) =>
    set((state) => ({
      clubs: state.clubs.map((club) =>
        club.id === id ? { ...club, status: "active" } : club
      ),
    })),

  addActivityLog: (action, user) => {
    const newLog: ActivityLog = {
      id: `log_${Date.now()}`,
      action,
      user,
      timestamp: new Date().toISOString(),
    };
    set({ activityLogs: [newLog, ...get().activityLogs] });
  },
}));
