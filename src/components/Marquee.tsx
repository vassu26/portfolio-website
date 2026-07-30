"use client";

export default function Marquee({
  items,
  duration = 34,
  className = "",
  separator = "✦",
}: {
  items: string[];
  duration?: number;
  className?: string;
  separator?: string;
}) {
  // The track is duplicated so the -50% keyframe loops seamlessly.
  const track = [...items, ...items];

  return (
    <div
      className={`marquee-paused relative flex overflow-hidden border-y border-border py-5 ${className}`}
    >
      <div
        className="animate-marquee flex shrink-0 items-center gap-8 whitespace-nowrap pr-8"
        style={{ ["--marquee-duration" as string]: `${duration}s` }}
      >
        {track.map((item, i) => (
          <span key={`${item}-${i}`} className="flex items-center gap-8">
            <span className="font-heading text-2xl uppercase sm:text-4xl">{item}</span>
            <span className="text-lg text-accent sm:text-2xl">{separator}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
