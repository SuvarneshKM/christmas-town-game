import { NextResponse } from "next/server";

const STT_ENDPOINT = "https://api.sarvam.ai/speech-to-text";
const MAX_AUDIO_BYTES = 2 * 1024 * 1024; // 2 MB (~8s compressed/webm/wav)
const ALLOWED_MIME_PREFIXES = [
  "audio/webm",
  "audio/wav",
  "audio/x-wav",
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/x-m4a",
  "audio/ogg",
  "audio/aac",
];

// Simple in-memory rate limit & daily cap (resets on cold start; safe cost guardrail)
const ipWindow = new Map<string, number[]>();
let dailyCount = 0;
let dailyResetAt = Date.now() + 86_400_000;
const DAILY_CAP = Number(process.env.RED_MAN_DAILY_CAP ?? 250);

function checkRateLimit(ip: string): { ok: boolean; error?: string } {
  const now = Date.now();
  if (now > dailyResetAt) {
    dailyCount = 0;
    dailyResetAt = now + 86_400_000;
  }
  if (dailyCount >= DAILY_CAP) {
    return { ok: false, error: "Daily voice limit reached. Try typed input or continue." };
  }
  const recent = (ipWindow.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 10) {
    return { ok: false, error: "Too many requests. Please wait a moment." };
  }
  recent.push(now);
  ipWindow.set(ip, recent);
  dailyCount += 1;
  return { ok: true };
}

export async function POST(request: Request) {
  const apiKey = process.env.SARVAM_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "Voice service is unavailable right now." },
      { status: 503 },
    );
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const rl = checkRateLimit(ip);
  if (!rl.ok) {
    return NextResponse.json({ error: rl.error }, { status: 429 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid audio form data." }, { status: 400 });
  }

  const file = formData.get("audio");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No audio clip provided." }, { status: 400 });
  }

  if (file.size === 0 || file.size > MAX_AUDIO_BYTES) {
    return NextResponse.json(
      { error: "Audio clip must be under 2 MB (max 8 seconds)." },
      { status: 400 },
    );
  }

  const mime = (file.type || "audio/webm").toLowerCase();
  if (!ALLOWED_MIME_PREFIXES.some((prefix) => mime.startsWith(prefix))) {
    return NextResponse.json(
      { error: `Unsupported audio format: ${mime}` },
      { status: 400 },
    );
  }

  const upstreamForm = new FormData();
  upstreamForm.append("file", file, file.name || "speech.webm");
  upstreamForm.append("model", "saaras:v4");
  upstreamForm.append("mode", "transcribe");

  try {
    const res = await fetch(STT_ENDPOINT, {
      method: "POST",
      headers: { "api-subscription-key": apiKey },
      body: upstreamForm,
      signal: AbortSignal.timeout(20_000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Speech recognition could not process that clip." },
        { status: 502 },
      );
    }

    const data = (await res.json()) as {
      transcript?: string;
      language_code?: string;
    };

    const transcript = (data.transcript ?? "").trim();
    if (!transcript) {
      return NextResponse.json(
        { error: "No speech detected. Try speaking closer to the mic." },
        { status: 422 },
      );
    }

    return NextResponse.json({
      transcript,
      languageCode: data.language_code ?? "en-IN",
    });
  } catch {
    return NextResponse.json(
      { error: "Transcription timed out. You can type instead." },
      { status: 504 },
    );
  }
}
