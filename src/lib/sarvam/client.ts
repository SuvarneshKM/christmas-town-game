import { z } from "zod";

const SARVAM_TTS_ENDPOINT = "https://api.sarvam.ai/text-to-speech";

export const DEFAULT_SARVAM_CONFIG = {
  model: "bulbul:v4-pro",
  languageCode: "en-IN",
  speaker: "rustom_en_suspense",
  pace: 0.9,
  outputAudioCodec: "wav",
  speechSampleRate: 24000,
  timeoutMs: 120_000,
} as const;

export const SarvamTtsInputSchema = z.object({
  text: z.string().trim().min(1, "Text is required").max(1200, "Text too long"),
  languageCode: z.string().trim().min(2).max(16).optional(),
  speaker: z.string().trim().min(1).max(80).optional(),
  pace: z.number().min(0.5).max(2).optional(),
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
  const codec = input.outputAudioCodec ?? DEFAULT_SARVAM_CONFIG.outputAudioCodec;
  const fetchImpl = options?.fetchImpl ?? fetch;
  const timeoutMs = options?.timeoutMs ?? DEFAULT_SARVAM_CONFIG.timeoutMs;

  const response = await fetchImpl(SARVAM_TTS_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-subscription-key": apiKey,
    },
    body: JSON.stringify({
      model: DEFAULT_SARVAM_CONFIG.model,
      text: input.text,
      language_code: input.languageCode ?? DEFAULT_SARVAM_CONFIG.languageCode,
      speaker: input.speaker ?? DEFAULT_SARVAM_CONFIG.speaker,
      pace: input.pace ?? DEFAULT_SARVAM_CONFIG.pace,
      output_audio_codec: codec,
      speech_sample_rate:
        input.speechSampleRate ?? DEFAULT_SARVAM_CONFIG.speechSampleRate,
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });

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
  };
}
