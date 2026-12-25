"use client";

import type { CSSProperties } from "react";

const FAR_FLAKES = Array.from({ length: 20 }, (_, index) => ({
  left: ((index * 41) % 98) + 1,
  size: 1.5 + (index % 2),
  duration: 14 + (index % 6) * 2.6,
  delay: -((index * 2.1) % 16),
  drift: (index % 2 === 0 ? 1 : -1) * (10 + (index % 4) * 6),
  opacity: 0.16 + (index % 3) * 0.08,
}));

const NEAR_FLAKES = Array.from({ length: 14 }, (_, index) => ({
  left: ((index * 29 + 11) % 96) + 2,
  size: 3 + (index % 2),
  duration: 8.5 + (index % 5) * 1.9,
  delay: -((index * 1.4) % 12),
  drift: (index % 2 === 0 ? 1 : -1) * (20 + (index % 5) * 9),
  opacity: 0.28 + (index % 3) * 0.12,
}));

export function SnowOverlay({
  intensity = "normal",
}: {
  intensity?: "subtle" | "normal";
}) {
  const far = intensity === "subtle" ? FAR_FLAKES.slice(0, 12) : FAR_FLAKES;
  const near = intensity === "subtle" ? NEAR_FLAKES.slice(0, 6) : NEAR_FLAKES;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
    >
      {far.map((flake, idx) => {
        const style: CSSProperties = {
          left: `${flake.left}%`,
          width: `${flake.size}px`,
          height: `${flake.size}px`,
          animationDuration: `${flake.duration}s`,
          animationDelay: `${flake.delay}s`,
          opacity: flake.opacity,
          ["--drift" as string]: `${flake.drift}px`,
        };
        return <span key={`far-${idx}`} className="snowflake" style={style} />;
      })}
      {near.map((flake, idx) => {
        const style: CSSProperties = {
          left: `${flake.left}%`,
          width: `${flake.size}px`,
          height: `${flake.size}px`,
          animationDuration: `${flake.duration}s`,
          animationDelay: `${flake.delay}s`,
          opacity: flake.opacity,
          filter: "blur(0.6px)",
          ["--drift" as string]: `${flake.drift}px`,
        };
        return <span key={`near-${idx}`} className="snowflake" style={style} />;
      })}
    </div>
  );
}
