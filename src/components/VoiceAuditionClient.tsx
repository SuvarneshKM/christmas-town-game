"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  CHARACTER_DIRECTIONS,
  SUPPORTED_EXPRESSION_TAGS,
  VERIFIED_AUDITION_SPEAKERS,
  type AuditionLineEntry,
} from "@/data/voiceAuditionCatalog";

interface GeneratedSample {
  cacheKey: string;
  audioUrl: string;
  speaker: string;
  text: string;
  pace: number;
  pitch: number;
  loudness: number;
  cached: boolean;
  latencyMs: number;
  warnings: string[];
}

export function VoiceAuditionClient({ lines }: { lines: AuditionLineEntry[] }) {
  const [selectedCharacter, setSelectedCharacter] = useState<string>("all");
  const [selectedChapter, setSelectedChapter] = useState<string>("all");
  const [selectedLineId, setSelectedLineId] = useState<string>(lines[0]?.id ?? "");
  const [speaker, setSpeaker] = useState<string>(
    lines[0]?.currentSpeaker ?? "dev_en_conversational",
  );
  const [draftText, setDraftText] = useState<string>(lines[0]?.text ?? "");
  const [pace, setPace] = useState(0.95);
  const [pitch, setPitch] = useState(0);
  const [loudness, setLoudness] = useState(1.0);
  const [withAmbience, setWithAmbience] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [approving, setApproving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sample, setSample] = useState<GeneratedSample | null>(null);
  const [playingMode, setPlayingMode] = useState<"none" | "original" | "sample" | "ab">("none");

  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const ambienceRef = useRef<HTMLAudioElement | null>(null);

  const characters = useMemo(
    () => Array.from(new Set(lines.map((l) => l.character))).sort(),
    [lines],
  );

  const filteredLines = useMemo(
    () =>
      lines.filter((l) => {
        if (selectedCharacter !== "all" && l.character !== selectedCharacter) return false;
        if (selectedChapter !== "all" && String(l.chapter) !== selectedChapter) return false;
        return true;
      }),
    [lines, selectedCharacter, selectedChapter],
  );

  const activeLine =
    filteredLines.find((l) => l.id === selectedLineId) ?? filteredLines[0] ?? lines[0];

  useEffect(() => {
    return () => {
      voiceAudioRef.current?.pause();
      ambienceRef.current?.pause();
      if (sample?.audioUrl) URL.revokeObjectURL(sample.audioUrl);
    };
  }, [sample?.audioUrl]);

  function stopPlayback() {
    voiceAudioRef.current?.pause();
    voiceAudioRef.current = null;
    ambienceRef.current?.pause();
    ambienceRef.current = null;
    setPlayingMode("none");
  }

  function startAmbienceIfEnabled() {
    if (!withAmbience || !activeLine) return;
    const amb = new Audio(activeLine.ambienceUrl);
    amb.loop = true;
    amb.volume = 0.22;
    ambienceRef.current = amb;
    void amb.play().catch(() => {});
  }

  function playUrl(url: string, mode: "original" | "sample", onEnded?: () => void) {
    stopPlayback();
    startAmbienceIfEnabled();
    const audio = new Audio(url);
    voiceAudioRef.current = audio;
    setPlayingMode(mode);
    audio.onended = () => {
      if (onEnded) {
        onEnded();
      } else {
        stopPlayback();
      }
    };
    audio.onerror = () => {
      setErrorMsg(`Could not load audio: ${url}`);
      stopPlayback();
    };
    void audio.play().catch(() => {
      setErrorMsg("Audio playback blocked by browser.");
      stopPlayback();
    });
  }

  function handleSelectLine(line: AuditionLineEntry) {
    stopPlayback();
    setSelectedLineId(line.id);
    setSpeaker(line.currentSpeaker);
    setDraftText(line.text);
    setPace(0.95);
    setPitch(0);
    setLoudness(1.0);
    setSample(null);
    setStatusMsg(null);
    setErrorMsg(null);
  }

  function handlePlayAB() {
    if (!activeLine || !sample) return;
    playUrl(activeLine.publicUrl, "original", () => {
      setPlayingMode("ab");
      window.setTimeout(() => {
        playUrl(sample.audioUrl, "sample");
      }, 350);
    });
  }

  async function handleGenerateSample() {
    if (!activeLine || !draftText.trim()) return;
    setGenerating(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const res = await fetch("/api/dev/voice/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lineId: activeLine.id,
          text: draftText,
          speaker,
          pace,
          pitch,
          loudness,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to generate sample.");
      }

      const bin = atob(data.audioBase64 as string);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
      const blobUrl = URL.createObjectURL(new Blob([bytes], { type: "audio/wav" }));

      setSample({
        cacheKey: data.cacheKey,
        audioUrl: blobUrl,
        speaker: data.speaker,
        text: draftText,
        pace: data.pace,
        pitch: data.pitch,
        loudness: data.loudness,
        cached: Boolean(data.cached),
        latencyMs: Number(data.latencyMs ?? 0),
        warnings: Array.isArray(data.warnings) ? data.warnings : [],
      });
      setStatusMsg(
        data.cached
          ? "Loaded from local cache (0 API credits used)."
          : `Generated sample in ${data.latencyMs} ms (stored outside public/).`,
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Sample generation failed.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleApproveSample() {
    if (!activeLine || !sample) return;
    setApproving(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/dev/voice/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lineId: activeLine.id,
          targetPath: activeLine.targetPath,
          cacheKey: sample.cacheKey,
          speaker: sample.speaker,
          text: sample.text,
          pace: sample.pace,
          pitch: sample.pitch,
          loudness: sample.loudness,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Approval failed.");
      setStatusMsg(`Approved and saved to ${data.targetPath}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to approve voice.");
    } finally {
      setApproving(false);
    }
  }

  const estimatedChars = draftText.trim().length;

  return (
    <div className="min-h-dvh bg-[#07090e] px-5 py-6 text-zinc-100">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-amber-400">
              Development Only · Samples Cached Outside public/
            </p>
            <h1 className="font-serif text-3xl text-zinc-50">
              Voice Audition Studio ({lines.length} lines)
            </h1>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <Link
              href="/dev"
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 hover:border-amber-500"
            >
              /dev Inspector
            </Link>
            <Link
              href="/dev/voice"
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 hover:border-amber-500"
            >
              Legacy Voice Lab
            </Link>
            <Link
              href="/play"
              className="rounded-lg border border-amber-700/70 bg-amber-950/40 px-3 py-2 text-amber-100 hover:border-amber-400"
            >
              Open /play
            </Link>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Filters & Dialogue Selector */}
          <aside className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 lg:col-span-4">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="space-y-1">
                <span className="text-[10px] uppercase text-zinc-500">Character</span>
                <select
                  value={selectedCharacter}
                  onChange={(e) => setSelectedCharacter(e.target.value)}
                  className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-zinc-100"
                >
                  <option value="all">All Characters</option>
                  {characters.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[10px] uppercase text-zinc-500">Chapter</span>
                <select
                  value={selectedChapter}
                  onChange={(e) => setSelectedChapter(e.target.value)}
                  className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-zinc-100"
                >
                  <option value="all">All (1–7)</option>
                  {[1, 2, 3, 4, 5, 6, 7].map((ch) => (
                    <option key={ch} value={String(ch)}>
                      Chapter {ch}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="max-h-[520px] space-y-1.5 overflow-y-auto pr-1">
              {filteredLines.map((line) => {
                const active = activeLine?.id === line.id;
                return (
                  <button
                    key={line.id}
                    type="button"
                    onClick={() => handleSelectLine(line)}
                    className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition ${
                      active
                        ? "border-amber-500 bg-amber-950/35 text-amber-50"
                        : "border-zinc-800 bg-zinc-900/50 text-zinc-300 hover:border-zinc-700"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-zinc-500">
                      <span>
                        Ch {line.chapter} · {line.character}
                      </span>
                      <span className="font-mono">{line.currentSpeaker.split("_")[0]}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-zinc-200">{line.text}</p>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Audition Controls & A/B Comparison */}
          <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-950/70 p-5 lg:col-span-8">
            {activeLine ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-800 pb-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-amber-400">
                      Chapter {activeLine.chapter} · {activeLine.character} · {activeLine.id}
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">
                      {CHARACTER_DIRECTIONS[activeLine.character] ?? activeLine.direction}
                    </p>
                    {activeLine.direction && (
                      <p className="mt-0.5 text-[11px] text-zinc-500">
                        Line note: {activeLine.direction}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setWithAmbience((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs ${
                      withAmbience
                        ? "border-emerald-600 bg-emerald-950/40 text-emerald-100"
                        : "border-zinc-700 bg-zinc-900 text-zinc-300"
                    }`}
                  >
                    {withAmbience ? (
                      <Volume2 className="h-3.5 w-3.5" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" />
                    )}
                    {withAmbience ? "Ambience On" : "Ambience Off"}
                  </button>
                </div>

                {/* Speaker & Parameter Controls */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="space-y-1 text-xs">
                    <span className="text-[10px] uppercase text-zinc-500">Speaker (bulbul:v4-pro)</span>
                    <select
                      value={speaker}
                      onChange={(e) => setSpeaker(e.target.value)}
                      className="w-full rounded border border-zinc-700 bg-zinc-900 px-2.5 py-2 text-zinc-100"
                    >
                      {VERIFIED_AUDITION_SPEAKERS.map((sp) => (
                        <option key={sp.id} value={sp.id}>
                          {sp.label} ({sp.id})
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <label className="space-y-1">
                      <span className="text-[10px] uppercase text-zinc-500">Pace {pace.toFixed(2)}</span>
                      <input
                        type="range"
                        min={0.75}
                        max={1.25}
                        step={0.01}
                        value={pace}
                        onChange={(e) => setPace(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10px] uppercase text-zinc-500">Pitch {pitch.toFixed(2)}</span>
                      <input
                        type="range"
                        min={-0.25}
                        max={0.25}
                        step={0.01}
                        value={pitch}
                        onChange={(e) => setPitch(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10px] uppercase text-zinc-500">Loud {loudness.toFixed(2)}</span>
                      <input
                        type="range"
                        min={0.75}
                        max={1.25}
                        step={0.01}
                        value={loudness}
                        onChange={(e) => setLoudness(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                    </label>
                  </div>
                </div>

                {/* Expression Tag Helper */}
                <div className="space-y-1.5">
                  <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                    Insert Supported Expression Tag
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SUPPORTED_EXPRESSION_TAGS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setDraftText((t) => `${tag} ${t}`)}
                        className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 font-mono text-[10px] text-amber-200 hover:border-amber-400"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dialogue Editor + Credit Estimate */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="uppercase tracking-wider text-zinc-500">Dialogue Text</span>
                    <span className="font-mono text-zinc-400">
                      Est. usage: <strong className="text-amber-300">{estimatedChars}</strong> chars
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={draftText}
                    onChange={(e) => setDraftText(e.target.value)}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 p-3 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none"
                  />
                </div>

                {/* Playback & Generation Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => playUrl(activeLine.publicUrl, "original")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs hover:border-amber-400"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Play Original (A)
                  </button>

                  <button
                    type="button"
                    disabled={generating || estimatedChars === 0}
                    onClick={handleGenerateSample}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/80 bg-amber-950/50 px-3.5 py-2 text-xs font-medium text-amber-100 hover:bg-amber-900/60 disabled:opacity-50"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {generating ? "Generating..." : "Generate Sample (B)"}
                  </button>

                  <button
                    type="button"
                    disabled={!sample}
                    onClick={() => sample && playUrl(sample.audioUrl, "sample")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-700/70 bg-sky-950/40 px-3.5 py-2 text-xs text-sky-100 hover:bg-sky-900/50 disabled:opacity-40"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Play Sample (B)
                  </button>

                  <button
                    type="button"
                    disabled={!sample}
                    onClick={handlePlayAB}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-purple-700/70 bg-purple-950/40 px-3.5 py-2 text-xs text-purple-100 hover:bg-purple-900/50 disabled:opacity-40"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    A/B Compare
                  </button>

                  {playingMode !== "none" && (
                    <button
                      type="button"
                      onClick={stopPlayback}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-800 bg-red-950/50 px-3 py-2 text-xs text-red-200"
                    >
                      <Square className="h-3 w-3" />
                      Stop
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={!sample || approving}
                    onClick={handleApproveSample}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-emerald-600/80 bg-emerald-950/50 px-3.5 py-2 text-xs font-medium text-emerald-100 hover:bg-emerald-900/60 disabled:opacity-40"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {approving ? "Approving..." : "Approve Voice"}
                  </button>
                </div>

                {statusMsg && (
                  <p className="rounded-lg border border-emerald-800/70 bg-emerald-950/35 px-3 py-2 text-xs text-emerald-200">
                    {statusMsg}
                  </p>
                )}
                {errorMsg && (
                  <p className="rounded-lg border border-red-800/70 bg-red-950/35 px-3 py-2 text-xs text-red-200">
                    {errorMsg}
                  </p>
                )}

                <p className="font-mono text-[10px] text-zinc-500">
                  Production target (only updated on explicit Approve): {activeLine.targetPath}
                </p>
              </>
            ) : (
              <p className="text-sm text-zinc-500">No dialogue lines match this filter.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
