import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useEffect } from 'react';
import { useAuthStore } from '@/lib/store';


// Import stock images
import hackathonImg from '@assets/stock_images/college_students_hac_e706212a.jpg';
import concertImg from '@assets/stock_images/college_music_concer_20da0fc7.jpg';
import roboticsImg from '@assets/stock_images/robotics_club_studen_5b48a21d.jpg';
import campusImg from '@assets/stock_images/university_campus_bu_9aae28f3.jpg';

export type Role = 'student' | 'club_admin' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  department?: string;
  year?: number;
}

export interface Club {
  id: string;
  name: string;
  description: string;
  category: 'Technical' | 'Cultural' | 'Sports' | 'Academic';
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
  category: 'Workshop' | 'Competition' | 'Seminar' | 'Social';
  status: 'upcoming' | 'live' | 'past' | 'cancelled';
}

interface AppState {
  currentUser: User | null;
  users: User[];
  clubs: Club[];
  events: Event[];
  isLoading: boolean;
  isSettingsOpen: boolean; // New State
  
  login: (email: string, role: Role) => void;
  logout: () => void;
  registerEvent: (eventId: string) => void;
  setLoading: (loading: boolean) => void;
  setSettingsOpen: (open: boolean) => void; // New Action
}

const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Alex Rivera', email: 'alex@college.edu', role: 'student', department: 'Computer Science', year: 3 },
  { id: 'u2', name: 'Sarah Chen', email: 'sarah@college.edu', role: 'club_admin', department: 'Electronics', year: 4 },
  { id: 'u3', name: 'Admin User', email: 'admin@college.edu', role: 'admin' },
];

const MOCK_CLUBS: Club[] = [
  { 
    id: 'c1', 
    name: 'Tech Innovators', 
    description: 'Building the future with code and hardware.', 
    category: 'Technical', 
    image: roboticsImg, 
    members: 120,
    adminId: 'u2'
  },
  { 
    id: 'c2', 
    name: 'Music Society', 
    description: 'For those who live and breathe rhythm.', 
    category: 'Cultural', 
    image: concertImg, 
    members: 85,
    adminId: 'u4'
  },
  { 
    id: 'c3', 
    name: 'Hack Club', 
    description: 'Sleep is for the weak. Code is forever.', 
    category: 'Technical', 
    image: hackathonImg, 
    members: 200,
    adminId: 'u2'
  }
];

const MOCK_EVENTS: Event[] = [
  {
    id: 'e1',
    title: 'Annual Hackathon 2025',
    description: '48 hours of non-stop coding, coffee, and creativity. Join us for the biggest tech event of the year.',
    clubId: 'c3',
    date: '2025-04-15T09:00:00',
    location: 'Main Auditorium',
    capacity: 300,
    registered: 150,
    image: hackathonImg,
    category: 'Competition',
    status: 'upcoming'
  },
  {
    id: 'e2',
    title: 'Robotics Workshop',
    description: 'Learn to build your first autonomous robot using Arduino.',
    clubId: 'c1',
    date: '2025-03-20T14:00:00',
    location: 'Lab 304',
    capacity: 50,
    registered: 45,
    image: roboticsImg,
    category: 'Workshop',
    status: 'upcoming'
  },
  {
    id: 'e3',
    title: 'Spring Concert',
    description: 'Live performances by the college band and special guests.',
    clubId: 'c2',
    date: '2025-05-01T18:00:00',
    location: 'Open Air Theatre',
    capacity: 1000,
    registered: 800,
    image: concertImg,
    category: 'Social',
    status: 'upcoming'
  },
  {
    id: 'e4',
    title: 'AI Seminar',
    description: 'Guest lecture on the future of Generative AI.',
    clubId: 'c1',
    date: '2025-03-10T11:00:00',
    location: 'Seminar Hall A',
    capacity: 100,
    registered: 98,
    image: campusImg,
    category: 'Seminar',
    status: 'past'
  }
];

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null, // isAuthenticated is always false by default
      users: MOCK_USERS,
      clubs: MOCK_CLUBS,
      events: MOCK_EVENTS,
      isLoading: false,
      isSettingsOpen: false,

      login: (email, role) => {
        const user = get().users.find(u => u.email === email) || {
          id: `u${Math.random()}`,
          name: email.split('@')[0],
          email,
          role,
          department: 'General',
          year: 1
        };
        set({ currentUser: user });
      },

      logout: () => set({ currentUser: null }),

      registerEvent: (eventId) => {
        set(state => ({
          events: state.events.map(e => 
            e.id === eventId 
              ? { ...e, registered: Math.min(e.registered + 1, e.capacity) } 
              : e
          )
        }));
      },

      setLoading: (loading) => set({ isLoading: loading }),
      setSettingsOpen: (open) => set({ isSettingsOpen: open }),
    }),
    {
      name: 'campus-sync-storage',
    }
  )
);