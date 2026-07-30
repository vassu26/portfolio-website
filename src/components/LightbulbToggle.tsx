"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  useReducedMotion,
  type PanInfo,
} from "framer-motion";

const PULL_MAX = 74;
const PULL_THRESHOLD = 30;

export default function LightbulbToggle() {
  // `mounted` prevents the hydration flash: on the server we don't know the
  // theme, so the lit state is only rendered once we've read it on the client.
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const prefersReduced = useReducedMotion();
  const draggedRef = useRef(false);

  const y = useMotionValue(0);
  const cordScale = useTransform(y, [0, PULL_MAX], [1, 1 + PULL_MAX / 46]);
  const glowOpacity = useTransform(y, [0, PULL_THRESHOLD], [1, 0.35]);

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setTheme(stored === "light" || stored === "dark" ? stored : prefersDark ? "dark" : "light");
    setMounted(true);
  }, []);

  const applyTheme = useCallback((next: "light" | "dark") => {
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* storage blocked — theme still applies for this session */
    }
  }, []);

  const toggle = useCallback(() => {
    applyTheme(theme === "light" ? "dark" : "light");
  }, [applyTheme, theme]);

  const handleDragEnd = useCallback(
    (_e: unknown, info: PanInfo) => {
      if (info.offset.y > PULL_THRESHOLD) {
        draggedRef.current = true;
        toggle();
        window.setTimeout(() => {
          draggedRef.current = false;
        }, 300);
      }
    },
    [toggle]
  );

  const handleClick = useCallback(() => {
    if (draggedRef.current) return; // a completed drag already toggled
    toggle();
  }, [toggle]);

  const isOn = mounted && theme === "light";

  return (
    <div className="relative flex flex-col items-center" style={{ width: 44 }}>
      {/* fixture */}
      <div className="h-3 w-6 rounded-b-[3px] border-x border-b border-border bg-card" />

      {/* bulb */}
      <motion.div
        className="relative -mt-px"
        animate={
          prefersReduced
            ? undefined
            : { rotate: [0, 1.4, 0, -1.4, 0] }
        }
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "top center" }}
      >
        {isOn && (
          <motion.div
            aria-hidden
            style={{ opacity: glowOpacity }}
            className="pointer-events-none absolute left-1/2 top-4 h-24 w-24 -translate-x-1/2 rounded-full blur-2xl"
          >
            <div
              className="h-full w-full rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,193,84,0.85), rgba(255,193,84,0.25) 45%, transparent 72%)",
              }}
            />
          </motion.div>
        )}

        <svg width="30" height="40" viewBox="0 0 30 40" fill="none" className="relative">
          {/* filament glass */}
          <path
            d="M15 3c-5.5 0-9.8 4.2-9.8 9.6 0 3.6 1.9 6.1 3.6 8 1 1.2 1.7 2.1 1.9 3.4h8.6c.2-1.3.9-2.2 1.9-3.4 1.7-1.9 3.6-4.4 3.6-8C24.8 7.2 20.5 3 15 3z"
            fill={isOn ? "#ffc154" : "var(--card)"}
            stroke="var(--foreground)"
            strokeWidth="1.2"
            className="transition-[fill] duration-500"
          />
          {/* filament */}
          <path
            d="M11.6 15.4c0-2 1.5-3.4 3.4-3.4s3.4 1.4 3.4 3.4"
            stroke={isOn ? "#8a4b00" : "var(--muted)"}
            strokeWidth="1.3"
            strokeLinecap="round"
            fill="none"
            className="transition-[stroke] duration-500"
          />
          <line
            x1="15"
            y1="12"
            x2="15"
            y2="20"
            stroke={isOn ? "#8a4b00" : "var(--muted)"}
            strokeWidth="1.3"
            strokeLinecap="round"
            className="transition-[stroke] duration-500"
          />
          {/* screw base */}
          <rect x="10.6" y="25.4" width="8.8" height="2.7" rx="0.6" fill="var(--muted)" />
          <rect x="11.2" y="29" width="7.6" height="2.4" rx="0.6" fill="var(--muted)" />
          <path
            d="M11.6 32.3h6.8v1.9a3.4 3.4 0 01-3.4 3.4 3.4 3.4 0 01-3.4-3.4v-1.9z"
            fill="var(--muted)"
          />
        </svg>
      </motion.div>

      {/* cord — scales as you pull */}
      <motion.div
        aria-hidden
        style={{ scaleY: cordScale, transformOrigin: "top center" }}
        className="h-9 w-px bg-border"
      />

      {/* draggable handle */}
      <motion.button
        type="button"
        drag="y"
        dragConstraints={{ top: 0, bottom: PULL_MAX }}
        dragElastic={0.12}
        dragSnapToOrigin
        dragTransition={{ bounceStiffness: 420, bounceDamping: 13 }}
        style={{ y }}
        onDragEnd={handleDragEnd}
        onClick={handleClick}
        whileTap={{ scale: 0.92 }}
        aria-label="Pull the chain to toggle dark mode"
        aria-pressed={mounted ? theme === "dark" : undefined}
        data-cursor-hover
        data-cursor-label="pull"
        // px-5/pb-4 give a finger-sized grab area around the thin chain without
        // changing how it looks.
        className="group -mt-px flex cursor-grab touch-none flex-col items-center px-6 pb-4 outline-none active:cursor-grabbing"
      >
        <span className="h-4 w-px bg-border" />
        <span className="mt-[3px] h-2 w-2 rounded-full border border-muted transition-colors duration-200 group-hover:border-accent group-hover:bg-accent" />
        <span className="mt-[3px] h-2 w-2 rounded-full border border-muted transition-colors duration-200 group-hover:border-accent" />
      </motion.button>
    </div>
  );
}
