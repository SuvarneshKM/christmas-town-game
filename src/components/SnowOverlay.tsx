"use client";

import type { CSSProperties } from "react";

const FLAKES = Array.from({ length: 28 }, (_, index) => {
  const left = ((index * 37) % 98) + 1;
  const size = 2 + (index % 3);
  const duration = 9 + (index % 7) * 2.2;
  const delay = -((index * 1.9) % 14);
  const drift = (index % 2 === 0 ? 1 : -1) * (14 + (index % 5) * 8);
  const opacity = 0.2 + (index % 4) * 0.14;
  return { left, size, duration, delay, drift, opacity };
});

export function SnowOverlay({ intensity = "normal" }: { intensity?: "subtle" | "normal" }) {
  const visible = intensity === "subtle" ? FLAKES.slice(0, 16) : FLAKES;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-[1]"
    >
      {visible.map((flake, idx) => {
        const style: CSSProperties = {
          left: `${flake.left}%`,
          width: `${flake.size}px`,
          height: `${flake.size}px`,
          animationDuration: `${flake.duration}s`,
          animationDelay: `${flake.delay}s`,
          opacity: flake.opacity,
          ["--drift" as string]: `${flake.drift}px`,
        };
        return <span key={idx} className="snowflake" style={style} />;
      })}
    </div>
  );
}
