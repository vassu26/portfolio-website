"use client";

import { useEffect, useRef } from "react";
import type { ArtMode } from "@/data/content";

/** 8x8 Bayer matrix, normalized to 0..1 — classic ordered dithering. */
const BAYER = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
].map((row) => row.map((v) => (v + 0.5) / 64));

function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Luminance field per art mode — returns 0..1. */
function makeField(mode: ArtMode, seed: number) {
  const rnd = mulberry32(seed);
  const a = 0.6 + rnd() * 1.8;
  const b = 0.6 + rnd() * 1.8;
  const c = 0.4 + rnd() * 1.2;
  const ox = rnd() * 6.28;
  const oy = rnd() * 6.28;

  return (x: number, y: number, t: number): number => {
    // normalized, centered coords
    const nx = x * 2 - 1;
    const ny = y * 2 - 1;
    const r = Math.sqrt(nx * nx + ny * ny);
    const ang = Math.atan2(ny, nx);

    switch (mode) {
      case "orb": {
        const core = 1 - Math.min(r / 0.95, 1);
        const ripple = 0.5 + 0.5 * Math.sin(r * 14 * c - t * 1.6 + ox);
        return Math.pow(core, 1.6) * (0.55 + 0.45 * ripple);
      }
      case "waves": {
        const w =
          Math.sin(nx * 5 * a + t + ox) * 0.5 +
          Math.sin(ny * 4 * b - t * 0.7 + oy) * 0.5 +
          Math.sin((nx + ny) * 3 * c + t * 0.4) * 0.4;
        return Math.max(0, Math.min(1, 0.5 + w * 0.42));
      }
      case "grid": {
        // perspective floor grid receding upward
        const depth = Math.max(0.06, (ny + 1.15) * 0.9);
        const gx = Math.abs(((nx / depth) * 5 * a) % 1 - 0.5);
        const gy = Math.abs(((1 / depth) * 2.2 + t * 0.5) % 1 - 0.5);
        const line = Math.max(0, 1 - Math.min(gx, gy) * 7);
        return line * Math.max(0, 1 - Math.abs(ny) * 0.75);
      }
      case "tunnel": {
        const rings = 0.5 + 0.5 * Math.sin(1 / Math.max(r, 0.07) * 2.4 * a - t * 1.9);
        const spokes = 0.5 + 0.5 * Math.sin(ang * Math.round(4 + b * 5) + t * 0.6);
        return Math.max(0, Math.min(1, rings * 0.7 + spokes * 0.4)) * Math.min(1, r * 1.9);
      }
      case "flow":
      default: {
        // cheap layered value-noise-ish flow
        const s1 = Math.sin(nx * 3 * a + Math.cos(ny * 2.2 + t * 0.5) * 2 + ox);
        const s2 = Math.cos(ny * 3.4 * b + Math.sin(nx * 2.6 - t * 0.4) * 2 + oy);
        const s3 = Math.sin((nx * nx + ny * ny) * 4 * c - t * 0.8);
        return Math.max(0, Math.min(1, 0.5 + (s1 + s2 + s3) / 6));
      }
    }
  };
}

export default function DitherArt({
  mode,
  seed,
  className = "",
  resolution = 104,
  animated = true,
}: {
  mode: ArtMode;
  seed: number;
  className?: string;
  resolution?: number;
  animated?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isSmall = window.matchMedia("(max-width: 640px)").matches;
    // Phones run up to 7 of these at once; drop the buffer and the frame rate
    // so the effect doesn't cost real battery.
    const saveData =
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData ===
      true;
    const shouldAnimate = animated && !prefersReduced && !saveData;
    const frameMs = isSmall ? 110 : 70;

    // Low-res buffer, upscaled with pixelated rendering for chunky 1-bit look.
    const W = Math.round(isSmall ? resolution * 0.68 : resolution);
    const H = Math.round(W * 1.25);
    canvas.width = W;
    canvas.height = H;

    const field = makeField(mode, seed);
    const image = ctx.createImageData(W, H);
    const data = image.data;

    // Warm ink that reads as "light" through the screen blend.
    const ink: [number, number, number] = [255, 214, 170];
    const hot: [number, number, number] = [255, 92, 43];

    const render = (t: number) => {
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const v = field(x / W, y / H, t);
          const threshold = BAYER[y & 7][x & 7];
          const i = (y * W + x) * 4;

          if (v > threshold) {
            // brightest cells pick up the accent, giving the art a hot core
            const isHot = v > threshold + 0.42;
            const col = isHot ? hot : ink;
            data[i] = col[0];
            data[i + 1] = col[1];
            data[i + 2] = col[2];
            data[i + 3] = 255;
          } else {
            data[i + 3] = 0; // transparent — the card gradient shows through
          }
        }
      }
      ctx.putImageData(image, 0, 0);
    };

    let raf = 0;
    let last = 0;
    let time = 0;
    let visible = true;

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      // Chunky dither reads better stepped than buttery, and it's cheap.
      if (now - last < frameMs) return;
      last = now;
      time += 0.09;
      render(time);
    };

    render(0);

    let io: IntersectionObserver | undefined;
    if (shouldAnimate) {
      io = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
        },
        { rootMargin: "120px" }
      );
      io.observe(canvas);
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, [mode, seed, resolution, animated]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none h-full w-full mix-blend-screen ${className}`}
      style={{ imageRendering: "pixelated" }}
    />
  );
}
