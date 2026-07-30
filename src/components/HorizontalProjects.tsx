"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/content";
import DitherArt from "./DitherArt";

function ProjectCard({
  project,
  index,
  onOpen,
}: {
  project: Project;
  index: number;
  onOpen: (p: Project) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 180, damping: 15 });
  const sry = useSpring(ry, { stiffness: 180, damping: 15 });

  const reset = useCallback(() => {
    rx.set(0);
    ry.set(0);
  }, [rx, ry]);

  function onMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (prefersReduced) return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    rx.set((py - 0.5) * -10);
    ry.set((px - 0.5) * 10);
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
  }

  return (
    <button
      onClick={() => onOpen(project)}
      data-cursor-hover
      data-cursor-label="open"
      className="group w-[78vw] shrink-0 text-left sm:w-[52vw] lg:w-[34vw]"
    >
      <motion.div
        ref={ref}
        onMouseMove={onMouseMove}
        onMouseLeave={reset}
        // reset on cancel too, so the tilt never sticks when the modal opens
        onPointerCancel={reset}
        style={{ rotateX: srx, rotateY: sry, transformPerspective: 1000 }}
        className={`relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-gradient-to-br ${project.coverColor}`}
      >
        {/* dithered generative plate, screen-blended into the gradient */}
        <div className="absolute inset-0 opacity-80 transition-opacity duration-500 group-hover:opacity-100">
          <DitherArt mode={project.art} seed={project.seed} />
        </div>

        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(circle at var(--mx,50%) var(--my,50%), rgba(255,255,255,0.22), transparent 55%)",
          }}
        />

        {/* registration brackets */}
        {(
          [
            "left-4 top-4 border-l border-t",
            "right-4 top-4 border-r border-t",
            "left-4 bottom-4 border-l border-b",
            "right-4 bottom-4 border-r border-b",
          ] as const
        ).map((cls) => (
          <span
            key={cls}
            aria-hidden
            className={`absolute h-3.5 w-3.5 border-white/40 transition-colors duration-300 group-hover:border-white ${cls}`}
          />
        ))}

        <span className="absolute left-1/2 top-5 -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.3em] text-white/50">
          #{String(index + 1).padStart(2, "0")}
        </span>

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/60">
              {project.year} · {project.art}
            </p>
            <h3 className="font-heading mt-2 text-2xl text-white sm:text-3xl">{project.title}</h3>
          </div>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/30 text-white transition-all duration-300 group-hover:bg-white group-hover:text-black">
            <ArrowUpRight
              size={18}
              className="transition-transform duration-300 group-hover:rotate-45"
            />
          </span>
        </div>
      </motion.div>

      <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">{project.summary}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {project.stack.slice(0, 3).map((s) => (
          <span
            key={s}
            className="rounded-full border border-border px-2.5 py-1 font-mono text-[10px] text-muted"
          >
            {s}
          </span>
        ))}
      </div>
    </button>
  );
}

export default function HorizontalProjects({
  id,
  kicker,
  title,
  projects,
  onOpen,
}: {
  id: string;
  kicker: string;
  title: string;
  projects: Project[];
  onOpen: (p: Project) => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const [distance, setDistance] = useState(0);
  const [viewportH, setViewportH] = useState(0);

  // Measure how far the track must travel horizontally.
  useEffect(() => {
    if (prefersReduced) return;

    function measure() {
      const track = trackRef.current;
      if (!track) return;
      const overflow = track.scrollWidth - window.innerWidth;
      setDistance(Math.max(overflow, 0));
      setViewportH(window.innerHeight);
    }

    measure();

    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure);
    window.addEventListener("orientationchange", measure);
    window.visualViewport?.addEventListener("resize", measure);

    // Web fonts land after first paint and reflow the cards, so re-measure once
    // they're ready rather than trusting the initial pass.
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) measure();
    });

    return () => {
      cancelled = true;
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("orientationchange", measure);
      window.visualViewport?.removeEventListener("resize", measure);
    };
  }, [prefersReduced, projects.length]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const rawX = useTransform(scrollYProgress, [0, 1], [0, -distance]);
  const x = useSpring(rawX, { stiffness: 110, damping: 26, mass: 0.35 });
  const progressScale = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });

  // Reduced motion: plain responsive grid, no pinning.
  if (prefersReduced) {
    return (
      <section id={id} className="border-t border-border px-6 py-24 sm:px-10">
        <div className="mx-auto max-w-6xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">{kicker}</p>
          <h2 className="font-heading mt-3 text-5xl">{title}</h2>
          <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p, i) => (
              <ProjectCard key={p.slug} project={p} index={i} onOpen={onOpen} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id={id}
      className="relative border-t border-border"
      style={{ height: distance ? distance + viewportH : undefined }}
    >
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <div className="px-6 sm:px-10">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">{kicker}</p>
          <div className="mt-3 flex items-baseline gap-4">
            <h2 className="font-heading text-5xl sm:text-7xl">{title}</h2>
            <span className="hidden font-mono text-xs text-muted sm:inline">
              scroll to explore →
            </span>
          </div>
        </div>

        <motion.div
          ref={trackRef}
          style={{ x }}
          className="mt-10 flex w-max gap-8 px-6 will-change-transform sm:gap-12 sm:px-10"
        >
          {projects.map((p, i) => (
            <ProjectCard key={p.slug} project={p} index={i} onOpen={onOpen} />
          ))}
        </motion.div>

        <div className="mt-10 px-6 sm:px-10">
          <div className="h-px w-full max-w-xs bg-border">
            <motion.div
              style={{ scaleX: progressScale }}
              className="h-px w-full origin-left bg-accent"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
