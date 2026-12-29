<div align="center">

![Christmas Town: The Thirteenth Bell](public/scenes/chapter-07/clock-tower-entrance.webp)

# Christmas Town: The Thirteenth Bell

**Some Christmas nights never end.**

A cinematic, voice-first psychological horror game built for the **Sarvam Year-End Hackathon**.  
**Created by Not Insect** · **Powered by Sarvam AI**

[Play Live](https://www.christmastown.xyz/) · [Quick Demo](https://www.christmastown.xyz/demo)

</div>

---

## About the Game

On Christmas Eve at **11:47 PM**, your car stalls outside an isolated winter village that has been repeating the same night. Guided by a flickering radio transmission, forgotten letters, and unreliable residents, you must uncover the truth behind the town's frozen clock before the **thirteenth bell** rings.

Designed to feel like a playable psychological horror short rather than a text adventure: **minimal reading**, **131 voiced dialogue lines**, layered environmental audio, interactive hotspots, mechanical puzzles, and **three distinct endings**.

---

## Chapters & Features

### Seven Connected Chapters
1. **The Arrival** — Stalled car, radio static, and a figure in the headlights (`1/13`)
2. **The Town Square** — Frozen clock (`11:47 PM`), mysterious gift, and a warning outside the shop (`3/13`)
3. **The Toymaker's Workshop** — Miniature town, self-playing music box, and a drawer of familiar faces (`5/13`)
4. **The Forgotten Letter** — Locked post office, `1147` combination lock, and a confession from your past self (`7/13`)
5. **The Bellkeeper** — Forbidden bell rope, hidden photograph, and the three-gear belfry puzzle (`9/13`)
6. **The Man in Red** — Abandoned Christmas market, forbidden gift, evidence confrontation, and blackout escape (`11/13`)
7. **The Thirteenth Bell** — The Clockmaker, memory restoration puzzle, final confrontation (`12/13` → `13/13`), and **3 endings**

### Three Distinct Endings
- **Ending A — Christmas Morning**
- **Ending B — The Fourteenth Christmas**
- **Secret Ending C — One More Chance** *(unlocked by refusing the gift and restoring all three memories)*

### Key Gameplay Features
- **Voice-First Storytelling**: 131 approved English dialogue performances generated with **Sarvam Bulbul v4 Pro**
- **Interactive Puzzles**: 4-digit mechanical combination lock, 3-gear alignment puzzle, and 3-slot memory restoration puzzle
- **Optional Live AI Encounter**: Speak (or type) to the **Man in Red** in Chapter 6 and Quick Demo
- **Quick Demo (`/demo`)**: A 60–90 second spoiler-free vertical slice with zero save impact
- **Layered Audio Direction**: Howler.js ambience beds, dynamic dialogue ducking, strict one-shot SFX, independent mixer controls, and automatic pause on hidden browser tabs
- **Save & Resume**: Versioned `localStorage` persistence with mid-chapter checkpoints, replayable Chapter 7, persistent ending collection (`1/3`–`3/3`), and downloadable spoiler-free PNG ending cards
- **Accessibility & Responsive Design**: Optional subtitles, reduced-motion support, keyboard navigation, and desktop/mobile layouts

---

## Screenshots

| Town Square | The Bellkeeper | The Man in Red |
| :---: | :---: | :---: |
| ![Town Square](public/scenes/chapter-02/town-square-wide.webp) | ![The Bellkeeper](public/scenes/chapter-05/bellkeeper-facing.webp) | ![The Man in Red](public/scenes/chapter-06/red-man-facing.webp) |

---

## Sarvam AI Integration & Architecture

All Sarvam API calls run **strictly server-side** using `SARVAM_API_KEY` (never exposed to the client).

| Product | Model / Endpoint | Role in Christmas Town |
| --- | --- | --- |
| **Bulbul v4 Pro (TTS)** | `bulbul:v4-pro` (`POST /text-to-speech`) | Synthesizes all **131 approved character dialogue WAVs** across Chapters 1–7 (`24 kHz`) plus live replies from the Man in Red. |
| **Saaras v4 (STT)** | `saaras:v4` (`POST /speech-to-text`) | Transcribes optional player voice questions (English, Malayalam, and Hindi) during the **Speak to him** encounter. Clips are capped at 8s / 2 MB and are never stored on disk. |
| **Sarvam-105B Conversations (LLM)** | `sarvam-105b-conversations` (`POST /v2/chat/completions`) | Generates short (1–2 sentence), strictly in-character responses from the Man in Red with rate limiting and scripted fallback. |

```text
Player (Mic or Text)
   │
   ▼
POST /api/red-man/transcribe ──► Sarvam Saaras v4 (STT: en / ml / hi)
   │
   ▼
POST /api/red-man/respond    ──► Sarvam-105B Conversations (LLM)
   │                         └──► Sarvam Bulbul v4 Pro (TTS: sarang_en_narration)
   ▼
In-character spoken + captioned reply (falls back gracefully to scripted line)
```

---

## Quick Demo

Visit **`/demo`** (or click **Quick Demo** on the main menu) for a 60–90 second interactive preview featuring the Bellkeeper's warning, the Christmas market, the Man in Red, the forbidden gift choice, and the optional live voice encounter — **without affecting your main save, inventory, dread, or ending collection**.

---

## Tech Stack

- **Framework**: Next.js 16.5.3 (App Router, Turbopack), React 19, TypeScript
- **Styling & Motion**: Tailwind CSS v4, Motion, Lucide Icons
- **State & Validation**: Zustand (versioned `localStorage` persistence), Zod
- **Audio**: Howler.js + Web Audio API radio/filter effects
- **AI**: Sarvam AI (`bulbul:v4-pro`, `saaras:v4`, `sarvam-105b-conversations`)
- **Tooling**: Bun (`bun test`, `bun run lint`, `bun run build`)

---

## Local Setup

```bash
# 1. Install dependencies
bun install

# 2. Configure environment variables
cp .env.example .env.local
# Set SARVAM_API_KEY in .env.local (required only for live Man in Red AI chat / voice generation)

# 3. Run locally
bun run dev
```

Open `http://localhost:3000`.

### Environment Variables (`.env.example`)

```env
SARVAM_API_KEY=your_sarvam_api_key_here
# Optional: global daily request cap for the live Man in Red encounter (default: 250)
RED_MAN_DAILY_CAP=250
```

### Verification Commands

```bash
bun test          # 44 automated tests (1,331 assertions)
bun run lint      # ESLint
bunx tsc --noEmit # TypeScript type check
bun run build     # Production build
```

---

## Deployment

Deploy directly to **Vercel** (or any Node/Next.js host):
1. Connect the GitHub repository.
2. Add `SARVAM_API_KEY` (and optional `RED_MAN_DAILY_CAP`) in your host's environment settings.
3. Build command: `bun run build` (or `next build`).

All development tools (`/dev`, `/dev/voice`, `/dev/voices`, and `/api/dev/*`) automatically return `404` when `NODE_ENV === "production"`.

---

## Credits & Attribution

- **Created by**: Not Insect
- **Voice, Speech Recognition & Dialogue AI**: Powered by [Sarvam AI](https://www.sarvam.ai/) (`bulbul:v4-pro`, `saaras:v4`, `sarvam-105b-conversations`)
- **Sound Effects & Ambience**: Chapters 6–7 audio effects are original procedural synthesis. Selected third-party recordings from Freesound (CC0 / CC BY) are cataloged in [docs/AUDIO-CREDITS.md](docs/AUDIO-CREDITS.md). *(Note: see [docs/production-audit.md](docs/production-audit.md) for remaining third-party license items to review before commercial release.)*

---

## Acknowledgements

Built for the **Sarvam Year-End Hackathon**. Thank you to the Sarvam AI team for expressive Indian-English voice synthesis, fast multilingual speech recognition, and conversational LLMs that made **Christmas Town: The Thirteenth Bell** possible.
