"use client";

import { Globe } from "lucide-react";
import { useGameStore, type LocaleCode } from "@/store/gameStore";

export const LOCALE_OPTIONS: {
  code: LocaleCode;
  nativeLabel: string;
  englishLabel: string;
  htmlLang: string;
}[] = [
  { code: "en-IN", nativeLabel: "English", englishLabel: "English", htmlLang: "en" },
  { code: "hi-IN", nativeLabel: "हिन्दी", englishLabel: "Hindi", htmlLang: "hi" },
  { code: "ml-IN", nativeLabel: "മലയാളം", englishLabel: "Malayalam", htmlLang: "ml" },
];

export function LanguageSelector({
  compact = false,
  showAudioNote = false,
  className = "",
}: {
  compact?: boolean;
  showAudioNote?: boolean;
  className?: string;
}) {
  const language = useGameStore((s) => s.language);
  const setLanguage = useGameStore((s) => s.setLanguage);

  return (
    <div className={`space-y-1.5 ${className}`}>
      <div
        role="group"
        aria-label="Language"
        className={`inline-flex items-center gap-1 rounded-full border border-zinc-800/80 bg-black/65 p-1 backdrop-blur-md ${
          compact ? "text-[11px]" : "text-xs"
        }`}
      >
        <span className="pl-2 pr-1 text-zinc-500" aria-hidden="true">
          <Globe className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} />
        </span>
        {LOCALE_OPTIONS.map((opt) => {
          const active = language === opt.code;
          return (
            <button
              key={opt.code}
              type="button"
              lang={opt.htmlLang}
              aria-pressed={active}
              onClick={() => setLanguage(opt.code)}
              className={`rounded-full px-2.5 py-1 transition whitespace-nowrap ${
                active
                  ? "bg-amber-900/60 text-amber-100 border border-amber-500/60"
                  : "text-zinc-400 hover:text-zinc-100 border border-transparent"
              }`}
            >
              {opt.nativeLabel}
            </button>
          );
        })}
      </div>
      {showAudioNote && language !== "en-IN" && (
        <p className="text-[11px] text-zinc-400">
          {language === "hi-IN"
            ? "हिन्दी ऑडियो उपलब्ध होने पर चलेगा, वरना अंग्रेज़ी फ़ॉलबैक उपयोग होगा।"
            : "മലയാളം ഓഡിയോ ലഭ്യമാണെങ്കിൽ പ്ലേ ചെയ്യും, ഇല്ലെങ്കിൽ ഇംഗ്ലീഷ് ഓഡിയോ ഉപയോഗിക്കും."}
        </p>
      )}
    </div>
  );
}
