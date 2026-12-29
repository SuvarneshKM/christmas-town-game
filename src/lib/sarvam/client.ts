import { z } from "zod";
import { sanitizeSpeechText } from "./sanitizeSpeech";

const SARVAM_TTS_ENDPOINT = "https://api.sarvam.ai/text-to-speech";

export const DEFAULT_SARVAM_CONFIG = {
  model: "bulbul:v4-pro",
  languageCode: "en-IN",
  speaker: "rustom_en_suspense",
  pace: 0.9,
  pitch: 0,
  loudness: 1,
  outputAudioCodec: "wav",
  speechSampleRate: 24000,
  timeoutMs: 120_000,
} as const;

export interface VerifiedSpeakerOption {
  id: string;
  label: string;
  style: string;
  suggestedFor: "radio" | "woman" | "player" | "any";
}

/**
 * Curated English speakers verified directly against the live bulbul:v4-pro API catalog.
 */
export const BULBUL_V4_PRO_ENGLISH_SPEAKERS: VerifiedSpeakerOption[] = [
  { id: "rustom_en_suspense", label: "Rustom — Suspense", style: "Tense, low, haunting", suggestedFor: "radio" },
  { id: "varun_en_suspense", label: "Varun — Suspense", style: "Urgent, eerie, dramatic", suggestedFor: "radio" },
  { id: "dev_en_conversational", label: "Dev — Conversational", style: "Natural everyday male", suggestedFor: "player" },
  { id: "dev_en_recovery", label: "Dev — Grounded", style: "Weary, subdued male", suggestedFor: "player" },
  { id: "rohan_en_recovery", label: "Rohan — Calm", style: "Vulnerable, tired male", suggestedFor: "player" },
  { id: "shubh_en_narration", label: "Shubh — Narration", style: "Clear, steady male", suggestedFor: "player" },
  { id: "shubh_en_narration_gentle", label: "Shubh — Gentle", style: "Softer reflective male", suggestedFor: "player" },
  { id: "deven_en_conversation", label: "Deven — Conversational", style: "Casual everyday male", suggestedFor: "player" },
  { id: "ishita_en_stories", label: "Ishita — Stories", style: "Expressive storytelling female", suggestedFor: "woman" },
  { id: "aditi_en_stories", label: "Aditi — Stories", style: "Warm, intimate female", suggestedFor: "woman" },
  { id: "chandrika_en_stories", label: "Chandrika — Stories", style: "Soft theatrical female", suggestedFor: "woman" },
  { id: "neha_en_latenight", label: "Neha — Late Night", style: "Quiet, hushed female", suggestedFor: "woman" },
  { id: "ritu_en_latenight", label: "Ritu — Late Night", style: "Intimate, moody female", suggestedFor: "woman" },
  { id: "simran_en_conversation", label: "Simran — Conversational", style: "Natural everyday female", suggestedFor: "woman" },
  { id: "sanchita_en_companion", label: "Sanchita — Companion", style: "Warm, caring female", suggestedFor: "woman" },
  { id: "zarina_en_conversation", label: "Zarina — Conversational", style: "Distinctive warm female", suggestedFor: "woman" },
  { id: "amelia_en_conversational", label: "Amelia — Conversational", style: "English conversational", suggestedFor: "any" },
  { id: "sophia_en_conversational", label: "Sophia — Conversational", style: "English conversational", suggestedFor: "any" },
];

export const BULBUL_V4_PRO_EMOTION_TAGS = [
  { tag: "<happy>", label: "Happy" },
  { tag: "<confused>", label: "Confused" },
  { tag: "<fear>", label: "Fear" },
  { tag: "<whisper>", label: "Whisper" },
  { tag: "<sad>", label: "Sad" },
  { tag: "<surprised>", label: "Surprised" },
  { tag: "<angry>", label: "Angry" },
] as const;

export const BULBUL_V4_PRO_NONVERBAL_TAGS = [
  { tag: "<sigh>", label: "Sigh" },
  { tag: "<gasp>", label: "Gasp" },
  { tag: "<chuckle>", label: "Chuckle" },
  { tag: "<laughter>", label: "Laughter" },
] as const;

export const SarvamTtsInputSchema = z.object({
  text: z.string().trim().min(1, "Text is required").max(1200, "Text too long"),
  languageCode: z.string().trim().min(2).max(16).optional(),
  speaker: z.string().trim().min(1).max(80).optional(),
  pace: z.number().min(0.5).max(2).optional(),
  pitch: z.number().min(-0.5).max(0.5).optional(),
  loudness: z.number().min(0.5).max(2).optional(),
  outputAudioCodec: z.enum(["wav", "mp3", "opus", "flac"]).optional(),
  speechSampleRate: z.number().int().min(8000).max(48000).optional(),
});

export type SarvamTtsInput = z.infer<typeof SarvamTtsInputSchema>;

export interface SarvamTtsResult {
  audioBase64: string;
  mimeType: string;
  requestId: string | null;
  warnings: string[];
  model: string;
  latencyMs: number;
}

export class SarvamServiceError extends Error {
  public readonly status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = "SarvamServiceError";
    this.status = status;
  }
}

function assertServerSide(): void {
  if (typeof window !== "undefined") {
    throw new SarvamServiceError(
      "Sarvam service must only be executed on the server.",
      500,
    );
  }
}

export function isSarvamConfigured(): boolean {
  assertServerSide();
  return Boolean(process.env.SARVAM_API_KEY?.trim());
}

function codecToMimeType(codec: string): string {
  switch (codec) {
    case "mp3":
      return "audio/mpeg";
    case "opus":
      return "audio/opus";
    case "flac":
      return "audio/flac";
    case "wav":
    default:
      return "audio/wav";
  }
}

export async function synthesizeSpeech(
  rawInput: SarvamTtsInput,
  options?: { apiKey?: string; fetchImpl?: typeof fetch; timeoutMs?: number },
): Promise<SarvamTtsResult> {
  assertServerSide();

  const parsed = SarvamTtsInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new SarvamServiceError(
      parsed.error.issues[0]?.message ?? "Invalid TTS request",
      400,
    );
  }

  const apiKey = options?.apiKey ?? process.env.SARVAM_API_KEY?.trim();
  if (!apiKey) {
    throw new SarvamServiceError(
      "SARVAM_API_KEY is not configured on the server.",
      503,
    );
  }

  const input = parsed.data;
  const cleanSpeechText = sanitizeSpeechText(input.text);
  const codec = input.outputAudioCodec ?? DEFAULT_SARVAM_CONFIG.outputAudioCodec;
  const fetchImpl = options?.fetchImpl ?? fetch;
  const timeoutMs = options?.timeoutMs ?? DEFAULT_SARVAM_CONFIG.timeoutMs;
  const startedAt = Date.now();

  const payload: Record<string, unknown> = {
    model: DEFAULT_SARVAM_CONFIG.model,
    text: cleanSpeechText,
    language_code: input.languageCode ?? DEFAULT_SARVAM_CONFIG.languageCode,
    speaker: input.speaker ?? DEFAULT_SARVAM_CONFIG.speaker,
    pace: input.pace ?? DEFAULT_SARVAM_CONFIG.pace,
    output_audio_codec: codec,
    speech_sample_rate:
      input.speechSampleRate ?? DEFAULT_SARVAM_CONFIG.speechSampleRate,
  };

  if (typeof input.pitch === "number") payload.pitch = input.pitch;
  if (typeof input.loudness === "number") payload.loudness = input.loudness;

  const response = await fetchImpl(SARVAM_TTS_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-subscription-key": apiKey,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(timeoutMs),
  });

  const latencyMs = Date.now() - startedAt;

  if (!response.ok) {
    const detail = await response.text().catch(() => "Unknown upstream error");
    throw new SarvamServiceError(
      `Sarvam TTS request failed (${response.status}): ${detail.slice(0, 300)}`,
      response.status >= 500 ? 502 : response.status,
    );
  }

  const data = (await response.json()) as {
    request_id?: string;
    warnings?: string[];
    audios?: string[];
  };

  const audioBase64 = data.audios?.[0];
  if (!audioBase64) {
    throw new SarvamServiceError("Sarvam TTS returned no audio payload.", 502);
  }

  return {
    audioBase64,
    mimeType: codecToMimeType(codec),
    requestId: data.request_id ?? null,
    warnings: Array.isArray(data.warnings) ? data.warnings : [],
    model: DEFAULT_SARVAM_CONFIG.model,
    latencyMs,
  };
}
