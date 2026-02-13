import { useState, useEffect } from "react";
import { useAuthStore } from "@/lib/authStore";
import { useLocation } from "wouter";
import { Spinner } from "@/components/ui/spinner";
import {
  ArrowRight,
  Sparkles,
  TrendingUp,
  Zap,
  HeartHandshake,
  Palette,
  Music,
  Camera,
  UsersRound,
  Leaf,
  CalendarDays,
  MapPin,
  Users,
} from "lucide-react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { format } from "date-fns";

export default function HomePage() {
  const user = useAuthStore((state) => state.user);
  const [, setLocation] = useLocation();

  const [featuredEvents, setFeaturedEvents] = useState<any[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(true);

  const isAuthenticated = user !== null;

  /* ================= FETCH EVENTS ================= */

  useEffect(() => {
    const fetchTrendingEvents = async () => {
      try {
        setLoadingEvents(true);
        const res = await api.get("/events");
        const events = res.data?.data || res.data || [];
        setFeaturedEvents(Array.isArray(events) ? events.slice(0, 6) : []);
      } catch {
        setFeaturedEvents([]);
      } finally {
        setLoadingEvents(false);
      }
    };

    fetchTrendingEvents();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setIsPageLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  /* ================= NAVIGATION ================= */

  const handleRegister = async () => {
    setIsNavigating(true);
    await new Promise((r) => setTimeout(r, 800));
    setLocation(isAuthenticated ? "/student/scan" : "/auth");
  };

  const handleExploreEvents = () => {
    setIsNavigating(true);
    setTimeout(() => {
      setLocation("/auth");
    }, 100);
  };

  const handleFindClubs = () => {
    setIsNavigating(true);
    setTimeout(() => {
      setLocation("/auth");
    }, 100);
  };

  /* ================= CLUBS ================= */

  const clubsData = [
    { name: "NSS", icon: HeartHandshake, tagline: "Service • Leadership • Impact" },
    { name: "Kala Club", icon: Palette, tagline: "Art • Dance • Culture" },
    { name: "Music Club", icon: Music, tagline: "Jam • Perform • Create" },
    { name: "Photography Club", icon: Camera, tagline: "Capture the Moment" },
    { name: "Rotaract Club", icon: UsersRound, tagline: "Lead • Serve • Network" },
    { name: "Nature Club", icon: Leaf, tagline: "Protect • Explore • Sustain" },
  ];

  const clubCards = clubsData.map(({ name, icon: Icon, tagline }, index) => (
    <div
      key={name}
      className="group relative rounded-xl cursor-pointer animate-fade-in-up opacity-0 flex flex-col items-center justify-center border-2 border-primary bg-background shadow-md px-7 py-9 max-w-[270px] w-full"
      style={{ animationDelay: `${index * 0.15}s`, animationFillMode: "forwards" }}
      onClick={() => setLocation("/auth")}
    >
      <Icon className="h-7 w-7 text-primary mb-2" />
      <h3 className="text-xl font-extrabold text-white text-center">{name}</h3>
      <p className="text-xs text-white/70 text-center mt-2">{tagline}</p>
    </div>
  ));

  return (
    <main className="min-h-screen pb-20 pt-24 bg-background text-white">
      {/* ================= HERO ================= */}
      <section className="container mx-auto px-4 text-center space-y-10 max-w-4xl">
        <Badge className="px-6 py-2 text-sm font-semibold border-primary/30 bg-background text-primary">
          <Sparkles className="h-4 w-4 mr-2 inline" />
          The Future of Campus Life
        </Badge>

        <h1 className="text-6xl md:text-8xl font-extrabold">
          Connect. Create.{" "}
          <span className="bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
            Celebrate.
          </span>
        </h1>

        <p className="text-xl text-muted-foreground">
          Your hub for college clubs, events, and student activities.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={handleExploreEvents}
            disabled={isNavigating}
            className="px-8 py-6 text-lg"
          >
            {isNavigating ? <Spinner /> : <>Explore Events <Zap className="ml-2 h-5 w-5" /></>}
          </Button>
          <Button
            variant="outline"
            onClick={handleFindClubs}
            disabled={isNavigating}
            className="px-8 py-6 text-lg"
          >
            Find Clubs
          </Button>
        </div>
      </section>

      {/* ================= TRENDING EVENTS ================= */}
      <section className="container mx-auto px-4 py-20">
        <div className="flex justify-between items-center mb-12">
          <h2 className="text-4xl font-bold flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-primary" />
            Trending Events
          </h2>
          <Button variant="ghost" onClick={() => setLocation("/auth")}>
            View All <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loadingEvents ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-96 rounded-xl bg-white/5 animate-pulse" />
            ))
          ) : featuredEvents.length > 0 ? (
            featuredEvents.map((event, index) => (
              <div
                key={event._id || event.id}
                className="animate-fade-in-up opacity-0"
                style={{ animationDelay: `${index * 0.1}s`, animationFillMode: "forwards" }}
              >
                <Card className="glass-card h-full flex flex-col">
                  <div className="relative h-56 overflow-hidden rounded-t-lg bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700">
                    <div className="absolute bottom-4 left-4 glass-card px-3 py-2">
                      {format(new Date(event.date), "MMM d, yyyy")}
                    </div>
                    <div className="absolute top-4 left-4 text-xs uppercase tracking-wide text-white/70">
                      {event.club?.name ?? event.clubName ?? "Club"}
                    </div>
                  </div>

                  <CardHeader>
                    <CardTitle>{event.title}</CardTitle>
                  </CardHeader>

                  <CardContent className="text-sm text-muted-foreground space-y-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      {event.location}
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      {event.registered}/{event.capacity}
                    </div>
                  </CardContent>

                  <CardFooter>
                    <Button onClick={handleRegister} className="w-full">
                      Register Now
                    </Button>
                  </CardFooter>
                </Card>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <CalendarDays className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              No trending events right now.
            </div>
          )}
        </div>
      </section>

      {/* ================= CLUBS ================= */}
      <section className="mt-20">
        <h2 className="text-3xl font-bold text-center mb-12">
          Explore Campus Clubs
        </h2>
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 place-items-center">
          {clubCards}
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-3xl font-extrabold mb-4">
          Ready to get{" "}
          <span className="bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
            involved?
          </span>
        </h2>
        <p className="text-muted-foreground mb-6">
          Join clubs, manage events, and never miss out.
        </p>
        <Button onClick={() => setLocation("/auth")} disabled={isNavigating} size="lg">
          {isNavigating ? <Spinner /> : <>Create Account <ArrowRight className="ml-2 h-5 w-5" /></>}
        </Button>
      </section>
    </main>
  );
}
