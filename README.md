<div align="center">

![Christmas Town: The Thirteenth Bell](public/scenes/chapter-07/clock-tower-entrance.webp)

# Christmas Town: The Thirteenth Bell

**Some Christmas nights never end.**

A cinematic, voice-first psychological horror game built for the **Sarvam Year-End Hackathon**.  
**Created by Not Insect** · **Powered by Sarvam AI**

[Play Live](https://www.christmastown.xyz/) · [Quick Demo](https://www.christmastown.xyz/demo)

</div>

---

## Watch Demo Video

<div align="center">

[![Watch Christmas Town: The Thirteenth Bell Demo Video](docs/demo/demo-thumbnail.jpg)](docs/demo/Christmas-Town-Final.mp4)

**[▶ Watch `Christmas-Town-Final.mp4` (2:00 · 720p · 6.5 MB)](docs/demo/Christmas-Town-Final.mp4)**

</div>

---

## Problem Statement & Vision

Most browser-based narrative horror games rely on walls of text in a single language, breaking tension and excluding players who prefer Indian languages.

**Christmas Town: The Thirteenth Bell** solves this by delivering a **voice-first, cinematic psychological horror short** where players listen, explore, and solve puzzles across **English (`en-IN`), Hindi (`hi-IN`), and Malayalam (`ml-IN`)** — powered end-to-end by **Sarvam AI**.

On Christmas Eve at **11:47 PM**, Ethan's car stalls outside an isolated winter village repeating the same night. Guided by a flickering radio transmission, forgotten letters, and unreliable residents, you must uncover the truth behind the frozen clock before the **thirteenth bell** rings.

---

## Chapters & Endings

### Seven Connected Chapters
1. **The Arrival** — Stalled car, radio static, and a figure in the headlights (`1/13`)
2. **The Town Square** — Frozen clock (`11:47 PM`), mysterious gift addressed *To Ethan*, and a warning outside the shop (`3/13`)
3. **The Toymaker's Workshop** — Miniature town, self-playing music box, and a drawer of familiar faces (`5/13`)
4. **The Forgotten Letter** — Locked post office, `1147` combination lock, and a confession addressed *Dear Ethan* (`7/13`)
5. **The Bellkeeper** — Forbidden bell rope, hidden photograph, and the three-gear belfry puzzle (`9/13`)
6. **The Man in Red** — Abandoned Christmas market, forbidden gift, evidence confrontation, and blackout escape (`11/13`)
7. **The Thirteenth Bell** — The Clockmaker, memory restoration puzzle, final confrontation (`12/13` → `13/13`), and **3 endings**

### Three Distinct Endings
- **Ending A — Christmas Morning**
- **Ending B — The Fourteenth Christmas**
- **Secret Ending C — One More Chance** *(unlocked by refusing the gift and restoring all three memories)*

---

## Multilingual Voice & Text Support

Switch live between **English**, **हिन्दी (Hindi)**, and **മലയാളം (Malayalam)** from the main menu, Settings, in-game header, or Audio/Settings panel without restarting or losing progress.

- **Verified Dialogue Recordings on Disk: `399` WAV files** (`24 kHz`, PCM WAV, generated with **`bulbul:v4-pro`**)
  - **English (`en-IN`):** `133` WAVs (`132` under `public/audio/dialogue/` + `public/audio/first-whisper.wav`)
  - **Hindi (`hi-IN`):** `133` WAVs (`public/audio/dialogue/hi-IN/`)
  - **Malayalam (`ml-IN`):** `133` WAVs (`public/audio/dialogue/ml-IN/`)
- **UI & Subtitle Translations: `323` strings per language** (`src/locales/en-IN.json`, `hi-IN.json`, `ml-IN.json`, `100.0%` coverage via **`sarvam-translate:v1`**, zero runtime API calls)
- **Indic Typography:** Google Fonts **`Noto Sans Devanagari`** and **`Noto Sans Malayalam`** with tailored line heights
- **Graceful Fallback:** If any localized clip is unavailable, playback falls back seamlessly to English audio with translated subtitles and never blocks progression.
- **Zero Spoken Markup:** All dialogue synthesis passes through `sanitizeSpeechText(..., { keepSupportedTags: false })` and is guarded by automated tests plus live Saaras v4 STT verification.

### Consistent Multilingual Speaker Cast (`bulbul:v4-pro`)

| Character | Speaker ID |
| --- | --- |
| Ethan / You | `dev_en_conversational` |
| 104.3 FM (Radio) | `varun_en_suspense` |
| Woman (Ch 2) | `ishita_en_stories` |
| Toymaker (Ch 3) | `shubh_en_narration_gentle` |
| Bellkeeper (Ch 5) | `rustom_en_suspense` *(en-IN legacy files kept until audition sign-off)* |
| Man in Red (Ch 6–7) | `sarang_en_narration` |
| Clockmaker (Ch 7) | `shubh_en_narration` |
| Daughter (Ch 7) | `neha_en_latenight` |

---

## Screenshots

| Town Square | The Bellkeeper | The Man in Red |
| :---: | :---: | :---: |
| ![Town Square](public/scenes/chapter-02/town-square-wide.webp) | ![The Bellkeeper](public/scenes/chapter-05/bellkeeper-facing.webp) | ![The Man in Red](public/scenes/chapter-06/red-man-facing.webp) |

---

## Sarvam AI Integration & Architecture

All Sarvam API calls run **strictly server-side** using `SARVAM_API_KEY` (never exposed to browser code).

| Product | Model / Endpoint | Role in Christmas Town |
| --- | --- | --- |
| **Bulbul v4 Pro (TTS)** | `bulbul:v4-pro` (`POST /text-to-speech`) | Synthesizes all **399 pre-generated character dialogue WAVs** (`en-IN`, `hi-IN`, `ml-IN`, `24 kHz`) plus live replies from the Man in Red. |
| **Sarvam Translate** | `sarvam-translate:v1` (`POST /translate`) | Pre-generates `323` Hindi and `323` Malayalam UI, objective, letter, and subtitle strings with protected names/numbers (`Ethan`, `11:47`, `11:59`, `1147`). |
| **Saaras v4 (STT)** | `saaras:v4` (`POST /speech-to-text`) | Transcribes optional player voice questions (`en`, `hi`, `ml`) in **Speak to him**, and audits production WAVs for spoken markup. Clips are never stored on disk. |
| **Sarvam-105B Conversations (LLM)** | `sarvam-105b-conversations` (`POST /v2/chat/completions`) | Generates short (1–2 sentence), in-character replies from the Man in Red with rate limiting and scripted fallback. |

```text
Player (Mic or Text)
   │
   ▼
POST /api/red-man/transcribe ──► Sarvam Saaras v4 (STT: en / hi / ml)
   │
   ▼
POST /api/red-man/respond    ──► Sarvam-105B Conversations (LLM)
   │                         └──► Sarvam Bulbul v4 Pro (TTS: sarang_en_narration)
   ▼
In-character spoken + captioned reply (falls back gracefully to scripted line)
```

### Development-Only Voice Audition Studio
Available only when `NODE_ENV !== "production"` (returns `404` in production):
- **`/dev`** — Scene jumper, live Chapter 5 debug snapshot, trailer recording mode, and state reset
- **`/dev/voice` & `/dev/voices`** — Voice Director's Lab for auditioning speakers, comparing takes, and approving lines without overwriting production audio automatically

---

## Multilingual Voice Generation Pipeline

Reusable CLI scripts in `package.json` backed by [scripts/multilingual-voices.ts](scripts/multilingual-voices.ts) and [scripts/generate-translations.ts](scripts/generate-translations.ts) with SHA-256 caching, resume support, rate-limit backoff, and plain-text validation:

```bash
bun run voices:estimate     # Count characters & show speaker assignments
bun run voices:sample:hi    # Generate 3 representative Hindi samples
bun run voices:sample:ml    # Generate 3 representative Malayalam samples
bun run voices:generate:hi  # Generate/resume all 133 Hindi dialogue WAVs
bun run voices:generate:ml  # Generate/resume all 133 Malayalam dialogue WAVs
bun run voices:verify       # Verify RIFF/WAVE headers & per-language coverage
```

---

## Running Locally (For Judges)

You can play the complete game **locally with no deployed website required**. All seven chapters, all 399 dialogue WAVs, and all Hindi/Malayalam translations are already committed in the repository.

```bash
# 1. Install dependencies with Bun
bun install

# 2. (Optional) Copy environment template
cp .env.example .env.local
# Add SARVAM_API_KEY only if you want to test the live AI Man in Red voice chat
# or regenerate voices/translations. The full story plays offline without it.

# 3. Start the local dev server
bun run dev
```

Open **`http://localhost:3000`** (or **`http://localhost:3000/demo`** for the 60–90 second Quick Demo).

### Environment Variables (`.env.example`)

```env
SARVAM_API_KEY=your_sarvam_api_key_here
# Optional: global daily request cap for the live Man in Red encounter (default: 250)
RED_MAN_DAILY_CAP=250
```

### Verification Commands

```bash
bun test          # 53 automated tests (2,480 assertions across 16 files)
bun run lint      # ESLint
bunx tsc --noEmit # TypeScript type check
bun run build     # Production build
```

---

## Game Controls

- **Click / Tap** — Interact with glowing hotspots, doors, clues, and puzzle dials
- **Language Switcher (`English` · `हिन्दी` · `മലയാളം`)** — Switch text & dialogue voice language from the Main Menu, Settings, top bar, or Audio/Settings panel
- **Audio & Subtitles** — Adjust Master, Dialogue, SFX, Ambience, Radio Static, and Bells independently; toggle subtitles or mute (`M`)
- **Voice Replay** — Click the replay icon (`R`) to hear the active line again
- **Developer Tools (`NODE_ENV !== "production"`)** — `F2` toggles the dev toolbar; `Shift + Left/Right` steps between scenes

---

## Tech Stack

- **Framework**: Next.js 16.5.3 (App Router, Turbopack), React 19, TypeScript
- **Styling & Motion**: Tailwind CSS v4, Motion, Lucide Icons, Noto Sans Devanagari, Noto Sans Malayalam
- **State & Validation**: Zustand (versioned `localStorage` persistence), Zod
- **Audio**: Howler.js (HTML5 streaming for ambience & 24 kHz WAV dialogue, Web Audio for crisp SFX) + Web Audio API radio filters
- **AI**: Sarvam AI (`bulbul:v4-pro`, `sarvam-translate:v1`, `saaras:v4`, `sarvam-105b-conversations`)
- **Tooling**: Bun (`bun test`, `bun run lint`, `bun run build`)

---

## Credits & Attribution

- **Created by**: Not Insect
- **Voice, Translation, STT & Dialogue AI**: Powered by [Sarvam AI](https://www.sarvam.ai/) (`bulbul:v4-pro`, `sarvam-translate:v1`, `saaras:v4`, `sarvam-105b-conversations`)
- **Sound Effects & Ambience**: Chapters 6–7 audio effects are original procedural synthesis. Third-party recordings from Freesound (CC0 / CC BY) are cataloged in [docs/AUDIO-CREDITS.md](docs/AUDIO-CREDITS.md). *(See [docs/production-audit.md](docs/production-audit.md) for license items flagged before commercial release.)*

---

## Acknowledgements

Built for the **Sarvam Year-End Hackathon**. Thank you to the Sarvam AI team for expressive multilingual voice synthesis, accurate Indian-language translation, fast speech recognition, and conversational LLMs that made **Christmas Town: The Thirteenth Bell** possible.
