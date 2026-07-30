"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import Sigil from "./Sigil";

/** FNV-1a — small, fast, deterministic. */
function hash32(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

type Env = {
  timezone: string;
  locale: string;
  screen: string;
  dpr: string;
  viewport: string;
  scheme: string;
  motion: string;
  cores: string;
  platform: string;
};

function readEnv(): Env {
  const nav = navigator as Navigator & {
    userAgentData?: { platform?: string };
    hardwareConcurrency?: number;
  };
  return {
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? "unknown",
    locale: navigator.language ?? "unknown",
    screen: `${window.screen.width}×${window.screen.height}`,
    dpr: `${window.devicePixelRatio.toFixed(2)}×`,
    viewport: `${window.innerWidth}×${window.innerHeight}`,
    scheme: window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
    motion: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "reduced" : "full",
    cores: nav.hardwareConcurrency ? `${nav.hardwareConcurrency}` : "n/a",
    platform: nav.userAgentData?.platform ?? navigator.platform ?? "unknown",
  };
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-border py-2.5">
      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">{label}</span>
      <span className="font-mono text-xs tabular-nums">{value}</span>
    </div>
  );
}

export default function Observatory() {
  const [env, setEnv] = useState<Env | null>(null);
  const [seedSig, setSeedSig] = useState<string | null>(null);
  const [clock, setClock] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [depth, setDepth] = useState(0);
  const startRef = useRef<number>(0);

  useEffect(() => {
    const initial = readEnv();
    setEnv(initial);

    // Captured once, from traits that survive window resizing and browser zoom.
    // devicePixelRatio and viewport are deliberately excluded — zooming would
    // otherwise hand the visitor a different seal.
    setSeedSig(
      [
        initial.timezone,
        initial.locale,
        initial.screen,
        initial.platform,
        initial.cores,
        String(window.screen.colorDepth),
      ].join("|")
    );

    startRef.current = Date.now();

    const tick = () => {
      setClock(
        new Intl.DateTimeFormat(undefined, {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date())
      );
      setElapsed(Math.floor((Date.now() - startRef.current) / 1000));
    };
    tick();
    const id = window.setInterval(tick, 1000);

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setDepth(max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const onResize = () => setEnv(readEnv());
    window.addEventListener("resize", onResize);

    return () => {
      window.clearInterval(id);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Depends only on the once-captured signature, so resizing, scrolling and
  // zooming never re-roll the visitor's seal.
  const { seed, sealId } = useMemo(() => {
    if (!seedSig) return { seed: 0, sealId: "········" };
    const h = hash32(seedSig);
    const hex = h.toString(16).toUpperCase().padStart(8, "0");
    return { seed: h, sealId: `${hex.slice(0, 4)}-${hex.slice(4, 8)}` };
  }, [seedSig]);

  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");

  return (
    <section
      id="observatory"
      className="relative overflow-hidden border-t border-border px-6 py-24 sm:px-10 sm:py-32"
    >
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            #05 — Observatory
          </p>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            live · local only
          </span>
        </div>

        <h2 className="font-heading mt-4 max-w-3xl text-balance text-4xl leading-[1.05] sm:text-6xl">
          This page is reading the room.
        </h2>
        <p className="mt-5 max-w-xl text-muted">
          Every visitor gets a seal generated from their own machine — timezone, display, locale.
          Yours is below, and it&rsquo;ll look the same every time you come back. Nothing is stored
          and nothing leaves your browser.
        </p>

        <div className="mt-16 grid gap-12 lg:grid-cols-[auto_1fr] lg:gap-20">
          {/* sigil with technical registration marks */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{ duration: 0.6 }}
            className="relative mx-auto w-fit"
          >
            {/* corner brackets */}
            {(
              [
                "left-0 top-0 border-l border-t",
                "right-0 top-0 border-r border-t",
                "left-0 bottom-0 border-l border-b",
                "right-0 bottom-0 border-r border-b",
              ] as const
            ).map((cls) => (
              <span key={cls} className={`absolute h-4 w-4 border-accent ${cls}`} />
            ))}

            <div className="w-[min(72vw,250px)] p-6 sm:w-[250px] sm:p-8">
              {env ? (
                <Sigil seed={seed} />
              ) : (
                <div className="aspect-square w-full animate-pulse rounded-full border border-border" />
              )}
            </div>

            <p className="mt-2 text-center font-mono text-[11px] uppercase tracking-[0.28em] text-accent">
              SEAL {sealId}
            </p>
          </motion.div>

          {/* readout */}
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              Session readout
            </p>
            <div className="mt-4 grid gap-x-14 sm:grid-cols-2">
              <div>
                <Row label="Local time" value={clock || "··:··:··"} />
                <Row label="Timezone" value={env?.timezone ?? "····"} />
                <Row label="Locale" value={env?.locale ?? "····"} />
                <Row label="Platform" value={env?.platform ?? "····"} />
                <Row label="Logical cores" value={env?.cores ?? "··"} />
              </div>
              <div>
                <Row label="Screen" value={env?.screen ?? "····"} />
                <Row label="Pixel ratio" value={env?.dpr ?? "··"} />
                <Row label="Viewport" value={env?.viewport ?? "····"} />
                <Row label="Colour scheme" value={env?.scheme ?? "····"} />
                <Row label="Motion" value={env?.motion ?? "····"} />
              </div>
            </div>

            <div className="mt-10 flex flex-wrap gap-10">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  Time here
                </p>
                <p className="font-heading mt-1 text-4xl tabular-nums">
                  {mm}:{ss}
                </p>
              </div>
              <div className="min-w-[160px] flex-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  Scroll depth
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="h-px flex-1 bg-border">
                    <div
                      className="h-px bg-accent transition-[width] duration-150"
                      style={{ width: `${depth}%` }}
                    />
                  </div>
                  <span className="font-mono text-xs tabular-nums">{depth}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
