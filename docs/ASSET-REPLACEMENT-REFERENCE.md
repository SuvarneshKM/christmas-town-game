# Christmas Town — Production Asset Replacement Reference

This package contains the reference images, audio files, manifests, and audit report needed to replace low-resolution/panoramic images and restricted/unverified third-party audio files while preserving exact filenames, folder paths, visual continuity, and hotspot alignment.

## 1. Images to Replace

Target resolution for all replacements: **1672×941 (16:9 WebP)** to match Chapters 2, 4, 5, 6, and 7.

| Project Path | Current Size | Issue |
| --- | --- | --- |
| `public/scenes/chapter-01/car-broken.webp` | `764×202` | Wide panoramic strip — crops severely under `object-cover`. |
| `public/scenes/chapter-01/figure-disappears.webp` | `768×212` | Wide panoramic strip — crops severely under `object-cover`. |
| `public/scenes/chapter-03/toy-shop-interior.webp` | `555×274` | Low resolution compared to `1672×941`. |
| `public/scenes/chapter-03/toymaker-working.webp` | `555×274` | Low resolution compared to `1672×941`. |
| `public/scenes/chapter-03/miniature-town.webp` | `555×275` | Low resolution compared to `1672×941`. |
| `public/scenes/chapter-03/figurine-shelf.webp` | `555×275` | Low resolution compared to `1672×941`. |
| `public/scenes/chapter-03/music-box-open.webp` | `555×274` | Low resolution compared to `1672×941`. |
| `public/scenes/chapter-03/music-box-closed.webp` | `555×274` | Low resolution compared to `1672×941`. |
| `public/scenes/chapter-03/player-figurine.webp` | `555×275` | Low resolution compared to `1672×941`. |
| `public/scenes/chapter-03/toymaker-facing.webp` | `555×274` | Low resolution compared to `1672×941`. |
| `public/scenes/chapter-03/figurine-drawer.webp` | `555×275` | Low resolution compared to `1672×941`. |
| `public/scenes/chapter-03/post-office-key.webp` | `555×274` | Low resolution compared to `1672×941`. |

## 2. Visual Continuity References Included

- `public/scenes/chapter-01/car-driving.webp` (`1672×941`)
- `public/scenes/chapter-01/radio-active.webp` (`1672×941`)
- `public/scenes/chapter-01/figure-appears.webp` (`1672×941`)
- `public/scenes/chapter-01/town-entrance.webp` (`1672×941`)
- `public/scenes/chapter-02/toy-shop-exterior.webp` (`1672×941`)
- `public/scenes/chapter-04/flashback-clockmaker.webp` (`1672×941`)

## 3. Interaction Hotspot Coordinates

Keep key visual subjects aligned with these percentage coordinates (`object-cover object-center`):

- **Chapter 1 (`OpeningCarScene.tsx`)**
  - Ignition key (`car-broken.webp`): `left: 39%`, `top: 62%`
  - Exit car (`figure-disappears.webp`): `left: 50%`, `top: 66%`
  - Town entrance actions (`town-entrance.webp`): `(24%, 54%)`, `(76%, 56%)`, `(50%, 48%)`
- **Chapter 3 (`ChapterThreeScene.tsx`)**
  - Miniature Town: `(22%, 56%)`
  - Figurine Shelf: `(38%, 38%)`
  - Music Box: `left: 76%` (workshop right side)
  - Toymaker's Workbench: `left: 54%` (center-right)
  - Close Lid (`music-box-open.webp`): `(50%, 54%)`
  - Take Brass Key (`post-office-key.webp`): `(52%, 54%)`
  - Exit Shop: `(82%, 50%)`
  - Return / Back button: `(14%, 78%)`
- **Chapter 5 (`ChapterFiveScene.tsx`)**
  - Church Door (`exterior`): `(50%, 58%)` / (`entrance`): `(50%, 55%)`
  - Bell Rope (`interior`): `(30%, 54%)` / (`bell_rope`): `(50%, 52%)`
  - Altar (`interior`): `(70%, 56%)` / (`bellkeeper_facing`): `(74%, 60%)`
  - Photograph (`altar`): `(52%, 54%)`
  - Bell Tower Stairs (`mechanism_awakes`): `(50%, 58%)`
  - Mechanism (`stairs`): `(50%, 46%)`
  - **Gear Alignment Puzzle (`bell-mechanism.webp`)**: normalized centers `(0.23, 0.48)`, `(0.49, 0.46)`, `(0.76, 0.48)`

## 4. Audio Files to Replace / Verify

See `docs/assets/chapter-01-audio-manifest.json` through `chapter-05-audio-manifest.json` for exact durations, processing notes, and suggested volumes.

| Project Path | Chapter | Status | Loop | Intended Gameplay Usage |
| --- | :---: | --- | :---: | --- |
| `public/audio/ambience/car-driving.mp3` | 1 | `CC BY-NC` (replace) | Yes | Looping car driving interior bed. |
| `public/audio/ambience/christmas-music.mp3` | 2 | `CC BY-NC 4.0` (replace) | Yes | Distant town square Christmas music. |
| `public/audio/sfx/key-on-table.mp3` | 3 | `CC BY-NC 3.0` (replace) | No | Brass key placed on Toymaker workbench. |
| `public/audio/sfx/wood-carving.mp3` | 3 | Unresolved (verify/replace) | Yes | Toymaker carving loop until workbench approach. |
| `public/audio/ambience/music-box.mp3` | 3 | Unresolved (verify/replace) | Yes | Toy shop music box (muffled after lid close). |
| `public/audio/ambience/church-ambience.mp3` | 5 | Unverified (`freesound 788451`) | Yes | Quiet empty-church room tone (no footsteps). |
| `dev-assets/audio/church-ambience-alt.mp3` | 5 | Unverified (`freesound 25519`) | Unused | Moved out of `public/` (contains echoing footsteps). |
| `public/audio/ambience/mechanism-running.mp3` | 5 | Unverified (`source_url: null`) | Yes | Bell tower clockwork loop before puzzle solve. |
| `public/audio/sfx/church-door-open.mp3` | 5 | Unverified (`freesound 713545`) | No | Heavy church door opening/closing. |
| `public/audio/sfx/church-footsteps.mp3` | 5 | Unverified (`freesound 51163`) | No | Single entrance footsteps in nave. |
| `public/audio/sfx/rope-movement.mp3` | 5 | Unverified (`source_url: null`) | No | Bell rope inspected once. |
| `public/audio/sfx/lantern-down.mp3` | 5 | Unverified (`freesound 368654`) | No | Lantern set down at altar. |
| `public/audio/sfx/gear-turn.mp3` | 5 | Unverified (`freesound 135647`) | No | Single click per gear rotation. |
| `public/audio/sfx/gear-lock.mp3` | 5 | Unverified (`freesound 160657`) | No | Gears lock into place on puzzle solve. |
| `public/audio/sfx/mechanism-stop.mp3` | 5 | Unverified (`freesound 452233`) | No | Mechanism halts after gears lock. |
| `public/audio/sfx/church-bell-close.mp3` | 5 | Unverified (`source_url: null`) | No | Single warning toll before escape. |
| `public/audio/sfx/staircase-creak.mp3` | 5 | Unverified (`freesound 51163`) | No | Single stair climb into bell tower. |

## 5. Manifests & Reports Included

- `docs/production-audit.md`
- `docs/AUDIO-CREDITS.md`
- `docs/assets/chapter-01-audio-manifest.json` through `docs/assets/chapter-07-audio-manifest.json`
- `docs/assets/chapter-04-image-manifest.json` through `docs/assets/chapter-07-image-manifest.json`
- `docs/assets/CHAPTER-01-README.txt` through `docs/assets/CHAPTER-07-README.md`
