"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import LightbulbToggle from "./LightbulbToggle";
import { profile } from "@/data/content";

const links = [
  { href: "#work", label: "Work", index: "01" },
  { href: "#creative", label: "Creative", index: "02" },
  { href: "#about", label: "About", index: "03" },
  { href: "#observatory", label: "Observatory", index: "04" },
  { href: "#contact", label: "Contact", index: "05" },
];

const initials = profile.name
  .split(" ")
  .map((w) => w[0])
  .join("")
  .toUpperCase();

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");

  // Highlight the section currently in view.
  useEffect(() => {
    const ids = links.map((l) => l.href.slice(1));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // Lock scroll + close on Escape while the mobile menu is open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-6 py-4 sm:px-10">
          <a
            href="#top"
            data-cursor-hover
            className="tap-target font-heading flex items-center text-lg tracking-tight"
          >
            {initials}
            <span className="text-accent">.</span>
          </a>

          <nav className="hidden items-center gap-9 text-sm md:flex">
            {links.map((l) => {
              const isActive = active === l.href.slice(1);
              return (
                <a
                  key={l.href}
                  href={l.href}
                  data-cursor-hover
                  className="group relative flex items-center gap-1.5 py-1"
                >
                  <span className="font-mono text-[9px] text-accent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    {l.index}
                  </span>
                  <span
                    className={`relative overflow-hidden transition-colors duration-300 ${
                      isActive ? "text-foreground" : "text-muted group-hover:text-foreground"
                    }`}
                  >
                    {l.label}
                    <span
                      className={`absolute -bottom-0.5 left-0 h-px w-full origin-left bg-accent transition-transform duration-300 ${
                        isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                      }`}
                    />
                  </span>
                </a>
              );
            })}
          </nav>

          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            data-cursor-hover
            className="relative z-[60] flex h-11 w-11 flex-col items-center justify-center gap-1.5 md:hidden"
          >
            <motion.span
              animate={open ? { rotate: 45, y: 4 } : { rotate: 0, y: 0 }}
              className="block h-px w-6 bg-foreground"
            />
            <motion.span
              animate={open ? { rotate: -45, y: -4 } : { rotate: 0, y: 0 }}
              className="block h-px w-6 bg-foreground"
            />
          </button>
        </div>

        {/* Bulb hangs off the header's bottom edge. On mobile it sits left so it
            can't collide with the menu button; it stays above the menu overlay
            (header is z-50, overlay z-40) so the theme is always reachable. */}
        <div className="pointer-events-none absolute left-5 top-full sm:left-auto sm:right-10">
          <div className="pointer-events-auto origin-top scale-90 sm:scale-100">
            <LightbulbToggle />
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-center bg-background px-6 md:hidden"
          >
            <nav className="flex flex-col gap-2">
              {links.map((l, i) => (
                <motion.a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.18 + i * 0.07, duration: 0.5 }}
                  className="font-heading flex items-baseline gap-4 border-b border-border py-5 text-5xl"
                >
                  <span className="font-mono text-xs text-accent">{l.index}</span>
                  {l.label}
                </motion.a>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
