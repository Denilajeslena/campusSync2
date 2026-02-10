import { useMemo, useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import QRCode from "react-qr-code";
import { useClubAdminData, EventData } from "@/hooks/useClubAdminData";
import { useAuthStore } from "@/lib/authStore";
import { api } from "@/lib/api";
import { getSocket } from "@/services/socket";
import { 
  Calendar, 
  MapPin, 
  Clock, 
  Users, 
  Leaf, 
  TreePine, 
  Recycle,
  Upload,
  FileText,
  Timer,
  QrCode,
  Search
} from "lucide-react";

// Animated counter component
function AnimatedCounter({ value, duration = 1500 }: { value: number; duration?: number }) {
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

const isPastEvent = (date: string) => {
  return new Date(date).getTime() < Date.now();
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const natureCategories = [
  "Plantation",
  "Cleanliness", 
  "Awareness",
  "Sustainability"
];

const venues = [
  "Elohim Auditorium",
  "Emmanuel Auditorium", 
  "Elshaddai Auditorium",
  "Seminar Hall",
  "Conference Hall",
  "Main Auditorium"
];

export default function ClubEventsPage() {
  const [, navigate] = useLocation();
  const clubSlug = useAuthStore(state => state.clubSlug);
  const { events, loading, refetch } = useClubAdminData();
  const [pageVisible, setPageVisible] = useState(false);
  const [qrGeneratedAt, setQrGeneratedAt] = useState<Date | null>(null);
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, string[]>>({});
  const [supervisedMode, setSupervisedMode] = useState(true);
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setPageVisible(true);
  }, []);

  // Socket.IO listeners for Music Club
  useEffect(() => {
    if (clubSlug === 'music') {
      const socket = getSocket();
      
      socket.on('event:approved', (data: any) => {
        if (data.clubSlug === 'music') {
          alert('✅ Your event has been approved and published!');
          refetch();
        }
      });
      
      socket.on('event:rejected', (data: any) => {
        if (data.clubSlug === 'music') {
          alert(`❌ Your event has been rejected: ${data.reason || 'No reason provided'}`);
          refetch();
        }
      });

      socket.on('event:deleted', () => {
        refetch();
      });
      
      return () => {
        socket.off('event:approved');
        socket.off('event:rejected');
        socket.off('event:deleted');
      };
    }
  }, [clubSlug, refetch]);

  if (!clubSlug) {
    return <div className="text-red-500 p-6">Club slug missing</div>;
  }

  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [qrEvent, setQrEvent] = useState<EventData | null>(null);
  const [qrSessions, setQrSessions] = useState<Record<string, { active: boolean; expiresAt: Date; sessionId: string; qrCode?: string }>>({});
  const [viewEvent, setViewEvent] = useState<EventData | null>(null);
  const [editEvent, setEditEvent] = useState<EventData | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<EventData | null>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    date: "",
    startTime: "",
    endTime: "",
    venue: "",
    maxParticipants: "",
    permissionDoc: null as File | null,
    poster: null as File | null,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setQrSessions(prev => {
        const updated = { ...prev };
        let hasChanges = false;
        
        Object.keys(updated).forEach(eventId => {
          if (updated[eventId].active && new Date() > updated[eventId].expiresAt) {
            updated[eventId].active = false;
            hasChanges = true;
          }
        });
        
        return hasChanges ? updated : prev;
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, []);

  const filteredEvents = useMemo(() => {
    return events.filter((e) =>
      e.title.toLowerCase().includes(search.toLowerCase())
    );
  }, [events, search]);

  const upcomingEvents = filteredEvents.filter(e => !isPastEvent(e.date) && e.status === 'approved');
  const pastEvents = filteredEvents.filter(e => isPastEvent(e.date));
  const pendingEvents = filteredEvents.filter(e => e.status === 'pending');

  const generateQR = async (eventId: string) => {
    // Guard against double-clicks
    const session = qrSessions[eventId];
    if (session?.active && new Date() < session.expiresAt) {
      return;
    }

    try {
      const response = await api.post(
        `/club-admin/events/${eventId}/attendance-qr`,
        {} // Send empty object explicitly
      );
      const { sessionId, expiresAt, qrCode } = response.data;
      
      setQrSessions(prev => ({
        ...prev,
        [eventId]: {
          active: true,
          expiresAt: new Date(expiresAt),
          sessionId,
          qrCode // Store the QR code data
        }
      }));
    } catch (error) {
      console.error('Failed to generate QR:', error);
      alert('Failed to generate QR code. Please try again.');
    }
  };

  const endQR = async (eventId: string) => {
    try {
      await api.post(
        `/club-admin/events/${eventId}/end-qr`,
        {} // Send empty object explicitly
      );
      setQrSessions(prev => ({
        ...prev,
        [eventId]: {
          ...prev[eventId],
          active: false
        }
      }));
    } catch (error) {
      console.error('Failed to end QR:', error);
      alert('Failed to end QR session. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 text-center">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-2xl bg-white/5"
          />
        ))}
        <div className="text-muted-foreground mt-4">Loading events...</div>
      </div>
    );
  }

  if (clubSlug !== 'nature' && clubSlug !== 'music') {
    return (
      <div className="space-y-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold capitalize">
              {clubSlug} Club Events
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage events & attendance
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <input
              placeholder="Search events..."
              className="rounded-xl bg-muted px-4 py-2 text-sm border border-border"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Button variant="outline" onClick={() => setShowModal(true)}>
              + Create Event
            </Button>
          </div>
        </div>

        <Section title="Upcoming Events">
          {upcomingEvents.length > 0 ? (
            upcomingEvents.map((e) => (
              <BasicEventCard
                key={e._id}
                event={e}
                onView={() => navigate(`/club/${clubSlug}/admin/events/${e._id}`)}
              />
            ))
          ) : (
            <EmptyState text="No upcoming events" />
          )}
        </Section>

        <Section title="Past Events">
          {pastEvents.length > 0 ? (
            pastEvents.map((e) => (
              <BasicEventCard
                key={e._id}
                event={e}
                onView={() => navigate(`/club/${clubSlug}/admin/events/${e._id}`)}
              />
            ))
          ) : (
            <EmptyState text="No past events" />
          )}
        </Section>

        {showModal && (
          <BasicModal onClose={() => setShowModal(false)}>
            <h2 className="text-xl font-semibold mb-4">Create Event</h2>
            <form
              className="space-y-4"
              onSubmit={async (e) => {
                e.preventDefault();
                setSubmitting(true);
                try {
                  await api.post(`/club-admin/events`, form);
                  setSubmitting(false);
                  setShowModal(false);
                  refetch();
                } catch (err) {
                  setSubmitting(false);
                }
              }}
            >
              <input
                className="w-full rounded-lg bg-muted px-3 py-2 border border-border"
                placeholder="Event Title"
                value={form.title}
                onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
              />
              <input
                type="date"
                className="w-full rounded-lg bg-muted px-3 py-2 border border-border"
                value={form.date}
                onChange={(e) => setForm(f => ({ ...f, date: e.target.value }))}
              />
              <Button type="submit" className="w-full">
                {submitting ? "Creating..." : "Create"}
              </Button>
            </form>
          </BasicModal>
        )}
      </div>
    );
  }

  if (clubSlug === 'music') {
    return (
      <div className="space-y-10">
        <style>{`
          @keyframes musicPulse {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.05); opacity: 0.8; }
          }
          .music-card {
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          }
          .music-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 12px 24px rgba(91, 111, 237, 0.15);
          }
          .music-badge {
            animation: musicPulse 2s ease-in-out infinite;
          }
        `}</style>

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <span className="text-4xl">🎵</span>
              Music Club Events
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Worship events & attendance management
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                placeholder="Search events..."
                className="pl-9 pr-4 py-2 rounded-lg bg-muted border border-border text-sm focus:ring-2 focus:ring-primary/20 transition-all"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button variant="outline" onClick={() => {
              setEditEvent(null);
              setShowModal(true);
            }} className="gap-2">
              <Calendar className="w-4 h-4" />
              Create Event
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="music-card p-4 rounded-lg border" style={{ background: 'linear-gradient(to bottom right, rgb(224, 231, 255), rgb(237, 233, 254))' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Upcoming Events</p>
                <p className="text-2xl font-bold mt-1 text-gray-900">{upcomingEvents.length}</p>
              </div>
              <Calendar className="w-8 h-8" style={{ color: 'rgb(79, 70, 229)' }} />
            </div>
          </div>
          <div className="music-card p-4 rounded-lg border" style={{ background: 'linear-gradient(to bottom right, rgb(209, 250, 229), rgb(204, 251, 241))' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Past Events</p>
                <p className="text-2xl font-bold mt-1 text-gray-900">{pastEvents.length}</p>
              </div>
              <Clock className="w-8 h-8" style={{ color: 'rgb(5, 150, 105)' }} />
            </div>
          </div>
          <div className="music-card p-4 rounded-lg border" style={{ background: 'linear-gradient(to bottom right, rgb(237, 233, 254), rgb(250, 232, 255))' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Registrations</p>
                <p className="text-2xl font-bold mt-1 text-gray-900">{events.reduce((sum, e) => sum + (e.registrationCount || 0), 0)}</p>
              </div>
              <Users className="w-8 h-8" style={{ color: 'rgb(124, 58, 237)' }} />
            </div>
          </div>
        </div>

        <Section title="Upcoming Events" icon={<Calendar className="w-5 h-5" style={{ color: 'rgb(79, 70, 229)' }} />}>
          {upcomingEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {upcomingEvents.map((e) => (
                <MusicEventCard
                  key={e._id}
                  event={e}
                  onView={() => {
                    setQrEvent(e);
                    setQrGeneratedAt(new Date());
                  }}
                  onEdit={() => {
                    setEditEvent(e);
                    setForm({
                      title: e.title,
                      description: e.description || "",
                      category: "",
                      date: new Date(e.date).toISOString().split('T')[0],
                      startTime: e.startTime || "",
                      endTime: e.endTime || "",
                      venue: e.venue,
                      maxParticipants: e.capacity?.toString() || "",
                      permissionDoc: null,
                      poster: null,
                    });
                    setShowModal(true);
                  }}
                  onDelete={() => setDeleteConfirm(e)}
                />
              ))}
            </div>
          ) : (
            <EmptyState text="No upcoming events" />
          )}
        </Section>

        <Section title="Past Events" icon={<Clock className="w-5 h-5 text-gray-600" />}>
          {pastEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pastEvents.map((e) => (
                <MusicEventCard
                  key={e._id}
                  event={e}
                  isPast
                  onView={() => {
                    setQrEvent(e);
                    setQrGeneratedAt(new Date());
                  }}
                  onDelete={() => setDeleteConfirm(e)}
                />
              ))}
            </div>
          ) : (
            <EmptyState text="No past events" />
          )}
        </Section>

        {showModal && (
          <BasicModal onClose={() => {
            setShowModal(false);
            setEditEvent(null);
          }}>
            <h2 className="text-xl font-semibold mb-4">{editEvent ? "Edit Event" : "Create Event"}</h2>
            <form
              className="space-y-4"
              onSubmit={async (e) => {
                e.preventDefault();
                setSubmitting(true);
                try {
                  if (form.endTime <= form.startTime) {
                    alert("End time must be after start time");
                    setSubmitting(false);
                    return;
                  }

                  const payload = {
                    title: form.title,
                    description: form.description,
                    venue: form.venue,
                    capacity: Number(form.maxParticipants),
                    date: new Date(form.date).toISOString(),
                    startTime: form.startTime,
                    endTime: form.endTime
                  };

                  if (editEvent) {
                    await api.patch(`/club-admin/events/${editEvent._id}`, payload);
                    alert('✅ Event updated successfully');
                  } else {
                    await api.post(`/club-admin/events`, payload);
                    alert('📤 Event sent to Super Admin for approval');
                  }
                  
                  setShowModal(false);
                  setEditEvent(null);
                  setForm({
                    title: "",
                    description: "",
                    category: "",
                    date: "",
                    startTime: "",
                    endTime: "",
                    venue: "",
                    maxParticipants: "",
                    permissionDoc: null,
                    poster: null,
                  });
                  refetch();
                } catch (err: any) {
                  console.error('API ERROR:', err.response?.data || err.message);
                  alert(err.response?.data?.message || '❌ Failed to save event');
                  setSubmitting(false);
                }
              }}
            >
              <input
                className="w-full rounded-lg bg-muted px-3 py-2 border border-border"
                placeholder="Event Title"
                value={form.title}
                onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
                required
              />
              <textarea
                className="w-full rounded-lg bg-muted px-3 py-2 border border-border"
                placeholder="Event Description"
                rows={3}
                value={form.description}
                onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                required
              />
              <input
                className="w-full rounded-lg bg-muted px-3 py-2 border border-border"
                placeholder="Venue (e.g., Chapel, Main Auditorium)"
                value={form.venue}
                onChange={(e) => setForm(f => ({ ...f, venue: e.target.value }))}
                required
              />
              <input
                type="number"
                className="w-full rounded-lg bg-muted px-3 py-2 border border-border"
                placeholder="Max Participants"
                value={form.maxParticipants}
                onChange={(e) => setForm(f => ({ ...f, maxParticipants: e.target.value }))}
                required
              />
              <input
                type="date"
                className="w-full rounded-lg bg-muted px-3 py-2 border border-border"
                value={form.date}
                onChange={(e) => setForm(f => ({ ...f, date: e.target.value }))}
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="time"
                  className="w-full rounded-lg bg-muted px-3 py-2 border border-border"
                  placeholder="Start Time"
                  value={form.startTime}
                  onChange={(e) => setForm(f => ({ ...f, startTime: e.target.value }))}
                  required
                />
                <input
                  type="time"
                  className="w-full rounded-lg bg-muted px-3 py-2 border border-border"
                  placeholder="End Time"
                  value={form.endTime}
                  onChange={(e) => setForm(f => ({ ...f, endTime: e.target.value }))}
                  required
                />
              </div>
              <Button type="submit" className="w-full">
                {submitting ? "📤 Sending..." : editEvent ? "💾 Update Event" : "📤 Send to Admin for Approval"}
              </Button>
            </form>
          </BasicModal>
        )}

        {deleteConfirm && (
          <BasicModal onClose={() => setDeleteConfirm(null)}>
            <h2 className="text-xl font-semibold mb-4 text-red-600">Delete Event</h2>
            <p className="mb-4">Are you sure you want to delete <strong>{deleteConfirm.title}</strong>?</p>
            <p className="text-sm text-muted-foreground mb-6">This action cannot be undone.</p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setDeleteConfirm(null)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                className="flex-1"
                onClick={async () => {
                  try {
                    await api.delete(`/club-admin/events/${deleteConfirm._id}`);
                    alert('✅ Event deleted successfully');
                    setDeleteConfirm(null);
                    refetch();
                  } catch (err: any) {
                    alert(err.response?.data?.message || '❌ Failed to delete event');
                  }
                }}
              >
                Delete
              </Button>
            </div>
          </BasicModal>
        )}

        {qrEvent && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-card border p-6 rounded-lg w-full max-w-md">
              <div className="text-center space-y-4">
                <h3 className="text-lg font-semibold flex items-center justify-center gap-2">
                  <QrCode className="w-5 h-5" />
                  Attendance QR Code
                </h3>
                <div>
                  <p className="text-xl font-semibold">{qrEvent.title}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {formatDate(qrEvent.date)}
                  </p>
                  {qrEvent.startTime && qrEvent.endTime && (
                    <p className="text-sm text-muted-foreground">
                      {qrEvent.startTime} - {qrEvent.endTime}
                    </p>
                  )}
                </div>
                
                <div className="bg-white p-6 rounded-lg border shadow-lg">
                  <QRCode
                    value={JSON.stringify({
                      event_id: qrEvent._id,
                      club_slug: 'music',
                      generated_at: qrGeneratedAt?.toISOString() || new Date().toISOString(),
                      expires_at: qrGeneratedAt ? new Date(qrGeneratedAt.getTime() + 5 * 60 * 1000).toISOString() : new Date(Date.now() + 5 * 60 * 1000).toISOString()
                    })}
                    size={200}
                    bgColor="#ffffff"
                    fgColor="#000000"
                  />
                </div>

                {qrGeneratedAt && (() => {
                  const expiresAt = new Date(qrGeneratedAt.getTime() + 5 * 60 * 1000);
                  const timeLeft = Math.max(0, Math.floor((expiresAt.getTime() - currentTime) / 1000));
                  const isExpired = timeLeft === 0;
                  
                  return (
                    <div className={`text-sm font-medium ${
                      isExpired ? 'text-red-600' : 'text-green-600'
                    }`}>
                      {isExpired ? (
                        '⚠️ QR Expired'
                      ) : (
                        `Valid for: ${Math.floor(timeLeft / 60)}:${(timeLeft % 60).toString().padStart(2, '0')}`
                      )}
                    </div>
                  );
                })()}
                
                <div className="space-y-2 text-xs text-muted-foreground border-t pt-3">
                  <div className="flex items-center justify-center gap-2">
                    <input
                      type="checkbox"
                      id="supervised"
                      checked={supervisedMode}
                      onChange={(e) => setSupervisedMode(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <label htmlFor="supervised" className="font-medium">
                      Supervised Attendance Enabled
                    </label>
                  </div>
                  <p className="text-center">
                    📍 Supervised Attendance: Scan only in the presence of the event coordinator
                  </p>
                  <p className="text-center text-amber-600">
                    ⚠️ Attendance may be cross-verified physically. Proxy attendance may be revoked.
                  </p>
                </div>
                
                <Button 
                  onClick={() => {
                    // Simulate student scanning
                    const currentUser = useAuthStore.getState().user;
                    
                    if (!currentUser) {
                      alert('Please log in to mark attendance');
                      return;
                    }
                    
                    // Check QR expiry
                    if (qrGeneratedAt) {
                      const expiresAt = new Date(qrGeneratedAt.getTime() + 5 * 60 * 1000);
                      if (Date.now() > expiresAt.getTime()) {
                        alert('QR expired. Please ask the admin to regenerate.');
                        return;
                      }
                    }
                    
                    // Check duplicate attendance
                    const eventAttendees = attendanceRecords[qrEvent._id] || [];
                    if (eventAttendees.includes(currentUser._id || currentUser.email)) {
                      alert('Attendance already marked');
                      return;
                    }
                    
                    // Record attendance
                    setAttendanceRecords(prev => ({
                      ...prev,
                      [qrEvent._id]: [...(prev[qrEvent._id] || []), currentUser._id || currentUser.email]
                    }));
                    
                    alert('Attendance recorded successfully');
                    setQrEvent(null);
                  }}
                  className="w-full"
                >
                  Simulate Attendance Scan
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => {
                    setQrGeneratedAt(new Date());
                  }}
                  className="w-full"
                >
                  Regenerate QR Code
                </Button>
              </div>
              <Button
                variant="outline"
                className="w-full mt-4"
                onClick={() => {
                  setQrEvent(null);
                  setQrGeneratedAt(null);
                }}
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`space-y-10 transition-all duration-1000 ${
      pageVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
    }`}>
      <style>{`
        @keyframes leafFloat {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(5deg); }
        }
        @keyframes leafGlow {
          0%, 100% { filter: drop-shadow(0 0 5px rgba(16, 185, 129, 0.3)); }
          50% { filter: drop-shadow(0 0 15px rgba(16, 185, 129, 0.6)); }
        }
        .leaf-float { 
          animation: leafFloat 3s ease-in-out infinite; 
        }
        .leaf-hover:hover .leaf-float { 
          animation: leafFloat 1.5s ease-in-out infinite, leafGlow 2s ease-in-out infinite; 
        }
        .nature-card {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .nature-card:hover {
          transform: translateY(-8px) scale(1.02);
        }
      `}</style>

      <div className={`flex flex-col gap-4 md:flex-row md:items-center md:justify-between transition-all duration-700 ${
        pageVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
      }`}>
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            Nature Club Events
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage eco-friendly events & track attendance
          </p>
        </div>

        <div className="flex gap-2 flex-wrap">
          <input
            placeholder="Search events..."
            className="rounded-lg bg-muted border border-border px-4 py-2 text-sm transition-all duration-300 focus:border-primary focus:ring-1 focus:ring-primary"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button
            onClick={() => setShowModal(true)}
            className="transition-all duration-300 hover:scale-105"
          >
            Create Event
          </Button>
        </div>
      </div>

      {pendingEvents.length > 0 && (
        <Section 
          title="Pending Approval" 
          icon={<Clock className="w-5 h-5 text-amber-500" />}
          delay={200}
        >
          {pendingEvents.map((e, index) => (
            <NatureEventCard
              key={e._id}
              event={e}
              onView={() => setViewEvent(e)}
              delay={300 + (index * 100)}
            />
          ))}
        </Section>
      )}

      <Section 
        title="Upcoming Events" 
        icon={<Calendar className="w-5 h-5 text-emerald-400" />}
        delay={400}
      >
        {upcomingEvents.length > 0 ? (
          upcomingEvents.map((e, index) => (
            <NatureEventCard
              key={e._id}
              event={e}
              onView={() => setViewEvent(e)}
              onQR={() => setQrEvent(e)}
              delay={500 + (index * 100)}
            />
          ))
        ) : (
          <DarkEmptyState text="No upcoming events" delay={600} />
        )}
      </Section>

      <Section 
        title="Past Events" 
        icon={<TreePine className="w-5 h-5 text-gray-500" />}
        delay={600}
      >
        {pastEvents.length > 0 ? (
          pastEvents.map((e, index) => (
            <NatureEventCard
              key={e._id}
              event={e}
              onView={() => setViewEvent(e)}
              delay={700 + (index * 100)}
            />
          ))
        ) : (
          <DarkEmptyState text="No past events" delay={800} />
        )}
      </Section>

      {showModal && (
        <NatureModal onClose={() => setShowModal(false)}>
          <h2 className="text-xl font-semibold mb-4 text-emerald-400 flex items-center gap-2">
            🌱 Create Nature Event
          </h2>

          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              setSubmitting(true);
              try {
                const formData = new FormData();
                Object.entries(form).forEach(([key, value]) => {
                  if (value instanceof File) {
                    formData.append(key, value);
                  } else if (value) {
                    formData.append(key, value.toString());
                  }
                });
                formData.append('status', 'pending');
                
                await api.post(`/club-admin/events`, formData, {
                  headers: { 'Content-Type': 'multipart/form-data' }
                });
                setSubmitting(false);
                setShowModal(false);
                setForm({
                  title: "",
                  description: "",
                  category: "",
                  date: "",
                  startTime: "",
                  endTime: "",
                  venue: "",
                  maxParticipants: "",
                  permissionDoc: null,
                  poster: null,
                });
                refetch();
              } catch (err) {
                setSubmitting(false);
              }
            }}
          >
            <input
              className="w-full rounded-lg bg-gray-800 border border-gray-700 px-3 py-2 text-gray-200 placeholder-gray-500 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              placeholder="Event Title"
              value={form.title}
              onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
              required
            />

            <textarea
              className="w-full rounded-lg bg-gray-800 border border-gray-700 px-3 py-2 text-gray-200 placeholder-gray-500 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              placeholder="Event Description"
              rows={3}
              value={form.description}
              onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
              required
            />

            <select
              className="w-full rounded-lg bg-gray-800 border border-gray-700 px-3 py-2 text-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              value={form.category}
              onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))}
              required
            >
              <option value="">Select Nature Category</option>
              {natureCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            <select
              className="w-full rounded-lg bg-gray-800 border border-gray-700 px-3 py-2 text-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              value={form.venue}
              onChange={(e) => setForm(f => ({ ...f, venue: e.target.value }))}
              required
            >
              <option value="">Select Venue</option>
              {venues.map(venue => (
                <option key={venue} value={venue}>{venue}</option>
              ))}
            </select>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                className="w-full rounded-lg bg-gray-800 border border-gray-700 px-3 py-2 text-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                value={form.date}
                onChange={(e) => setForm(f => ({ ...f, date: e.target.value }))}
                required
              />
              <input
                type="number"
                className="w-full rounded-lg bg-gray-800 border border-gray-700 px-3 py-2 text-gray-200 placeholder-gray-500 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                placeholder="Max Participants"
                value={form.maxParticipants}
                onChange={(e) => setForm(f => ({ ...f, maxParticipants: e.target.value }))}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="time"
                className="w-full rounded-lg bg-gray-800 border border-gray-700 px-3 py-2 text-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                value={form.startTime}
                onChange={(e) => setForm(f => ({ ...f, startTime: e.target.value }))}
                required
              />
              <input
                type="time"
                className="w-full rounded-lg bg-gray-800 border border-gray-700 px-3 py-2 text-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                value={form.endTime}
                onChange={(e) => setForm(f => ({ ...f, endTime: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium text-emerald-400">
                <FileText className="w-4 h-4" />
                Permission Document (Required)
              </label>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                className="w-full rounded-lg bg-gray-800 border border-gray-700 px-3 py-2 text-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                onChange={(e) => setForm(f => ({ ...f, permissionDoc: e.target.files?.[0] || null }))}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium text-emerald-400">
                <Upload className="w-4 h-4" />
                Event Poster (Optional)
              </label>
              <input
                type="file"
                accept="image/*"
                className="w-full rounded-lg bg-gray-800 border border-gray-700 px-3 py-2 text-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                onChange={(e) => setForm(f => ({ ...f, poster: e.target.files?.[0] || null }))}
              />
            </div>

            <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-500/20">
              {submitting ? "Creating..." : "🌱 Create Event"}
            </Button>
          </form>
        </NatureModal>
      )}

      {qrEvent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border p-6 rounded-lg w-full max-w-md">
            <div className="text-center space-y-4">
              <h3 className="text-lg font-semibold flex items-center justify-center gap-2">
                <QrCode className="w-5 h-5" />
                QR Attendance
              </h3>
              <p className="text-sm text-muted-foreground">{qrEvent.title}</p>
              
              {(() => {
                const session = qrSessions[qrEvent._id];
                const isActive = session?.active && new Date() < session.expiresAt;
                const timeLeft = session?.expiresAt ? Math.max(0, Math.floor((session.expiresAt.getTime() - Date.now()) / 1000)) : 0;
                
                return isActive ? (
                  <div className="space-y-4">
                    <div className="bg-white p-6 rounded-lg border shadow-lg">
                      {session.qrCode ? (
                        <img 
                          src={session.qrCode} 
                          alt="QR Code" 
                          className="w-48 h-48 mx-auto"
                        />
                      ) : (
                        <QRCode
                          value={JSON.stringify({
                            eventId: qrEvent._id,
                            clubId: 'nature',
                            sessionId: session.sessionId,
                            expiresAt: session.expiresAt.toISOString()
                          })}
                          size={200}
                          bgColor="#ffffff"
                          fgColor="#000000"
                        />
                      )}
                    </div>
                    <div className="flex items-center justify-center gap-2 text-primary bg-muted p-3 rounded-lg border">
                      <Timer className="w-4 h-4 animate-pulse" />
                      <span className="font-mono text-lg">
                        {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                      </span>
                      <span className="text-sm text-muted-foreground ml-2">remaining</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Students can scan this QR code to mark attendance
                    </div>
                    <Button 
                      onClick={() => endQR(qrEvent._id)}
                      variant="destructive"
                      className="transition-all duration-300"
                    >
                      End QR Session
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="p-8 border-2 border-dashed border-border rounded-lg bg-muted/50">
                      <QrCode className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">
                        {session && !session.active ? 'QR Session Expired' : 'QR Code not active'}
                      </p>
                    </div>
                    <Button 
                      onClick={() => generateQR(qrEvent._id)}
                      className="transition-all duration-300 hover:scale-105"
                      disabled={qrEvent.status !== 'approved' || (session?.active && new Date() < session.expiresAt)}
                    >
                      <QrCode className="w-4 h-4 mr-2" />
                      {session?.active ? 'QR Active' : 'Start QR (45 min)'}
                    </Button>
                    {qrEvent.status !== 'approved' && (
                      <p className="text-sm text-destructive bg-destructive/10 p-2 rounded border">
                        ⚠️ Event must be approved to generate QR
                      </p>
                    )}
                  </div>
                );
              })()}
            </div>
            <Button
              variant="outline"
              className="w-full mt-4"
              onClick={() => setQrEvent(null)}
            >
              Close
            </Button>
          </div>
        </div>
      )}

      {viewEvent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border p-6 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold flex items-center gap-2">
                  {viewEvent.title}
                </h3>
                <div className="flex items-center gap-2">
                  {(() => {
                    const session = qrSessions[viewEvent._id];
                    const isQrActive = session?.active && new Date() < session.expiresAt;
                    
                    return (
                      <>
                        {viewEvent.status === 'pending' && <Badge variant="secondary">Pending</Badge>}
                        {viewEvent.status === 'approved' && <Badge variant="default">Approved</Badge>}
                        {isQrActive && <Badge variant="outline" className="text-green-600 border-green-600">QR Active</Badge>}
                        {session && !isQrActive && session.active === false && <Badge variant="outline" className="text-red-600 border-red-600">QR Expired</Badge>}
                      </>
                    );
                  })()}
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Description</h4>
                  <p className="text-muted-foreground">{viewEvent.description || 'No description provided'}</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">Date & Time:</span>
                      <span>{formatDate(viewEvent.date)}</span>
                    </div>
                    
                    {viewEvent.startTime && viewEvent.endTime && (
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">Duration:</span>
                        <span>{viewEvent.startTime} - {viewEvent.endTime}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">Venue:</span>
                      <span>{viewEvent.venue}</span>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    {viewEvent.maxParticipants && (
                      <div className="flex items-center gap-2 text-sm">
                        <Users className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">Max Capacity:</span>
                        <span>{viewEvent.maxParticipants}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">Registered:</span>
                      <span>{viewEvent.registrationCount || 0}</span>
                    </div>
                    
                    {viewEvent.category && (
                      <div className="flex items-center gap-2 text-sm">
                        <Leaf className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">Category:</span>
                        <span>{viewEvent.category}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                {(() => {
                  const session = qrSessions[viewEvent._id];
                  const isQrActive = session?.active && new Date() < session.expiresAt;
                  const timeLeft = session?.expiresAt ? Math.max(0, Math.floor((session.expiresAt.getTime() - Date.now()) / 1000)) : 0;
                  
                  return (
                    <div className="border-t pt-4">
                      <h4 className="font-medium mb-3">QR Status</h4>
                      {isQrActive ? (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                          <div className="flex items-center justify-between">
                            <span className="text-green-800 font-medium">QR Session Active</span>
                            <span className="text-green-600 font-mono">
                              {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                            </span>
                          </div>
                        </div>
                      ) : session && !session.active ? (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                          <span className="text-red-800 font-medium">QR Session Expired</span>
                        </div>
                      ) : (
                        <div className="bg-muted border rounded-lg p-3">
                          <span className="text-muted-foreground">No active QR session</span>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
              
              {viewEvent.status === 'approved' && !isPastEvent(viewEvent.date) && (
                <div className="border-t pt-4">
                  <Button 
                    onClick={() => {
                      setViewEvent(null);
                      setQrEvent(viewEvent);
                    }}
                    className="w-full transition-all duration-300 hover:scale-105"
                  >
                    <QrCode className="w-4 h-4 mr-2" />
                    Manage QR Code
                  </Button>
                </div>
              )}
            </div>
            
            <Button
              variant="outline"
              className="w-full mt-6"
              onClick={() => setViewEvent(null)}
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ title, children, icon, delay = 0 }: { title: string; children: React.ReactNode; icon?: React.ReactNode; delay?: number }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <section className={`space-y-4 transition-all duration-700 ${
      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
    }`}>
      <h2 className="text-xl font-semibold flex items-center gap-2 text-foreground">
        {icon}
        {title}
      </h2>
      <div className="space-y-3">
        {children}
      </div>
    </section>
  );
}

function DarkEmptyState({ text, delay = 0 }: { text: string; delay?: number }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div className={`rounded-xl border border-dashed border-gray-700 bg-gray-900/50 p-6 text-center text-gray-500 transition-all duration-700 hover:border-emerald-500/30 hover:bg-gray-800/50 ${
      isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
    }`}>
      <Leaf className="w-8 h-8 mx-auto mb-2 opacity-30 transition-all duration-300 hover:opacity-60 hover:text-emerald-400" />
      {text}
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-muted/30 p-6 text-center text-muted-foreground">
      {text}
    </div>
  );
}

function NatureModal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 p-6 rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {children}
        <Button
          variant="outline"
          className="w-full mt-4 border-gray-700 text-gray-400 hover:bg-gray-800"
          onClick={onClose}
        >
          Close
        </Button>
      </div>
    </div>
  );
}

function BasicModal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-background p-6 rounded-xl w-full max-w-md border">
        {children}
        <Button
          variant="outline"
          className="w-full mt-4"
          onClick={onClose}
        >
          Close
        </Button>
      </div>
    </div>
  );
}

function NatureEventCard({ event, onView, onQR, delay = 0 }: { event: EventData; onView: () => void; onQR?: () => void; delay?: number }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  const getCategoryIcon = (category: string) => {
    switch (category?.toLowerCase()) {
      case 'plantation': return <TreePine className="w-4 h-4 text-muted-foreground" />;
      case 'cleanliness': return <Recycle className="w-4 h-4 text-muted-foreground" />;
      default: return <Leaf className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="animate-pulse">Pending</Badge>;
      case 'approved':
        return <Badge variant="default">Approved</Badge>;
      case 'completed':
        return <Badge variant="outline">Completed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className={`nature-card group rounded-lg border bg-card p-4 hover:shadow-md transition-all duration-300 cursor-pointer ${
      isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-95'
    }`}>
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            {getCategoryIcon(event.category)}
            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors duration-300">{event.title}</h3>
          </div>
          
          <div className="space-y-1 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              <span>{event.venue}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(event.date)}</span>
            </div>
            {event.maxParticipants && (
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span>Max: <AnimatedCounter value={event.maxParticipants} /></span>
              </div>
            )}
            {event.registrationCount && (
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span>Registered: <AnimatedCounter value={event.registrationCount} /></span>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex flex-col items-end gap-2">
          {getStatusBadge(event.status)}
        </div>
      </div>

      <div className="flex gap-2">
        <Button 
          size="sm" 
          variant="outline"
          onClick={onView}
          className="transition-all duration-300 hover:scale-105"
        >
          View Details
        </Button>
        {onQR && event.status === 'approved' && (
          <Button 
            size="sm" 
            variant="outline" 
            onClick={onQR}
            className="transition-all duration-300 hover:scale-105"
          >
            <QrCode className="w-4 h-4 mr-1" />
            QR
          </Button>
        )}
      </div>
    </div>
  );
}

function BasicEventCard({ event, onView }: { event: EventData; onView: () => void }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h3 className="text-lg font-semibold">{event.title}</h3>
      <p className="text-sm text-muted-foreground">
        {formatDate(event.date)}
      </p>
      <div className="mt-4 flex gap-2">
        <Button size="sm" onClick={onView}>
          View
        </Button>
      </div>
    </div>
  );
}

function MusicEventCard({ event, onView, onEdit, onDelete, isPast = false }: { event: EventData; onView: () => void; onEdit?: () => void; onDelete?: () => void; isPast?: boolean }) {
  return (
    <div className="music-card rounded-lg border bg-card p-5 hover:border-primary/50">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-lg font-semibold mb-1">{event.title}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2">{event.description}</p>
        </div>
        {!isPast && event.status === 'approved' && (
          <Badge className="music-badge bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
            Live
          </Badge>
        )}
        {event.status === 'pending' && (
          <Badge variant="secondary" className="animate-pulse">Pending</Badge>
        )}
      </div>
      
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="w-4 h-4" />
          <span>{formatDate(event.date)}</span>
        </div>
        {event.startTime && event.endTime && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>{event.startTime} - {event.endTime}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="w-4 h-4" />
          <span>{event.venue}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Users className="w-4 h-4" />
          <span>{event.registrationCount || 0} registered</span>
          {event.maxParticipants && <span className="text-xs">/ {event.maxParticipants}</span>}
        </div>
      </div>

      <div className="flex gap-2">
        {event.status === 'approved' && (
          <Button size="sm" onClick={onView} className="flex-1 gap-2">
            <QrCode className="w-4 h-4" />
            {isPast ? 'View Details' : 'Mark Attendance'}
          </Button>
        )}
        {onEdit && !isPast && (
          <Button size="sm" variant="outline" onClick={onEdit}>
            Edit
          </Button>
        )}
        {onDelete && (
          <Button size="sm" variant="destructive" onClick={onDelete}>
            Delete
          </Button>
        )}
      </div>
    </div>
  );
}