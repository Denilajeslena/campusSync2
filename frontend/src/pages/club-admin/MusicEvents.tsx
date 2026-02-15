import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import { getSocket } from "@/services/socket";
import { Calendar, Clock, MapPin, Users, QrCode } from "lucide-react";
import EventQRCard from "./EventQRCard";

export default function MusicClubEvents() {
  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    startTime: "",
    endTime: "",
    venue: "",
    maxParticipants: ""
  });

  useEffect(() => {
    fetchEvents();
    
    const socket = getSocket();
    
    socket.on('event:approved', (data) => {
      if (data.clubSlug === 'music') {
        alert('✅ Your event has been approved and published!');
        fetchEvents();
      }
    });
    
    socket.on('event:rejected', (data) => {
      if (data.clubSlug === 'music') {
        alert(`❌ Event rejected: ${data.reason || 'No reason provided'}`);
        fetchEvents();
      }
    });
    
    return () => {
      socket.off('event:approved');
      socket.off('event:rejected');
    };
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await api.get('/club-admin/music/events');
      setEvents(response.data);
    } catch (error) {
      console.error('Failed to fetch events');
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/club-admin/events', {
        title: form.title,
        description: form.description,
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        venue: form.venue,
        capacity: parseInt(form.maxParticipants) || 0,
        maxParticipants: parseInt(form.maxParticipants) || 0
      });
      
      alert('📤 Event sent to Super Admin for approval');
      setShowModal(false);
      setForm({
        title: "",
        description: "",
        date: "",
        startTime: "",
        endTime: "",
        venue: "",
        maxParticipants: ""
      });
      fetchEvents();
    } catch (error) {
      alert('❌ Failed to create event');
    }
    setSubmitting(false);
  };

  const upcomingEvents = events.filter((e: any) => e.status === 'approved' && new Date(e.date) > new Date());
  const pendingEvents = events.filter((e: any) => e.status === 'pending');

  return (
    <div className="space-y-8 p-6">
      {/* Dummy Event QR Card Feature */}
      <EventQRCard />
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <span className="text-4xl">🎵</span>
            Music Club Events
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Worship events & attendance management
          </p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Calendar className="w-4 h-4 mr-2" />
          Create Event
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card style={{ background: 'linear-gradient(to bottom right, rgb(224, 231, 255), rgb(237, 233, 254))' }}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Upcoming Events</p>
                <p className="text-2xl font-bold text-gray-900">{upcomingEvents.length}</p>
              </div>
              <Calendar className="w-8 h-8" style={{ color: 'rgb(79, 70, 229)' }} />
            </div>
          </CardContent>
        </Card>
        
        <Card style={{ background: 'linear-gradient(to bottom right, rgb(254, 243, 199), rgb(253, 230, 138))' }}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Approval</p>
                <p className="text-2xl font-bold text-gray-900">{pendingEvents.length}</p>
              </div>
              <Clock className="w-8 h-8" style={{ color: 'rgb(217, 119, 6)' }} />
            </div>
          </CardContent>
        </Card>
        
        <Card style={{ background: 'linear-gradient(to bottom right, rgb(237, 233, 254), rgb(250, 232, 255))' }}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Events</p>
                <p className="text-2xl font-bold text-gray-900">{events.length}</p>
              </div>
              <Users className="w-8 h-8" style={{ color: 'rgb(124, 58, 237)' }} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Events */}
      {pendingEvents.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-500" />
            Pending Approval
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {pendingEvents.map(event => (
              <Card key={event._id} className="border-amber-200">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold">{event.title}</h3>
                    <Badge variant="secondary" className="animate-pulse">
                      🟡 Pending
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{event.description}</p>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {new Date(event.date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      {event.venue}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Events */}
      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5" style={{ color: 'rgb(79, 70, 229)' }} />
          Upcoming Events
        </h2>
        <div className="grid grid-cols-2 gap-4">
          {upcomingEvents.map(event => (
            <Card key={event._id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold">{event.title}</h3>
                  <Badge className="bg-green-100 text-green-800">Live</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{event.description}</p>
                <div className="space-y-1 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {new Date(event.date).toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    {event.startTime} - {event.endTime}
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    {event.venue}
                  </div>
                </div>
                <Button size="sm" className="w-full">
                  <QrCode className="w-4 h-4 mr-2" />
                  Mark Attendance
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Create Event Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-background p-6 rounded-xl w-full max-w-md border">
            <h2 className="text-xl font-semibold mb-4">Create Event</h2>
            <form className="space-y-4" onSubmit={handleSubmit}>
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
                  value={form.startTime}
                  onChange={(e) => setForm(f => ({ ...f, startTime: e.target.value }))}
                  required
                />
                <input
                  type="time"
                  className="w-full rounded-lg bg-muted px-3 py-2 border border-border"
                  value={form.endTime}
                  onChange={(e) => setForm(f => ({ ...f, endTime: e.target.value }))}
                  required
                />
              </div>
              <Button type="submit" className="w-full">
                {submitting ? "📤 Sending..." : "📤 Send to Admin for Approval"}
              </Button>
            </form>
            <Button
              variant="outline"
              className="w-full mt-4"
              onClick={() => setShowModal(false)}
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
