"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Code2, X } from "lucide-react";
import type { Project } from "@/data/content";
import DitherArt from "./DitherArt";

export default function ProjectModal({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  // Escape to close + focus trap + restore focus on close.
  useEffect(() => {
    if (!project) return;

    restoreRef.current = document.activeElement as HTMLElement;
    closeRef.current?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;

      const focusables = panelRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables || focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      restoreRef.current?.focus?.();
    };
  }, [project, onClose]);

  // Lock body scroll, compensating for the scrollbar so the page doesn't shift.
  useEffect(() => {
    if (!project) return;
    const { body } = document;
    const prevOverflow = body.style.overflow;
    const prevPad = body.style.paddingRight;
    const gap = window.innerWidth - document.documentElement.clientWidth;

    body.style.overflow = "hidden";
    if (gap > 0) body.style.paddingRight = `${gap}px`;

    return () => {
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPad;
    };
  }, [project]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[9000] flex items-center justify-center bg-black/60 p-4 backdrop-blur-md sm:p-8"
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[86vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-border bg-background p-7 sm:p-10"
          >
            <button
              ref={closeRef}
              onClick={onClose}
              aria-label="Close project details"
              data-cursor-hover
              className="sticky top-0 z-10 float-right flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background transition-colors hover:bg-accent hover:text-white"
            >
              <X size={16} />
            </button>

            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
              {project.category} — {project.year}
            </p>
            <h3 id="project-modal-title" className="font-heading mt-3 text-4xl sm:text-5xl">
              {project.title}
            </h3>
            <p className="mt-4 max-w-xl text-lg text-muted">{project.summary}</p>

            <div
              className={`relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-2xl bg-gradient-to-br ${project.coverColor}`}
            >
              <DitherArt mode={project.art} seed={project.seed} resolution={150} />
            </div>

            <div className="mt-10 grid gap-8 sm:grid-cols-2">
              {project.problem && (
                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                    Problem
                  </h4>
                  <p className="mt-3 leading-relaxed">{project.problem}</p>
                </div>
              )}
              <div>
                <h4 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                  Approach
                </h4>
                <p className="mt-3 leading-relaxed">{project.approach}</p>
              </div>
              <div>
                <h4 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                  Outcome
                </h4>
                <p className="mt-3 leading-relaxed">{project.outcome}</p>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap gap-2">
              {project.stack.map((s) => (
                <span
                  key={s}
                  className="rounded-full border border-border px-3 py-1.5 font-mono text-[11px] text-muted"
                >
                  {s}
                </span>
              ))}
            </div>

            {(project.demoUrl || project.githubUrl) && (
              <div className="mt-8 flex flex-wrap gap-3">
                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor-hover
                    className="flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-opacity hover:opacity-85"
                  >
                    Live demo <ArrowUpRight size={14} />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor-hover
                    className="flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-medium transition-colors hover:bg-foreground/5"
                  >
                    <Code2 size={14} /> Source
                  </a>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
