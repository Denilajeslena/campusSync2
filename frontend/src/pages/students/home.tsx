import { useState } from "react";
import { useAuthStore } from "@/lib/authStore";
import { useLocation } from "wouter";
import { Spinner } from "@/components/ui/spinner";
import {
  ArrowRight,
  Sparkles,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

/* ================= CLUBS DATA ================= */

const clubsData = [
  {
    label: "NSS – KARUNYA",
    title: "National Service Scheme",
    initials: "NSS",
    shortPoints: [
      "Community outreach & village development",
      "Blood donation & health camps",
      "Social awareness initiatives",
      "Leadership & teamwork skills",
    ],
    extraPoints: [
      "Disaster relief volunteering",
      "Environmental campaigns",
    ],
    description:
      "NSS empowers students to serve society, develop leadership, and foster civic responsibility through hands-on social projects.",
  },
  {
    label: "NATURE CLUB",
    title: "Nature Club – Karunya",
    initials: "NC",
    shortPoints: [
      "Environmental awareness drives",
      "Tree plantation & clean-up events",
      "Nature exploration programs",
      "Sustainability campaigns",
    ],
    extraPoints: [
      "Wildlife conservation workshops",
      "Eco-friendly campus initiatives",
    ],
    description:
      "Nature Club inspires students to protect biodiversity and lead sustainable lifestyles through active participation.",
  },
  {
    label: "HERITAGE CLUB",
    title: "Heritage Club – Karunya",
    initials: "HC",
    shortPoints: [
      "Cultural preservation events",
      "Traditional arts & crafts",
      "Storytelling & heritage walks",
      "Festivals & awareness programs",
    ],
    extraPoints: [
      "History exhibitions",
      "Folk music and dance sessions",
    ],
    description:
      "Heritage Club celebrates and preserves cultural identity, connecting students with history and tradition.",
  },
  {
    label: "MUSIC CLUB",
    title: "Music Club – Karunya",
    initials: "MC",
    shortPoints: [
      "Concerts & open mic nights",
      "Band & solo performances",
      "Music production workshops",
      "Collaboration opportunities",
    ],
    extraPoints: [
      "Songwriting sessions",
      "Instrumental training",
    ],
    description:
      "Music Club nurtures musical talent, creativity, and collaboration through vibrant campus events.",
  },
  {
    label: "PHOTOGRAPHY CLUB",
    title: "Photography Club – Karunya",
    initials: "PC",
    shortPoints: [
      "Photo walks & competitions",
      "Editing & media workshops",
      "Campus documentation",
      "Visual storytelling",
    ],
    extraPoints: [
      "Exhibitions & showcases",
      "Collaboration with other clubs",
    ],
    description:
      "Photography Club hones visual storytelling skills and creative expression through hands-on activities.",
  },
  {
    label: "ROTARACT CLUB",
    title: "Rotaract Club – Karunya",
    initials: "RC",
    shortPoints: [
      "Community service projects",
      "Medical & educational outreach",
      "Leadership development",
      "Social impact initiatives",
    ],
    extraPoints: [
      "Professional networking",
      "Global Rotaract events",
    ],
    description:
      "Rotaract Club empowers students to lead and serve, making a positive impact on campus and beyond.",
  },
  {
    label: "KALA CLUB",
    title: "KALA Club – Karunya",
    initials: "KALA",
    shortPoints: [
      "Dance, drama & fine arts",
      "Literary & creative workshops",
      "Cultural festivals",
      "Artistic talent showcases",
    ],
    extraPoints: [
      "Inter-college competitions",
      "Art installations",
    ],
    description:
      "KALA Club celebrates creativity and artistic expression, enriching campus life through the arts.",
  },
];

/* ================= CLUB SECTION COMPONENT ================= */

function ClubSection({ club, index }: any) {
  const [expanded, setExpanded] = useState(false);
  const isEven = index % 2 === 0;

  const textInitial = { opacity: 0, x: isEven ? -80 : 80 };
  // Alternate pastel backgrounds for section
  const sectionBg = isEven
    ? "bg-gradient-to-br from-indigo-50 to-sky-100/60"
    : "bg-gradient-to-br from-purple-50 to-emerald-100/60";
  // Alternate pastel backgrounds for card
  const cardBg = isEven
    ? "bg-gradient-to-br from-indigo-50 to-indigo-100/60"
    : "bg-gradient-to-br from-sky-50 to-emerald-100/60";
  // Alternate pastel backgrounds for pattern panel
  const patternBg = isEven
    ? "bg-gradient-to-br from-indigo-50 to-indigo-100/60"
    : "bg-gradient-to-br from-rose-50 to-amber-100/60";

  return (
    <section className={`py-24 ${sectionBg}`}>
      <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">

        {/* TEXT CARD */}
        <motion.div
          initial={textInitial}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
          viewport={{ once: true }}
          className={
            `${cardBg} border border-transparent rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 p-8 border-l-4 border-primary/70 ` +
            (isEven ? "order-1" : "order-2")
          }
          style={{ boxShadow: "0 4px 32px 0 rgba(80, 112, 255, 0.07), 0 1.5px 6px 0 rgba(80, 112, 255, 0.04)" }}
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
                <ul className="mb-3 space-y-2">
                  {club.extraPoints.map((point: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1 text-primary">•</span>
                      <span className="text-slate-700">{point}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-slate-600 text-sm">{club.description}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={() => setExpanded(!expanded)}
            className="mt-3 text-primary font-medium text-sm"
          >
            {expanded ? "Show Less" : "View Details"}
          </button>
        </motion.div>

        {/* PATTERN PANEL */}
        <div
          className={`relative h-80 rounded-2xl overflow-hidden shadow-md flex items-center justify-center ${patternBg} ` + (isEven ? "order-2" : "order-1")}
          style={{ boxShadow: "0 4px 32px 0 rgba(80, 112, 255, 0.07), 0 1.5px 6px 0 rgba(80, 112, 255, 0.04)" }}
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 20% 30%, rgba(79,70,229,0.08) 0%, transparent 40%), radial-gradient(circle at 80% 70%, rgba(99,102,241,0.08) 0%, transparent 40%)",
            }}
          />
          <span className="text-8xl font-bold text-primary/10 relative z-10 select-none">
            {club.initials}
          </span>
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
    setTimeout(() => setLocation("/auth"), 100);
  };

  return (
    <main className="min-h-screen pb-20 pt-24 bg-background text-foreground">

      {/* HERO */}
      <section className="container mx-auto px-4 text-center space-y-10 max-w-4xl">
        <Badge className="px-6 py-2 text-sm font-semibold border-primary/30 bg-background text-primary">
          <Sparkles className="h-4 w-4 mr-2 inline" />
          The Future of Campus Life
        </Badge>

        <h1 className="text-6xl md:text-8xl font-extrabold">
          Connect. Create.{" "}
          <span className="text-primary">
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

      {/* CLUBS */}
      <section className="w-full">
        <h2 className="text-3xl font-bold text-center mb-12 mt-24">
          Explore Campus Clubs
        </h2>

        {clubsData.map((club, index) => (
          <ClubSection key={index} club={club} index={index} />
        ))}
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-3xl font-extrabold mb-4">
          Ready to get{" "}
          <span className="text-primary">
            involved?
          </span>
        </h2>

        <p className="text-muted-foreground mb-6">
          Join clubs, manage events, and never miss out.
        </p>

        <Button
          onClick={() => setLocation("/auth")}
          disabled={isNavigating}
          size="lg"
        >
          {isNavigating ? <Spinner /> : <>Create Account <ArrowRight className="ml-2 h-5 w-5" /></>}
        </Button>
      </section>

    </main>
  );
}
