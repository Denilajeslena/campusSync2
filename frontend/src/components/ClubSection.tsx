import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ClubSectionProps {
  club: {
    label: string;
    title: string;
    initials: string;
    shortPoints: string[];
    extraPoints: string[];
    description: string;
  };
  index: number;
}

const pastelGradients = [
  "bg-gradient-to-br from-indigo-50 to-indigo-100/60",
  "bg-gradient-to-br from-sky-50 to-sky-100/60",
  "bg-gradient-to-br from-purple-50 to-purple-100/60",
  "bg-gradient-to-br from-emerald-50 to-emerald-100/60",
  "bg-gradient-to-br from-rose-50 to-rose-100/60",
  "bg-gradient-to-br from-amber-50 to-amber-100/60",
];

export function ClubSection({ club, index }: ClubSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const isEven = index % 2 === 0;
  const cardBg = pastelGradients[index % pastelGradients.length];

  // Animation direction
  const motionFrom = isEven ? { opacity: 0, x: -48 } : { opacity: 0, x: 48 };
  const motionTo = { opacity: 1, x: 0 };

  return (
    <motion.section
      initial={motionFrom}
      whileInView={motionTo}
      transition={{ duration: 0.7, ease: "easeOut" }}
      viewport={{ once: true, amount: 0.4 }}
      className={cn(
        "w-full py-24 flex flex-col md:flex-row items-center gap-10",
        isEven ? "bg-white" : "bg-gray-50"
      )}
    >
      {/* Text Panel */}
      <div
        className={cn(
          "flex-1 max-w-xl px-6",
          isEven ? "order-1" : "order-2"
        )}
      >
        <div
          className={cn(
            cardBg,
            "rounded-2xl p-8 shadow-md hover:shadow-lg transition-all duration-300 border-l-4 border-primary/70 border border-transparent",
            "relative"
          )}
        >
          <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-semibold">
            {club.label}
          </div>
          <div className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            {club.title}
          </div>
          <ul className="mb-4 space-y-2">
            {club.shortPoints.map((point, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1 text-primary text-base">•</span>
                <span className="text-slate-700">{point}</span>
              </li>
            ))}
          </ul>
          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                key="full"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <ul className="mb-3 space-y-2">
                  {club.extraPoints.map((point, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1 text-primary text-base">•</span>
                      <span className="text-slate-700">{point}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-slate-600 text-sm mb-2">{club.description}</p>
              </motion.div>
            )}
          </AnimatePresence>
          <Button
            variant="outline"
            className="mt-2 text-primary font-medium text-sm focus:outline-none bg-white/60 hover:bg-white/80"
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? "Show Less" : "View Details"}
          </Button>
        </div>
      </div>
      {/* Visual Panel */}
      <div
        className={cn(
          "flex-1 flex items-center justify-center w-full max-w-xl px-6",
          isEven ? "order-2" : "order-1"
        )}
      >
        <div className="w-full h-64 md:h-80 bg-slate-100 rounded-2xl flex items-center justify-center shadow-inner">
          {/* Icon placeholder */}
          <div className="w-20 h-20 rounded-full bg-indigo-50 flex items-center justify-center">
            {/* You can replace this with a club icon if available */}
            <span className="text-4xl text-indigo-400 font-bold">{club.initials}</span>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
