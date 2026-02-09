import { useState, useEffect } from "react";
import { useAuthStore } from "@/lib/authStore";
import { useLocation } from "wouter";
import { Spinner } from "@/components/ui/spinner";
import { ArrowRight, Sparkles, TrendingUp, Zap, HeartHandshake, Palette, Music, Camera, UsersRound, Leaf, CalendarDays, MapPin, Users } from "lucide-react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";

import { format } from "date-fns";

export default function HomePage() {


  const user = useAuthStore((state) => state.user);
  const [, setLocation] = useLocation();

  // 🔹 STATE: FEATURED EVENTS (Safe Fallback)
  const [featuredEvents, setFeaturedEvents] = useState<any[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(true);

  // 🔹 FETCH EVENTS ON MOUNT
  useEffect(() => {
    const fetchTrendingEvents = async () => {
      try {
        setLoadingEvents(true);
        const res = await api.get("/events");
        if (res.data && Array.isArray(res.data)) {
          const trending = res.data.slice(0, 6);
          setFeaturedEvents(trending);
        } else {
          throw new Error("Invalid data format");
        }
      } catch (error) {
        setFeaturedEvents([]);
      } finally {
        setLoadingEvents(false);
      }
    };
    fetchTrendingEvents();
  }, []);

  const isAuthenticated = user !== null;

  useEffect(() => {
    const timer = setTimeout(() => setIsPageLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleRegister = async () => {
    setIsNavigating(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    if (!isAuthenticated) {
      setLocation('/auth');
    } else {
      setLocation('/student/scan');
    }
  };

  const handleSignUp = async () => {
    setIsNavigating(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    setLocation('/auth');
  };

  const handleDashboard = async () => {
    if (!isAuthenticated) return;
    setIsNavigating(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    setLocation('/dashboard');
  };


  // --- Clubs data ---
  const clubsData = [
    {
      name: "NSS",
      icon: HeartHandshake,
      tagline: "Service • Leadership • Impact"
    },
    {
      name: "Kala Club",
      icon: Palette,
      tagline: "Art • Dance • Culture"
    },
    {
      name: "Music Club",
      icon: Music,
      tagline: "Jam • Perform • Create"
    },
    {
      name: "Photography Club",
      icon: Camera,
      tagline: "Capture the Moment"
    },
    {
      name: "Rotaract Club",
      icon: UsersRound,
      tagline: "Lead • Serve • Network"
    },
    {
      name: "Nature Club",
      icon: Leaf,
      tagline: "Protect • Explore • Sustain"
    }
  ];

  // --- Clubs cards (must be after hooks) ---
  const clubCards = clubsData.map(({ name, icon: Icon, tagline }, index) => (
    <div
      key={name}
      className="group relative rounded-xl cursor-pointer animate-fade-in-up opacity-0 flex flex-col items-center justify-center select-none border-2 border-primary bg-background shadow-md overflow-hidden px-7 py-9 w-full max-w-[270px] transition-transform duration-300"
      style={{
        animationDelay: `${index * 0.15}s`,
        animationFillMode: 'forwards',
        boxShadow: '0 0 18px 0 var(--tw-shadow-color, #a259ff33)',
        background: 'radial-gradient(ellipse at 60% 40%, rgba(162,89,255,0.10) 0%, rgba(30,0,60,0.13) 60%, transparent 100%)',
        transition: 'box-shadow 0.4s cubic-bezier(.4,2,.6,1), transform 0.3s cubic-bezier(.4,2,.6,1)',
        minHeight: '150px',
        margin: '0 auto',
      }}
      onClick={handleSignUp}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 0 32px 0 #a259ff88, 0 0 18px 0 var(--tw-shadow-color, #a259ff33)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 0 18px 0 var(--tw-shadow-color, #a259ff33)';
      }}
    >
      {/* Icon with glow and floating animation */}
      <div className="flex flex-col items-center mb-1">
        <span
          className="inline-flex items-center justify-center rounded-full"
          style={{
            filter: 'drop-shadow(0 0 8px #a259ff88)',
            animation: 'icon-float 3.2s ease-in-out infinite',
          }}
        >
          <Icon className="h-7 w-7 text-primary/90" strokeWidth={2.1} />
        </span>
      </div>
      <h3
        className="text-[1.7rem] font-extrabold text-[#fff] text-center leading-tight mb-2"
        style={{
          letterSpacing: '0.01em',
          textShadow: '0 0 3px #fff6, 0 2px 16px #a259ff55, 0 2px 12px rgba(0,0,0,0.18)'
        }}
      >
        {name}
      </h3>
      <div className="text-xs text-white/70 text-center mt-2 mb-1" style={{opacity: 0.7, fontWeight: 500, letterSpacing: '0.01em'}}>
        {tagline}
      </div>
      {/* Hover reveal */}
      <div
        className="absolute left-0 right-0 bottom-2 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-400 pointer-events-none"
        style={{transition: 'opacity 0.4s cubic-bezier(.4,2,.6,1)'}}
      >
        <span className="text-primary/90 bg-background/80 px-2 py-1 rounded-full text-xs font-semibold shadow-md border border-primary/30" style={{backdropFilter: 'blur(2px)'}}>
          Explore Club <ArrowRight className="inline h-3 w-3 ml-1 align-middle" />
        </span>
      </div>
      {/* Subtle animated gradient overlay for texture */}
      <div className="pointer-events-none absolute inset-0 rounded-xl" style={{background: 'radial-gradient(ellipse at 60% 40%, rgba(162,89,255,0.07) 0%, rgba(30,0,60,0.10) 60%, transparent 100%)', zIndex: 0}} />
      {/* Custom keyframes for icon float */}
      <style>{`
        @keyframes icon-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
      `}</style>
    </div>
  ));

  // ...existing code...

  return (
    <main className="min-h-screen pb-20 pt-24 bg-background text-white">
      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden isolate">
        <div className="absolute inset-0 -top-20 z-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[10%] w-72 h-72 bg-primary/30 rounded-full blur-[100px] opacity-70" />
          <div className="absolute bottom-[10%] right-[10%] w-96 h-96 bg-secondary/30 rounded-full blur-[120px] opacity-60" />
        </div>
        <div className="relative z-10 container mx-auto px-4 text-center space-y-10 max-w-4xl">
          <div className="animate-fade-in-up opacity-0 stagger-1">
            <Badge className="px-6 py-2 text-sm font-semibold border-primary/30 bg-background text-primary shadow-md" style={{letterSpacing: '0.04em'}}>
              <Sparkles className="h-4 w-4 mr-2 inline text-primary" />
              The Future of Campus Life
            </Badge>
          </div>
          <h1 className="text-6xl md:text-8xl font-extrabold tracking-tight animate-fade-in-up opacity-0 stagger-2" style={{lineHeight: 1.1, letterSpacing: '-0.03em'}}>
            <span className="block mb-2 text-white">Connect. Create.</span>
            <span className="block bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">Celebrate.</span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed animate-fade-in-up opacity-0 stagger-3" style={{fontWeight: 500}}>
            Your central hub for all college clubs, events, and student activities.
            <span className="text-white font-semibold"> Never miss out</span> on what's happening.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4 animate-fade-in-up opacity-0 stagger-4">
            <button
              onClick={handleSignUp}
              disabled={isNavigating}
              className="group relative px-8 py-4 rounded-xl font-semibold text-lg overflow-hidden transition-all duration-300 bg-primary text-white shadow-lg hover:shadow-primary/40 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              <span className="relative z-10 flex items-center gap-2">
                {isNavigating ? (
                  <>
                    <Spinner className="h-5 w-5 text-white" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    Explore Events
                    <Zap className="h-5 w-5" />
                  </>
                )}
              </span>
            </button>
            <button
              onClick={handleSignUp}
              disabled={isNavigating}
              className="px-8 py-4 rounded-xl font-semibold text-lg border border-white/20 hover:border-primary hover:bg-white/10 transition-all duration-300 bg-background text-white shadow-md"
            >
              Find Clubs
            </button>
          </div>
        </div>
      </section>

      {/* Trending Events Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="flex items-center justify-between mb-12">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-6 w-6 text-primary" />
              <h2 className="text-4xl font-bold">Trending Events</h2>
            </div>
            <p className="text-gray-400 text-lg">Don't miss the hottest events on campus this week</p>
          </div>
          <Button
            variant="ghost"
            className="gap-2 text-gray-400 hover:text-white border border-white/10 hover:border-white/20"
            onClick={handleSignUp}
          >
            View All <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loadingEvents && featuredEvents.length === 0 ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-96 rounded-xl bg-white/5 animate-pulse" />
            ))
          ) : featuredEvents.length > 0 ? (
            featuredEvents.map((event, index) => (
              <div
                key={event.id || event._id}
                className="group animate-fade-in-up opacity-0"
                style={{ animationDelay: `${index * 0.1}s`, animationFillMode: 'forwards' }}
              >
                <Card className="glass-card overflow-hidden border-white/10 hover:border-primary/50 transition-all duration-500 hover:scale-[1.02] glow-hover h-full flex flex-col">
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={event.image}
                      alt={event.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?q=80&w=1000&auto=format&fit=crop';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent opacity-60" />
                    <div className="absolute top-4 left-4">
                      <Badge className="glass-card border-white/20 backdrop-blur-xl">
                        {event.category}
                      </Badge>
                    </div>
                    <div className="absolute bottom-4 left-4 glass-card px-3 py-2 rounded-lg border border-white/20">
                      <div className="text-white font-bold text-sm">
                        {format(new Date(event.date), "MMM d, yyyy")}
                      </div>
                    </div>
                  </div>
                  <CardHeader className="flex-1">
                    <CardTitle className="text-xl group-hover:text-primary transition-colors line-clamp-1">
                      {event.title}
                    </CardTitle>
                    <div className="flex items-center gap-4 text-sm text-gray-400 pt-2">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-4 w-4" />
                        <span className="line-clamp-1">{event.location}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="h-4 w-4" />
                        <span>{event.registered}/{event.capacity}</span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <p className="text-gray-400 line-clamp-2 text-sm leading-relaxed">
                      {event.description}
                    </p>
                  </CardContent>
                  <CardFooter>
                    <button
                      onClick={handleRegister}
                      disabled={isNavigating}
                      className="w-full relative group/btn overflow-hidden rounded-lg py-3 font-semibold transition-all duration-300 bg-primary/20 hover:bg-primary text-white"
                    >
                      <span className="relative z-10">Register Now</span>
                    </button>
                  </CardFooter>
                </Card>
              </div>
            ))
          ) : (
            <div className="col-span-full py-12 text-center glass-card rounded-2xl border-dashed border-white/10">
              <CalendarDays className="h-12 w-12 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Trending Events</h3>
              <p className="text-gray-400">Check back later for upcoming campus activities.</p>
            </div>
          )}
        </div>
      </section>

      {/* Clubs Section */}
      <section className="mt-20">
        <h2 className="text-3xl font-bold text-center text-white mb-12">
          Explore Campus Clubs
        </h2>
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 place-items-center">
            {clubCards}
          </div>
        </div>
      </section>

      {/* Create Account Call-to-Action */}
      {/* Create Account Call-to-Action (restored original) */}
      <section className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto bg-background border border-primary/30 rounded-2xl shadow-lg p-8 flex flex-col items-center text-center gap-6 relative overflow-hidden">
          <h2 className="text-3xl font-extrabold text-white">
            Ready to get <span className="bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">involved?</span>
          </h2>
          <p className="text-gray-300 text-base max-w-lg">
            Sign up today to manage your schedule, join exclusive clubs, and get notified about upcoming events.
          </p>
          <button
            onClick={handleSignUp}
            disabled={isNavigating}
            className="group relative px-8 py-4 rounded-xl font-bold text-lg overflow-hidden transition-all duration-300 hover:scale-105 bg-primary hover:bg-primary/90 text-white shadow-lg hover:shadow-primary/50 disabled:opacity-70"
          >
            <span className="relative z-10 flex items-center gap-2">
              {isNavigating ? (
                <>Creating Account... <Spinner className="h-5 w-5 text-white" /></>
              ) : (
                <>Create Account <ArrowRight className="h-5 w-5" /></>
              )}
            </span>
          </button>
        </div>
      </section>
    </main>
  );
}



