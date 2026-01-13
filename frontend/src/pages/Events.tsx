import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useLocation } from "wouter";

export default function EventPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [, setLocation] = useLocation();

  useEffect(() => {
    api.get("/student/events")
      .then((res) => {
        setEvents(res.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleRegister = async (eventId: string) => {
    try {
      await api.post(`/student/events/${eventId}/register`);
      setLocation("/student/scan");
    } catch (error) {
      alert("Registration failed or already registered");
    }
  };

  if (loading) {
    return <div className="p-6">Loading events...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Events</h1>

      {events.length === 0 && (
        <p className="text-gray-500">No events available</p>
      )}

      {events.map((event) => (
        <div
          key={event._id}
          className="border p-4 mb-3 rounded"
        >
          <h2 className="font-semibold">{event.title}</h2>
          <p className="text-sm text-gray-500">
            {event.description}
          </p>

          <button
            className="mt-2 bg-blue-600 text-white px-3 py-1 rounded"
            onClick={() => handleRegister(event._id)}
          >
            Register Now
          </button>
        </div>
      ))}
    </div>
  );
}
