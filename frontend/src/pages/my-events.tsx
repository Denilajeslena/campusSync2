import { useState } from "react";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Users } from "lucide-react";
import { format } from "date-fns";

export default function MyEventsPage() {
  console.log("MyEventsPage component loaded");
  
  const events = useStore((state) => state.events) || [];
  const [registerNumber, setRegisterNumber] = useState("");
  const [searchClicked, setSearchClicked] = useState(false);

  console.log("Events from store:", events);

  const myEvents = events.filter((event) =>
    event.registeredStudents?.includes(registerNumber.trim())
  );

  function handleSearch() {
    if (!registerNumber.trim()) {
      alert("Please enter your register number");
      return;
    }
    console.log("Searching for register number:", registerNumber.trim());
    setSearchClicked(true);
  }

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Events</h1>
        <p className="text-muted-foreground">
          View events you've registered for
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search Your Registrations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="registerNumber">Register Number</Label>
            <Input
              id="registerNumber"
              placeholder="e.g., 22CS001"
              value={registerNumber}
              onChange={(e) => setRegisterNumber(e.target.value)}
            />
          </div>
          <Button onClick={handleSearch} className="w-full">
            Search My Events
          </Button>
        </CardContent>
      </Card>

      {searchClicked && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myEvents.length > 0 ? (
            myEvents.map((event) => (
              <Card key={event.id} className="glass-card">
                <div className="relative h-48 overflow-hidden rounded-t-lg bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700">
                  <div className="absolute top-4 left-4">
                    <Badge variant="secondary" className="bg-background/90 backdrop-blur">
                      {event.category}
                    </Badge>
                  </div>
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-green-600">Registered</Badge>
                  </div>
                  <div className="absolute bottom-4 left-4 text-white">
                    <p className="text-xs uppercase tracking-wide text-white/70">
                      {event.clubName}
                    </p>
                    <p className="text-lg font-semibold">{event.title}</p>
                  </div>
                </div>

                <CardHeader>
                  <CardTitle className="line-clamp-2">{event.title}</CardTitle>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground pt-2">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {format(new Date(event.date), "MMM d, h:mm a")}
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  <p className="text-muted-foreground line-clamp-2 text-sm">
                    {event.description}
                  </p>
                  <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {event.location}
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      {event.registeredStudents?.length || 0}/{event.capacity}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              <p className="text-lg font-semibold mb-2">No events found</p>
              <p>You haven't registered for any events yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
