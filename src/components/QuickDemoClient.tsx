"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Gift,
  Home,
  Mic,
  RotateCcw,
  ShieldX,
  Volume2,
  VolumeX,
} from "lucide-react";
import { OpeningAudioController } from "@/lib/audio/openingCues";
import { CHAPTER_FIVE_ASSETS } from "@/lib/audio/chapterFiveCues";
import { CHAPTER_SIX_ASSETS } from "@/lib/audio/chapterSixCues";
import { useI18n } from "@/lib/i18n";
import { LanguageSelector } from "./LanguageSelector";
import { RedManChatModal } from "./RedManChatModal";

type DemoStep =
  | "intro"
  | "bellkeeper"
  | "market"
  | "stranger"
  | "gift"
  | "accept"
  | "refuse"
  | "tower"
  | "cta";

const STEP_IMAGES: Record<DemoStep, { src: string; alt: string }> = {
  intro: { src: CHAPTER_FIVE_ASSETS.scenes.bellkeeperEmerges, alt: "The Bellkeeper stepping out with a lantern" },
  bellkeeper: { src: CHAPTER_FIVE_ASSETS.scenes.bellkeeperFacing, alt: "The Bellkeeper warning you in the church" },
  market: { src: CHAPTER_SIX_ASSETS.scenes.lightsOn, alt: "Abandoned Christmas market flickering to life" },
  stranger: { src: CHAPTER_SIX_ASSETS.scenes.redManFacing, alt: "The Man in Red smiling under the lights" },
  gift: { src: CHAPTER_SIX_ASSETS.scenes.giftOffered, alt: "A wrapped gift placed on the wooden stall" },
  accept: { src: CHAPTER_SIX_ASSETS.scenes.giftOpened, alt: "Opened gift revealing your car key" },
  refuse: { src: CHAPTER_SIX_ASSETS.scenes.redManFacing, alt: "The Man in Red amused by your refusal" },
  tower: { src: CHAPTER_SIX_ASSETS.scenes.clockTower, alt: "The Clock Tower glowing through the fog" },
  cta: { src: CHAPTER_SIX_ASSETS.scenes.clockTower, alt: "Enter Christmas Town" },
};

export function QuickDemoClient() {
  const prefersReducedMotion = useReducedMotion();
  const { tr } = useI18n();
  const [step, setStep] = useState<DemoStep>("intro");
  const [caption, setCaption] = useState<{ speaker: string; text: string; accent: string } | null>(null);
  const [muted, setMuted] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const audioRef = useRef<OpeningAudioController | null>(null);
  const genRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const ctrl = new OpeningAudioController();
    audioRef.current = ctrl;
    return () => {
      mountedRef.current = false;
      genRef.current += 1;
      ctrl.stopAll(150);
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    audioRef.current?.setSettings(
      { master: 1, dialogue: 1, sfx: 0.85, ambience: 0.65, radio: 0.75, bells: 0.85 },
      muted,
    );
  }, [muted]);

  const speak = useCallback(
    async (
      ctrl: OpeningAudioController,
      gen: number,
      speaker: string,
      text: string,
      accent: string,
      src: string,
    ) => {
      if (!mountedRef.current || genRef.current !== gen) return false;
      ctrl.setDucking(0.28);
      setCaption({ speaker, text, accent });
      await ctrl.playAndWait(src, { volume: 0.96, channel: "dialogue", fallbackTimeoutMs: 10_000 });
      ctrl.setDucking(1);
      return mountedRef.current && genRef.current === gen;
    },
    [],
  );

  const go = useCallback(
    async (next: DemoStep) => {
      const ctrl = audioRef.current;
      if (!ctrl) return;
      const gen = ++genRef.current;
      setStep(next);
      setCaption(null);

      if (next === "bellkeeper") {
        ctrl.play(CHAPTER_FIVE_ASSETS.audio.churchAmbience, { loop: true, volume: 0.25, channel: "ambience", fadeInMs: 800 });
        await speak(ctrl, gen, "Bellkeeper", "Don’t accept anything he offers you.", "#93c5fd", CHAPTER_FIVE_ASSETS.dialogue.warning);
      } else if (next === "market") {
        ctrl.stop(CHAPTER_FIVE_ASSETS.audio.churchAmbience, 900);
        ctrl.play(CHAPTER_SIX_ASSETS.audio.marketAmbience, { loop: true, volume: 0.24, channel: "ambience", fadeInMs: 900 });
        ctrl.play(CHAPTER_SIX_ASSETS.audio.electricLightFlicker, { loop: false, volume: 0.4, channel: "sfx" });
        await speak(ctrl, gen, "You", "The market was dark a second ago.", "#e2e8f0", CHAPTER_SIX_ASSETS.dialogue.arrival);
      } else if (next === "stranger") {
        const ok = await speak(ctrl, gen, "Man in Red", "You’ve been looking for me.", "#fca5a5", CHAPTER_SIX_ASSETS.dialogue.welcome);
        if (!ok) return;
        await speak(ctrl, gen, "Man in Red", "I gave a grieving father exactly what he asked for.", "#fca5a5", CHAPTER_SIX_ASSETS.dialogue.wish);
      } else if (next === "gift") {
        ctrl.play(CHAPTER_SIX_ASSETS.audio.giftPlace, { loop: false, volume: 0.45, channel: "sfx" });
        await speak(ctrl, gen, "Man in Red", "Open it. Everything you’ve forgotten is inside.", "#fca5a5", CHAPTER_SIX_ASSETS.dialogue.offer);
      } else if (next === "accept") {
        ctrl.play(CHAPTER_SIX_ASSETS.audio.giftUnwrap, { loop: false, volume: 0.46, channel: "sfx" });
        await speak(ctrl, gen, "You", "My car key? I left it in the ignition.", "#e2e8f0", CHAPTER_SIX_ASSETS.dialogue.accept);
      } else if (next === "refuse") {
        const ok = await speak(ctrl, gen, "You", "Keep it.", "#e2e8f0", CHAPTER_SIX_ASSETS.dialogue.refuse);
        if (!ok) return;
        await speak(ctrl, gen, "Man in Red", "That’s a first.", "#fca5a5", CHAPTER_SIX_ASSETS.dialogue.response);
      } else if (next === "tower") {
        ctrl.stop(CHAPTER_SIX_ASSETS.audio.marketAmbience, 1200);
        ctrl.play(CHAPTER_SIX_ASSETS.audio.distantClockBell, { loop: false, volume: 0.42, channel: "sfx" });
        await speak(ctrl, gen, "Man in Red", "Go on, then. Ask him what happened.", "#fca5a5", CHAPTER_SIX_ASSETS.dialogue.tower);
      } else if (next === "cta") {
        setCaption(null);
      }
    },
    [speak],
  );

  const img = STEP_IMAGES[step];

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#05070c] text-zinc-100">
      <AnimatePresence mode="wait">
        <motion.img
          key={step}
          src={img.src}
          alt={img.alt}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0 h-full w-full object-cover object-center select-none"
          draggable={false}
        />
      </AnimatePresence>

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_36%,rgba(0,0,0,0.8)_100%)]" />

      {/* Minimal top bar — Exit anytime & mute */}
      <header className="relative z-30 flex items-center justify-between px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-zinc-700/80 bg-black/70 px-3.5 py-1.5 text-xs text-zinc-200 backdrop-blur-md hover:border-amber-300"
        >
          <Home className="h-3.5 w-3.5" />
          Exit Demo
        </Link>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-amber-500/40 bg-black/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-amber-200 backdrop-blur-md">
            Quick Demo · No Save Impact
          </span>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute demo audio" : "Mute demo audio"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-700/80 bg-black/70 text-zinc-200 backdrop-blur-md hover:border-amber-300"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Main Demo Stage */}
      <main className="relative z-20 flex flex-1 flex-col items-center justify-center px-6 text-center">
        {step === "intro" && (
          <div className="max-w-md space-y-5 rounded-2xl border border-amber-200/20 bg-black/75 p-7 backdrop-blur-md">
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#d4af6a]">
              60–90 Second Preview
            </p>
            <h1 className="font-serif text-3xl uppercase tracking-[0.16em] text-zinc-50">
              The Thirteenth Bell
            </h1>
            <p className="text-sm text-zinc-300">
              A brief voice-first glimpse of Christmas Town powered by Sarvam AI Bulbul v4 Pro.
              Your main save and endings will not be affected.
            </p>
            <button
              type="button"
              onClick={() => void go("bellkeeper")}
              className="min-h-[44px] rounded-full border border-[#d4af6a]/80 bg-[#1f170c]/90 px-7 py-2.5 font-serif text-xs uppercase tracking-[0.24em] text-[#f3dfb0] hover:border-[#f3dfb0]"
            >
              Begin Preview
            </button>
          </div>
        )}

        {step === "bellkeeper" && (
          <DemoBtn label={tr("Enter the Christmas Market")} onClick={() => void go("market")} />
        )}
        {step === "market" && (
          <DemoBtn label={tr("Approach the Man in Red")} onClick={() => void go("stranger")} />
        )}
        {step === "stranger" && (
          <div className="flex flex-wrap justify-center gap-3">
            <DemoBtn label={tr("Look at his hands")} onClick={() => void go("gift")} />
            <button
              type="button"
              onClick={() => setChatOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-red-500/80 bg-black/80 px-5 py-2.5 text-xs font-medium text-red-100 backdrop-blur-md hover:bg-red-950/75"
            >
              <Mic className="h-4 w-4 text-red-300" />
              {tr("Speak to him")}
            </button>
          </div>
        )}
        {step === "gift" && (
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => void go("accept")}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-red-500/80 bg-black/80 px-5 py-2.5 text-xs font-medium text-zinc-50 backdrop-blur-md hover:bg-red-950/75"
            >
              <Gift className="h-4 w-4 text-amber-300" />
              {tr("Open the Gift")}
            </button>
            <button
              type="button"
              onClick={() => void go("refuse")}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-emerald-500/80 bg-black/80 px-5 py-2.5 text-xs font-medium text-zinc-50 backdrop-blur-md hover:bg-emerald-950/75"
            >
              <ShieldX className="h-4 w-4 text-emerald-300" />
              {tr("Refuse the gift")}
            </button>
          </div>
        )}
        {(step === "accept" || step === "refuse") && (
          <DemoBtn label={tr("Look toward the Clock Tower")} onClick={() => void go("tower")} />
        )}
        {step === "tower" && (
          <DemoBtn label={tr("Continue")} onClick={() => void go("cta")} />
        )}

        {step === "cta" && (
          <div className="max-w-md space-y-5 rounded-2xl border border-[#d4af6a]/40 bg-black/85 p-8 backdrop-blur-xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#d4af6a]">
              Seven Chapters · Three Endings
            </p>
            <h2 className="font-serif text-3xl uppercase tracking-[0.14em] text-zinc-50">
              Some Christmas Nights Never End
            </h2>
            <p className="text-xs leading-relaxed text-zinc-300">
              Uncover the forgotten letter, align the belfry gears, and decide what happens before midnight.
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              <Link
                href="/play"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-red-700 bg-red-900/85 px-6 py-2.5 font-serif text-xs uppercase tracking-[0.22em] text-zinc-50 hover:bg-red-800"
              >
                Play Full Game
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => void go("bellkeeper")}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900/80 px-5 py-2.5 text-xs text-zinc-200 hover:border-amber-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay Demo
              </button>
            </div>
            <p className="pt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              Powered by Sarvam AI · Bulbul v4 Pro
            </p>
          </div>
        )}
      </main>

      {/* Minimal Subtitle */}
      <div className="fixed left-4 top-4 z-30">
        <LanguageSelector compact />
      </div>
      {caption && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-30 flex justify-center px-4">
          <div className="max-w-lg rounded-2xl border border-zinc-800/80 bg-black/80 px-5 py-2.5 text-center shadow-2xl backdrop-blur-md">
            <p className="text-[10px] uppercase tracking-[0.2em]" style={{ color: caption.accent }}>
              {tr(caption.speaker)}
            </p>
            <p className="mt-0.5 text-xs text-zinc-100 sm:text-sm">{tr(caption.text)}</p>
          </div>
        </div>
      )}

      <RedManChatModal
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        audioMuted={muted}
        inDemo
      />
    </div>
  );
}

function DemoBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-amber-400/75 bg-black/78 px-6 py-2.5 text-xs font-medium text-amber-50 shadow-2xl backdrop-blur-md transition hover:scale-105 hover:border-amber-200 hover:bg-amber-950/65"
    >
      <span>{label}</span>
      <ArrowUpRight className="h-4 w-4 text-amber-300" />
    </button>
  );
}
