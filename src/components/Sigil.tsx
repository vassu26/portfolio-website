"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";

function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministic geometric seal. The same seed always draws the same sigil,
 * so a visitor's mark is stable across reloads.
 */
export default function Sigil({
  seed,
  className = "",
}: {
  seed: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  const geo = useMemo(() => {
    const rnd = mulberry32(seed);
    const C = 100; // viewBox centre
    const spokes = 6 + Math.floor(rnd() * 7); // 6..12
    const polyN = 3 + Math.floor(rnd() * 5); // 3..7
    const rOuter = 78;
    const rMid = 52 + rnd() * 12;
    const rInner = 24 + rnd() * 10;
    const rot = rnd() * Math.PI * 2;

    const spokeLines = Array.from({ length: spokes }, (_, i) => {
      const a = rot + (i / spokes) * Math.PI * 2;
      return {
        x1: C + Math.cos(a) * rInner,
        y1: C + Math.sin(a) * rInner,
        x2: C + Math.cos(a) * rOuter,
        y2: C + Math.sin(a) * rOuter,
      };
    });

    const polyPoints = Array.from({ length: polyN }, (_, i) => {
      const a = rot + (i / polyN) * Math.PI * 2 - Math.PI / 2;
      return `${(C + Math.cos(a) * rMid).toFixed(2)},${(C + Math.sin(a) * rMid).toFixed(2)}`;
    }).join(" ");

    // chords connecting non-adjacent polygon vertices — the "star" inside
    const chords: { x1: number; y1: number; x2: number; y2: number }[] = [];
    const step = polyN > 4 ? 2 : 1;
    for (let i = 0; i < polyN; i++) {
      const a1 = rot + (i / polyN) * Math.PI * 2 - Math.PI / 2;
      const a2 = rot + (((i + step) % polyN) / polyN) * Math.PI * 2 - Math.PI / 2;
      chords.push({
        x1: C + Math.cos(a1) * rMid,
        y1: C + Math.sin(a1) * rMid,
        x2: C + Math.cos(a2) * rMid,
        y2: C + Math.sin(a2) * rMid,
      });
    }

    const ticks = Array.from({ length: 48 }, (_, i) => {
      const a = (i / 48) * Math.PI * 2;
      const long = rnd() > 0.72;
      const len = long ? 8 : 4;
      return {
        x1: C + Math.cos(a) * rOuter,
        y1: C + Math.sin(a) * rOuter,
        x2: C + Math.cos(a) * (rOuter + len),
        y2: C + Math.sin(a) * (rOuter + len),
        long,
      };
    });

    return { C, spokeLines, polyPoints, chords, ticks, rInner, rMid, rOuter };
  }, [seed]);

  const draw = (delay: number) =>
    prefersReduced
      ? {}
      : {
          initial: { pathLength: 0, opacity: 0 },
          whileInView: { pathLength: 1, opacity: 1 },
          viewport: { once: true, margin: "-10%" },
          transition: { duration: 1.4, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      className={`h-auto w-full overflow-visible ${className}`}
      role="img"
      aria-label="Your generated visitor sigil"
    >
      {/* ring ticks */}
      {geo.ticks.map((t, i) => (
        <motion.line
          key={`t${i}`}
          x1={t.x1}
          y1={t.y1}
          x2={t.x2}
          y2={t.y2}
          stroke={t.long ? "var(--accent)" : "var(--muted)"}
          strokeWidth={t.long ? 1.2 : 0.7}
          {...draw(0.5 + i * 0.006)}
        />
      ))}

      <motion.circle
        cx={geo.C}
        cy={geo.C}
        r={geo.rOuter}
        stroke="var(--foreground)"
        strokeWidth="1"
        {...draw(0)}
      />
      <motion.circle
        cx={geo.C}
        cy={geo.C}
        r={geo.rMid}
        stroke="var(--muted)"
        strokeWidth="0.8"
        strokeDasharray="3 4"
        {...draw(0.15)}
      />
      <motion.circle
        cx={geo.C}
        cy={geo.C}
        r={geo.rInner}
        stroke="var(--accent)"
        strokeWidth="1.2"
        {...draw(0.3)}
      />

      {geo.spokeLines.map((l, i) => (
        <motion.line
          key={`s${i}`}
          x1={l.x1}
          y1={l.y1}
          x2={l.x2}
          y2={l.y2}
          stroke="var(--foreground)"
          strokeWidth="0.6"
          opacity={0.55}
          {...draw(0.35 + i * 0.05)}
        />
      ))}

      <motion.polygon
        points={geo.polyPoints}
        stroke="var(--foreground)"
        strokeWidth="1.1"
        fill="none"
        {...draw(0.45)}
      />

      {geo.chords.map((c, i) => (
        <motion.line
          key={`c${i}`}
          x1={c.x1}
          y1={c.y1}
          x2={c.x2}
          y2={c.y2}
          stroke="var(--accent)"
          strokeWidth="0.9"
          {...draw(0.7 + i * 0.07)}
        />
      ))}

      <motion.circle
        cx={geo.C}
        cy={geo.C}
        r="3"
        fill="var(--accent)"
        initial={prefersReduced ? undefined : { scale: 0 }}
        whileInView={prefersReduced ? undefined : { scale: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 1.2, type: "spring", stiffness: 300, damping: 12 }}
        style={{ transformOrigin: "100px 100px" }}
      />
    </svg>
  );
}
