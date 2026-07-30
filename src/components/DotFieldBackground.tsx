"use client";

import { useEffect, useState } from "react";
import DotField from "./DotField";

type Theme = "light" | "dark";

function resolveTheme(): Theme {
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "light" || attr === "dark") return attr;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// Tuned against the site palette rather than the component's purple defaults.
const PALETTE: Record<Theme, { from: string; to: string; glow: string }> = {
  light: {
    from: "rgba(255, 77, 23, 0.30)",
    to: "rgba(15, 15, 13, 0.16)",
    glow: "rgba(255, 77, 23, 0.10)",
  },
  dark: {
    from: "rgba(255, 92, 43, 0.38)",
    to: "rgba(244, 242, 237, 0.15)",
    glow: "rgba(255, 92, 43, 0.14)",
  },
};

export default function DotFieldBackground() {
  const [theme, setTheme] = useState<Theme>("light");
  const [spacing, setSpacing] = useState(14);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTheme(resolveTheme());
    setMounted(true);

    // Follow the lightbulb toggle.
    const observer = new MutationObserver(() => setTheme(resolveTheme()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    // …and the OS preference, while no explicit choice is stored.
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onScheme = () => setTheme(resolveTheme());
    mq.addEventListener("change", onScheme);

    // Wider spacing on small screens keeps the dot count (and the per-frame
    // path cost) sane on phones.
    const small = window.matchMedia("(max-width: 640px)");
    const applySpacing = () => setSpacing(small.matches ? 20 : 14);
    applySpacing();
    small.addEventListener("change", applySpacing);

    return () => {
      observer.disconnect();
      mq.removeEventListener("change", onScheme);
      small.removeEventListener("change", applySpacing);
    };
  }, []);

  // Skip SSR so the first paint can't disagree with the resolved theme.
  if (!mounted) return null;

  const c = PALETTE[theme];

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <DotField
        dotRadius={1.5}
        dotSpacing={spacing}
        bulgeStrength={67}
        glowRadius={160}
        sparkle={false}
        waveAmplitude={0}
        gradientFrom={c.from}
        gradientTo={c.to}
        glowColor={c.glow}
      />
    </div>
  );
}
