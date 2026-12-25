import { mkdir } from "node:fs/promises";

const apiKey = process.env.SARVAM_API_KEY;

if (!apiKey) {
  throw new Error("SARVAM_API_KEY is missing");
}

const response = await fetch("https://api.sarvam.ai/text-to-speech", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "api-subscription-key": apiKey,
  },
  body: JSON.stringify({
    model: "bulbul:v4-pro",
    text: "<whisper>Welcome to Christmas Town... Don't let the bell ring thirteen times.",
    language_code: "en-IN",
    speaker: "rustom_en_suspense",
    pace: 0.9,
    output_audio_codec: "wav",
    speech_sample_rate: 24000,
  }),
  signal: AbortSignal.timeout(120000),
});

if (!response.ok) {
  throw new Error(`${response.status}: ${await response.text()}`);
}

const data = await response.json();

console.log("Request ID:", data.request_id);
console.log("Warnings:", data.warnings ?? []);

if (!data.audios?.[0]) {
  throw new Error("No audio returned");
}

await mkdir("public/audio", { recursive: true });

await Bun.write(
  "public/audio/first-whisper.wav",
  Buffer.from(data.audios[0], "base64"),
);

console.log("Audio generated successfully!");
