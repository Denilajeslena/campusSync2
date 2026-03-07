
import { useState } from "react";
import { useAuthStore } from "@/lib/authStore";
import { useLocation } from "wouter";
import { Spinner } from "@/components/ui/spinner";
import {
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

/* ================= MINISTRY ACTIVITIES DATA ================= */

const clubsData = [
  {
    label: "HERITAGE MINISTRY",
    title: "Field Ministry",
    image: "/fieldwork.jpg",
    shortPoints: [
      "Visiting schools and communities for spiritual encouragement",
      "Conducting prayer meetings and fellowship gatherings",
      "Supporting local village churches",
      "Sharing faith and testimonies during outreach visits",
    ],
  },
  {
    label: "HERITAGE MINISTRY",
    title: "Outreach Ministry",
    image: "/outreach.jpg",
    shortPoints: [
      "Evangelism in nearby villages and towns",
      "Gospel sharing and community interaction",
      "Helping people discover faith and hope",
      "Organizing outreach programs and mission visits",
    ],
  },
  {
    label: "HERITAGE MINISTRY",
    title: "Bible Training",
    image: "/training.jpg",
    shortPoints: [
      "Bible study and scripture understanding",
      "Leadership and discipleship training",
      "Teaching Christian values and spiritual growth",
      "Preparing members for ministry and service",
    ],
  },
];

/* ================= CLUB SECTION COMPONENT ================= */

function ClubSection({ club, index }: any) {
  const [expanded, setExpanded] = useState(false);
  const isEven = index % 2 === 0;

  const textInitial = { opacity: 0, x: isEven ? -80 : 80 };
  const cardBg = "bg-white shadow-xl rounded-2xl";

  return (
    <section className="py-12 w-full">
      <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">

        {/* TEXT CARD */}
        <motion.div
          initial={textInitial}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
          viewport={{ once: true }}
          className={
            `${cardBg} border border-slate-200 transition-all duration-300 p-8 border-l-4 border-primary/70 hover:shadow-2xl ` +
            (isEven ? "order-1" : "order-2")
          }
        >
          <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-semibold">
            {club.label}
          </div>

          <div className="text-3xl font-bold text-slate-900 mb-4">
            {club.title}
          </div>

          <ul className="mb-4 space-y-2">
            {club.shortPoints.map((point: string, i: number) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1 text-primary">•</span>
                <span className="text-slate-700">{point}</span>
              </li>
            ))}
          </ul>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="overflow-hidden"
              >
                <p className="text-slate-600 text-sm">
                  Prayerfully serving communities through faith-filled ministry and Christ-centered fellowship.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={() => setExpanded(!expanded)}
            className="mt-3 text-primary font-medium text-sm"
          >
            {expanded ? "Show Less" : "Learn More"}
          </button>
        </motion.div>

        {/* IMAGE PANEL */}
        <div
          className={`relative h-80 rounded-2xl overflow-hidden bg-white shadow-xl border border-slate-200 ` + (isEven ? "order-2" : "order-1")}
        >
          <img
            src={club.image}
            alt={club.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/25 via-transparent to-transparent" />
        </div>
      </div>
    </section>
  );
}

/* ================= MAIN PAGE ================= */

export default function HomePage() {
  const user = useAuthStore((state) => state.user);
  const [, setLocation] = useLocation();
  const [isNavigating, setIsNavigating] = useState(false);

  const handleExploreEvents = () => {
    setIsNavigating(true);
    setTimeout(() => setLocation("/auth"), 100);
  };

  const handleFindClubs = () => {
    setIsNavigating(true);
    setTimeout(() => setLocation("/auth?tab=register"), 100);
  };

  return (
    <main className="min-h-screen pb-20 bg-background text-foreground">

      {/* HERO */}
      <section 
        className="relative min-h-[90vh] flex items-center justify-center bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.75), rgba(15, 23, 42, 0.75)), url('/bethesda.jpg')`,
        }}
      >
        {/* Hero Content */}
        <div className="container mx-auto px-4 text-center space-y-8 max-w-5xl relative z-10">
          
          {/* Main Heading */}
          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold text-white tracking-tight">
              Heritage Club
            </h1>
            <p className="text-2xl md:text-4xl font-semibold text-amber-400 tracking-wide">
              Faith • Culture • Service
            </p>
          </div>

          {/* Christian Quote */}
          <div className="max-w-3xl mx-auto py-6">
            <p className="text-lg md:text-xl italic text-white/90 font-light">
              "Let all that you do be done in love."
            </p>
            <p className="text-sm md:text-base text-amber-300 mt-2 font-medium">
              — 1 Corinthians 16:14
            </p>
          </div>

          {/* Description */}
          <p className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto leading-relaxed">
            A community celebrating faith, heritage, service, and spiritual growth.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
            <Button
              onClick={handleExploreEvents}
              disabled={isNavigating}
              className="px-8 py-6 text-lg bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold shadow-2xl border-2 border-amber-400"
            >
              {isNavigating ? <Spinner /> : <>Explore Heritage Activities <ArrowRight className="ml-2 h-5 w-5" /></>}
            </Button>

            <Button
              variant="outline"
              onClick={handleFindClubs}
              disabled={isNavigating}
              className="px-8 py-6 text-lg border-2 border-white/80 text-white hover:bg-white/10 hover:border-white font-semibold backdrop-blur-sm"
            >
              Join the Heritage Club
            </Button>
          </div>
        </div>
      </section>

      {/* CLUBS */}
      <section id="heritage-activities" className="relative w-full py-24 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/bg.jpg')" }}>
        {/* Readability Overlay */}
        <div className="absolute inset-0 bg-white/70"></div>
        
        {/* Top Shaded Edge */}
        <div className="absolute top-0 left-0 w-full h-16 bg-gradient-to-b from-black/20 to-transparent"></div>
        
        {/* Content */}
        <div className="relative z-10">
          <h2 className="text-3xl font-bold text-center mb-12 mt-24">
            Our Heritage Ministry Activities
          </h2>

          {clubsData.map((club, index) => (
            <ClubSection key={index} club={club} index={index} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-3xl font-extrabold mb-4">
          Ready to{" "}
          <span className="text-amber-600">
            join us?
          </span>
        </h2>

        <p className="text-muted-foreground mb-6">
          Become part of our community celebrating faith, culture, and service.
        </p>

        <Button
          onClick={() => setLocation("/auth?tab=register")}
          disabled={isNavigating}
          size="lg"
          className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold"
        >
          {isNavigating ? <Spinner /> : <>Join Heritage Club <ArrowRight className="ml-2 h-5 w-5" /></>}
        </Button>
      </section>

    </main>
  );
}
