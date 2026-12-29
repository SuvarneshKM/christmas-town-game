"use client";

import enIN from "@/locales/en-IN.json";
import hiIN from "@/locales/hi-IN.json";
import mlIN from "@/locales/ml-IN.json";
import { useGameStore, type LocaleCode } from "@/store/gameStore";

const DICTIONARIES: Record<LocaleCode, Record<string, string>> = {
  "en-IN": enIN as Record<string, string>,
  "hi-IN": hiIN as Record<string, string>,
  "ml-IN": mlIN as Record<string, string>,
};

/**
 * Translates an English UI string, subtitle, objective, or description
 * using pre-generated local Sarvam translation files (zero runtime API calls).
 * Always falls back cleanly to the original English string if missing.
 */
export function translateText(text: string, locale: LocaleCode): string {
  if (!text || locale === "en-IN") return text;
  const dict = DICTIONARIES[locale];
  const exact = dict[text];
  if (exact) return exact;
  const trimmed = text.trim();
  const hit = dict[trimmed];
  if (hit) return hit;
  return text;
}

export function useI18n() {
  const language = useGameStore((s) => s.language);
  const setLanguage = useGameStore((s) => s.setLanguage);

  const tr = (text: string): string => translateText(text, language);

  return {
    language,
    setLanguage,
    tr,
    isIndic: language !== "en-IN",
    spokenAudioNote:
      language === "hi-IN"
        ? "हिन्दी ऑडियो उपलब्ध होने पर चलेगा, वरना अंग्रेज़ी फ़ॉलबैक उपयोग होगा।"
        : language === "ml-IN"
          ? "മലയാളം ഓഡിയോ ലഭ്യമാണെങ്കിൽ പ്ലേ ചെയ്യും, ഇല്ലെങ്കിൽ ഇംഗ്ലീഷ് ഓഡിയോ ഉപയോഗിക്കും."
          : "Localized voice playback with English fallback.",
  };
}
