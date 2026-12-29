"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Mic, Send, Square, Volume2, X } from "lucide-react";

const MAX_QUESTIONS = 3;
const MAX_RECORD_MS = 8000;

interface Turn {
  role: "user" | "assistant";
  content: string;
}

export function RedManChatModal({
  open,
  onClose,
  audioMuted = false,
  hasLetter = false,
  hasPhotograph = false,
  inDemo = false,
}: {
  open: boolean;
  onClose: () => void;
  audioMuted?: boolean;
  hasLetter?: boolean;
  hasPhotograph?: boolean;
  inDemo?: boolean;
}) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [questionsUsed, setQuestionsUsed] = useState(0);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [transcribing, setTranscribing] = useState(false);
  const [sending, setSending] = useState(false);
  const [draft, setDraft] = useState("");
  const [langCode, setLangCode] = useState("en-IN");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const tickRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopTracks = useCallback(() => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    if (tickRef.current !== null) window.clearInterval(tickRef.current);
    timerRef.current = null;
    tickRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    recorderRef.current = null;
    setRecording(false);
  }, []);

  useEffect(() => {
    return () => {
      stopTracks();
      audioRef.current?.pause();
    };
  }, [stopTracks]);

  const stopRecording = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    } else {
      stopTracks();
    }
  }, [stopTracks]);

  const startRecording = async () => {
    if (questionsUsed >= MAX_QUESTIONS || recording || transcribing || sending) return;
    setErrorMsg(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setErrorMsg("Microphone is unavailable in this browser. Type your question below.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";
      const recorder = new MediaRecorder(stream, { mimeType });
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        stopTracks();
        if (blob.size < 400) {
          setErrorMsg("Recording was too short. Try again or type below.");
          return;
        }
        void transcribeBlob(blob);
      };

      recorder.start();
      setRecording(true);
      setRecordSeconds(0);
      tickRef.current = window.setInterval(() => {
        setRecordSeconds((s) => Math.min(8, s + 1));
      }, 1000);
      timerRef.current = window.setTimeout(stopRecording, MAX_RECORD_MS);
    } catch {
      stopTracks();
      setErrorMsg("Microphone permission denied. You can still type your question.");
    }
  };

  const transcribeBlob = async (blob: Blob) => {
    setTranscribing(true);
    setErrorMsg(null);
    try {
      const form = new FormData();
      form.append("audio", blob, "question.webm");
      const res = await fetch("/api/red-man/transcribe", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Transcription failed.");
      setDraft(data.transcript ?? "");
      if (data.languageCode) setLangCode(data.languageCode);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not transcribe audio.");
    } finally {
      setTranscribing(false);
    }
  };

  const playReplyAudio = (base64: string, mimeType: string) => {
    if (audioMuted) return;
    audioRef.current?.pause();
    const audio = new Audio(`data:${mimeType};base64,${base64}`);
    audioRef.current = audio;
    void audio.play().catch(() => {});
  };

  const handleSend = async () => {
    const message = draft.trim();
    if (!message || questionsUsed >= MAX_QUESTIONS || sending) return;
    setSending(true);
    setErrorMsg(null);

    const nextHistory: Turn[] = [...turns, { role: "user", content: message }];
    setTurns(nextHistory);
    setDraft("");

    try {
      const res = await fetch("/api/red-man/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          languageCode: langCode,
          history: turns.slice(-4),
          storyContext: { hasLetter, hasPhotograph, inDemo },
        }),
      });
      const data = await res.json();
      const reply = data.reply ?? "You really think this is your first Christmas here?";
      setTurns([...nextHistory, { role: "assistant", content: reply }]);
      setQuestionsUsed((n) => n + 1);
      if (data.audioBase64) {
        playReplyAudio(data.audioBase64, data.mimeType ?? "audio/wav");
      }
      if (data.error && data.fallbackUsed) {
        setErrorMsg(data.error);
      }
    } catch {
      setTurns([
        ...nextHistory,
        { role: "assistant", content: "You really think this is your first Christmas here?" },
      ]);
      setQuestionsUsed((n) => n + 1);
      setErrorMsg("Network issue — using scripted response.");
    } finally {
      setSending(false);
    }
  };

  if (!open) return null;

  const remaining = Math.max(0, MAX_QUESTIONS - questionsUsed);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Speak to the Man in Red"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm"
      onClick={() => {
        stopTracks();
        onClose();
      }}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-red-800/60 bg-[#09070a]/95 p-5 text-zinc-100 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-red-400">
              Live Sarvam AI · {remaining}/{MAX_QUESTIONS} Left
            </p>
            <h2 className="font-serif text-xl text-zinc-50">Speak to the Man in Red</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              stopTracks();
              onClose();
            }}
            aria-label="Close conversation"
            className="rounded-full p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Conversation history */}
        <div className="max-h-48 space-y-2 overflow-y-auto pr-1 text-xs">
          {turns.length === 0 ? (
            <p className="italic text-zinc-400">
              Ask him a question — by voice (English, Hindi, or Malayalam) or text.
            </p>
          ) : (
            turns.map((turn, idx) => (
              <div
                key={idx}
                className={`rounded-xl px-3 py-2 ${
                  turn.role === "assistant"
                    ? "border border-red-900/50 bg-red-950/30 text-red-100"
                    : "border border-zinc-800 bg-zinc-900/70 text-zinc-200"
                }`}
              >
                <span className="block font-mono text-[9px] uppercase tracking-wider opacity-65">
                  {turn.role === "assistant" ? "Man in Red" : "You"}
                </span>
                <p className="mt-0.5 leading-snug">{turn.content}</p>
              </div>
            ))
          )}
        </div>

        {errorMsg && (
          <p className="rounded-lg border border-amber-700/60 bg-amber-950/40 px-3 py-1.5 text-[11px] text-amber-200">
            {errorMsg}
          </p>
        )}

        {/* Controls */}
        {remaining > 0 ? (
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              {!recording ? (
                <button
                  type="button"
                  disabled={transcribing || sending}
                  onClick={() => void startRecording()}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-red-600/80 bg-red-950/50 px-4 py-2 text-xs font-medium text-red-100 hover:bg-red-900/60 disabled:opacity-50"
                >
                  {transcribing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Mic className="h-3.5 w-3.5" />
                  )}
                  {transcribing ? "Transcribing..." : "Tap to Speak (8s)"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-amber-400 bg-amber-950/60 px-4 py-2 text-xs font-medium text-amber-100 animate-pulse"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  Recording {recordSeconds}s / 8s · Stop
                </button>
              )}

              <span className="inline-flex items-center gap-1 text-[10px] text-zinc-500">
                <Volume2 className="h-3 w-3" /> Bulbul v4 Pro
              </span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                maxLength={280}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void handleSend();
                }}
                placeholder="Or type your question (preview transcript here)..."
                className="min-w-0 flex-1 rounded-full border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs text-zinc-100 focus:border-red-400 focus:outline-none"
              />
              <button
                type="button"
                disabled={!draft.trim() || sending}
                onClick={() => void handleSend()}
                aria-label="Send question"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-red-600/80 bg-red-900/70 text-white hover:bg-red-800 disabled:opacity-40"
              >
                {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        ) : (
          <p className="text-center text-xs text-zinc-400">
            He smiles and says nothing more. Continue the encounter.
          </p>
        )}

        <p className="text-[10px] text-zinc-500">
          Voice clips are sent to Sarvam AI Saaras v4 for transcription and are not stored.
        </p>
      </div>
    </div>
  );
}
