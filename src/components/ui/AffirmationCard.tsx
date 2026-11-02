"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { getRandomAffirmation } from "@/lib/utils";
import { useUIStore } from "@/lib/store/ui-store";
import Mascot from "@/components/mascot/Mascot";
import type { MascotPose } from "@/components/mascot/mascot-data";

export default function AffirmationCard({ pose = "wave" }: { pose?: MascotPose }) {
  const mascot = useUIStore((s) => s.mascot);
  const [affirmation, setAffirmation] = useState("");
  const [key, setKey] = useState(0);

  useEffect(() => {
    setAffirmation(getRandomAffirmation());
    const interval = setInterval(() => {
      setAffirmation(getRandomAffirmation());
      setKey((prev) => prev + 1);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-gradient-to-r from-sage/10 to-terracotta/10 rounded-bento p-3 border border-pebble/50 overflow-hidden">
      <div className="flex items-center gap-2">
        <Mascot character={mascot} pose={pose} size={104} className="flex-shrink-0" />
        <AnimatePresence mode="wait">
          <motion.p
            key={key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5 }}
            className="text-sm text-ink-light italic leading-relaxed"
          >
            "{affirmation}"
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
