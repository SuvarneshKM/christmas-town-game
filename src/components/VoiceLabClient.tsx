"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  Mic,
  Play,
  Radio,
  RefreshCw,
  Save,
  Sparkles,
} from "lucide-react";
import {
  BULBUL_V4_PRO_EMOTION_TAGS,
  BULBUL_V4_PRO_ENGLISH_SPEAKERS,
  BULBUL_V4_PRO_NONVERBAL_TAGS,
} from "@/lib/sarvam/client";
import { VOICE_SCRIPTS, type VoiceScriptLine } from "@/data/voiceScripts";

interface CandidateTake {
  id: string;
  cacheKey: string;
  cached: boolean;
  audioDataUrl: string;
  speaker: string;
  text: string;
  pace: number;
  pitch: number;
  loudness: number;
  latencyMs: number;
  requestId: string | null;
  warnings: string[];
  error?: string;
}

export interface CastingAuditionEntry {
  id: string;
  group: "comparison" | "emotional_takes";
  character: "player" | "radio" | "woman";
  roleLabel: string;
  speaker: string;
  takeLabel: string;
  text: string;
  pace: number;
  pitch: number;
  loudness: number;
  publicUrl: string;
  requestId: string | null;
  warnings: string[];
  latencyMs: number;
  bytes: number;
}

export function VoiceLabClient({
  initialApprovedIds,
  castingAuditions = [],
}: {
  initialApprovedIds: string[];
  castingAuditions?: CastingAuditionEntry[];
}) {
  const [selectedId, setSelectedId] = useState<string>(VOICE_SCRIPTS[0].id);
  const selectedLine: VoiceScriptLine =
    VOICE_SCRIPTS.find((l) => l.id === selectedId) ?? VOICE_SCRIPTS[0];

  const [text, setText] = useState(selectedLine.rewrittenText);
  const [speaker, setSpeaker] = useState(selectedLine.defaultSpeaker);
  const [pace, setPace] = useState(selectedLine.defaultPace);
  const [pitch, setPitch] = useState(selectedLine.defaultPitch);
  const [loudness, setLoudness] = useState(selectedLine.defaultLoudness);

  const [takesByLine, setTakesByLine] = useState<Record<string, CandidateTake[]>>({});
  const [approvedIds, setApprovedIds] = useState<Set<string>>(
    () => new Set(initialApprovedIds),
  );
  const [busy, setBusy] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [liveAudioBust, setLiveAudioBust] = useState<number>(0);
  const [radioPreview, setRadioPreview] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  function selectLine(line: VoiceScriptLine) {
    setSelectedId(line.id);
    setText(line.rewrittenText);
    setSpeaker(line.defaultSpeaker);
    setPace(line.defaultPace);
    setPitch(line.defaultPitch);
    setLoudness(line.defaultLoudness);
    setErrorMsg(null);
    setStatusMsg(null);
  }

  function insertTag(tag: string) {
    const el = textareaRef.current;
    if (!el) {
      setText((prev) => `${tag}${prev}`);
      return;
    }
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const next = text.slice(0, start) + `${tag}` + text.slice(end);
    setText(next);
    window.setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + tag.length, start + tag.length);
    }, 0);
  }

  async function requestTake(params: {
    speaker: string;
    pace: number;
    pitch: number;
    loudness: number;
    text: string;
  }): Promise<CandidateTake> {
    const res = await fetch("/api/dev/voice/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lineId: selectedLine.id,
        text: params.text,
        speaker: params.speaker,
        pace: params.pace,
        pitch: params.pitch,
        loudness: params.loudness,
      }),
    });

    const data = (await res.json()) as {
      error?: string;
      cacheKey?: string;
      cached?: boolean;
      audioBase64?: string;
      mimeType?: string;
      latencyMs?: number;
      requestId?: string | null;
      warnings?: string[];
    };

    if (!res.ok || !data.audioBase64 || !data.cacheKey) {
      throw new Error(data.error ?? `Generation failed (${res.status})`);
    }

    return {
      id: `${data.cacheKey}-${Math.random().toString(36).slice(2, 6)}`,
      cacheKey: data.cacheKey,
      cached: Boolean(data.cached),
      audioDataUrl: `data:${data.mimeType ?? "audio/wav"};base64,${data.audioBase64}`,
      speaker: params.speaker,
      text: params.text,
      pace: params.pace,
      pitch: params.pitch,
      loudness: params.loudness,
      latencyMs: data.latencyMs ?? 0,
      requestId: data.requestId ?? null,
      warnings: Array.isArray(data.warnings) ? data.warnings : [],
    };
  }

  async function handleGenerateSingle() {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const take = await requestTake({ speaker, pace, pitch, loudness, text });
      setTakesByLine((prev) => ({
        ...prev,
        [selectedLine.id]: [take, ...(prev[selectedLine.id] ?? [])],
      }));
      setStatusMsg(
        take.cached
          ? "Loaded cached take (0ms API cost)."
          : `Generated live take in ${take.latencyMs}ms.`,
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to generate take.");
    } finally {
      setBusy(false);
    }
  }

  async function handleGenerateThreeTakes() {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg("Generating 3 alternative performances...");

    const candidates = [
      { speaker, pace, pitch, loudness, text },
      {
        speaker: selectedLine.altSpeakers[0] ?? speaker,
        pace: Math.max(0.7, Number((pace - 0.05).toFixed(2))),
        pitch: Math.max(-0.25, Number((pitch - 0.03).toFixed(2))),
        loudness,
        text,
      },
      {
        speaker: selectedLine.altSpeakers[1] ?? speaker,
        pace: Math.min(1.25, Number((pace + 0.04).toFixed(2))),
        pitch: Math.min(0.25, Number((pitch + 0.03).toFixed(2))),
        loudness,
        text,
      },
    ];

    const created: CandidateTake[] = [];
    const errors: string[] = [];

    for (const c of candidates) {
      try {
        created.push(await requestTake(c));
      } catch (err) {
        errors.push(err instanceof Error ? err.message : "Take failed");
      }
    }

    if (created.length > 0) {
      setTakesByLine((prev) => ({
        ...prev,
        [selectedLine.id]: [...created, ...(prev[selectedLine.id] ?? [])],
      }));
      setStatusMsg(
        `Ready: ${created.length}/3 takes generated.${errors.length ? ` (${errors.length} failed)` : ""}`,
      );
    }
    if (errors.length > 0 && created.length === 0) {
      setErrorMsg(errors[0]);
      setStatusMsg(null);
    }
    setBusy(false);
  }

  async function handleApproveTake(take: CandidateTake) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/dev/voice/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lineId: selectedLine.id,
          targetPath: selectedLine.targetPath,
          cacheKey: take.cacheKey,
          speaker: take.speaker,
          text: take.text,
          pace: take.pace,
          pitch: take.pitch,
          loudness: take.loudness,
        }),
      });
      const data = (await res.json()) as { error?: string; ok?: boolean };
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? "Could not approve take.");
      }
      setApprovedIds((prev) => new Set(prev).add(selectedLine.id));
      setLiveAudioBust((n) => n + 1);
      setStatusMsg(`Approved & saved clean WAV to ${selectedLine.targetPath}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Approval failed.");
    } finally {
      setBusy(false);
    }
  }

  function playWithOptionalRadioFilter(audioUrl: string) {
    if (!radioPreview) {
      const a = new Audio(audioUrl);
      void a.play().catch(() => {});
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    void (async () => {
      try {
        const ctx = new AudioCtx();
        const res = await fetch(audioUrl);
        const arr = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arr);
        const src = ctx.createBufferSource();
        src.buffer = decoded;
        const hp = ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.value = 340;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = 1480;
        bp.Q.value = 0.85;
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 3100;
        src.connect(hp);
        hp.connect(bp);
        bp.connect(lp);
        lp.connect(ctx.destination);
        src.onended = () => void ctx.close().catch(() => {});
        src.start();
      } catch {
        setErrorMsg("Radio preview failed to decode audio.");
      }
    })();
  }

  const currentTakes = takesByLine[selectedLine.id] ?? [];

  return (
    <div className="min-h-dvh bg-[#07090e] px-5 py-6 text-zinc-100">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-amber-400">
              <Mic className="h-3.5 w-3.5" />
              <span>Dev Only · Bulbul v4 Pro · Clean Masters</span>
            </div>
            <h1 className="font-serif text-3xl text-zinc-50">
              Voice Director&apos;s Lab
            </h1>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <Link
              href="/dev"
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-200 hover:border-amber-500"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Dev Console
            </Link>
            <Link
              href="/play"
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-200 hover:border-amber-500"
            >
              Open /play
            </Link>
          </div>
        </header>

        {/* Casting Comparison Auditions (primary vs alternative + 3 emotional takes) */}
        {castingAuditions.length > 0 && (
          <section className="rounded-xl border border-amber-800/50 bg-[#0b0d14]/90 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-amber-400">
                  Isolated Auditions · Production Audio Untouched
                </p>
                <h2 className="font-serif text-2xl text-zinc-50">
                  Casting Comparisons &amp; Key Emotional Takes
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setRadioPreview((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition ${
                  radioPreview
                    ? "border-amber-500 bg-amber-950/40 text-amber-100"
                    : "border-zinc-700 bg-zinc-900 text-zinc-300"
                }`}
              >
                <Radio className="h-3.5 w-3.5" />
                Radio Preview: {radioPreview ? "ON" : "OFF"}
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Primary vs. Alternative Speakers (Identical Dialogue)
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {castingAuditions
                  .filter((a) => a.group === "comparison")
                  .map((a) => (
                    <div
                      key={a.id}
                      className="rounded-lg border border-zinc-800 bg-zinc-950/75 p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-amber-200">
                          {a.roleLabel}
                        </span>
                        <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[9px] text-zinc-400">
                          {a.speaker}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-300">{a.text}</p>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => playWithOptionalRadioFilter(a.publicUrl)}
                          className="inline-flex items-center gap-1 rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[11px] text-zinc-100 hover:border-amber-500"
                        >
                          <Play className="h-3 w-3 text-amber-400" />
                          Play {radioPreview ? "(Radio)" : "(Clean)"}
                        </button>
                        <span className="font-mono text-[9px] text-zinc-500">
                          pace={a.pace} pitch={a.pitch}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                3 Alternative Takes — Key Emotional Lines
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {castingAuditions
                  .filter((a) => a.group === "emotional_takes")
                  .map((a) => (
                    <div
                      key={a.id}
                      className="rounded-lg border border-zinc-800/80 bg-zinc-900/50 p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-zinc-200">
                          {a.roleLabel}
                        </span>
                        <span className="font-mono text-[9px] text-amber-300">
                          {a.takeLabel}
                        </span>
                      </div>
                      <p className="font-mono text-[9px] text-zinc-500">
                        {a.speaker} · pace={a.pace} pitch={a.pitch}
                      </p>
                      <p className="text-[11px] text-zinc-300">{a.text}</p>
                      <button
                        type="button"
                        onClick={() => playWithOptionalRadioFilter(a.publicUrl)}
                        className="inline-flex items-center gap-1 rounded border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-[11px] text-zinc-100 hover:border-amber-500"
                      >
                        <Play className="h-3 w-3 text-amber-400" />
                        Play {radioPreview ? "(Radio)" : "(Clean)"}
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </section>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Line selector sidebar */}
          <aside className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 lg:col-span-4 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Chapter 1 &amp; 2 Dialogue ({VOICE_SCRIPTS.length})
            </h2>
            <div className="max-h-[680px] space-y-1.5 overflow-y-auto pr-1">
              {VOICE_SCRIPTS.map((line) => {
                const active = line.id === selectedLine.id;
                const approved = approvedIds.has(line.id);
                return (
                  <button
                    key={line.id}
                    type="button"
                    onClick={() => selectLine(line)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition ${
                      active
                        ? "border-amber-500 bg-amber-950/35 text-amber-100"
                        : "border-zinc-800/80 bg-zinc-900/40 text-zinc-300 hover:border-zinc-700"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{line.label}</p>
                      <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                        Ch {line.chapter} · {line.role}
                      </p>
                    </div>
                    {approved && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main directing studio */}
          <section className="space-y-4 lg:col-span-8">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl text-zinc-50">
                    {selectedLine.label}
                  </h2>
                  <p className="mt-0.5 text-xs text-amber-200/80">
                    Direction: {selectedLine.direction}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-zinc-500">
                    Target: {selectedLine.targetPath}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setRadioPreview((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition ${
                    radioPreview
                      ? "border-amber-500 bg-amber-950/40 text-amber-100"
                      : "border-zinc-700 bg-zinc-900 text-zinc-300"
                  }`}
                >
                  <Radio className="h-3.5 w-3.5" />
                  Radio Preview: {radioPreview ? "ON" : "OFF"}
                </button>
              </div>

              {/* Current live game recording */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-zinc-400">
                    Current Game Recording (unchanged until approved)
                  </p>
                  <p className="font-mono text-[10px] text-zinc-500">
                    {selectedLine.publicUrl}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    playWithOptionalRadioFilter(
                      `${selectedLine.publicUrl}?v=${liveAudioBust}`,
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-200 hover:border-amber-500"
                >
                  <Play className="h-3 w-3 text-amber-400" />
                  Audition Current
                </button>
              </div>

              {/* Script editor */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="voice-script-editor"
                    className="text-xs font-medium text-zinc-300"
                  >
                    Dialogue Script
                  </label>
                  <div className="flex gap-2 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setText(selectedLine.rewrittenText)}
                      className="text-amber-300 hover:underline"
                    >
                      Use Suggested Rewrite
                    </button>
                    <button
                      type="button"
                      onClick={() => setText(selectedLine.originalText)}
                      className="text-zinc-400 hover:underline"
                    >
                      Use Original
                    </button>
                  </div>
                </div>
                <textarea
                  ref={textareaRef}
                  id="voice-script-editor"
                  rows={3}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] uppercase tracking-wider text-zinc-500 mr-1">
                    Emotions:
                  </span>
                  {BULBUL_V4_PRO_EMOTION_TAGS.map((item) => (
                    <button
                      key={item.tag}
                      type="button"
                      onClick={() => insertTag(item.tag)}
                      className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 font-mono text-[10px] text-amber-200 hover:border-amber-500"
                    >
                      {item.tag}
                    </button>
                  ))}
                  <span className="text-[10px] uppercase tracking-wider text-zinc-500 ml-2 mr-1">
                    Non-verbal:
                  </span>
                  {BULBUL_V4_PRO_NONVERBAL_TAGS.map((item) => (
                    <button
                      key={item.tag}
                      type="button"
                      onClick={() => insertTag(item.tag)}
                      className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 font-mono text-[10px] text-sky-200 hover:border-sky-400"
                    >
                      {item.tag}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => insertTag("<pause>")}
                    className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 font-mono text-[10px] text-zinc-300 hover:border-zinc-500"
                  >
                    &lt;pause&gt;
                  </button>
                </div>
              </div>

              {/* Speaker & voice sliders */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label htmlFor="voice-speaker" className="text-xs text-zinc-300">
                    Verified Speaker (bulbul:v4-pro)
                  </label>
                  <select
                    id="voice-speaker"
                    value={speaker}
                    onChange={(e) => setSpeaker(e.target.value)}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-100"
                  >
                    {BULBUL_V4_PRO_ENGLISH_SPEAKERS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label} — {s.style}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  <div>
                    <label className="block text-zinc-400">
                      Pace ({pace.toFixed(2)})
                    </label>
                    <input
                      type="range"
                      min={0.7}
                      max={1.25}
                      step={0.01}
                      value={pace}
                      onChange={(e) => setPace(Number(e.target.value))}
                      className="mt-1 w-full accent-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400">
                      Pitch ({pitch.toFixed(2)})
                    </label>
                    <input
                      type="range"
                      min={-0.25}
                      max={0.25}
                      step={0.01}
                      value={pitch}
                      onChange={(e) => setPitch(Number(e.target.value))}
                      className="mt-1 w-full accent-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400">
                      Loud ({loudness.toFixed(2)})
                    </label>
                    <input
                      type="range"
                      min={0.7}
                      max={1.4}
                      step={0.02}
                      value={loudness}
                      onChange={(e) => setLoudness(Number(e.target.value))}
                      className="mt-1 w-full accent-amber-500"
                    />
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleGenerateSingle()}
                  className="inline-flex items-center gap-2 rounded-lg border border-amber-600/70 bg-amber-950/45 px-4 py-2 text-xs font-medium text-amber-100 hover:bg-amber-900/50 disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
                  Generate Take
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleGenerateThreeTakes()}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-700/70 bg-red-950/45 px-4 py-2 text-xs font-medium text-red-100 hover:bg-red-900/50 disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Generate 3 Alternative Takes
                </button>
              </div>

              {statusMsg && (
                <p className="rounded-lg border border-emerald-800/60 bg-emerald-950/30 px-3 py-2 text-xs text-emerald-200">
                  {statusMsg}
                </p>
              )}
              {errorMsg && (
                <p className="inline-flex w-full items-center gap-2 rounded-lg border border-red-800/60 bg-red-950/35 px-3 py-2 text-xs text-red-200">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  {errorMsg}
                </p>
              )}
            </div>

            {/* Candidate Takes Comparison */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-5 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Candidate Takes ({currentTakes.length})
              </h3>
              {currentTakes.length === 0 ? (
                <p className="text-xs text-zinc-500">
                  No candidate takes generated for this line yet. Click &ldquo;Generate 3 Alternative Takes&rdquo; to compare speakers and pacing side-by-side.
                </p>
              ) : (
                <div className="space-y-3">
                  {currentTakes.map((take, idx) => (
                    <div
                      key={take.id}
                      className="rounded-lg border border-zinc-800 bg-zinc-900/55 p-3.5 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-amber-300">
                            Take {currentTakes.length - idx}
                          </span>
                          <span className="font-mono text-zinc-200">
                            {take.speaker}
                          </span>
                          <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                            {take.cached ? "CACHED" : `${take.latencyMs}ms`}
                          </span>
                        </div>
                        <span className="font-mono text-[10px] text-zinc-500">
                          pace={take.pace} pitch={take.pitch} loud={take.loudness}
                        </span>
                      </div>

                      {take.warnings.length > 0 && (
                        <p className="text-[11px] text-amber-300">
                          Warnings: {take.warnings.join(" · ")}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            playWithOptionalRadioFilter(take.audioDataUrl)
                          }
                          className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 hover:border-amber-500"
                        >
                          <Play className="h-3 w-3 text-amber-400" />
                          Play {radioPreview ? "(Radio)" : "(Clean)"}
                        </button>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleApproveTake(take)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-emerald-700/70 bg-emerald-950/40 px-3 py-1.5 text-xs text-emerald-100 hover:bg-emerald-900/50 disabled:opacity-50"
                        >
                          <Save className="h-3 w-3" />
                          Approve &amp; Save to Game Path
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
