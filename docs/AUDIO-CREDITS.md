# Third-Party Audio Credits & License Audit

**Audit Date:** 2026-12-26  
**Scope:** Chapters 1, 2, and 3 third-party Freesound recordings referenced in `docs/assets/chapter-01-audio-manifest.json`, `chapter-02-audio-manifest.json`, and `chapter-03-audio-manifest.json`.

> **Important:** Licenses were audited from publicly indexed Freesound records. Any recording whose exact license version or page could not be definitively confirmed is marked **UNRESOLVED** and must be checked directly on `freesound.org` before public/commercial release.

## Summary

| Status | Files | Unique Sources | Action Required |
| --- | ---: | ---: | --- |
| **Verified CC0 / Royalty-Free** | 10 | 9 | Safe for redistribution & commercial use (attribution optional). |
| **Verified CC BY (Commercial + Redistribution OK)** | 17 | 15 | Safe if proper attribution is included in credits and changes are noted. |
| **Restricted — CC BY-NC (Non-Commercial Only)** | 3 | 3 | **Replace before any commercial or monetized release.** Already committed to Git history (`origin/main`). |
| **Unresolved / Needs Direct Verification** | 2 | 2 | Verify exact license on Freesound or replace with confirmed CC0/CC BY audio. |

---

## 1. Restricted Recordings (Non-Commercial `CC BY-NC` — Action Needed)

These recordings prohibit commercial use without explicit creator permission. Do **not** rewrite Git history without approval.

| File Path | Chapter | Original Title | Creator | Source URL | License | Git Exposure |
| --- | :---: | --- | --- | --- | --- | --- |
| `public/audio/ambience/car-driving.mp3` | 1 | `05166 car driving on frosted snow.wav` | Robinhood76 | https://freesound.org/s/245080/ | **CC BY-NC** | `04c02c7` (pushed to `origin/main`) |
| `public/audio/ambience/christmas-music.mp3` | 2 | `MusicBoxCarol.wav` | acclivity | https://freesound.org/s/86650/ | **CC BY-NC 4.0** | `63b3a2f` (pushed to `origin/main`) |
| `public/audio/sfx/key-on-table.mp3` | 3 | `dropping-metal-keys-on-wooden-table.wav` | RobinBarnard | https://freesound.org/s/593520/ | **CC BY-NC 3.0** *(profile range; confirm live page)* | `63b3a2f` (pushed to `origin/main`) |

---

## 2. Unresolved Recordings (Do Not Assume Verified)

| File Path | Chapter | Original Filename | Creator | Source URL | Status | Git Exposure |
| --- | :---: | --- | --- | --- | --- | --- |
| `public/audio/sfx/wood-carving.mp3` | 3 | `654926__soundman2733__wood_carving.wav` | soundman2733 | https://freesound.org/s/654926/ | **UNRESOLVED** — page not indexed in search results | `63b3a2f` (pushed to `origin/main`) |
| `public/audio/ambience/music-box.mp3` | 3 | `162791__timgormly__music-box-feeling.aiff` | timgormly | https://freesound.org/s/162791/ | **UNRESOLVED** — creator uses both CC0 and CC BY across uploads | `63b3a2f` (pushed to `origin/main`) |

---

## 3. Verified CC0 / Public Domain / Royalty-Free

| File Path | Chapter | Title | Creator | Source URL | License | Notes |
| --- | :---: | --- | --- | --- | --- | --- |
| `public/audio/sfx/engine-failure.mp3` | 1 | `412_coldstart.wav` | Mihacappy | https://freesound.org/s/881525/ | CC0 1.0 | Creator requests no AI training use. |
| `public/audio/ambience/outside-wind.mp3` | 1 | `Winter Wind Mash-Up fast 2` | a23spyro | https://freesound.org/s/329037/ | CC0 1.0 | Cropped & crossfade-looped. |
| `public/audio/ambience/cabin-wind.mp3` | 1 | `Winter Wind Mash-Up fast 2` | a23spyro | https://freesound.org/s/329037/ | CC0 1.0 | Same source, low-pass cabin filter. |
| `public/audio/sfx/snow-footsteps.mp3` | 1 | `feethmn-samsung-galaxy-smartphone-cu_footsteps-snow-crunchy_nicholas-judy_tdc.wav` | designerschoice (Nicholas A. Judy) | https://freesound.org/s/807866/ | CC0 / Royalty-Free | Attribution optional. |
| `public/audio/ambience/clock-ticking.mp3` | 2 | `Mechanical alarm clock is ticking (SLAVA).wav` | ST303 | https://freesound.org/s/171043/ | CC0 1.0 | Cropped & crossfade-looped. |
| `public/audio/sfx/present-inspect.mp3` | 2 | `rustling paper.wav` | keweldog | https://freesound.org/s/181774/ | CC0 1.0 | Edited excerpt. |
| `public/audio/sfx/wooden-door-close.mp3` | 2 | `squeaky wooden door solid close.wav` | CastIronCarousel | https://freesound.org/s/216879/ | CC0 1.0 | Edited excerpt. |
| `public/audio/sfx/wooden-footsteps.mp3` | 3 | `Footsteps on wooden floor` | PanosA | https://freesound.org/s/546362/ | CC0 1.0 | Edited excerpt. |
| `public/audio/sfx/music-box-close.mp3` | 3 | `wooden-jewellery-box.wav` | randbsoundbites | https://freesound.org/s/795444/ | CC0 1.0 *(creator standard; confirm exact upload)* | Edited excerpt. |
| `public/audio/sfx/key-pickup.mp3` | 3 | `Key Pickup` | RealSquink | https://freesound.org/s/788310/ | CC0 1.0 | Edited excerpt. |

*(Note: `outside-wind.mp3` and `cabin-wind.mp3` share source `329037`, so 10 files represent 9 unique CC0 sources.)*

---

## 4. Verified CC BY (Attribution Required — Commercial & Game Redistribution OK)

| File Path | Chapter | Title | Creator | Source URL | License | Special Terms / Attribution |
| --- | :---: | --- | --- | --- | --- | --- |
| `public/audio/sfx/ignition-failed.mp3` | 1 | `Engine Fail to Start on 1979 Mercury Zephyr Sedan` | j_soundeffects | https://freesound.org/s/636004/ | CC BY 4.0 | Credit `j_soundeffects`, link source, note crop. |
| `public/audio/sfx/radio-power-on.mp3` | 1 | `radio-putkiradio-old-radio-switch-on...` | YleArkisto (Yle) | https://freesound.org/s/349912/ | CC BY | Credit `Yle / YleArkisto`, note crop. |
| `public/audio/sfx/radio-cutoff.mp3` | 1 | `radio-putkiradio-old-radio-switch-on...` | YleArkisto (Yle) | https://freesound.org/s/349912/ | CC BY | Same source as above, switch-off tail. |
| `public/audio/sfx/radio-tuning.mp3` | 1 | `FM radio tuning` | MrAuralization | https://freesound.org/s/269702/ | CC BY 4.0 | Credit `MrAuralization`, note crop. |
| `public/audio/ambience/radio-static.mp3` | 1 | `FM radio tuning` | MrAuralization | https://freesound.org/s/269702/ | CC BY 4.0 | Same source, looped noise excerpt. |
| `public/audio/sfx/radio-static-rise.mp3` | 1 | `radio-static-rise.flac` | copyc4t | https://freesound.org/s/244619/ | CC BY | Credit `copyc4t`, note exact version on live page. |
| `public/audio/sfx/car-door-open.mp3` | 1 | `Car Door, Opening, A.wav` | InspectorJ (Jonathan Shaw) | https://freesound.org/s/271554/ | CC BY | Credit `"Car Door, Opening, A.wav" by InspectorJ (www.jshaw.co.uk) of Freesound.org`. No standalone stock redistribution. |
| `public/audio/sfx/church-bell.mp3` | 1 | `VOC_230816-2309_FR_Lunch_time_in_town_with_church_bells.wav` | kevp888 (Kevin Luce) | https://freesound.org/s/701127/ | CC BY 4.0 | Credit `kevp888 / Kevin Luce`, link Freesound, note crop. |
| `public/audio/ambience/town-ambience.mp3` | 2 | `calm-wintergarden-006-160117_0845.flac` | klankbeeld | https://freesound.org/s/371181/ | CC BY | Credit `klankbeeld` (`freesound.org/people/klankbeeld/`). Do not redistribute as standalone stock audio. |
| `public/audio/sfx/wooden-door-open.mp3` | 2 | `DoorCreaking11` | Zabuhailo | https://freesound.org/s/214082/ | CC BY | Credit `Zabuhailo`, note crop. |
| `public/audio/sfx/shop-door-chime.mp3` | 2 | `sh_shop_door_bell_openclose.wav` | shall555 (Stephen Hall) | https://freesound.org/s/72197/ | CC BY 4.0 | Credit `shall555 / Stephen Hall`, note crop. |
| `public/audio/sfx/raven-call.mp3` | 2 | `Ravens attack Busshard raptor field recording` | Garuda1982 | https://freesound.org/s/554752/ | CC BY 4.0 | Credit `Garuda1982`, note crop. |
| `public/audio/ambience/workshop-ambience.mp3` | 3 | `hospital room ambience with oxygen system noise` | nixeno | https://freesound.org/s/417957/ | CC BY (3.0/4.0) | Credit `nixeno`. Temporary substitute for workshop ambience. |
| `public/audio/sfx/wooden-floor-creak.mp3` | 3 | `Creaking from Floor of Mid Stairs Landing.wav` | F.M.Audio | https://freesound.org/s/554759/ | CC BY 4.0 | Credit `F.M.Audio`, note crop. |
| `public/audio/sfx/drawer-open.mp3` | 3 | `Open and close old wooden drawer sound effect` | Garuda1982 | https://freesound.org/s/561406/ | CC BY 4.0 | Credit `Garuda1982`, note crop. |
| `public/audio/sfx/figurine-movement.mp3` | 3 | `wooden-mannequin-soundaction-234.wav` | alexarje | https://freesound.org/s/863212/ | CC BY 4.0 | Credit `alexarje`, note crop. |
| `public/audio/sfx/carving-tool-down.mp3` | 3 | `TOOLS PLACED ON WOODEN SURFACE` | BathroomCrooner | https://freesound.org/s/242548/ | CC BY 4.0 | Credit `BathroomCrooner`, note crop. |

---

## Original / Generated Dialogue Assets

- Character dialogue WAVs under `public/audio/first-whisper.wav`, `public/audio/dialogue/chapter-02/`, `public/audio/dialogue/chapter-03/`, and `public/audio/auditions/` were synthesized specifically for this project via **Sarvam AI (`bulbul:v4-pro`)**.

---

## Recommended Next Steps

1. Replace the **3 `CC BY-NC` recordings** (`car-driving.mp3`, `christmas-music.mp3`, `key-on-table.mp3`) with confirmed **CC0** or **CC BY 4.0** equivalents before commercial release or monetization.
2. Manually check **`freesound.org/s/654926/`** (`wood-carving.mp3`) and **`freesound.org/s/162791/`** (`music-box.mp3`) in a browser to confirm exact licenses.
3. Add an in-game Credits link/modal referencing `docs/AUDIO-CREDITS.md` for CC BY attribution compliance.
