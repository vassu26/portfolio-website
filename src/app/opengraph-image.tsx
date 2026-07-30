import { ImageResponse } from "next/og";
import { profile } from "@/data/content";

export const alt = `${profile.name} — portfolio`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Rendered at build time into a static link-preview card.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0a0a09",
          color: "#f4f2ed",
          padding: "72px",
          fontFamily: "Helvetica, Arial, sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22 }}>
          <span style={{ letterSpacing: "0.2em", color: "#8a8880" }}>PORTFOLIO</span>
          <span style={{ color: "#ff5c2b" }}>●</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 128, fontWeight: 700, lineHeight: 1, letterSpacing: "-0.04em" }}>
            {profile.name}
          </div>
          <div
            style={{
              marginTop: 28,
              fontSize: 34,
              lineHeight: 1.3,
              color: "#8a8880",
              maxWidth: 880,
            }}
          >
            {profile.tagline}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 22 }}>
          <div style={{ width: 56, height: 4, background: "#ff5c2b" }} />
          <span style={{ color: "#8a8880" }}>{profile.email}</span>
        </div>
      </div>
    ),
    size
  );
}
