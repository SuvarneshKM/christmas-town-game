"use client";

import type { AtmosphereId } from "@/lib/sceneforge";

const ATMOSPHERE_CLASSES: Record<AtmosphereId, string> = {
  foggy_gate:
    "bg-[radial-gradient(circle_at_50%_18%,rgba(148,163,184,0.12),transparent_42%),radial-gradient(circle_at_22%_78%,rgba(127,29,29,0.16),transparent_45%),linear-gradient(180deg,#090d14_0%,#06080d_58%,#040508_100%)]",
  radio_cabin:
    "bg-[radial-gradient(circle_at_72%_42%,rgba(217,119,6,0.20),transparent_42%),radial-gradient(circle_at_18%_28%,rgba(30,58,138,0.18),transparent_48%),linear-gradient(180deg,#0a0c12_0%,#08070a_60%,#040406_100%)]",
  frozen_square:
    "bg-[radial-gradient(circle_at_50%_12%,rgba(186,230,253,0.12),transparent_44%),radial-gradient(circle_at_50%_68%,rgba(127,29,29,0.20),transparent_52%),linear-gradient(180deg,#080c14_0%,#07090f_55%,#040507_100%)]",
  belfry_shadow:
    "bg-[radial-gradient(circle_at_50%_16%,rgba(185,28,28,0.26),transparent_46%),radial-gradient(circle_at_50%_88%,rgba(15,23,42,0.85),transparent_60%),linear-gradient(180deg,#0c0609_0%,#060609_55%,#030305_100%)]",
};

export function AtmosphereBackdrop({
  atmosphere,
  dread,
}: {
  atmosphere: AtmosphereId;
  dread: number;
}) {
  const dreadOpacity = Math.min(0.45, Math.max(0.06, dread / 220));

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <div
        className={`absolute inset-0 transition-all duration-1000 ${ATMOSPHERE_CLASSES[atmosphere]}`}
      />
      <div
        className="ambient-pulse absolute inset-0 transition-opacity duration-1000"
        style={{
          opacity: dreadOpacity,
          background:
            "radial-gradient(circle at 50% 45%, rgba(153, 27, 27, 0.25), transparent 65%)",
        }}
      />
      {atmosphere === "radio_cabin" && (
        <div className="absolute right-[10%] top-[28%] h-56 w-56 rounded-full bg-amber-500/10 blur-3xl" />
      )}
      {atmosphere === "frozen_square" && (
        <div className="absolute left-1/2 top-0 h-80 w-24 -translate-x-1/2 bg-gradient-to-b from-slate-200/8 to-transparent blur-2xl" />
      )}
      <div className="film-grain absolute inset-0 opacity-65" />
      <div className="vignette-overlay absolute inset-0" />
    </div>
  );
}
