"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

type Mood = "idle" | "curious" | "dazzled" | "happy";

/**
 * A small square creature that watches the cursor, blinks, and reacts when the
 * lightbulb changes the page's polarity. Pupils are written straight to the DOM
 * in a rAF loop so tracking never triggers a React render.
 */
export default function Specimen() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pupilsRef = useRef<SVGGElement>(null);
  const prefersReduced = useReducedMotion();

  const [blinking, setBlinking] = useState(false);
  const [mood, setMood] = useState<Mood>("idle");
  const moodTimer = useRef<number | undefined>(undefined);

  const flash = useCallback((next: Mood, ms = 1400) => {
    setMood(next);
    window.clearTimeout(moodTimer.current);
    moodTimer.current = window.setTimeout(() => setMood("idle"), ms);
  }, []);

  // Eye tracking
  useEffect(() => {
    if (prefersReduced) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      const el = wrapRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const max = 5.5; // pupil travel in viewBox units
      const scale = Math.min(dist / 260, 1);
      targetX = (dx / dist) * max * scale;
      targetY = (dy / dist) * max * scale;
    };

    const loop = () => {
      curX += (targetX - curX) * 0.12;
      curY += (targetY - curY) * 0.12;
      if (pupilsRef.current) {
        pupilsRef.current.setAttribute("transform", `translate(${curX.toFixed(2)} ${curY.toFixed(2)})`);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("mousemove", onMove, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
    };
  }, [prefersReduced]);

  // Random blinking
  useEffect(() => {
    if (prefersReduced) return;
    let timeout: number;
    const schedule = () => {
      timeout = window.setTimeout(() => {
        setBlinking(true);
        window.setTimeout(() => setBlinking(false), 130);
        schedule();
      }, 2200 + Math.random() * 3600);
    };
    schedule();
    return () => window.clearTimeout(timeout);
  }, [prefersReduced]);

  // React when the lightbulb flips the page's polarity.
  useEffect(() => {
    const target = document.documentElement;
    const observer = new MutationObserver(() => flash("dazzled", 1500));
    observer.observe(target, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, [flash]);

  useEffect(() => () => window.clearTimeout(moodTimer.current), []);

  const eyeScaleY = blinking ? 0.12 : mood === "dazzled" ? 0.42 : mood === "curious" ? 1.12 : 1;

  const mouth =
    mood === "happy"
      ? "M40 66 Q50 76 60 66"
      : mood === "dazzled"
        ? "M44 68 Q50 64 56 68"
        : mood === "curious"
          ? "M45 68 Q50 72 55 68"
          : "M43 68 H57";

  return (
    <div
      ref={wrapRef}
      onMouseEnter={() => setMood("curious")}
      onMouseLeave={() => setMood("idle")}
      onClick={() => flash("happy", 1200)}
      data-cursor-hover
      data-cursor-label="poke"
      className="relative w-[min(58vw,210px)] shrink-0 select-none"
    >
      <motion.svg
        viewBox="0 0 100 100"
        className="w-full overflow-visible"
        animate={
          prefersReduced
            ? undefined
            : { y: [0, -6, 0], rotate: mood === "happy" ? [0, -4, 4, 0] : 0 }
        }
        transition={{
          y: { duration: 4.2, repeat: Infinity, ease: "easeInOut" },
          rotate: { duration: 0.5 },
        }}
        role="img"
        aria-label="An animated square specimen that follows your cursor"
      >
        {/* body */}
        <motion.rect
          x="12"
          y="14"
          width="76"
          height="76"
          rx="22"
          fill="var(--card)"
          stroke="var(--foreground)"
          strokeWidth="1.6"
          animate={{ scale: mood === "happy" ? 1.04 : 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 14 }}
          style={{ transformOrigin: "50px 52px" }}
        />

        {/* accent brow bar */}
        <motion.rect
          x="12"
          y="14"
          width="76"
          height="9"
          rx="4.5"
          fill="var(--accent)"
          animate={{ opacity: mood === "dazzled" ? 1 : 0.75 }}
        />

        {/* eyes */}
        <g ref={pupilsRef}>
          <motion.ellipse
            cx="38"
            cy="48"
            rx="6.5"
            ry="8"
            fill="var(--foreground)"
            animate={{ scaleY: eyeScaleY }}
            transition={{ duration: 0.12 }}
            style={{ transformOrigin: "38px 48px" }}
          />
          <motion.ellipse
            cx="62"
            cy="48"
            rx="6.5"
            ry="8"
            fill="var(--foreground)"
            animate={{ scaleY: eyeScaleY }}
            transition={{ duration: 0.12 }}
            style={{ transformOrigin: "62px 48px" }}
          />
          {/* catchlights */}
          <circle cx="40.4" cy="45" r="1.9" fill="var(--background)" />
          <circle cx="64.4" cy="45" r="1.9" fill="var(--background)" />
        </g>

        {/* mouth */}
        <motion.path
          d={mouth}
          stroke="var(--foreground)"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          animate={{ d: mouth }}
          transition={{ duration: 0.25 }}
        />

        {/* antenna */}
        <line x1="50" y1="14" x2="50" y2="6" stroke="var(--foreground)" strokeWidth="1.4" />
        <motion.circle
          cx="50"
          cy="4.5"
          r="3"
          fill="var(--accent)"
          animate={
            prefersReduced ? undefined : { scale: mood === "dazzled" ? [1, 1.9, 1] : [1, 1.25, 1] }
          }
          transition={{ duration: mood === "dazzled" ? 0.6 : 2.4, repeat: Infinity }}
          style={{ transformOrigin: "50px 4.5px" }}
        />
      </motion.svg>

      <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
        fig. 1 — <span className="text-accent">{mood}</span>
      </p>
    </div>
  );
}
