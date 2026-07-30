"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/content";
import DitherArt from "./DitherArt";

export default function CreativeGallery({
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
  const scrollerRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({ active: false, startX: 0, startLeft: 0, moved: 0 });
  const [dragging, setDragging] = useState(false);

  function onPointerDown(e: React.PointerEvent) {
    // Only hijack mouse drags; touch/pen already scroll natively.
    if (e.pointerType !== "mouse") return;
    const el = scrollerRef.current;
    if (!el) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      startLeft: el.scrollLeft,
      moved: 0,
    };
    setDragging(true);
  }

  function onPointerMove(e: React.PointerEvent) {
    const st = dragState.current;
    const el = scrollerRef.current;
    if (!st.active || !el) return;
    const dx = e.clientX - st.startX;
    st.moved = Math.max(st.moved, Math.abs(dx));
    el.scrollLeft = st.startLeft - dx;
  }

  function endDrag() {
    dragState.current.active = false;
    setDragging(false);
  }

  function handleOpen(p: Project) {
    // Swallow the click that ends a drag so it doesn't open a modal.
    if (dragState.current.moved > 6) return;
    onOpen(p);
  }

  return (
    <section id={id} className="border-t border-border py-24 sm:py-32">
      <div className="px-6 sm:px-10">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">{kicker}</p>
        <div className="mt-3 flex flex-wrap items-baseline gap-x-5 gap-y-2">
          <h2 className="font-heading text-5xl sm:text-7xl">{title}</h2>
          <span className="font-mono text-xs text-muted">drag to browse</span>
        </div>
      </div>

      <div
        ref={scrollerRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onPointerCancel={endDrag}
        className={`no-scrollbar mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-4 sm:gap-8 sm:px-10 ${
          dragging ? "cursor-grabbing select-none" : "cursor-grab"
        }`}
      >
        {projects.map((p, i) => (
          <motion.button
            key={p.slug}
            onClick={() => handleOpen(p)}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-15%" }}
            transition={{ duration: 0.55, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
            data-cursor-hover
            data-cursor-label="view"
            className="group w-[80vw] shrink-0 snap-start text-left sm:w-[46vw] lg:w-[30vw]"
          >
            <div
              className={`relative aspect-[3/4] w-full overflow-hidden rounded-3xl bg-gradient-to-br ${p.coverColor}`}
            >
              <div className="absolute inset-0 opacity-75 transition-opacity duration-500 group-hover:opacity-100">
                <DitherArt mode={p.art} seed={p.seed} />
              </div>

              <span className="absolute left-1/2 top-5 -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.3em] text-white/50">
                #{String(i + 1).padStart(2, "0")}
              </span>

              {/* wipe-up caption on hover; stays visible on touch */}
              <div className="hover-reveal absolute inset-x-0 bottom-0 bg-background/95 p-5 backdrop-blur transition-[translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
                <p className="text-sm leading-relaxed text-foreground">{p.summary}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {p.stack.map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-border px-2.5 py-1 font-mono text-[10px] text-muted"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <span className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors duration-300 group-hover:bg-white group-hover:text-black">
                <ArrowUpRight size={16} />
              </span>
            </div>

            <div className="mt-4 flex items-baseline justify-between gap-4">
              <h3 className="font-heading text-2xl">{p.title}</h3>
              <span className="font-mono text-xs text-muted">{p.year}</span>
            </div>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
