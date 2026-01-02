import { useStore } from "@/lib/store";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  CalendarDays, 
  MapPin, 
  Users, 
  BookOpen, 
  ArrowRight, 
  Trophy,
  Clock,
  X
} from "lucide-react";
import { format } from "date-fns";

export default function StudentDashboard() {
  const { currentUser, events, clubs } = useStore();
  const [, setLocation] = useLocation();

  if (!currentUser) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Access Denied</h1>
          <p className="text-muted-foreground mb-6">Please log in to view your dashboard.</p>
          <Button onClick={() => setLocation('/auth')}>Log In</Button>
        </div>
      </div>
    );
  }

  // Simulated registered events and club memberships
  const registeredEventIds = ['e1', 'e2', 'e3'];
  const joinedClubIds = ['c1', 'c3'];

  const registeredEvents = events.filter(e => registeredEventIds.includes(e.id));
  const joinedClubs = clubs.filter(c => joinedClubIds.includes(c.id));
  const upcomingEvents = registeredEvents.filter(e => e.status === 'upcoming');
  const pastEvents = registeredEvents.filter(e => e.status === 'past');

  return (
    <div className="container mx-auto px-4 py-8 space-y-8 min-h-screen">
      {/* Header Section */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">Welcome back, {currentUser.name}!</h1>
        <p className="text-muted-foreground text-lg">
          {currentUser.department && `${currentUser.department} • Year ${currentUser.year}`}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-border/60">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Registered Events</p>
                <p className="text-3xl font-bold">{registeredEvents.length}</p>
              </div>
              <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <CalendarDays className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Joined Clubs</p>
                <p className="text-3xl font-bold">{joinedClubs.length}</p>
              </div>
              <div className="h-12 w-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-secondary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Upcoming Events</p>
                <p className="text-3xl font-bold">{upcomingEvents.length}</p>
              </div>
              <div className="h-12 w-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                <Clock className="h-6 w-6 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Upcoming Events */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <CalendarDays className="h-6 w-6 text-primary" />
                Upcoming Events
              </h2>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation('/events')}
              >
                View All <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>

            {upcomingEvents.length > 0 ? (
              <div className="space-y-4">
                {upcomingEvents.map((event) => (
                  <Card key={event.id} className="overflow-hidden border-border/60 hover:border-primary/50 transition-colors">
                    <div className="flex flex-col md:flex-row">
                      {/* Event Image */}
                      <div className="md:w-32 h-32 flex-shrink-0">
                        <img 
                          src={event.image} 
                          alt={event.title} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                      
                      {/* Event Details */}
                      <div className="flex-1 p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-bold text-lg">{event.title}</h3>
                            <Badge variant="outline" className="mt-1">
                              {event.category}
                            </Badge>
                          </div>
                          <Badge className="bg-green-500 text-white">Registered</Badge>
                        </div>
                        
                        <div className="space-y-1 text-sm text-muted-foreground mb-3">
                          <div className="flex items-center gap-2">
                            <CalendarDays className="h-4 w-4" />
                            {format(new Date(event.date), 'MMM d, yyyy • h:mm a')}
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            {event.location}
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            {event.registered} / {event.capacity} registered
                          </div>
                        </div>
                        
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <X className="h-4 w-4 mr-1" />
                          Unregister
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="border-border/60 p-8 text-center">
                <CalendarDays className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground mb-4">No upcoming events registered</p>
                <Button 
                  onClick={() => setLocation('/events')}
                  variant="outline"
                >
                  Explore Events
                </Button>
              </Card>
            )}
          </div>

          {/* Past Events */}
          {pastEvents.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2 mb-4">
                <Trophy className="h-6 w-6 text-amber-500" />
                Attended Events
              </h2>
              <div className="space-y-3">
                {pastEvents.map((event) => (
                  <Card key={event.id} className="border-border/60">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold">{event.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(event.date), 'MMM d, yyyy')} • {event.location}
                          </p>
                        </div>
                        <Badge variant="secondary">Attended</Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Joined Clubs */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Users className="h-6 w-6 text-secondary" />
                My Clubs
              </h2>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation('/clubs')}
              >
                Browse <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>

            {joinedClubs.length > 0 ? (
              <div className="space-y-4">
                {joinedClubs.map((club) => (
                  <Card key={club.id} className="overflow-hidden border-border/60 hover:border-secondary/50 transition-colors group cursor-pointer">
                    <div className="h-24 bg-muted overflow-hidden relative">
                      <img 
                        src={club.image} 
                        alt={club.name} 
                        className="w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
                    </div>
                    <CardContent className="pt-4">
                      <h3 className="font-bold text-lg mb-1">{club.name}</h3>
                      <Badge variant="outline" className="text-xs mb-3">
                        {club.category}
                      </Badge>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                        {club.description}
                      </p>
                      <div className="flex items-center text-xs text-muted-foreground">
                        <Users className="h-3 w-3 mr-1" />
                        {club.members} members
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="border-border/60 p-6 text-center">
                <Users className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-sm text-muted-foreground mb-3">Haven't joined any clubs yet</p>
                <Button 
                  onClick={() => setLocation('/clubs')}
                  variant="outline"
                  size="sm"
                >
                  Join a Club
                </Button>
              </Card>
            )}
          </div>

          {/* Quick Actions */}
          <Card className="border-border/60 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => setLocation('/events')}
              >
                Discover Events
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => setLocation('/clubs')}
              >
                Explore Clubs
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
