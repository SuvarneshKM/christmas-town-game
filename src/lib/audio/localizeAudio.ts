import type { LocaleCode } from "@/store/gameStore";

/**
 * Resolves a dialogue audio URL to the matching localized recording path
 * under `/audio/dialogue/<locale>/...`, preserving English paths untouched.
 */
export function getLocalizedDialogueUrl(enUrl: string, locale: LocaleCode): string {
  if (!enUrl || locale === "en-IN") return enUrl;
  if (enUrl === "/audio/first-whisper.wav") {
    return `/audio/dialogue/${locale}/chapter-01/first-whisper.wav`;
  }
  if (enUrl.startsWith("/audio/dialogue/en-IN/")) {
    return enUrl.replace("/audio/dialogue/en-IN/", `/audio/dialogue/${locale}/`);
  }
  if (enUrl.startsWith("/audio/dialogue/")) {
    return enUrl.replace("/audio/dialogue/", `/audio/dialogue/${locale}/`);
  }
  return enUrl;
}
