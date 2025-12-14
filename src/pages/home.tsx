import { useStore } from "@/lib/store";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, MapPin, ArrowRight, Users } from "lucide-react";
import { format } from "date-fns";

// Import stock images directly for Hero section
import heroImg from '@assets/stock_images/college_music_concer_20da0fc7.jpg';

export default function HomePage() {
  const { events, clubs, login } = useStore();
  const [, setLocation] = useLocation();
  const featuredEvents = events.slice(0, 3);

  const handleSignUp = () => {
    login('student@college.edu', 'student');
    setLocation('/dashboard');
  };

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={heroImg} 
            alt="Campus Event" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/30" />
          <div className="absolute inset-0 bg-primary/20 mix-blend-overlay" />
        </div>

        <div className="relative z-10 container mx-auto px-4 text-center space-y-6 max-w-3xl">
          <Badge variant="secondary" className="px-4 py-1 text-sm uppercase tracking-wider font-bold shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-700">
            The Future of Campus Life
          </Badge>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-foreground drop-shadow-xl animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
            Connect. Create. <br/>
            <span className="text-primary bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">Celebrate.</span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto drop-shadow-sm animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
            Your central hub for all college clubs, events, and student activities. Never miss out on what's happening.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-in fade-in slide-in-from-bottom-10 duration-700 delay-300">
            <Button 
              size="xl" 
              className="shadow-xl shadow-primary/25 h-14 px-8 text-lg"
              onClick={handleSignUp}
            >
              Explore Events
            </Button>
            <Button 
              size="xl" 
              variant="outline" 
              className="bg-background/50 backdrop-blur-sm h-14 px-8 text-lg border-primary/20"
              onClick={handleSignUp}
            >
              Find Clubs
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Trending Events</h2>
            <p className="text-muted-foreground mt-1">Don't miss the hottest events on campus this week.</p>
          </div>
          <Button variant="ghost" className="gap-2" onClick={handleSignUp}>
            View All <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredEvents.map((event) => (
            <Card key={event.id} className="group overflow-hidden border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary/5">
              <div className="relative h-48 overflow-hidden">
                <img 
                  src={event.image} 
                  alt={event.title} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute top-4 left-4">
                  <Badge className="bg-background/80 backdrop-blur-md text-foreground hover:bg-background/90">
                    {event.category}
                  </Badge>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent text-white">
                  <div className="font-bold text-lg">{format(new Date(event.date), "MMM d, yyyy")}</div>
                </div>
              </div>
              <CardHeader>
                <CardTitle className="line-clamp-1 text-xl group-hover:text-primary transition-colors">{event.title}</CardTitle>
                <div className="flex items-center text-sm text-muted-foreground gap-4">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {event.location}
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {event.registered} / {event.capacity}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground line-clamp-2 text-sm">
                  {event.description}
                </p>
              </CardContent>
              <CardFooter>
                <Button className="w-full group-hover:bg-primary/90" variant="secondary" onClick={handleSignUp}>
                  Register Now
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>

      {/* Clubs Preview */}
      <section className="bg-muted/30 py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Join a Community</h2>
            <p className="text-muted-foreground">
              Find your tribe. Whether you're into coding, music, or robotics, there's a club for you.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {clubs.map((club) => (
              <div 
                key={club.id} 
                className="group relative rounded-2xl overflow-hidden aspect-[4/3] cursor-pointer"
                onClick={handleSignUp}
              >
                <img 
                  src={club.image} 
                  alt={club.name} 
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors" />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center">
                  <h3 className="text-2xl font-bold mb-2 translate-y-4 group-hover:translate-y-0 transition-transform duration-300">{club.name}</h3>
                  <p className="opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300 delay-75 text-sm max-w-xs">
                    {club.description}
                  </p>
                  <Badge variant="outline" className="mt-4 border-white text-white opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300 delay-150">
                    {club.category}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="container mx-auto px-4 py-12">
        <div className="bg-primary rounded-3xl p-8 md:p-12 relative overflow-hidden text-primary-foreground">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full blur-3xl -translate-x-1/3 translate-y-1/3" />
          
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-4 text-center md:text-left">
              <h2 className="text-3xl md:text-4xl font-bold">Ready to get involved?</h2>
              <p className="text-primary-foreground/80 max-w-lg text-lg">
                Sign up today to manage your schedule, join exclusive clubs, and get notified about upcoming events.
              </p>
            </div>
            <Button 
              size="xl" 
              variant="secondary" 
              className="shadow-xl h-14 px-8 text-lg"
              onClick={handleSignUp}
            >
              Create Account
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}