# Voice Audit — Christmas Town: The Thirteenth Bell

**Audit Date:** 2026-12-28  
**Model:** Sarvam AI `bulbul:v4-pro` (`en-IN`, `24000 Hz`, mono WAV)  
**Scope:** All 7 playable chapters (**131 dialogue WAV files**, **482.3 seconds / 8m 02s** total).

---

## 1. Summary by Chapter

| Chapter | Title | WAV Files | Total Duration | Speakers Used | Missing / Bad Headers |
| :---: | --- | ---: | ---: | --- | :---: |
| **1** | The Arrival | 1 | 6.8 s | `varun_en_suspense` (Radio) | 0 |
| **2** | The Town Square | 14 | 54.1 s | `dev_en_conversational` (Player), `ishita_en_stories` (Woman) | 0 |
| **3** | The Toymaker's Workshop | 24 | 56.5 s | `dev_en_conversational` (Player), `shubh_en_narration_gentle` (Toymaker) | 0 |
| **4** | The Forgotten Letter | 18 | 59.1 s | `dev_en_conversational` (Player & past-loop self) | 0 |
| **5** | The Bellkeeper | 23 | 81.0 s | `dev_en_conversational` (Player), `girish_en_documentary` (Bellkeeper) | 0 |
| **6** | The Man in Red | 21 | 87.0 s | `dev_en_conversational` (Player), `sarang_en_narration` (Man in Red) | 0 |
| **7** | The Thirteenth Bell | 30 | 137.8 s | `dev_en_conversational`, `shubh_en_narration`, `sarang_en_narration`, `neha_en_latenight`, `varun_en_suspense` | 0 |
| **Total** | **7 Chapters** | **131** | **482.3 s** | **7 distinct character voices** | **0** |

---

## 2. Character Voice Assignments & Direction

| Character | Assigned Speaker | Chapters | Line Count | Target Performance Direction |
| --- | --- | :---: | ---: | --- |
| **Player** | `dev_en_conversational` | 2, 3, 4, 5, 6, 7 | 62 | Natural, conversational, increasingly frightened, then emotionally overwhelmed and honest. |
| **Radio (`104.3 FM`)** | `varun_en_suspense` | 1, 7 | 2 | Mysterious, unsettling, intimate; warms slightly on Ending A sunrise line (`home-01`). |
| **Mysterious Woman** | `ishita_en_stories` | 2 | 7 | Cheerful greeting shifting to confused, uneasy, secretive, and terrified. |
| **Toymaker** | `shubh_en_narration_gentle` | 3 | 13 | Elderly, calm, suspicious, slow, and secretive; restrained rather than theatrical. |
| **Bellkeeper** | `girish_en_documentary` | 5 | 15 | Experienced, authoritative, grieving, genuinely frightened when danger approaches. |
| **Man in Red** | `sarang_en_narration` | 6, 7 | 11 | Calm, charming, manipulative, quietly terrifying on cold drops and whispers. |
| **Clockmaker** | `shubh_en_narration` | 7 | 12 | Grieving father, emotionally exhausted, vulnerable, relieved when releasing his wish. |
| **Little Girl (Daughter)** | `neha_en_latenight` | 7 | 3 | Gentle, innocent, distant, and reassuring. |

---

## 3. Consistency & Quality Observations

1. **All 131 WAV files exist and have valid `RIFF/WAVE` headers** (`bad_hdr = 0`).
2. **Consistent core identity across chapters:**
   - Player stays on `dev_en_conversational` in Chapters 2–7.
   - Radio stays on `varun_en_suspense` in Chapters 1 and 7.
   - Man in Red stays on `sarang_en_narration` in Chapters 6 and 7.
3. **Speaker proximity note (Toymaker vs. Clockmaker):**
   - Toymaker (`shubh_en_narration_gentle`) and Clockmaker (`shubh_en_narration`) are variants of the same base voice family. While they appear in separate chapters (Ch 3 and Ch 7), auditioning an alternative speaker for either role (e.g., `rustom_en_suspense` or `deven_en_conversation`) in `/dev/voices` is recommended if they sound too similar back-to-back.
4. **Chapter 2 legacy cache schema:**
   - `scripts/chapter2-voice-cache.json` does not store per-line `speaker` metadata like Chapters 3–7; verify line speakers directly via `/dev/voices` if regenerating any Chapter 2 clip.
5. **No production audio overwritten automatically:**
   - All `/dev/voices` auditions are cached outside `public/` in `scripts/voice-lab-cache/` and only overwrite a target WAV when **Approve Voice** is explicitly clicked.

---

## 4. Priority Lines Recommended for Emotional Audition

| Chapter | Line ID | Character | Why Audition |
| :---: | --- | --- | --- |
| **1** | `first-whisper` | Radio | Sets the game's tone; ensure desperation without robotic distortion. |
| **2** | `woman-fear` / `woman-whisper` | Woman | Key transition from warmth to dread. |
| **3** | `dont-trust-red` | Toymaker | Whispered hook introducing the Man in Red. |
| **4** | `letter-12` | Past-Loop Player | Climax of the Forgotten Letter confession. |
| **5** | `rope-warning` / `escape` | Bellkeeper | High-urgency shouts — confirm natural stress rather than flat loudness. |
| **6** | `response` / `answer` / `tower` | Man in Red | Key warmth-to-menace pivots (`"That's a first."`, cold drop, final line). |
| **7** | `truth-01` / `truth-04` / `reunion-01` / `stop-01` | Player, Clockmaker, Daughter | Emotional payoff across Endings A and C. |

---

## 5. Audition Tooling

Open **`/dev/voices`** in development (`bun run dev`) to audition any line across all 7 chapters with:
- Character, chapter, and dialogue selectors
- Original (A) vs. generated sample (B) playback & replay
- Background ambience mix toggle (per-chapter real MP3 bed)
- Alternative `bulbul:v4-pro` speaker, pace, pitch, loudness, and supported expression tags
- Pre-generation **estimated character usage** readout
- Explicit **Approve Voice** flow (never auto-overwrites production WAVs)
- Fully gated out of production (`NODE_ENV === "production"` → HTTP 404).
