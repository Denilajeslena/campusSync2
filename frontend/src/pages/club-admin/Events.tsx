import { FormEvent, useEffect, useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { useAuthStore } from "@/lib/authStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Calendar,
  MapPin,
  Users,
  Plus,
  Search,
} from "lucide-react";

const toTitleCase = (value: string) =>
  value
    .split(/[-_\s]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

interface EventRegistration {
  eventId: string;
  students: Array<{
    registerNumber: string;
    name: string;
    email: string;
  }>;
}

export default function ClubEventsPage() {
  const clubSlug = useAuthStore((state) => state.clubSlug);
  const currentUser = useStore((state) => state.currentUser);
  const clubs = useStore((state) => state.clubs);
  const events = useStore((state) => state.events);
  const createEvent = useStore((state) => state.createEvent);
  const fetchClubAdminEvents = useStore((state) => state.fetchClubAdminEvents);

  const club = useMemo(() => {
    if (!clubSlug) return undefined;
    return clubs.find((item) =>
      item.name.toLowerCase().includes(clubSlug.toLowerCase())
    );
  }, [clubSlug, clubs]);

  const clubId = club?.id ?? clubSlug ?? "club";
  const clubName = club?.name ?? (clubSlug ? toTitleCase(clubSlug) : "Club");

  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    date: "",
    startTime: "",
    endTime: "",
    location: "",
    capacity: ""
  });

  useEffect(() => {
    fetchClubAdminEvents().catch((error) => {
      console.error("Failed to load club events", error);
    });
  }, [fetchClubAdminEvents]);

  const clubEvents = useMemo(() => {
    return events.filter((event) => {
      return event.clubId === clubId || event.clubName === clubName;
    });
  }, [events, clubId, clubName]);

  const filteredEvents = useMemo(() => {
    if (!search.trim()) return clubEvents;
    const term = search.toLowerCase();
    return clubEvents.filter(
      (event) =>
        event.title.toLowerCase().includes(term) ||
        event.description.toLowerCase().includes(term) ||
        event.category.toLowerCase().includes(term)
    );
  }, [clubEvents, search]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!form.title || !form.description || !form.category || !form.date || !form.startTime || !form.endTime || !form.location || !form.capacity) {
      alert('Please fill all required fields');
      return;
    }

    try {
      await createEvent({
        id: `evt-${Date.now()}`,
        title: form.title,
        description: form.description,
        clubId,
        clubName,
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        location: form.location,
        capacity: Number(form.capacity),
        category: form.category,
        createdBy: currentUser?.name ?? currentUser?.email ?? "Club Admin",
      });

      alert('Event created successfully!');
      setForm({
        title: "",
        description: "",
        category: "",
        date: "",
        startTime: "",
        endTime: "",
        location: "",
        capacity: ""
      });
    } catch (error: any) {
      console.error('Submit error:', error);
      alert('Failed to create event: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Calendar className="h-8 w-8 text-primary" />
          {clubName} Events
        </h1>
        <p className="text-muted-foreground">
          Create and manage events
        </p>
      </div>

      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-primary" />
            Create Event
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={handleSubmit}>
            <Input
              placeholder="Event title"
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            />
            <Select
              value={form.category}
              onValueChange={(value) => setForm((prev) => ({ ...prev, category: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Workshop">Workshop</SelectItem>
                <SelectItem value="Competition">Competition</SelectItem>
                <SelectItem value="Seminar">Seminar</SelectItem>
                <SelectItem value="Social">Social</SelectItem>
                <SelectItem value="Cultural">Cultural</SelectItem>
                <SelectItem value="Technical">Technical</SelectItem>
                <SelectItem value="Sports">Sports</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
            <Input
              type="date"
              value={form.date}
              onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
            />
            <Input
              type="time"
              value={form.startTime}
              onChange={(e) => setForm((prev) => ({ ...prev, startTime: e.target.value }))}
            />
            <Input
              type="time"
              value={form.endTime}
              onChange={(e) => setForm((prev) => ({ ...prev, endTime: e.target.value }))}
            />
            <Input
              placeholder="Location"
              value={form.location}
              onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
            />
            <Input
              type="number"
              min={1}
              placeholder="Capacity"
              value={form.capacity}
              onChange={(e) => setForm((prev) => ({ ...prev, capacity: e.target.value }))}
            />
            <div className="md:col-span-2">
              <Textarea
                placeholder="Event description"
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                rows={4}
              />
            </div>
            <div className="md:col-span-2">
              <Button type="submit" className="w-full">
                Create Event
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredEvents.map((event) => (
          <Card key={event.id} className="glass-card">
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="text-lg">{event.title}</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
              </div>
              <Badge className="bg-green-600">Approved</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                {new Date(event.date).toLocaleString()}
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                {event.location}
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                Registered: {event.registeredStudents?.length || 0}/{event.capacity}
              </div>
              <Badge variant="outline">{event.category}</Badge>
              
              <div className="mt-4 pt-4 border-t">
                <p className="text-sm font-semibold mb-2">Registered Students:</p>
                {event.registeredStudents && event.registeredStudents.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {event.registeredStudents.map((regNum, idx) => (
                      <Badge key={idx} variant="secondary">{regNum}</Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No students registered yet.</p>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
