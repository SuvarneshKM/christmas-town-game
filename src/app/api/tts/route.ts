import { NextResponse } from "next/server";
import {
  DEFAULT_SARVAM_CONFIG,
  isSarvamConfigured,
  SarvamServiceError,
  SarvamTtsInputSchema,
  synthesizeSpeech,
} from "@/lib/sarvam/client";

export async function GET() {
  return NextResponse.json({
    configured: isSarvamConfigured(),
    model: DEFAULT_SARVAM_CONFIG.model,
    defaultSpeaker: DEFAULT_SARVAM_CONFIG.speaker,
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const parsed = SarvamTtsInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request payload." },
      { status: 400 },
    );
  }

  try {
    const result = await synthesizeSpeech(parsed.data);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof SarvamServiceError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return NextResponse.json(
      { error: "Unexpected error generating speech." },
      { status: 500 },
    );
  }
}
