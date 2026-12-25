"use client";

import { useState } from "react";
import type { AtmosphereId } from "@/lib/sceneforge";

const ATMOSPHERE_CLASSES: Record<AtmosphereId, string> = {
  foggy_gate:
    "bg-[radial-gradient(circle_at_50%_18%,rgba(148,163,184,0.14),transparent_42%),radial-gradient(circle_at_22%_78%,rgba(127,29,29,0.16),transparent_45%),linear-gradient(180deg,#090d14_0%,#06080d_58%,#040508_100%)]",
  radio_cabin:
    "bg-[radial-gradient(circle_at_72%_42%,rgba(217,119,6,0.22),transparent_42%),radial-gradient(circle_at_18%_28%,rgba(30,58,138,0.18),transparent_48%),linear-gradient(180deg,#0a0c12_0%,#08070a_60%,#040406_100%)]",
  frozen_square:
    "bg-[radial-gradient(circle_at_50%_12%,rgba(186,230,253,0.14),transparent_44%),radial-gradient(circle_at_50%_68%,rgba(127,29,29,0.20),transparent_52%),linear-gradient(180deg,#080c14_0%,#07090f_55%,#040507_100%)]",
  belfry_shadow:
    "bg-[radial-gradient(circle_at_50%_16%,rgba(185,28,28,0.28),transparent_46%),radial-gradient(circle_at_50%_88%,rgba(15,23,42,0.88),transparent_60%),linear-gradient(180deg,#0c0609_0%,#060609_55%,#030305_100%)]",
  toy_shop:
    "bg-[radial-gradient(circle_at_30%_32%,rgba(217,119,6,0.22),transparent_44%),radial-gradient(circle_at_78%_70%,rgba(69,26,3,0.34),transparent_50%),linear-gradient(180deg,#110c09_0%,#090707_60%,#050405_100%)]",
  church_nave:
    "bg-[radial-gradient(circle_at_50%_18%,rgba(96,165,250,0.14),transparent_42%),radial-gradient(circle_at_50%_72%,rgba(245,158,11,0.12),transparent_44%),linear-gradient(180deg,#080c16_0%,#06080f_60%,#030407_100%)]",
  post_office:
    "bg-[radial-gradient(circle_at_68%_28%,rgba(167,139,250,0.16),transparent_42%),radial-gradient(circle_at_24%_70%,rgba(217,119,6,0.14),transparent_48%),linear-gradient(180deg,#0b0a12_0%,#07070c_60%,#040407_100%)]",
  santas_parlor:
    "bg-[radial-gradient(circle_at_50%_68%,rgba(220,38,38,0.22),transparent_46%),radial-gradient(circle_at_50%_24%,rgba(217,119,6,0.16),transparent_45%),linear-gradient(180deg,#120708_0%,#090607_60%,#040304_100%)]",
};

function GateSilhouette() {
  return (
    <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" className="h-full w-full opacity-[0.22]" aria-hidden="true">
      <g fill="#030407" stroke="#1e293b" strokeWidth="1.5">
        <rect x="260" y="210" width="26" height="490" />
        <rect x="914" y="210" width="26" height="490" />
        <path d="M273 220 C360 70, 840 70, 927 220" fill="none" strokeWidth="14" stroke="#04060b" />
        <path d="M273 220 C360 70, 840 70, 927 220" fill="none" strokeWidth="1.5" stroke="#334155" />
        {Array.from({ length: 13 }).map((_, idx) => {
          const x = 320 + idx * 46;
          return <line key={idx} x1={x} y1="240" x2={x} y2="700" stroke="#0b1019" strokeWidth="7" />;
        })}
        <path d="M0 640 Q220 600 420 645 T920 632 T1200 650 L1200 700 L0 700 Z" />
      </g>
    </svg>
  );
}

function RadioCabinSilhouette() {
  return (
    <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className="h-full w-full opacity-[0.28]" aria-hidden="true">
      <g stroke="#1e293b" strokeWidth="2" fill="none">
        <rect x="90" y="80" width="1020" height="460" rx="8" stroke="#0f172a" strokeWidth="18" />
        <line x1="430" y1="80" x2="430" y2="540" stroke="#0f172a" strokeWidth="12" />
        <line x1="770" y1="80" x2="770" y2="540" stroke="#0f172a" strokeWidth="12" />
      </g>
      <rect x="0" y="540" width="1200" height="160" fill="#050609" />
      <rect x="795" y="455" width="245" height="90" rx="8" fill="#090a0e" stroke="#451a03" strokeWidth="2" />
      <circle cx="845" cy="500" r="18" fill="#78350f" opacity="0.6" />
      <rect x="888" y="482" width="128" height="28" rx="4" fill="#d97706" opacity="0.45" className="flicker-light" />
    </svg>
  );
}

function BelfrySilhouette({ menacing = false }: { menacing?: boolean }) {
  return (
    <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" className={`h-full w-full ${menacing ? "opacity-[0.34]" : "opacity-[0.24]"}`} aria-hidden="true">
      <g fill="#030407">
        <polygon points="600,32 518,185 682,185" />
        <rect x="536" y="185" width="128" height="150" />
        <path d="M565 205 L635 205 L635 300 L565 300 Z" fill={menacing ? "#2d0b0e" : "#0b111d"} />
        <path d="M582 232 Q600 205 618 232 L624 274 L576 274 Z" fill="#040507" />
        <rect x="516" y="335" width="168" height="365" />
        <path d="M0 620 L180 570 L280 590 L380 520 L516 565 L516 700 L0 700 Z" />
        <path d="M684 565 L820 518 L920 585 L1035 552 L1200 618 L1200 700 L684 700 Z" />
      </g>
    </svg>
  );
}

function InteriorArchSilhouette() {
  return (
    <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" className="h-full w-full opacity-[0.24]" aria-hidden="true">
      <g fill="none" stroke="#1f2937" strokeWidth="14">
        <path d="M180 700 L180 280 Q600 30 1020 280 L1020 700" />
        <line x1="180" y1="520" x2="1020" y2="520" strokeWidth="8" opacity="0.6" />
      </g>
      <rect x="0" y="590" width="1200" height="110" fill="#040508" />
    </svg>
  );
}

export function AtmosphereBackdrop({
  atmosphere,
  dread,
  inSilenceBeat = false,
  imageSrc,
}: {
  atmosphere: AtmosphereId;
  dread: number;
  inSilenceBeat?: boolean;
  imageSrc?: string;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const dreadOpacity = Math.min(0.48, Math.max(0.06, dread / 210));

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className={`absolute inset-0 transition-all duration-1000 ${ATMOSPHERE_CLASSES[atmosphere]}`} />

      {imageSrc && !imageFailed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageSrc}
          alt=""
          onError={() => setImageFailed(true)}
          className="absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-luminosity transition-opacity duration-1000"
        />
      )}

      <div className="absolute inset-0 transition-opacity duration-1000">
        {atmosphere === "foggy_gate" && <GateSilhouette />}
        {atmosphere === "radio_cabin" && <RadioCabinSilhouette />}
        {atmosphere === "frozen_square" && <BelfrySilhouette />}
        {atmosphere === "belfry_shadow" && <BelfrySilhouette menacing />}
        {(atmosphere === "toy_shop" ||
          atmosphere === "church_nave" ||
          atmosphere === "post_office" ||
          atmosphere === "santas_parlor") && <InteriorArchSilhouette />}
      </div>

      {atmosphere === "foggy_gate" && (
        <div className="flicker-light absolute left-[24%] top-[28%] h-44 w-44 rounded-full bg-slate-200/8 blur-3xl" />
      )}
      {atmosphere === "radio_cabin" && (
        <div className="flicker-light absolute right-[10%] top-[34%] h-64 w-64 rounded-full bg-amber-500/14 blur-3xl" />
      )}
      {atmosphere === "toy_shop" && (
        <div className="flicker-light absolute left-[28%] top-[30%] h-56 w-56 rounded-full bg-amber-400/14 blur-3xl" />
      )}
      {atmosphere === "church_nave" && (
        <div className="flicker-light absolute left-1/2 top-[12%] h-72 w-48 -translate-x-1/2 rounded-full bg-sky-300/10 blur-3xl" />
      )}
      {atmosphere === "santas_parlor" && (
        <div className="flicker-light absolute bottom-[12%] left-1/2 h-56 w-72 -translate-x-1/2 rounded-full bg-red-600/14 blur-3xl" />
      )}

      <div className="fog-layer-a absolute -inset-x-[15%] bottom-[-12%] h-[52vh] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(148,163,184,0.11),transparent_68%)] blur-2xl" />
      <div className="fog-layer-b absolute -inset-x-[18%] bottom-[4%] h-[40vh] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(100,116,139,0.08),transparent_66%)] blur-3xl" />

      <div
        className="ambient-pulse absolute inset-0 transition-opacity duration-1000"
        style={{
          opacity: inSilenceBeat ? dreadOpacity * 0.45 : dreadOpacity,
          background:
            "radial-gradient(circle at 50% 44%, rgba(153, 27, 27, 0.28), transparent 64%)",
        }}
      />

      <div className="film-grain absolute -inset-2 opacity-60" />
      <div className="vignette-overlay absolute inset-0" />
      <div className="letterbox-bar absolute inset-x-0 top-0 h-20" />
      <div className="letterbox-bar-bottom absolute inset-x-0 bottom-0 h-24" />
    </div>
  );
}
