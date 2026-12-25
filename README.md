# Christmas Town: The Thirteenth Bell

> *Everyone celebrates. Nobody leaves.*

An audio-first, image-based psychological horror game built with Next.js, React, Howler.js, Zustand, and Sarvam Bulbul v4 Pro character voices.

## Implemented Chapters

- **Chapter 1 — Arrival (`11:47 PM`)**
  - Driving through falling snow toward Christmas Town with layered engine and cabin wind ambience.
  - Engine failure, interactive ignition attempt, automatic car radio tuning (`104.3 FM`), mysterious warning dialogue, figure apparition/flicker, exiting the car, snow footsteps, and church bell at the town entrance.
- **Chapter 2 — The Town Square**
  - Continuous town ambience with location-reactive, distant music-box Christmas music.
  - Interactive hotspots for the **Christmas Tree**, **Mysterious Present** (dynamic `"To You"` / player name gift tag overlay), **Clock Tower** (`11:47 PM` stopped hand overlay with abruptly halted ticking), and **Toy Shop**.
  - Sequential 14-clip spoken narration & woman encounter conversation with background ducking, church bell reaction, wooden door close/open, shop chime, and transition into Chapter 3.
- **Chapter 3 — The Toymaker**
  - Workshop entrance chime, door close, ambience, distant music box, and wood-carving loop.
  - Optional non-blocking exploration: **Miniature Town**, **Figurine Shelf** (`figurine-movement.mp3`), and **Music Box** (close lid → 2s silence → muffled Web Audio low-pass melody resuming while closed).
  - Workbench confrontation, open duplicate-figurine drawer, post office brass key pickup (duplicate-proof persistent inventory), exit transition, and **Chapter 4 — The Forgotten Letter** teaser card.

> **Note:** Chapter 4 (*The Forgotten Letter*) and later chapters have not been implemented yet.

## How to Play

1. Click **Start Game** on `/` (or **Resume Saved Prologue** when a local save exists).
2. Enable audio at the headphone recommendation gate (subtitles are optional and toggleable).
3. Click glowing world hotspots to inspect objects, collect optional evidence, and progress.
4. Progress saves automatically in `localStorage`.

## Sarvam Bulbul v4 Pro Integration

- Server-side TTS service in [`src/lib/sarvam/client.ts`](src/lib/sarvam/client.ts) using `bulbul:v4-pro`, `language_code: en-IN`, `24000 Hz` clean WAV output, `pace`, `pitch`, and `loudness` controls.
- `SARVAM_API_KEY` is strictly server-side — never exposed to the client.
- Pre-generated character dialogue WAVs live in `public/audio/first-whisper.wav`, `public/audio/dialogue/chapter-02/`, and `public/audio/dialogue/chapter-03/`.
- Radio filtering is applied live at playback via Web Audio API so master WAVs remain clean.
- Batch scripts: `scripts/generate-voices.ts`, `scripts/generate-chapter2-voices.ts`, `scripts/generate-chapter3-voices.ts`, and `scripts/generate-casting-auditions.ts`.

## Local Setup

```bash
bun install
cp .env.example .env.local
# Add your SARVAM_API_KEY to .env.local (required only for generating new voices)
bun run dev
```

Open `http://localhost:3000`.

## Developer Testing Routes (Dev-Only)

All developer routes and APIs return **404** when `NODE_ENV === "production"`:

- `/dev` — Scene selector, progression map, Chapter 2 & 3 interactive previews, live audio debug telemetry, inventory/evidence/flag inspector, and audio file previews.
- `/dev/voice` — **Voice Director's Lab** for auditioning verified `bulbul:v4-pro` speakers, casting comparisons, generating 3 alternative takes, caching, and explicitly approving clean WAV takes.
- In-game toolbar hotkeys (dev mode only): `F2` (toggle toolbar), `Shift + Left/Right` (previous/next scene).

## Verification

```bash
bun test
bun run lint
bunx tsc --noEmit
bun run build
```

## Current Limitations

- Chapter 3 scene WebPs are `555×274`/`555×275` contact-sheet crops framed cleanly with blurred ambient fills rather than native `1672×941` renders.
- `public/audio/ambience/workshop-ambience.mp3` is a temporary substitute pending final workshop room tone.
- Several Freesound MP3 source licenses in `docs/assets/chapter-01-audio-manifest.json`, `docs/assets/chapter-02-audio-manifest.json`, and `docs/assets/chapter-03-audio-manifest.json` are still marked **unverified** and must be checked before public redistribution.
- Node emits a non-fatal `ExperimentalWarning: localStorage is not available` during static prerendering from Zustand's `persist` middleware; browser persistence functions normally.

## Credits & Asset Manifests

Source URLs and editing notes for ambience and SFX recordings are tracked in:
- `docs/assets/CHAPTER-01-README.txt` & `docs/assets/chapter-01-audio-manifest.json`
- `docs/assets/CHAPTER-02-README.md` & `docs/assets/chapter-02-audio-manifest.json`
- `docs/assets/CHAPTER-03-README.md` & `docs/assets/chapter-03-audio-manifest.json`
