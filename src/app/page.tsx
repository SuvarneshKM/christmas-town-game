import Link from "next/link";
import { Bell, ChevronRight } from "lucide-react";
import { SnowOverlay } from "@/components/SnowOverlay";
import { LandingResumeLink } from "@/components/LandingResumeLink";

export default function Home() {
  return (
    <main className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#06080c] px-6 py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_22%,rgba(127,29,29,0.22),transparent_42%),radial-gradient(circle_at_50%_85%,rgba(15,23,42,0.88),rgba(5,7,11,0.98)_70%)]"
      />
      <div aria-hidden="true" className="film-grain pointer-events-none fixed inset-0 opacity-60" />
      <div aria-hidden="true" className="vignette-overlay pointer-events-none fixed inset-0 z-[2]" />
      <SnowOverlay intensity="subtle" />

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-red-900/50 bg-red-950/30 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.28em] text-red-200/80 backdrop-blur-sm">
          <Bell className="h-3 w-3 text-red-400" />
          <span>Christmas Eve · 11:47 PM</span>
        </div>

        <h1 className="font-serif text-5xl font-medium tracking-tight text-zinc-100 sm:text-7xl">
          Christmas Town
        </h1>
        <p className="mt-2 font-serif text-2xl italic tracking-wide text-amber-200/85 sm:text-3xl">
          The Thirteenth Bell
        </p>

        <p className="mt-6 text-sm uppercase tracking-[0.24em] text-red-200/75">
          Everyone celebrates. Nobody leaves.
        </p>

        <p className="mt-5 max-w-md text-sm leading-relaxed text-zinc-400 sm:text-base">
          Your car breaks down outside an isolated winter town repeating the
          same Christmas Eve since 1986. Explore six connected locations, earn
          fragile trust, and choose what happens before the thirteenth chime.
        </p>

        <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
          <Link
            href="/play"
            className="group inline-flex items-center justify-center gap-2.5 rounded-full border border-red-700/70 bg-red-900/80 px-8 py-3.5 text-sm font-medium tracking-[0.12em] text-zinc-50 uppercase shadow-[0_0_40px_rgba(153,27,27,0.35)] transition hover:bg-red-800 hover:shadow-[0_0_52px_rgba(185,28,28,0.5)] focus:outline-none focus:ring-2 focus:ring-red-400/60"
          >
            <span>Start Game</span>
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>

          <LandingResumeLink />
        </div>

        <p className="mt-14 text-[11px] uppercase tracking-[0.24em] text-zinc-600">
          Headphones recommended · Subtitles included
        </p>
      </div>
    </main>
  );
}
