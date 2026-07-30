"use client";

import { useEffect, useState } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { profile } from "@/data/content";
import Magnetic from "./Magnetic";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Hero() {
  const [time, setTime] = useState("");
  const prefersReduced = useReducedMotion();
  const { scrollY } = useScroll();

  // Gentle parallax drift as you scroll away from the hero.
  const y = useTransform(scrollY, [0, 700], [0, prefersReduced ? 0 : 120]);
  const opacity = useTransform(scrollY, [0, 500], [1, prefersReduced ? 1 : 0]);

  useEffect(() => {
    const tick = () =>
      setTime(
        new Intl.DateTimeFormat("en-US", {
          timeZone: profile.timezone,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date())
      );
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const [first, ...rest] = profile.name.split(" ");
  const last = rest.join(" ");

  return (
    <section id="top" className="relative flex min-h-[100svh] flex-col justify-between px-6 pb-10 pt-10 sm:px-10">
      <motion.div style={{ y, opacity }} className="flex flex-1 flex-col justify-between">
        {/* meta row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.05, duration: 0.7 }}
          className="flex items-start justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-muted sm:text-xs"
        >
          <div className="space-y-1">
            <p className="flex items-center gap-2">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
              </span>
              Available for work
            </p>
            <p>{profile.location}</p>
          </div>
          <p suppressHydrationWarning className="tabular-nums">
            {time || "--:--:--"}
          </p>
        </motion.div>

        {/* display type */}
        <div className="py-10">
          <h1 className="font-heading select-none text-[19vw] leading-[0.8] sm:text-[15vw]">
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: "105%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1, ease: EASE, delay: 0.15 }}
                className="block"
              >
                {first}
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: "105%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1, ease: EASE, delay: 0.28 }}
                className="text-outline block"
              >
                {last}
              </motion.span>
            </span>
          </h1>
        </div>

        {/* bottom row */}
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.8, ease: EASE }}
            className="max-w-md text-balance text-lg leading-snug sm:text-2xl"
          >
            {profile.tagline}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85, duration: 0.8, ease: EASE }}
            className="flex flex-wrap items-center gap-3"
          >
            <Magnetic>
              <a
                href="#work"
                data-cursor-hover
                className="inline-block rounded-full bg-accent px-7 py-3.5 text-sm font-medium text-white transition-transform duration-300 hover:scale-105"
              >
                See the work
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href="#contact"
                data-cursor-hover
                className="inline-block rounded-full border border-border px-7 py-3.5 text-sm font-medium transition-colors duration-300 hover:border-foreground"
              >
                Get in touch
              </a>
            </Magnetic>
          </motion.div>
        </div>
      </motion.div>

      {/* scroll cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.3, duration: 0.7 }}
        className="mt-8 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-muted"
      >
        <span className="relative block h-8 w-px overflow-hidden bg-border">
          <motion.span
            animate={prefersReduced ? undefined : { y: ["-100%", "100%"] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-x-0 block h-1/2 bg-accent"
          />
        </span>
        Scroll
      </motion.div>
    </section>
  );
}
