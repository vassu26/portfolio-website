"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Blend-mode cursor. All positioning is done by writing straight to the DOM in a
 * rAF loop -- no React state per mousemove (that was the old jank), and no CSS
 * transition on transform (that fought the rAF writes).
 */
export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduced.matches) return;

    setMounted(true);
    document.documentElement.classList.add("cursor-custom");

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let scale = 1;
    let targetScale = 1;
    let visible = false;
    let currentLabel = "";

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;

      if (!visible) {
        visible = true;
        if (dotRef.current) dotRef.current.style.opacity = "1";
        if (ringRef.current) ringRef.current.style.opacity = "1";
      }

      const el = (e.target as HTMLElement)?.closest<HTMLElement>(
        "a, button, [data-cursor-hover]"
      );
      targetScale = el ? 2.4 : 1;

      const label = el?.dataset.cursorLabel ?? "";
      if (label !== currentLabel) {
        currentLabel = label;
        if (labelRef.current) {
          labelRef.current.textContent = label;
          labelRef.current.style.opacity = label ? "1" : "0";
        }
      }
    };

    const onLeave = () => {
      visible = false;
      if (dotRef.current) dotRef.current.style.opacity = "0";
      if (ringRef.current) ringRef.current.style.opacity = "0";
    };

    const onDown = () => {
      targetScale *= 0.75;
    };

    let raf = 0;
    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      scale += (targetScale - scale) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${scale})`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown, { passive: true });
    window.addEventListener("mouseup", onMove as EventListener, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onMove as EventListener);
      document.removeEventListener("mouseleave", onLeave);
      document.documentElement.classList.remove("cursor-custom");
    };
  }, []);

  if (!mounted) return null;

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[9999] h-1.5 w-1.5 rounded-full bg-white opacity-0 mix-blend-difference"
      />
      <div
        ref={ringRef}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[9999] flex h-9 w-9 items-center justify-center rounded-full border border-white opacity-0 mix-blend-difference"
      >
        <span
          ref={labelRef}
          className="font-mono text-[7px] uppercase tracking-wider text-white opacity-0 transition-opacity duration-200"
        />
      </div>
    </>
  );
}
