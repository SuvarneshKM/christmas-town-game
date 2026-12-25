import { describe, expect, it } from "bun:test";
import { SarvamServiceError, synthesizeSpeech } from "./client";

describe("Sarvam server-side TTS service", () => {
  it("fails with 503 when SARVAM_API_KEY is missing", async () => {
    const previous = process.env.SARVAM_API_KEY;
    delete process.env.SARVAM_API_KEY;
    try {
      await expect(
        synthesizeSpeech({ text: "Test line" }),
      ).rejects.toMatchObject({
        name: "SarvamServiceError",
        status: 503,
      });
    } finally {
      if (previous !== undefined) process.env.SARVAM_API_KEY = previous;
    }
  });

  it("validates empty input with 400", async () => {
    await expect(
      synthesizeSpeech({ text: "   " }, { apiKey: "test-key" }),
    ).rejects.toBeInstanceOf(SarvamServiceError);
  });

  it("calls Sarvam Bulbul v4 Pro endpoint with proper headers and returns audio payload", async () => {
    let capturedUrl = "";
    let capturedHeaders: Record<string, string> = {};
    let capturedBody: Record<string, unknown> = {};

    const mockFetch = (async (input: string | URL | Request, init?: RequestInit) => {
      capturedUrl = String(input);
      capturedHeaders = (init?.headers ?? {}) as Record<string, string>;
      capturedBody = JSON.parse(String(init?.body ?? "{}"));
      return new Response(
        JSON.stringify({
          request_id: "req_123",
          warnings: [],
          audios: ["UklGRg=="],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const result = await synthesizeSpeech(
      { text: "<whisper>Don't let the bell ring." },
      { apiKey: "secret-test-key", fetchImpl: mockFetch },
    );

    expect(capturedUrl).toBe("https://api.sarvam.ai/text-to-speech");
    expect(capturedHeaders["api-subscription-key"]).toBe("secret-test-key");
    expect(capturedBody.model).toBe("bulbul:v4-pro");
    expect(capturedBody.speaker).toBe("rustom_en_suspense");
    expect(result.audioBase64).toBe("UklGRg==");
    expect(result.mimeType).toBe("audio/wav");
    expect(result.requestId).toBe("req_123");
  });
});
