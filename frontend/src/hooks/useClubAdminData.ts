import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/authStore';
import { useStore } from '@/lib/store';

export interface ClubData {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  memberCount?: number;
}

export interface EventData {
  _id: string;
  title: string;
  description: string;
  date: string;
  venue: string;
  capacity: number;
  registrationCount: number;
  status: 'draft' | 'pending' | 'approved' | 'rejected';
  attendanceCount?: number;
  category?: string;
  startTime?: string;
  endTime?: string;
  maxParticipants?: number;
}

export interface MemberData {
  _id: string;
  name: string;
  email: string;
  role: string;
  joinedAt: string;
  status: 'active' | 'inactive';
}

export interface RegistrationData {
  _id: string;
  eventId: string;
  eventTitle: string;
  studentName: string;
  studentEmail: string;
  phone: string;
  department: string;
  year: '1st' | '2nd' | '3rd' | '4th';
  location: 'On-Campus' | 'Off-Campus';
  interestTags: string[];
  registeredAt: string;
  status: 'pending' | 'approved' | 'rejected' | 'checked-in';
  attended?: boolean;
  checkInTime?: string;
  durationStayed?: number; // in minutes
  pastEventsAttended: number;
  participationScore: number; // 0-100
  adminNote?: string;
  approvedAt?: string;
  approvalTime?: number; // in hours
}

export interface AnalyticsData {
  totalEvents: number;
  totalRegistrations: number;
  totalAttendance: number;
  utilizationRate: number;
  monthlyStats: { month: string; events: number; registrations: number }[];
  eventPerformance: { eventTitle: string; registrations: number; attendance: number }[];
}

export interface DashboardStats {
  totalEvents: number;
  totalRegistrations: number;
  presentCount: number;
  utilizationRate: number;
  attendanceTimeline: { time: string; present: number }[];
}

// Dummy data generator based on club slug
const generateDummyData = (clubSlug: string) => {
  const clubNames: Record<string, string> = {
    nature: 'Nature Club',
    music: 'Music Club',
    nss: 'NSS Club',
    kala: 'Kala Club',
    photography: 'Photography Club',
    rotaract: 'Rotaract Club'
  };

  const club: ClubData = {
    _id: `club_${clubSlug}`,
    name: clubNames[clubSlug] || `${clubSlug.charAt(0).toUpperCase() + clubSlug.slice(1)} Club`,
    slug: clubSlug,
    description: `Official ${clubNames[clubSlug] || clubSlug} of the college`,
    memberCount: Math.floor(Math.random() * 100) + 50
  };

  // Nature Club specific events
  const natureEvents = [
    {
      _id: `event_nature_1`,
      title: "Campus Tree Plantation Drive",
      description: "Join us for a massive tree plantation drive across the campus. We'll plant native species and create green spaces.",
      date: new Date(Date.now() + (2 * 24 * 60 * 60 * 1000)).toISOString(),
      venue: "Elohim Auditorium",
      capacity: 150,
      registrationCount: 89,
      status: 'approved' as any,
      attendanceCount: 67,
      category: 'Plantation',
      startTime: '09:00',
      endTime: '12:00',
      maxParticipants: 150
    },
    {
      _id: `event_nature_2`,
      title: "Eco-Awareness Workshop",
      description: "Interactive workshop on sustainable living, waste management, and environmental conservation.",
      date: new Date(Date.now() + (5 * 24 * 60 * 60 * 1000)).toISOString(),
      venue: "Emmanuel Auditorium",
      capacity: 100,
      registrationCount: 45,
      status: 'pending' as any,
      attendanceCount: 0,
      category: 'Awareness',
      startTime: '14:00',
      endTime: '17:00',
      maxParticipants: 100
    },
    {
      _id: `event_nature_3`,
      title: "Campus Cleanliness Drive",
      description: "Monthly campus cleaning initiative. Help us maintain a clean and green environment.",
      date: new Date(Date.now() + (10 * 24 * 60 * 60 * 1000)).toISOString(),
      venue: "Elshaddai Auditorium",
      capacity: 200,
      registrationCount: 156,
      status: 'approved' as any,
      attendanceCount: 0,
      category: 'Cleanliness',
      startTime: '07:00',
      endTime: '10:00',
      maxParticipants: 200
    },
    {
      _id: `event_nature_4`,
      title: "Sustainable Living Seminar",
      description: "Learn about renewable energy, water conservation, and sustainable practices for daily life.",
      date: new Date(Date.now() + (15 * 24 * 60 * 60 * 1000)).toISOString(),
      venue: "Seminar Hall",
      capacity: 80,
      registrationCount: 23,
      status: 'pending' as any,
      attendanceCount: 0,
      category: 'Sustainability',
      startTime: '15:00',
      endTime: '18:00',
      maxParticipants: 80
    },
    {
      _id: `event_nature_5`,
      title: "Organic Gardening Workshop",
      description: "Hands-on workshop on organic farming techniques, composting, and kitchen gardening.",
      date: new Date(Date.now() + (20 * 24 * 60 * 60 * 1000)).toISOString(),
      venue: "Conference Hall",
      capacity: 60,
      registrationCount: 38,
      status: 'approved' as any,
      attendanceCount: 0,
      category: 'Plantation',
      startTime: '10:00',
      endTime: '13:00',
      maxParticipants: 60
    },
    {
      _id: `event_nature_6`,
      title: "World Environment Day Celebration",
      description: "Special celebration with guest speakers, cultural programs, and environmental pledge ceremony.",
      date: new Date(Date.now() + (25 * 24 * 60 * 60 * 1000)).toISOString(),
      venue: "Main Auditorium",
      capacity: 300,
      registrationCount: 234,
      status: 'approved' as any,
      attendanceCount: 0,
      category: 'Awareness',
      startTime: '16:00',
      endTime: '19:00',
      maxParticipants: 300
    },
    {
      _id: `event_nature_past_1`,
      title: "Earth Day Celebration 2024",
      description: "Celebrated Earth Day with tree plantation, awareness talks, and eco-friendly activities.",
      date: new Date(Date.now() - (10 * 24 * 60 * 60 * 1000)).toISOString(),
      venue: "Elohim Auditorium",
      capacity: 250,
      registrationCount: 198,
      status: 'approved' as any,
      attendanceCount: 156,
      category: 'Awareness',
      startTime: '09:00',
      endTime: '17:00',
      maxParticipants: 250
    },
    {
      _id: `event_nature_past_2`,
      title: "Monsoon Tree Care Workshop",
      description: "Workshop on caring for newly planted trees during monsoon season.",
      date: new Date(Date.now() - (20 * 24 * 60 * 60 * 1000)).toISOString(),
      venue: "Emmanuel Auditorium",
      capacity: 80,
      registrationCount: 65,
      status: 'approved' as any,
      attendanceCount: 52,
      category: 'Plantation',
      startTime: '14:00',
      endTime: '16:00',
      maxParticipants: 80
    }
  ];

  // Music Club specific events
  const musicEvents = [
    {
      _id: `event_music_1`,
      title: "Worship Night",
      description: "Join us for an evening of heartfelt worship and praise. Experience God's presence through contemporary and traditional worship songs.",
      date: new Date(Date.now() + (3 * 24 * 60 * 60 * 1000)).toISOString(),
      venue: "Chapel",
      capacity: 200,
      registrationCount: 145,
      status: 'approved' as any,
      attendanceCount: 0,
      startTime: '18:00',
      endTime: '20:00',
      maxParticipants: 200
    },
    {
      _id: `event_music_2`,
      title: "Praise & Prayer Evening",
      description: "A special evening dedicated to praising God through music and united prayer. Come together in fellowship and thanksgiving.",
      date: new Date(Date.now() + (8 * 24 * 60 * 60 * 1000)).toISOString(),
      venue: "Elohim Auditorium",
      capacity: 150,
      registrationCount: 98,
      status: 'approved' as any,
      attendanceCount: 0,
      startTime: '17:30',
      endTime: '19:30',
      maxParticipants: 150
    },
    {
      _id: `event_music_3`,
      title: "Gospel Music Night",
      description: "Celebrate the joy of salvation through powerful gospel music. Featuring student performances and special guest artists.",
      date: new Date(Date.now() + (15 * 24 * 60 * 60 * 1000)).toISOString(),
      venue: "Main Auditorium",
      capacity: 300,
      registrationCount: 234,
      status: 'approved' as any,
      attendanceCount: 0,
      startTime: '19:00',
      endTime: '21:00',
      maxParticipants: 300
    },
    {
      _id: `event_music_past_1`,
      title: "Acoustic Worship Session",
      description: "An intimate acoustic worship session where we lifted our voices in praise and experienced God's peace through music.",
      date: new Date(Date.now() - (5 * 24 * 60 * 60 * 1000)).toISOString(),
      venue: "Emmanuel Auditorium",
      capacity: 100,
      registrationCount: 87,
      status: 'approved' as any,
      attendanceCount: 76,
      startTime: '16:00',
      endTime: '18:00',
      maxParticipants: 100
    },
    {
      _id: `event_music_past_2`,
      title: "Christmas Carol Practice",
      description: "Preparation session for the upcoming Christmas celebration. Practiced traditional carols and contemporary Christmas worship songs.",
      date: new Date(Date.now() - (12 * 24 * 60 * 60 * 1000)).toISOString(),
      venue: "Chapel",
      capacity: 120,
      registrationCount: 95,
      status: 'approved' as any,
      attendanceCount: 82,
      startTime: '15:00',
      endTime: '17:30',
      maxParticipants: 120
    },
    {
      _id: `event_music_past_3`,
      title: "Evening of Psalms & Hymns",
      description: "A blessed evening singing timeless hymns and psalms. Reflected on God's faithfulness through classic worship music.",
      date: new Date(Date.now() - (20 * 24 * 60 * 60 * 1000)).toISOString(),
      venue: "Open Grounds",
      capacity: 180,
      registrationCount: 156,
      status: 'approved' as any,
      attendanceCount: 142,
      startTime: '18:30',
      endTime: '20:30',
      maxParticipants: 180
    }
  ];

  const events: EventData[] = clubSlug === 'nature' ? natureEvents : clubSlug === 'music' ? musicEvents : Array.from({ length: 5 }, (_, i) => ({
    _id: `event_${clubSlug}_${i}`,
    title: `${club.name} Event ${i + 1}`,
    description: `Description for ${club.name} event ${i + 1}`,
    date: new Date(Date.now() + (i * 7 * 24 * 60 * 60 * 1000)).toISOString(),
    venue: `Venue ${i + 1}`,
    capacity: 100 + (i * 20),
    registrationCount: Math.floor(Math.random() * 80) + 20,
    status: ['approved', 'pending', 'draft'][i % 3] as any,
    attendanceCount: Math.floor(Math.random() * 60) + 10
  }));

  const members: MemberData[] = Array.from({ length: 10 }, (_, i) => ({
    _id: `member_${clubSlug}_${i}`,
    name: `Member ${i + 1}`,
    email: `member${i + 1}@college.edu`,
    role: i === 0 ? 'admin' : 'member',
    joinedAt: new Date(Date.now() - (i * 30 * 24 * 60 * 60 * 1000)).toISOString(),
    status: 'active'
  }));

  const registrations: RegistrationData[] = Array.from({ length: 15 }, (_, i) => {
    const departments = ['CSE', 'ECE', 'ME', 'CE', 'EEE', 'IT'];
    const years = ['1st', '2nd', '3rd', '4th'] as const;
    const locations = ['On-Campus', 'Off-Campus'] as const;
    const interestOptions = ['Trees', 'Cleanliness', 'Awareness', 'Sustainability', 'Wildlife', 'Conservation'];
    const statuses = ['pending', 'approved', 'rejected', 'checked-in'] as const;
    
    const registeredDate = new Date(Date.now() - (i * 24 * 60 * 60 * 1000));
    const status = statuses[i % 4];
    const approvedDate = status === 'approved' || status === 'checked-in' ? 
      new Date(registeredDate.getTime() + (Math.random() * 48 * 60 * 60 * 1000)) : undefined;
    const approvalTime = approvedDate ? 
      Math.round((approvedDate.getTime() - registeredDate.getTime()) / (1000 * 60 * 60)) : undefined;
    
    return {
      _id: `reg_${clubSlug}_${i}`,
      eventId: events[i % events.length]._id,
      eventTitle: events[i % events.length].title,
      studentName: `Student ${i + 1}`,
      studentEmail: `student${i + 1}@college.edu`,
      phone: `+91 ${Math.floor(Math.random() * 9000000000) + 1000000000}`.replace(/(\d{3})(\d{3})(\d{4})/, '$1-***-$3'),
      department: departments[i % departments.length],
      year: years[i % years.length],
      location: locations[i % locations.length],
      interestTags: interestOptions.slice(0, Math.floor(Math.random() * 3) + 1),
      registeredAt: registeredDate.toISOString(),
      status,
      attended: status === 'checked-in' ? true : Math.random() > 0.3,
      checkInTime: status === 'checked-in' ? new Date(Date.now() - (Math.random() * 7 * 24 * 60 * 60 * 1000)).toISOString() : undefined,
      durationStayed: status === 'checked-in' ? Math.floor(Math.random() * 180) + 30 : undefined,
      pastEventsAttended: Math.floor(Math.random() * 8),
      participationScore: Math.floor(Math.random() * 40) + 60,
      adminNote: Math.random() > 0.7 ? `Note for ${i + 1}` : undefined,
      approvedAt: approvedDate?.toISOString(),
      approvalTime
    };
  });

  const analytics: AnalyticsData = {
    totalEvents: events.length,
    totalRegistrations: registrations.length,
    totalAttendance: registrations.filter(r => r.attended).length,
    utilizationRate: Math.floor(Math.random() * 40) + 60,
    monthlyStats: Array.from({ length: 6 }, (_, i) => ({
      month: new Date(Date.now() - (i * 30 * 24 * 60 * 60 * 1000)).toLocaleDateString('en', { month: 'short' }),
      events: Math.floor(Math.random() * 5) + 1,
      registrations: Math.floor(Math.random() * 50) + 10
    })).reverse(),
    eventPerformance: events.map(e => ({
      eventTitle: e.title,
      registrations: e.registrationCount,
      attendance: e.attendanceCount || 0
    }))
  };

  const dashboardStats: DashboardStats = {
    totalEvents: events.length,
    totalRegistrations: registrations.length,
    presentCount: registrations.filter(r => r.attended).length,
    utilizationRate: analytics.utilizationRate,
    attendanceTimeline: Array.from({ length: 7 }, (_, i) => ({
      time: new Date(Date.now() - (i * 24 * 60 * 60 * 1000)).toLocaleDateString('en', { weekday: 'short' }),
      present: Math.floor(Math.random() * 30) + 10
    })).reverse()
  };

  return { club, events, members, registrations, analytics, dashboardStats };
};

export const useClubAdminData = () => {
  const clubSlug = useAuthStore(state => state.clubSlug);
  const storeEvents = useStore(state => state.events);
  const [club, setClub] = useState<ClubData | null>(null);
  const [events, setEvents] = useState<EventData[]>([]);
  const [members, setMembers] = useState<MemberData[]>([]);
  const [registrations, setRegistrations] = useState<RegistrationData[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!clubSlug) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Try to fetch real data
      const clubRes = await api.get('/club-admin/my-club');
      setClub(clubRes.data);

      // Try to fetch other data, but fall back to dummy data on failure
      try {
        const [eventsRes, statsRes] = await Promise.all([
          api.get(`/club-admin/${clubSlug}/events`),
          api.get(`/club-admin/${clubSlug}/dashboard/stats`)
        ]);
        
        setEvents(Array.isArray(eventsRes.data) ? eventsRes.data : []);
        setDashboardStats(statsRes.data || null);
      } catch {
        // Fallback to dummy data for events and stats
        const dummyData = generateDummyData(clubSlug);
        setEvents(dummyData.events);
        setDashboardStats(dummyData.dashboardStats);
      }

      // Generate dummy data
      const dummyData = generateDummyData(clubSlug);
      setMembers(dummyData.members);
      setAnalytics(dummyData.analytics);
      
      // Fetch real registrations from backend for all events
      const realRegistrations: RegistrationData[] = [];
      
      // Try to fetch from backend first
      try {
        for (const event of storeEvents) {
          if (event.id) {
            const response = await api.get(`/club-admin/events/${event.id}/registrations`);
            if (response.data && Array.isArray(response.data)) {
              response.data.forEach((reg: any) => {
                realRegistrations.push({
                  _id: reg._id,
                  eventId: reg.event,
                  eventTitle: event.title,
                  studentName: reg.formData.name || `Student ${reg.formData.registerNumber}`,
                  studentEmail: reg.formData.email,
                  phone: reg.formData.phone || 'N/A',
                  department: reg.formData.department || 'General',
                  year: reg.formData.year || '1st',
                  location: 'On-Campus',
                  interestTags: [event.category],
                  registeredAt: reg.submittedAt,
                  status: reg.registrationStatus === 'approved' ? 'approved' : reg.registrationStatus,
                  attended: reg.attendance === 'present',
                  pastEventsAttended: 0,
                  participationScore: 75
                });
              });
            }
          }
        }
      } catch (error) {
        console.log('Could not fetch backend registrations, using local data only');
      }
      
      // Also add registrations from store events
      storeEvents.forEach(event => {
        if (event.registeredStudents && event.registeredStudents.length > 0) {
          event.registeredStudents.forEach((regNum, idx) => {
            // Check if not already added from backend
            const exists = realRegistrations.some(r => 
              r.eventId === event.id && r.studentEmail.includes(regNum.toLowerCase())
            );
            if (!exists) {
              realRegistrations.push({
                _id: `local_reg_${event.id}_${idx}`,
                eventId: event.id,
                eventTitle: event.title,
                studentName: `Student ${regNum}`,
                studentEmail: `${regNum.toLowerCase()}@student.edu`,
                phone: 'N/A',
                department: 'CSE',
                year: '2nd',
                location: 'On-Campus',
                interestTags: [event.category],
                registeredAt: new Date().toISOString(),
                status: 'approved',
                attended: false,
                pastEventsAttended: 0,
                participationScore: 75
              });
            }
          });
        }
      });
      
      // Combine dummy and real registrations
      setRegistrations([...dummyData.registrations, ...realRegistrations]);

    } catch (err) {
      // Complete fallback to dummy data
      const dummyData = generateDummyData(clubSlug);
      setClub(dummyData.club);
      setEvents(dummyData.events);
      setMembers(dummyData.members);
      setRegistrations(dummyData.registrations);
      setAnalytics(dummyData.analytics);
      setDashboardStats(dummyData.dashboardStats);
      setError(null); // Don't show error when using dummy data
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [clubSlug, storeEvents]);

  return {
    club,
    events,
    members,
    registrations,
    analytics,
    dashboardStats,
    loading,
    error,
    refetch: fetchData
  };
};