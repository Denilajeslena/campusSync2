
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useNavigate } from "react-router-dom";

export default function EventPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/student/events")
      .then((res) => {
        setEvents(res.data);
      })
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, []);

  const handleRegister = async (eventId: string) => {
    try {
      await api.post(`/student/events/${eventId}/register`);
      navigate("/student/scan");
    } catch (error) {
      alert("Registration failed or already registered");
    }
  };

  if (loading) {
    return <div className="p-6 text-center">Loading events...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Events</h1>
      {Array.isArray(events) && events.length > 0 ? (
        events.map((event) => (
          <div
            key={event._id || event.id}
            className="border p-4 mb-3 rounded"
          >
            <h2 className="font-semibold">{event.title}</h2>
            <p className="text-sm text-gray-500">
              {event.description}
            </p>
            <button
              className="mt-2 bg-blue-600 text-white px-3 py-1 rounded"
              onClick={() => handleRegister(event._id || event.id)}
            >
              Register Now
            </button>
          </div>
        ))
      ) : (
        <div className="text-center text-muted-foreground py-12">
          <p className="text-lg font-semibold mb-2">No events available</p>
          <p>There are currently no events to display.</p>
        </div>
      )}
    </div>
  );
}
