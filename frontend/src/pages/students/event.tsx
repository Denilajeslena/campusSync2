import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, MapPin, Users, Filter, Search } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useStore } from "@/lib/store";

export default function EventsPage() {
  const { toast } = useToast();
  const { events } = useStore();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [registeredEvents, setRegisteredEvents] = useState<Set<string>>(new Set());
  const [registering, setRegistering] = useState<string | null>(null);

  const filteredEvents = events.filter((event) => {
    const matchesSearch = event.title.toLowerCase().includes(search.toLowerCase()) ||
      (event.description && event.description.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = category === "all" || event.category === category;
    return matchesSearch && matchesCategory;
  });

  const handleRegister = async (eventId: string) => {
    setRegistering(eventId);
    try {
      await api.post(`/student/events/${eventId}/register`);
      
      // Update UI to show "Pending Approval"
      setRegisteredEvents(prev => new Set([...prev, eventId]));
      
      toast({
        title: "Registration Submitted!",
        description: "Your registration is pending approval.",
      });
    } catch (error: any) {
      toast({
        title: "Registration Failed",
        description: error.response?.data?.message || "Failed to register",
      });
    } finally {
      setRegistering(null);
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
      <h1 className="text-3xl font-bold tracking-tight">Explore Events</h1>
      <p className="text-muted-foreground">Discover what's happening on campus.</p>

      <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto mb-4">
        <div className="relative w-full md:w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search events..." 
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-full md:w-40">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <SelectValue placeholder="Category" />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="Workshop">Workshop</SelectItem>
            <SelectItem value="Competition">Competition</SelectItem>
            <SelectItem value="Seminar">Seminar</SelectItem>
            <SelectItem value="Social">Social</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEvents.map((event) => {
          const isRegistered = registeredEvents.has(event.id);
          const isRegistering = registering === event.id;
          
          return (
            <Card key={event.id} className="h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group overflow-hidden border-border/60">
              <div className="relative h-48 overflow-hidden">
                <img 
                  src={event.image} 
                  alt={event.title} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute top-4 left-4">
                  <Badge variant="secondary" className="bg-background/90 backdrop-blur text-foreground font-medium">
                    {event.category}
                  </Badge>
                </div>
                <div className="absolute top-4 right-4">
                  <Badge className={
                    event.status === 'upcoming' ? 'bg-green-500' : 
                    event.status === 'live' ? 'bg-red-500 animate-pulse' : 'bg-slate-500'
                  }>
                    {event.status}
                  </Badge>
                </div>
              </div>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="line-clamp-2 group-hover:text-primary transition-colors">{event.title}</CardTitle>
                </div>
                <div className="flex items-center text-sm text-muted-foreground gap-4 pt-2">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {format(new Date(event.date), 'MMM d, h:mm a')}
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
                    {event.registered}/{event.capacity}
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                {isRegistered ? (
                  <Badge variant="secondary" className="w-full justify-center py-2">
                    Pending Approval
                  </Badge>
                ) : (
                  <Button 
                    className="w-full group-hover:bg-primary/90" 
                    onClick={() => handleRegister(event.id)}
                    disabled={isRegistering}
                  >
                    {isRegistering ? "Registering..." : "Register Now"}
                  </Button>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}