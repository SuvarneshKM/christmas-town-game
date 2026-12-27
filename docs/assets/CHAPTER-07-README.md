# Christmas Town — VII · The Thirteenth Bell

Extract the ZIP fully, then open preview.html in a browser. Keep public/ beside it. Choose the prior gift decision using the first button, then approach the door. Audio starts on interaction. Use Restart to change the gift history. The ending counter lasts until page reload. The offline demo has captions and synthesized effects. It uses no account, network or API key.

## Next.js handoff
Merge public/ and docs/ at the project root. Keep preview.html local. The demo is self-contained and embeds a copy of the JSON data. The project can read the four manifests in docs/assets directly. See preview.html for the executable transition rules. The story assumes possession of Chapter 4’s letter and Chapter 5’s photograph. Seed these in /dev. If older saves lack one, offer a memory recap to recover it. Grant the pocket watch on inspection. The portrait on the desk is optional.

Resolve scene background names under /scenes/chapter-07/ with .webp appended. Derive controls and objectives from current actions. Persist scene, line index, evidence, giftAccepted, placed item IDs and ending history. Store endings separately from the current run. Keep a subtitle fallback and Continue available if speech fails. Guard double taps and cancel stale audio and timers. Show the exact 11:59 PM and 11:47 PM clues as UI text since painted dials are approximate. Allow for visual differences between separately rendered scenes.

## Memory puzzle and ending rules
In puzzle, offer each unplaced item once. Each item scene adds its own ID to the set, plays evidence-place once and reveals a spoken memory. On return to puzzle with three unique items, redirect to restored. The order is free. Advance the displayed bell count to twelve at twelve. The two midnight paths use one thirteenth toll. The roadside path returns to 11:47 before the toll.

- Truth leads to Christmas Morning (home), even after accepting the gift.
- Accepting the final offer leads to The Fourteenth Christmas (loop).
- Return to the road (chance) requires all memories and Chapter 6 giftAccepted explicitly false. Confirm a missing gift decision in testing instead of silently assuming refusal. Stop the car to reach One More Chance (secret).

## Sound and casting
All 15 MP3s use original digital synthesis. No recordings, third-party samples or music are embedded. The sound-design choices are stylized. Only tower-ambience and morning-ambience loop. Start tower ambience on opening the door and stop at choice. Start morning ambience at morning. Stop all sounds on restart. Fade beds in production, duck effects under speech and let the bell attack sound before speech. Play stairs once per climb and stop on navigation. For deeper continuity in the full game, reuse your existing cleared Chapter 1 engine and radio sounds on reset and home. These are optional and absent from this preview.

The dialogue script contains 30 lines, performance directions and target paths. Generate WAVs separately with your Sarvam workflow, sending only the spoken text. Keep the existing player, Man in Red and radio voices. Cast the clockmaker with restrained grief and a lighter voice for the daughter. Leave space after his last sentence before midnight. Do not ship API credentials.

## Test scope
The standalone logic test covers both gift histories, optional portrait, six placement orders and all allowed endings. Browser layout, timing, voice mix, saving, and integration with earlier chapters need in-game testing. A completion dashboard and social sharing are outside this asset preview.
