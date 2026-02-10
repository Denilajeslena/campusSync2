import { create } from "zustand";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  clubName: string;
  status: "active" | "suspended";
  joinedDate: string;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  department: string;
  year: number;
  status: "active" | "suspended" | "banned";
  eventsAttended: number;
}

export interface AdminEvent {
  id: string;
  title: string;
  clubName: string;
  date: string;
  status: "upcoming" | "live" | "cancelled" | "flagged";
  attendees: number;
}

export interface Club {
  id: string;
  name: string;
  description: string;
  adminName: string;
  adminEmail: string;
  memberCount: number;
  eventCount: number;
  status: "active" | "suspended";
  createdDate: string;
}

export interface PendingRequest {
  id: string;
  type: "club" | "admin" | "event";
  title: string;
  requester: string;
  date: string;
  status: "pending";
  // Event-specific fields
  eventDetails?: {
    description: string;
    eventDate: string;
    time: string;
    venue: string;
    clubSlug: string;
    clubName: string;
    submittedBy: string;
    submittedAt: string;
  };
}

export interface ActivityLog {
  id: string;
  action: string;
  timestamp: string;
  user: string;
}

interface SuperAdminState {
  clubAdmins: AdminUser[];
  students: Student[];
  events: AdminEvent[];
  clubs: Club[];
  pendingRequests: PendingRequest[];
  activityLogs: ActivityLog[];
  
  // Actions
  dismissClubAdmin: (id: string) => void;
  suspendClubAdmin: (id: string) => void;
  activateClubAdmin: (id: string) => void;
  
  suspendStudent: (id: string) => void;
  banStudent: (id: string) => void;
  reinstateStudent: (id: string) => void;
  
  cancelEvent: (id: string) => void;
  flagEvent: (id: string) => void;
  
  suspendClub: (id: string) => void;
  activateClub: (id: string) => void;
  
  approveRequest: (id: string) => void;
  rejectRequest: (id: string) => void;
  
  addActivityLog: (action: string, user: string) => void;
}

const MOCK_CLUB_ADMINS: AdminUser[] = [
  { id: "ca1", name: "Sarah Chen", email: "sarah@college.edu", clubName: "Nature Club", status: "active", joinedDate: "2023-09-15" },
  { id: "ca2", name: "Alex Rivera", email: "alex@college.edu", clubName: "NSS", status: "active", joinedDate: "2023-10-22" },
  { id: "ca3", name: "Emily Johnson", email: "emily@college.edu", clubName: "KALA - Karunya Art & Cultural Association", status: "active", joinedDate: "2023-11-05" },
  { id: "ca4", name: "Michael Brown", email: "michael@college.edu", clubName: "Photography Club", status: "active", joinedDate: "2024-01-10" },
];

const MOCK_STUDENTS: Student[] = [
  { id: "s1", name: "John Doe", email: "john@college.edu", department: "Computer Science", year: 3, status: "active", eventsAttended: 12 },
  { id: "s2", name: "Jane Smith", email: "jane@college.edu", department: "Electronics", year: 2, status: "active", eventsAttended: 8 },
  { id: "s3", name: "Bob Wilson", email: "bob@college.edu", department: "Mechanical", year: 4, status: "suspended", eventsAttended: 5 },
  { id: "s4", name: "Alice Brown", email: "alice@college.edu", department: "Civil", year: 1, status: "active", eventsAttended: 15 },
  { id: "s5", name: "Charlie Davis", email: "charlie@college.edu", department: "IT", year: 3, status: "banned", eventsAttended: 3 },
];

const MOCK_EVENTS: AdminEvent[] = [
  { id: "e1", title: "Nature Walk", clubName: "Nature Club", date: "2025-04-15", status: "upcoming", attendees: 150 },
  { id: "e2", title: "Blood Donation Camp", clubName: "NSS", date: "2025-05-01", status: "live", attendees: 220 },
  { id: "e3", title: "Kala Fest", clubName: "KALA - Karunya Art & Cultural Association", date: "2025-03-25", status: "upcoming", attendees: 300 },
  { id: "e4", title: "Photo Exhibition", clubName: "Photography Club", date: "2025-04-10", status: "flagged", attendees: 75 },
];

const MOCK_CLUBS: Club[] = [
  {
    id: "c1",
    name: "Nature Club",
    description: "Explore the beauty of nature and environmental conservation",
    adminName: "Sarah Chen",
    adminEmail: "sarah@college.edu",
    memberCount: 145,
    eventCount: 8,
    status: "active",
    createdDate: "2023-09-15"
  },
  {
    id: "c2",
    name: "NSS",
    description: "National Service Scheme - Service to society and community development",
    adminName: "Alex Rivera",
    adminEmail: "alex@college.edu",
    memberCount: 220,
    eventCount: 12,
    status: "active",
    createdDate: "2023-10-22"
  },
  {
    id: "c3",
    name: "KALA - Karunya Art & Cultural Association",
    description: "Celebrating arts and cultural expressions through various performances",
    adminName: "Emily Johnson",
    adminEmail: "emily@college.edu",
    memberCount: 156,
    eventCount: 15,
    status: "active",
    createdDate: "2023-11-05"
  },
  {
    id: "c4",
    name: "Photography Club",
    description: "Capturing moments and artistic expression",
    adminName: "Michael Brown",
    adminEmail: "michael@college.edu",
    memberCount: 89,
    eventCount: 4,
    status: "active",
    createdDate: "2024-01-10"
  }
];

const MOCK_PENDING_REQUESTS: PendingRequest[] = [
  { 
    id: "pr1", 
    type: "event", 
    title: "Worship Night", 
    requester: "Music Club Admin", 
    date: "2025-01-15", 
    status: "pending",
    eventDetails: {
      description: "Join us for an evening of heartfelt worship and praise. Experience God's presence through contemporary and traditional worship songs.",
      eventDate: "2025-02-10",
      time: "18:00 - 20:00",
      venue: "Chapel",
      clubSlug: "music",
      clubName: "Music Club",
      submittedBy: "Music Club Admin",
      submittedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    }
  },
  { 
    id: "pr2", 
    type: "event", 
    title: "Gospel Music Night", 
    requester: "Music Club Admin", 
    date: "2025-01-14", 
    status: "pending",
    eventDetails: {
      description: "Celebrate the joy of salvation through powerful gospel music. Featuring student performances and special guest artists.",
      eventDate: "2025-02-20",
      time: "19:00 - 21:00",
      venue: "Main Auditorium",
      clubSlug: "music",
      clubName: "Music Club",
      submittedBy: "Music Club Admin",
      submittedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString()
    }
  },
  { id: "pr3", type: "club", title: "AI Research Club", requester: "Dr. Smith", date: "2025-01-13", status: "pending" },
];

export const useSuperAdminStore = create<SuperAdminState>((set, get) => ({
  clubAdmins: MOCK_CLUB_ADMINS,
  students: MOCK_STUDENTS,
  events: MOCK_EVENTS,
  clubs: MOCK_CLUBS,
  pendingRequests: MOCK_PENDING_REQUESTS,
  activityLogs: [],

  dismissClubAdmin: (id) => {
    const admin = get().clubAdmins.find(a => a.id === id);
    if (admin) {
      set(state => ({
        clubAdmins: state.clubAdmins.filter(a => a.id !== id)
      }));
      get().addActivityLog(`Dismissed club admin ${admin.name}`, "Super Admin");
    }
  },

  suspendClubAdmin: (id) => {
    const admin = get().clubAdmins.find(a => a.id === id);
    if (admin) {
      set(state => ({
        clubAdmins: state.clubAdmins.map(a => 
          a.id === id ? { ...a, status: "suspended" } : a
        )
      }));
      get().addActivityLog(`Suspended club admin ${admin.name}`, "Super Admin");
    }
  },

  activateClubAdmin: (id) => {
    const admin = get().clubAdmins.find(a => a.id === id);
    if (admin) {
      set(state => ({
        clubAdmins: state.clubAdmins.map(a => 
          a.id === id ? { ...a, status: "active" } : a
        )
      }));
      get().addActivityLog(`Activated club admin ${admin.name}`, "Super Admin");
    }
  },

  suspendStudent: (id) => {
    const student = get().students.find(s => s.id === id);
    if (student) {
      set(state => ({
        students: state.students.map(s => 
          s.id === id ? { ...s, status: "suspended" } : s
        )
      }));
      get().addActivityLog(`Suspended student ${student.name}`, "Super Admin");
    }
  },

  banStudent: (id) => {
    const student = get().students.find(s => s.id === id);
    if (student) {
      set(state => ({
        students: state.students.map(s => 
          s.id === id ? { ...s, status: "banned" } : s
        )
      }));
      get().addActivityLog(`Banned student ${student.name}`, "Super Admin");
    }
  },

  reinstateStudent: (id) => {
    const student = get().students.find(s => s.id === id);
    if (student) {
      set(state => ({
        students: state.students.map(s => 
          s.id === id ? { ...s, status: "active" } : s
        )
      }));
      get().addActivityLog(`Reinstated student ${student.name}`, "Super Admin");
    }
  },

  cancelEvent: (id) => {
    const event = get().events.find(e => e.id === id);
    if (event) {
      set(state => ({
        events: state.events.map(e => 
          e.id === id ? { ...e, status: "cancelled" } : e
        )
      }));
      get().addActivityLog(`Cancelled event ${event.title}`, "Super Admin");
    }
  },

  flagEvent: (id) => {
    const event = get().events.find(e => e.id === id);
    if (event) {
      set(state => ({
        events: state.events.map(e => 
          e.id === id ? { ...e, status: "flagged" } : e
        )
      }));
      get().addActivityLog(`Flagged event ${event.title}`, "Super Admin");
    }
  },

  suspendClub: (id) => {
    const club = get().clubs.find(c => c.id === id);
    if (club) {
      set(state => ({
        clubs: state.clubs.map(c => 
          c.id === id ? { ...c, status: "suspended" } : c
        )
      }));
      get().addActivityLog(`Suspended club ${club.name}`, "Super Admin");
    }
  },

  activateClub: (id) => {
    const club = get().clubs.find(c => c.id === id);
    if (club) {
      set(state => ({
        clubs: state.clubs.map(c => 
          c.id === id ? { ...c, status: "active" } : c
        )
      }));
      get().addActivityLog(`Activated club ${club.name}`, "Super Admin");
    }
  },

  approveRequest: (id) => {
    const request = get().pendingRequests.find(r => r.id === id);
    if (request) {
      set(state => ({
        pendingRequests: state.pendingRequests.filter(r => r.id !== id)
      }));
      get().addActivityLog(`Approved ${request.type} request: ${request.title}`, "Super Admin");
    }
  },

  rejectRequest: (id) => {
    const request = get().pendingRequests.find(r => r.id === id);
    if (request) {
      set(state => ({
        pendingRequests: state.pendingRequests.filter(r => r.id !== id)
      }));
      get().addActivityLog(`Rejected ${request.type} request: ${request.title}`, "Super Admin");
    }
  },

  addActivityLog: (action, user) => {
    const log: ActivityLog = {
      id: Date.now().toString(),
      action,
      user,
      timestamp: new Date().toISOString()
    };
    set(state => ({
      activityLogs: [log, ...state.activityLogs].slice(0, 50)
    }));
  }
}));