"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy } from "lucide-react";
import { profile } from "@/data/content";
import Magnetic from "./Magnetic";
import ContactForm from "./ContactForm";

export default function Footer() {
  const [copied, setCopied] = useState(false);
  const [year, setYear] = useState<number | null>(null);

  // Resolved on the client so SSR/CSR can't disagree at a year boundary.
  useEffect(() => setYear(new Date().getFullYear()), []);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1900);
    return () => window.clearTimeout(id);
  }, [copied]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  }

  return (
    <footer id="contact" className="border-t border-border px-6 pb-10 pt-24 sm:px-10 sm:pt-32">
      <div className="mx-auto max-w-[1400px]">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Contact</p>

        <h2 className="font-heading mt-6 text-[13vw] leading-[0.88] sm:text-[9vw]">
          <span className="block overflow-hidden">
            <motion.span
              initial={{ y: "105%" }}
              whileInView={{ y: "0%" }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="block"
            >
              Let&rsquo;s make
            </motion.span>
          </span>
          <span className="block overflow-hidden">
            <motion.span
              initial={{ y: "105%" }}
              whileInView={{ y: "0%" }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="text-outline block"
            >
              something
            </motion.span>
          </span>
        </h2>

        <div className="mt-14 grid gap-10 lg:grid-cols-[auto_1fr] lg:items-start lg:gap-16">
          <div>
            <p className="max-w-xs text-sm leading-relaxed text-muted">
              Prefer email? Copy the address — otherwise the form goes straight to my inbox.
            </p>
            <div className="mt-5">
              <Magnetic>
                <button
                  onClick={copyEmail}
                  data-cursor-hover
                  data-cursor-label={copied ? "done" : "copy"}
                  className="flex items-center gap-2.5 rounded-full bg-accent px-7 py-4 text-sm font-medium text-white transition-transform duration-300 hover:scale-105"
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  {copied ? "Copied to clipboard" : profile.email}
                </button>
              </Magnetic>
            </div>
          </div>

          <ContactForm />
        </div>

        <div className="mt-24 flex flex-wrap items-center justify-between gap-6 border-t border-border pt-8">
          <div className="flex flex-wrap gap-x-8 gap-y-2">
            {profile.socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                data-cursor-hover
                className="group inline-flex min-h-[44px] items-center text-sm text-muted transition-colors hover:text-foreground"
              >
                {/* underline hugs the text, not the enlarged touch area */}
                <span className="relative">
                  {s.label}
                  <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100" />
                </span>
              </a>
            ))}
          </div>
          <p className="font-mono text-xs text-muted" suppressHydrationWarning>
            © {year ?? ""} {profile.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
