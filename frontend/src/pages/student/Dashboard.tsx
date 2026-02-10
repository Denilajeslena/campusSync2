import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import EventCard from "@/components/EventCard.example";

interface Event {
  _id: string;
  title: string;
  club: string;
  approval_status: string;
  // ...other fields
}

export default function StudentDashboard() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/student/dashboard").then(res => {
      setEvents(res.data.events);
      setLoading(false);
    });
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">My Club Events</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {events.map(event => (
          <EventCard key={event._id} event={event} />
        ))}
      </div>
    </div>
  );
}
