# Production-Readiness Audit — Christmas Town: The Thirteenth Bell

**Audit Date:** 2026-12-27  
**Scope:** Full repository audit across Chapters 1–7, `SceneForge` engine, Howler.js audio layer, Sarvam Bulbul v4 Pro TTS pipeline, visual assets, performance, security, licensing, and QA checks.  
**Game Logic Modified:** None (read-only audit).

---

## Executive Summary

The game compiles cleanly, passes all **42 automated tests** (`1,317` assertions), **TypeScript (`tsc --noEmit`)**, **ESLint** (`0` errors, `2` warnings), and **Next.js 16.5.3 production build** (`10/10` routes). Security hygiene around `SARVAM_API_KEY` and `/dev` route gating is solid.

However, **before a public/commercial launch**, the following **Critical** and **High** blockers should be addressed:

| Severity | Count | Key Themes |
| --- | :---: | --- |
| **Critical** | 3 | Restricted `CC BY-NC` audio committed in Git; unverified Chapter 5 third-party audio licenses (including 3 missing source URLs); header chapter/bell counter mismatch across Chapters 4–7 |
| **High** | 4 | Severely cropped panoramic WebPs in Chapter 1 (`764×202`, `768×212`); low-resolution Chapter 3 backgrounds (`555×274`); `4.8 MB` dev-only auditions shipped inside `public/audio/auditions/`; inline-callback fragility in Chapters 1–4 & missing in-chapter save/resume for Chapters 2–6 |
| **Medium** | 5 | `62 MB` total `public/` payload with eager image preloading; legacy `SCENES` metadata mismatch in `DevToolbar.tsx` & `shared.ts`; `church-ambience-alt.mp3` contains echoing footsteps; unverified voice mix by ear across Chapters 5–7; `<img>` optimization warnings |
| **Low** | 3 | Two unresolved Chapter 3 Freesound licenses (`wood-carving.mp3`, `music-box.mp3`); Chapter 6 final echo achieved via pacing rather than reverb; `localStorage` SSR warning during `next build` |

---

## 1. Critical Findings

### C1. Three `CC BY-NC` (Non-Commercial) Audio Files Committed to Git
- **Affected Files:**
  - `public/audio/ambience/car-driving.mp3` (`freesound.org/s/245080`, `CC BY-NC`)
  - `public/audio/ambience/christmas-music.mp3` (`freesound.org/s/86650`, `CC BY-NC 4.0`)
  - `public/audio/sfx/key-on-table.mp3` (`freesound.org/s/593520`, `CC BY-NC 3.0`)
- **Root Cause:** Third-party Freesound clips with non-commercial licenses were committed in `04c02c7` and `63b3a2f` (see `docs/AUDIO-CREDITS.md`).
- **Recommended Fix:** Replace all three with verified `CC0` / `CC BY 4.0` recordings or procedural synthesis before any commercial/monetized release, and add an in-game Credits modal for `CC BY` attribution compliance.

### C2. All 12 Chapter 5 Third-Party MP3 Licenses Are Unverified (3 Missing Source URLs)
- **Affected Files:** `docs/assets/chapter-05-audio-manifest.json`, plus 12 MP3s in `public/audio/ambience/` and `public/audio/sfx/`:
  - 9 Freesound URLs unverified: `church-ambience.mp3` (`788451`), `church-ambience-alt.mp3` (`25519`), `church-door-open.mp3` (`713545`), `church-footsteps.mp3` (`51163`), `lantern-down.mp3` (`368654`), `gear-turn.mp3` (`135647`), `gear-lock.mp3` (`160657`), `mechanism-stop.mp3` (`452233`), `staircase-creak.mp3` (`51163`).
  - **3 unresolved origins (`source_url: null`):** `rope-movement.mp3`, `mechanism-running.mp3`, `church-bell-close.mp3`.
- **Root Cause:** Chapter 5 audio pack was imported with `"source_license": "unverified"`.
- **Recommended Fix:** Verify each Freesound page directly, update `docs/AUDIO-CREDITS.md`, and replace the 3 assets lacking confirmed source URLs before publishing.

### C3. Header Chapter Counter & Bell Count Out of Sync with Actual 7-Chapter Flow
- **Affected Files:** `src/components/GameHeader.tsx` (lines 67–69, 86–97), `src/data/chapters/shared.ts` (lines 11–74), `src/components/DevToolbar.tsx` (lines 8–17).
- **Root Cause:** `SCENES` defines 8 legacy scenes with `church` (`order: 5`) before `post_office` (`order: 6`), while the playable flow is 7 chapters where Post Office is **Chapter 4** (`6/8` displayed), Church is **Chapter 5** (`5/8` displayed), Market/Man in Red is **Chapter 6** (`7/8` displayed), and Clock Tower is **Chapter 7** (`8/8` displayed). `engine.bellCount` also remains stuck at `1/13` in the header during Chapters 2–6 because interactive scenes advance outside `SceneForge` choices.
- **Recommended Fix:** Align chapter labels/order (`1/7`–`7/7`) and `clockLabel` overrides for the active interactive chapters, and sync `engine.bellCount` when Chapter 7 reaches the 12th and 13th bells.

---

## 2. High Findings

### H1. Chapter 1 Contains Severely Panoramic/Low-Height WebPs
- **Affected Files:**
  - `public/scenes/chapter-01/car-broken.webp`: **764×202** (3.78:1)
  - `public/scenes/chapter-01/figure-disappears.webp`: **768×212** (3.62:1)
- **Root Cause:** Two images were generated/cropped as wide strips rather than 16:9 (`1672×941` like the other 4 Chapter 1 scenes).
- **Impact:** With `object-cover`, mobile portrait and desktop 16:9 viewports severely crop and upscale these two key opening shots.
- **Recommended Fix:** Regenerate both at `1672×941` (16:9) matching the rest of Chapter 1.

### H2. All 10 Chapter 3 Scene Backgrounds Are Low Resolution (`555×274`)
- **Affected Files:** All 10 files in `public/scenes/chapter-03/` (`555×274` or `555×275`, 31–49 KB each).
- **Impact:** Noticeably soft/pixelated on desktop and Retina displays compared to Chapters 2, 4, 5, 6, and 7 (`1672×941`).
- **Recommended Fix:** Upscale or regenerate Chapter 3 scenes at `1672×941`.

### H3. `4.8 MB` of Dev-Only Casting Auditions Live Inside `public/audio/auditions/`
- **Affected Files:** `public/audio/auditions/` (`4.8 MB`), served publicly in production builds even though `/dev/voice` is blocked in production.
- **Root Cause:** Audition takes generated during voice casting were saved under `public/`.
- **Recommended Fix:** Move casting auditions out of `public/` (e.g., into a gitignored `scripts/voice-lab-cache/` directory) or remove unneeded takes to shrink the production payload.

### H4. Incomplete Mid-Chapter Save/Resume & Legacy Callback Fragility in Chapters 1–4
- **Affected Files:** `src/store/gameStore.ts`, `src/components/OpeningCarScene.tsx`, `src/components/ChapterTwoScene.tsx`, `src/components/ChapterThreeScene.tsx`, `src/components/ChapterFourScene.tsx`.
- **Root Cause:** Chapter 7 persists `chapterSevenScene` and `chapterSevenPlacedMemories`, whereas Chapters 1–6 only persist the chapter node ID (reloading mid-chapter restarts that chapter's opening view, though collected items/evidence/flags are kept). Additionally, Chapters 5–7 use stable callback refs to prevent rerender teardowns; Chapters 1–4 rely on `eslint-disable` `[active, initialView]` arrays.
- **Recommended Fix:** Optionally persist sub-scene view IDs for Chapters 2–6 if mid-chapter resume is required, and consider adopting the stable callback-ref pattern in Chapters 1–4 for consistency.

---

## 3. Medium Findings

### M1. Large `public/` Payload (`62 MB`) & Eager Per-Chapter Image Preloading
- **Affected Files:** `public/` (`62 MB` total: `42 MB` audio, `20 MB` scenes). Largest single files are ambience MP3s (`564–832 KB` each) and `christmas-morning.webp` (`489 KB`).
- **Impact:** All chapter components eagerly create `new Image()` objects for every image in that chapter on mount (e.g. 19 images in Chapter 7 = `6.4 MB` upfront on mobile).
- **Recommended Fix:** Compress ambience MP3s (e.g., `96–128 kbps` mono/joint-stereo), remove `public/audio/auditions/`, and preload only the current + next 1–2 views instead of all 19 at once.

### M2. Unused `church-ambience-alt.mp3` Contains Echoing Footsteps
- **Affected File:** `public/audio/ambience/church-ambience-alt.mp3` (`696 KB`).
- **Root Cause:** Verified by listening during the Chapter 5 bugfix pass: `church-ambience.mp3` is clean quiet room tone, while `church-ambience-alt.mp3` contains audible echoing footsteps. It is not played in-game (only kept on disk/manifest).
- **Recommended Fix:** Remove `church-ambience-alt.mp3` before shipping or keep it out of runtime manifests.

### M3. Voice Performances & Procedural SFX Need Full Live Playtest by Ear
- **Affected Chapters:** Chapter 5 (`girish_en_documentary` Bellkeeper), Chapter 6 (`sarang_en_narration` Man in Red + 10 synthetic MP3s), Chapter 7 (`shubh_en_narration` Clockmaker, `neha_en_latenight` Daughter + 15 synthetic MP3s).
- **Root Cause:** All WAVs pass automated `RIFF/WAVE` header and size checks with `warnings=[]`, and audio lifecycles are clean, but subjective emotional delivery, cross-chapter volume balance, and procedural SFX feel require a full human playthrough on headphones.

### M4. Legacy `SCENES` Ordering & Story Text Drift in `DevToolbar.tsx`
- **Affected Files:** `src/components/DevToolbar.tsx`, `src/data/chapters/`.
- **Root Cause:** `DevToolbar.tsx` lists `Church` before `Post Office`, and still labels Chapter 6 as `"Santa's House"`.
- **Recommended Fix:** Update `SCENE_SEQUENCE` labels/order to match the 7-chapter playable arc (1: Car, 2: Town Square, 3: Toymaker, 4: Post Office, 5: Church, 6: Man in Red, 7: Clock Tower).

### M5. Non-Blocking `@next/next/no-img-element` Warnings
- **Affected Files:** `src/components/ChapterSevenCompletion.tsx` (lines 49, 75).
- **Recommended Fix:** Keep as-is or switch to `next/image` (with `unoptimized` if static assets remain uncached) to eliminate ESLint warnings.

---

## 4. Low Findings

### L1. Two Unresolved Chapter 3 Freesound Licenses
- **Affected Files:** `public/audio/sfx/wood-carving.mp3` (`654926`), `public/audio/ambience/music-box.mp3` (`162791`) documented in `docs/AUDIO-CREDITS.md`.
- **Recommended Fix:** Confirm live Freesound pages or swap for verified `CC0` recordings.

### L2. Chapter 6 Final Line Echo Not Applied via Web Audio
- **Affected File:** `src/components/ChapterSixScene.tsx` (`tower` line).
- **Recommended Fix:** Optional polish: apply a subtle Web Audio delay/reverb tail on `"Go on, then. Ask him what happened."` if desired.

### L3. Non-Fatal `localStorage` SSR Warning During `next build`
- **Output:** `ExperimentalWarning: localStorage is not available because --localstorage-file was not provided.`
- **Root Cause:** Zustand `persist` initializes during static prerendering under Node 22+. Runtime behavior in browsers is unaffected.

---

## 5. Verification Checklist Results

### Gameplay & Endings (All 7 Chapters)
- [x] **Chapter 1 → 2 → 3 → 4 → 5 → 6 → 7** connected end-to-end in `GameClient.tsx`.
- [x] **Chapter 5** bug fixed: stable callback refs, `"Inspect the rope"` hotspot, 8s inactivity hint, clean `church-ambience.mp3`.
- [x] **Chapter 6** gift accept/refuse, evidence confrontation (`photo`, `letter`, fallback `doubt`), blackout fork (`trap` returns to `prints` without softlock), single dread penalty (`addDreadOnce`).
- [x] **Chapter 7** memory restoration puzzle (any order, duplicate prevention, recovery button for older saves), `12/13` climax, all 3 endings (`christmas-morning`, `fourteenth-christmas`, `one-more-chance` gated by `giftAccepted === false` + 3/3 memories), persistent `discoveredEndings`.

### Audio & Sarvam Consistency
- [x] **0 unused audio files** outside `public/audio/` references (all dialogue WAVs referenced in chapter cue modules).
- [x] **Dialogue WAV counts verified on disk:**
  - Ch 1: `first-whisper.wav` (`varun_en_suspense`)
  - Ch 2: `14` WAVs (`dev_en_conversational`, `ishita_en_stories`)
  - Ch 3: `24` WAVs (`dev_en_conversational`, `shubh_en_narration_gentle`)
  - Ch 4: `18` WAVs (`dev_en_conversational`)
  - Ch 5: `23` WAVs (`dev_en_conversational`, `girish_en_documentary`)
  - Ch 6: `21` WAVs (`dev_en_conversational`, `sarang_en_narration`)
  - Ch 7: `30` WAVs (`dev_en_conversational`, `shubh_en_narration`, `sarang_en_narration`, `neha_en_latenight`, `varun_en_suspense`)
- [x] **No looping one-shot SFX** across Chapters 5–7 (`loop: true` restricted to ambience beds only).

### Security & Repository Hygiene
- [x] **`SARVAM_API_KEY` server-side only**; zero `NEXT_PUBLIC_` secrets; zero keys in `src/` or Git history.
- [x] **Only `.env.example` tracked** (no `.env.local`, no caches, no ZIPs, no `.DS_Store`, no `preview.html`).
- [x] **All 5 dev guards active in production:** `/dev`, `/dev/voice`, `/api/dev/voice/approve`, `/api/dev/voice/generate`, and `DevToolbar.tsx` all gate on `process.env.NODE_ENV === "production"`.
- [x] **Clean `package.json`** — all runtime deps (`howler`, `lucide-react`, `motion`, `next`, `react`, `react-dom`, `zod`, `zustand`) are actively used.

### Automated QA Suite
- **`bun test`**: **42 pass, 0 fail** (`1,317` assertions across 13 files)
- **`bun run lint`**: **0 errors**, 2 warnings (`@next/next/no-img-element` in `ChapterSevenCompletion.tsx`)
- **`bunx tsc --noEmit`**: **0 errors**
- **`bun run build`**: **Passed** (`10/10` routes compiled cleanly)
