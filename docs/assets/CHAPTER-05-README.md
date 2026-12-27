# Christmas Town — Chapter 05: The Bellkeeper

Merge `public/` and `docs/` into the existing Next.js project root. This pack is the artwork, edited sound effects, and interaction/dialogue specification, not a game-code implementation.

## Gameplay (approximately 3–5 minutes)

The letter leads the player into the abandoned church. An elderly Bellkeeper recognizes the player from previous loops, reveals the clockmaker's daughter's identity, and explains why Christmas Eve cannot end. The approaching bell forces the player to help stop the clockwork before fleeing to find the man in red. The Thirteenth Bell must not ring in this chapter; use one ordinary warning toll, leaving the final bell for the later climax.

### Scene and sound sequence

Use the existing audio manager. Play the relevant one-shot only when its action occurs; cancel old transition timers on scene changes, and avoid layering dialogue with loud effects.

| Beat | Background | Event and audio |
|---|---|---|
| Arrive | `church-exterior.webp` | Reuse earlier snow footsteps and outside wind; play `arrival`. |
| Approach | `church-entrance.webp` | Click door to enter. Start `church-door-open.mp3` during transition; fade outdoors to looping `church-ambience.mp3`. |
| Explore | `church-interior.webp` | Use `church-footsteps.mp3` during actual movement or first entrance. Offer the rope and altar as inspectable hotspots. |
| Forbidden rope | `bell-rope.webp` | On inspect, play `rope-movement.mp3`; don't ring the bell. Interrupt with `rope-warning`. |
| Someone appears | `bellkeeper-emerges.webp` | Brief hold before conversation. |
| Talk | `bellkeeper-facing.webp` | Play `letter-found`, `letter-request`, `remembered` in order. Hand over the letter for examination, but retain the clue. |
| Examine altar | `church-altar.webp` | On inspect, play `lantern-down.mp3`. Reveal photograph hotspot. |
| Photograph | `clockmaker-photograph.webp` | Add photo evidence once; play `girl-recognized`, `girl-question`, `girl-identity`, `daughter`, `wish`, `curse`. |
| Mechanism starts | `church-interior.webp` | Start looping `mechanism-running.mp3` quietly; play `mechanism-awakes`. |
| Climb tower | `bell-tower-stairs.webp` | Play `staircase-creak.mp3` when player climbs; increase machine gain gently. |
| Gear puzzle | `bell-mechanism.webp` | Play `gear-instruction`; click to rotate each gear marker, play `gear-turn.mp3` once per accepted click. |
| Gear solved | `bell-tower-interior.webp` | `gear-lock.mp3`, fade running loop, then `mechanism-stop.mp3`; play `gear-solved` and the remaining conversation through `warning`. |
| Escape | `bell-tower-interior.webp` then `church-exit.webp` | Brief moment of silence, then one `church-bell-close.mp3` toll; duck it for `escape`. Exit to snowy village, reuse outdoor wind. Play `objective`; unlock Chapter 6. |

If the player initially visits the altar before meeting the Bellkeeper, show the photo but defer dialogue until they meet him; never require repeated inspection for a clue already collected. Do not present a long narration block; short subtitles, one line at a time, with replay/skip controls and a clear hotspot prompt. Inspectable props must not disappear when captions change.

## Gear interaction

Use HTML/CSS/SVG or the existing hotspot layer, not painted text. Place three independently clickable markers over the three gears visible in `bell-mechanism.webp` (suggested normalized centers (x, y): (0.23, 0.48), (0.49, 0.46), (0.76, 0.48); verify on mobile and with background object-fit transforms). 

- Start at rotations `[90, 270, 180]` in degrees. Each interaction rotates its selected marker clockwise by 90 degrees.
- Goal: all three markers at 0 degrees (12 o’clock). Show a small visible target mark above each gear. This is a fictional pattern puzzle, not a real mechanical repair simulation.
- Each click updates only its marker and plays one gear-turn sound. On success, freeze all inputs immediately; play the lock sound once, stop the machine loop, then transition.
- Hint after about 15 seconds: “The three marks need to point up.” No actual hard timer or irreversible fail on the first playtest. Let the audio create the urgency.
- Key accessible: each gear can receive keyboard focus and activate with Enter/Space. Add a clear label with its current rotation. Prevent duplicated events if a user clicks rapidly.

## State and testing

Use the existing save/state schema, preserving earlier evidence. Suggested additions: `metBellkeeper`, `clockmakerPhoto`, `bellMechanismSolved`, `bellkeeperWarning`, and `chapter05Complete`. Photograph and warning must be registered on the main story path regardless of interaction order; photo evidence can inform the later truth ending. Progress after the final exit choice, not on a background timer.

Add Chapter 5 to the existing `/dev` chapter selector, including Chapter 4’s letter/evidence in the test start state. Validate the full path, repeated clicks, refresh/resume, chapter skip, subtitle replay, touch and keyboard, and muted audio. Avoid overlapping the earlier chapter's ambience. Keep testing controls out of the production route.

## Audio delivery and limitations

MP3 effects are edited from your uploaded `audio-5.zip`. The primary ambience and mechanism running sound are crossfaded loops; optional alternate church ambience can replace the primary loop, not be layered with it. MP3 decoder padding may leave a small loop seam depending on browser; use loop-safe playback and audition in the game. All crops were selected from source descriptions and waveform/duration analysis; they were not auditioned by ear. Rope movement, lantern set-down, door-lock gear engagement and the staircase/nave movement are substitutes from similar recordings, not dedicated recordings of those exact props. Check them especially closely. 

The audio manifest contains per-file source details, timing, edit filters, suggested volume, and license status. The sound source licenses are **unverified**. Verify the original recording's permission, attribution, and redistribution terms before committing or publishing these MP3s. Source URLs for three downloads are left null because their exact pages could not be confirmed by filenames alone.

## Sarvam dialogue

The dialogue manifest contains 23 individual lines, speaker roles, performance direction and expected WAV paths. Actual Bulbul v4 Pro output is **not** included. Continue the approved Player voice from Chapters 1–4 and audition one consistent elderly Bellkeeper speaker. Use each line's performance direction to guide tags/settings supported by your current Sarvam integration; don't send the directions as spoken text. Keep urgent lines brisk, grieving lines slower and quieter, and allow breath-sized pauses. Generate each WAV separately, normalize dialogue gently, and duck ambience/effects during speech. Never commit keys. Test voice quality in `/dev` before release.

## Artwork

Twelve separate cinematic backgrounds are generated for this chapter. See the image manifest for filenames and exact pixel dimensions. The images were generated as related shots of the same church; they are not guaranteed pixel-perfect matches. The rendered photograph is illustrative; use UI text to communicate its evidence if needed.
