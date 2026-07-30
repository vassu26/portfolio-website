"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { Plus } from "lucide-react";
import { profile, experience, qa, nowItems, skills } from "@/data/content";
import RevealText from "./RevealText";
import Specimen from "./Specimen";

export default function About() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  // Ghost wordmark slides across as the section passes.
  const ghostX = useTransform(scrollYProgress, [0, 1], ["8%", "-22%"]);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative overflow-hidden border-t border-border px-6 py-24 sm:px-10 sm:py-32"
    >
      {/* ghost wordmark texture */}
      <motion.span
        aria-hidden
        style={{ x: ghostX }}
        className="ghost-type font-heading pointer-events-none absolute -top-4 left-0 whitespace-nowrap text-[26vw] leading-none"
      >
        ABOUT — ABOUT —
      </motion.span>

      <div className="relative mx-auto max-w-[1400px]">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">#03 — About</p>

        {/* headline mixing Helvetica with the italic serif */}
        <h2 className="font-heading mt-6 max-w-4xl text-balance text-4xl leading-[1.05] sm:text-6xl">
          I build things that are{" "}
          <span className="font-display-italic text-accent">quietly useful</span>, then obsess over
          the last ten percent.
        </h2>

        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted">
          <RevealText text={profile.bio} />
        </p>

        {/* specimen + pull quote */}
        <div className="mt-20 flex flex-col items-center gap-10 rounded-3xl border border-border bg-card/40 p-8 sm:p-12 lg:flex-row lg:gap-16">
          <Specimen />

          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
              Specimen 001 — resident of this page
            </p>
            <blockquote className="font-display-italic mt-5 text-balance text-3xl leading-[1.25] sm:text-4xl">
              &ldquo;If people have to think about the AI, the product isn&rsquo;t finished
              yet.&rdquo;
            </blockquote>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-muted">
              It watches your cursor, blinks on its own, and squints when you pull the chain. Poke it
              if you like — it doesn&rsquo;t mind.
            </p>

            <div className="mt-8 flex flex-wrap gap-2">
              {skills.slice(0, 5).map((s) => (
                <span
                  key={s}
                  className="rounded-full border border-border px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-muted"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-24 grid gap-16 lg:grid-cols-[1fr_1.15fr] lg:gap-24">
          {/* experience + now */}
          <div>
            <div className="lg:sticky lg:top-28">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                Experience
              </h3>
              <ul className="mt-8">
                {experience.map((e, i) => (
                  <motion.li
                    key={e.role}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-10%" }}
                    transition={{ duration: 0.5, delay: i * 0.06 }}
                    data-cursor-hover
                    className="group relative flex items-baseline justify-between gap-6 border-b border-border py-5"
                  >
                    <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-accent transition-transform duration-500 group-hover:scale-x-100" />
                    {/* accent index fades in on hover */}
                    <span className="absolute -left-6 font-mono text-[10px] text-accent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="transition-transform duration-500 group-hover:translate-x-2">
                      <p className="text-lg">{e.role}</p>
                      <p className="font-display-italic mt-0.5 text-base text-muted">{e.org}</p>
                    </div>
                    <span className="whitespace-nowrap font-mono text-xs text-muted">
                      {e.period}
                    </span>
                  </motion.li>
                ))}
              </ul>

              <h3 className="mt-14 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                Right now
              </h3>
              <ul className="mt-6 space-y-3">
                {nowItems.map((n) => (
                  <li key={n} className="flex gap-3 text-sm text-muted">
                    <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent" />
                    {n}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Q&A */}
          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">Q&amp;A</h3>
            <div className="mt-8">
              {qa.map((item, i) => {
                const isOpen = openIdx === i;
                return (
                  <div key={item.q} className="border-b border-border">
                    <button
                      onClick={() => setOpenIdx(isOpen ? null : i)}
                      aria-expanded={isOpen}
                      data-cursor-hover
                      className="group flex w-full items-center justify-between gap-6 py-6 text-left"
                    >
                      <span
                        className={`text-lg transition-colors duration-300 sm:text-xl ${
                          isOpen ? "text-accent" : "group-hover:text-accent"
                        }`}
                      >
                        {item.q}
                      </span>
                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border transition-colors duration-300 group-hover:border-accent group-hover:text-accent"
                      >
                        <Plus size={15} />
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="font-display-italic pb-6 pr-12 text-xl leading-relaxed text-muted">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
