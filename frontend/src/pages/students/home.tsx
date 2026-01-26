import { useState, useEffect } from "react"; // [1] Import useState & useEffect
import { useStore } from "@/lib/store";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, MapPin, ArrowRight, Users, Sparkles, TrendingUp, Zap } from "lucide-react";
import { format } from "date-fns";
import heroImg from '@assets/stock_images/college_music_concer_20da0fc7.jpg';
import { Spinner } from "@/components/ui/spinner"; // [2] Import your Spinner

export default function HomePage() {
  const { events, clubs, currentUser } = useStore();
  const [, setLocation] = useLocation();
  const featuredEvents = events.slice(0, 6);
  // isAuthenticated is always false by default until user signs in
  const isAuthenticated = currentUser !== null;

  // [3] Local state for loading effects
  const [isNavigating, setIsNavigating] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(true);

  // Test backend connection on mount
  useEffect(() => {
    fetch('http://localhost:3001/')
      .then(res => res.text())
      .then(data => {
        console.log('Backend response:', data);
      })
      .catch(err => {
        console.error('Backend connection error:', err);
      });
  }, []);
  // [4] Simulate initial page data load (gives a "pro" feel)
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
    // Simulate processing delay so user sees the spinner
    await new Promise(resolve => setTimeout(resolve, 800));
    setLocation('/auth');
  };

  // Only allow dashboard navigation if authenticated
  const handleDashboard = async () => {
    if (!isAuthenticated) return;
    setIsNavigating(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    setLocation('/dashboard');
  };

  // [5] Show full screen spinner on initial load
  if (isPageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Spinner className="h-12 w-12 text-primary" />
          <p className="text-gray-400 animate-pulse">Loading CampusSync...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 pt-24">
      {/* Hero Section with Mesh Gradient */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden -mt-24 pt-24">
        {/* Animated Mesh Background - Full Coverage */}
        <div className="absolute inset-0 -top-20 mesh-gradient opacity-50" />
        
        {/* Hero Image with Overlay */}
        <div className="absolute inset-0 -top-20">
          <img 
            src={heroImg} 
            alt="Campus Event" 
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background" />
        </div>

        {/* Floating Orbs */}
        <div className="absolute top-0 left-10 w-72 h-72 bg-primary/30 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/20 rounded-full blur-[120px] animate-pulse delay-700" />

        {/* Content */}
        <div className="relative z-10 container mx-auto px-4 text-center space-y-8 max-w-4xl">
          {/* Badge */}
          <div className="animate-fade-in-up opacity-0 stagger-1">
            <Badge className="glass-card px-6 py-2 text-sm font-semibold border-primary/30">
              <Sparkles className="h-4 w-4 mr-2 inline" />
              The Future of Campus Life
            </Badge>
          </div>

          {/* Headline */}
          <h1 className="text-6xl md:text-8xl font-bold tracking-tight animate-fade-in-up opacity-0 stagger-2">
            <span className="block mb-2">Connect. Create.</span>
            <span className="gradient-text block">Celebrate.</span>
          </h1>

          {/* Subtitle */}
          <p className="text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto leading-relaxed animate-fade-in-up opacity-0 stagger-3">
            Your central hub for all college clubs, events, and student activities. 
            <span className="text-white font-semibold"> Never miss out</span> on what's happening.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4 animate-fade-in-up opacity-0 stagger-4">
            
            {/* [6] Integrated Spinner into the Primary Button */}
            <button 
              onClick={handleSignUp}
              disabled={isNavigating} // Disable button while loading
              className="group relative px-8 py-4 rounded-xl font-semibold text-lg overflow-hidden transition-all duration-300 hover:scale-105 bg-primary hover:bg-primary/90 text-white shadow-lg hover:shadow-primary/50 disabled:opacity-70 disabled:cursor-not-allowed"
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
              className="glass-card px-8 py-4 rounded-xl font-semibold text-lg border border-white/20 hover:border-white/40 hover:bg-white/10 transition-all duration-300 hover:scale-105"
            >
              Find Clubs
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 pt-12 max-w-2xl mx-auto animate-fade-in-up opacity-0 stagger-4">
            {[
              { label: 'Active Events', value: `${events.filter(e => e.status === 'upcoming').length}+` },
              { label: 'Student Clubs', value: `${clubs.length}+` },
              { label: 'Members', value: `${clubs.reduce((sum, club) => sum + club.members, 0).toLocaleString()}+` }
            ].map((stat, i) => (
              <div key={i} className="glass-card rounded-xl p-4 border border-white/10">
                <div className="text-3xl font-bold gradient-text">{stat.value}</div>
                <div className="text-sm text-gray-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="relative container mx-auto px-4 py-20">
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
          {featuredEvents.map((event, index) => (
            <div 
              key={event.id} 
              className="group animate-fade-in-up opacity-0"
              style={{ animationDelay: `${index * 0.1}s`, animationFillMode: 'forwards' }}
            >
              <Card className="glass-card overflow-hidden border-white/10 hover:border-purple-500/50 transition-all duration-500 hover:scale-[1.08] hover:shadow-2xl hover:shadow-purple-500/30 h-full flex flex-col">
                <div className="relative h-56 overflow-hidden">
                  <img 
                    src={event.image} 
                    alt={event.title} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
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
          ))}
        </div>
      </section>

      {/* Clubs Preview */}
      <section className="relative py-20">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />
        <div className="relative container mx-auto px-4">
          <div className="text-center mb-16 max-w-2xl mx-auto space-y-4">
            <h2 className="text-4xl md:text-5xl font-bold">
              Join a <span className="gradient-text">Community</span>
            </h2>
            <p className="text-gray-400 text-lg">
              Find your tribe. Whether you're into coding, music, or robotics, there's a club for you.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {clubs.map((club, index) => (
              <div 
                key={club.id} 
                className="group relative rounded-2xl overflow-hidden aspect-[4/3] cursor-pointer animate-fade-in-up opacity-0"
                style={{ animationDelay: `${index * 0.15}s`, animationFillMode: 'forwards' }}
                onClick={handleSignUp}
              >
                <img 
                  src={club.image} 
                  alt={club.name} 
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/40 group-hover:from-background/95 group-hover:via-background/90 transition-all duration-500" />
                <div className="absolute inset-0 border-2 border-white/10 group-hover:border-primary/50 rounded-2xl transition-colors duration-500" />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
                  <h3 className="text-2xl font-bold mb-3 transform group-hover:scale-110 transition-transform duration-500">
                    {club.name}
                  </h3>
                  <p className="text-gray-400 text-sm max-w-xs opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-500 delay-100">
                    {club.description}
                  </p>
                  <Badge 
                    variant="outline" 
                    className="mt-4 border-white/30 glass-card opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-500 delay-200"
                  >
                    {club.category}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="container mx-auto px-4 py-20">
        <div className="relative glass-card rounded-3xl p-12 md:p-16 overflow-hidden border border-primary/30">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary/20 rounded-full blur-[120px]" />
          
          {isAuthenticated ? (
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="space-y-4 text-center md:text-left max-w-xl">
                <h2 className="text-4xl md:text-5xl font-bold">
                  Welcome back, <span className="gradient-text">{currentUser?.name.split(' ')[0]}!</span>
                </h2>
                <p className="text-gray-400 text-lg leading-relaxed">
                  Check out your dashboard to view your registered events, club memberships, and personalized recommendations.
                </p>
              </div>
              
              <button 
                onClick={handleDashboard}
                disabled={isNavigating}
                className="group relative px-10 py-5 rounded-xl font-bold text-lg overflow-hidden transition-all duration-300 hover:scale-105 shrink-0 bg-primary hover:bg-primary/90 text-white shadow-lg hover:shadow-primary/50 disabled:opacity-70"
              >
                <span className="relative z-10 flex items-center gap-2">
                  {isNavigating ? (
                    <>Processing <Spinner className="h-5 w-5 text-white" /></>
                  ) : (
                    <>Go to Dashboard <ArrowRight className="h-5 w-5" /></>
                  )}
                </span>
              </button>
            </div>
          ) : (
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="space-y-4 text-center md:text-left max-w-xl">
                <h2 className="text-4xl md:text-5xl font-bold">
                  Ready to get <span className="gradient-text">involved?</span>
                </h2>
                <p className="text-gray-400 text-lg leading-relaxed">
                  Sign up today to manage your schedule, join exclusive clubs, and get notified about upcoming events.
                </p>
              </div>
              
              <button 
                onClick={handleSignUp}
                disabled={isNavigating}
                className="group relative px-10 py-5 rounded-xl font-bold text-lg overflow-hidden transition-all duration-300 hover:scale-105 shrink-0 bg-primary hover:bg-primary/90 text-white shadow-lg hover:shadow-primary/50 disabled:opacity-70"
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
          )}
        </div>
      </section>
    </div>
  );
}