import { useState } from "react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Calendar,
  MapPin,
  Users,
  Filter,
  Search,
} from "lucide-react";
import { format } from "date-fns";

export default function EventsPage() {
  const events = useStore((state) => state.events);
  const registerEvent = useStore((state) => state.registerEvent);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const filteredEvents = events.filter((event) => {
    const matchesCategory =
      category === "all" || event.category === category;
    const matchesSearch =
      event.title.toLowerCase().includes(search.toLowerCase()) ||
      event.description.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  function handleRegisterClick(event: (typeof events)[number]) {
    registerEvent(event.id);
  }

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Explore Events</h1>
        <p className="text-muted-foreground">
          Discover what’s happening on campus.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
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
          <SelectTrigger className="w-full md:w-44">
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

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEvents.length > 0 ? (
          filteredEvents.map((event) => (
            <Card
              key={event.id}
              className="group h-full overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:scale-[1.06] hover:shadow-2xl hover:shadow-purple-500/30 hover:border-purple-500/50"
            >
              {/* Image */}
              <div className="relative h-48 overflow-hidden">
                <img
                  src={event.image}
                  alt={event.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute top-4 left-4">
                  <Badge
                    variant="secondary"
                    className="bg-background/90 backdrop-blur font-medium"
                  >
                    {event.category}
                  </Badge>
                </div>
                <div className="absolute top-4 right-4">
                  <Badge
                    className={
                      event.status === "upcoming"
                        ? "bg-green-500"
                        : event.status === "live"
                        ? "bg-red-500 animate-pulse"
                        : "bg-slate-500"
                    }
                  >
                    {event.status}
                  </Badge>
                </div>
              </div>

              {/* Header */}
              <CardHeader>
                <CardTitle className="line-clamp-2 group-hover:text-primary transition-colors">
                  {event.title}
                </CardTitle>
                <div className="flex items-center gap-4 text-sm text-muted-foreground pt-2">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {format(new Date(event.date), "MMM d, h:mm a")}
                  </div>
                </div>
              </CardHeader>

              {/* Content */}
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

              {/* Footer */}
              <CardFooter>
                <Button
                  onClick={() => handleRegisterClick(event)}
                  className="w-full"
                >
                  Register
                </Button>
              </CardFooter>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            <p className="text-lg font-semibold mb-2">No events found</p>
            <p>Try changing your filters or search terms.</p>
          </div>
        )}
      </div>
    </div>
  );
}
