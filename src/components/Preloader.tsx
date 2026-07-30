"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { profile } from "@/data/content";

const DURATION = 1100; // ms of counting
const FAILSAFE = 2600; // hard ceiling — the loader can never trap the page

export default function Preloader() {
  const prefersReduced = useReducedMotion();
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);
  // Exit animations are driven by rAF, which is frozen in background tabs — the
  // overlay could otherwise linger and block the page. This force-unmounts it.
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    // Reduced motion, or loaded into a background tab (where rAF is frozen and
    // timers are throttled): skip the intro entirely.
    if (prefersReduced || document.hidden) {
      setDone(true);
      return;
    }

    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min((now - start) / DURATION, 1);
      setCount(Math.round((1 - Math.pow(1 - t, 3)) * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => setDone(true), 320);
      }
    };
    raf = requestAnimationFrame(tick);

    // Timers keep firing even when rAF is frozen, so this always releases.
    const failsafe = window.setTimeout(() => {
      setCount(100);
      setDone(true);
    }, FAILSAFE);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(failsafe);
    };
  }, [prefersReduced]);

  // Lock scroll only while the overlay is actually covering the page.
  useEffect(() => {
    if (done) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [done]);

  // Once the slide-up has had time to play, drop the node no matter what state
  // the animation is in.
  useEffect(() => {
    if (!done) return;
    const id = window.setTimeout(() => setRemoved(true), 1200);
    return () => window.clearTimeout(id);
  }, [done]);

  if (removed) return null;

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="preloader"
          exit={{ y: "-100%" }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[9998] flex items-end justify-between bg-foreground px-6 pb-10 text-background sm:px-10"
        >
          <motion.span
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="font-heading text-[13vw] leading-[0.85] sm:text-[7vw]"
          >
            {profile.name}
          </motion.span>
          <span className="font-mono text-3xl tabular-nums sm:text-5xl">{count}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
