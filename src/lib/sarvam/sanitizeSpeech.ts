import { PLAYER_NAME } from "@/data/player";

/**
 * Officially supported bulbul:v4-pro expression & nonverbal tags.
 * NOTE: `<pause>` is NOT an officially supported tag and must NEVER be sent literally.
 */
export const SUPPORTED_BULBUL_TAGS = new Set([
  "<happy>",
  "<sad>",
  "<angry>",
  "<fear>",
  "<whisper>",
  "<confused>",
  "<surprised>",
  "<sigh>",
  "<gasp>",
  "<laughter>",
  "<chuckle>",
]);

/**
 * Separates display text from speech synthesis text:
 * - Resolves `{playerName}` / `{{playerName}}` placeholders to canonical `PLAYER_NAME` ("Ethan")
 * - Converts unsupported `<pause>` markers into natural ellipsis pauses (`...`)
 * - Removes any other unsupported `<...>` markup or HTML entities so TTS never reads "less than ... greater than"
 * - Preserves only officially supported bulbul:v4-pro expression tags
 */
export function sanitizeSpeechText(
  raw: string,
  options?: { playerName?: string; keepSupportedTags?: boolean },
): string {
  const name = (options?.playerName ?? PLAYER_NAME).trim() || PLAYER_NAME;
  const keepTags = options?.keepSupportedTags ?? true;

  let text = raw
    .replaceAll("{{playerName}}", name)
    .replaceAll("{playerName}", name)
    .replaceAll("{{PLAYER_NAME}}", name)
    .replaceAll("&amp;", "and")
    .replaceAll("&lt;", "")
    .replaceAll("&gt;", "")
    .replaceAll("&quot;", "\"")
    .replaceAll("&#39;", "'")
    .replaceAll("<pause>", "... ")
    .replaceAll("</pause>", "");

  const preserved: string[] = [];
  text = text.replace(/<\/?[a-zA-Z0-9_-]+>/g, (match) => {
    const lower = match.toLowerCase();
    if (keepTags && SUPPORTED_BULBUL_TAGS.has(lower)) {
      const idx = preserved.push(lower) - 1;
      return `__BULBUL_TAG_${idx}__`;
    }
    return " ";
  });

  // Never allow stray angle brackets that TTS could pronounce as "less than" / "greater than"
  text = text.replace(/[<>]/g, " ");

  for (let i = 0; i < preserved.length; i += 1) {
    text = text.replace(`__BULBUL_TAG_${i}__`, preserved[i]);
  }

  return text.replace(/\s+/g, " ").trim();
}

/** Strips ALL tags for clean on-screen subtitle display. */
export function formatSubtitleText(raw: string, playerName?: string): string {
  return sanitizeSpeechText(raw, { playerName, keepSupportedTags: false });
}

/** Returns true if a raw string contains any unsupported `<...>` markup. */
export function findUnsupportedTags(raw: string): string[] {
  const matches = raw.match(/<\/?[a-zA-Z0-9_-]+>/g) ?? [];
  return matches.filter((m) => !SUPPORTED_BULBUL_TAGS.has(m.toLowerCase()));
}
