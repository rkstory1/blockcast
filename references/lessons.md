# Lessons (mistakes already made with this pipeline)

## Rendering
- **Black sky and black ground in the first frames**: the frame was captured before the HDR sky and the surfaces had
  loaded. Every asset load holds the frame (delayRender), bumps a version, the Reloader re-renders, and only then the
  frame is released. The sky is set as the background only once its data exists.
- **"Texture marked for update but no image data"**: never set needsUpdate on a cloned texture whose image has not
  arrived.
- **PCFSoftShadowMap is gone in three 0.187.** The engine uses PCFShadowMap with radius 3. VSM was tried first; it
  bleeds and was a suspect in a flicker hunt.
- **A one-frame flicker on the street** (flicker.py: 3 flashes at 1.4 to 1.7 s) was z-fighting: the kerb's face sat
  exactly on the sidewalk's edge. Two faces must never share a plane: overlap or inset by 2 cm or more.
- **`stills.mjs` names files to 0.1 s**, so stills closer than 0.1 s overwrite each other. Use frame-spaced stills
  0.1 s apart or more, or check motion on a real render segment.
- **Overexposed and glowing** at first: sun 2.9, fill 0.3, bloom threshold 1.6, exposure 0.95 are the tested values.
  **Muted colours** next to the big channel: sat 1.28, contrast 1.1, brighter grass and asphalt tints.
- **Houses looked dark brown** with the wood_planks texture tinted: a tint multiplies a dark texture. Houses use a
  painted lap siding drawn in code (bright colour, a soft line per board). Any bright surface: a light texture tinted,
  never a dark one.
- **The wedding floor came out terracotta and then a dark checker** (rectangular_paving, then floor_tiles_06, tinted
  pink). Plaster tinted pink reads as the soft pink stone of the genre.
- `timeout` does not exist on macOS by default; do not use it in scripts.

## Framing
- **The 9:16 frame is only 56% as wide as it is tall.** A shot aimed between two swings 3.7 m apart showed only the
  poles and no kids; two kids side by side at `h` 1.5 were both cut. Aim at one subject, or `h` 2.3+ for two.
- **Close-ups aimed at 2.45 m showed the top of the hair** for a 1.24-scale man: his head centre is 1.52 x 1.24 =
  1.89 m. Always aim at 1.52 x scale (+ ground height).
- **Swing poles in front of the kids**: keep play equipment behind the action (swings at z -3, kids at z 1.6).
- **Doorway shots were black**: the day sun comes from +z, the doors faced -z. Turn the sun for shots that look toward
  +z (the demo's DOORS mood). The golden sunset mood blew out shots facing the sun: use a warm day for memories.
- **Chair backs in front of the guests** from a camera at eye level in front of the rows: raise the camera to 2.5 m
  and look down, and keep the doors far behind the last row (z 10) so chair backs stay out of the doorway shots.
- Pinky fingers: a small skin box in `hold`/`holdL`, arm forward-up ([118, -24]) so the camera sees it.

## Voice
- **The genre's narrator is pitched up.** The big channel: median about 230 Hz, about 255 words a minute. A normal male
  storyteller at 144 Hz with pitch 1.6 and tempo 1.25 measured 229 Hz and 240 wpm, 36.3 s for 145 words.
- One take of the whole script (then split-voice.py) keeps one energy; ElevenLabs v4 tags otherwise jump pitch between
  parts. Make 2 takes (about 920 credits each for 145 words) and keep the one Whisper reads word for word and with the
  sentence breaks the script has.
- Whisper mishears the pitched voice now and then ("your mom" as "you're long"); align.py keeps the script's words,
  so cues still land. Listen to that part once.

## Sound
- **The first music pick sat 17% in the voice band** and would have buried the narrator. Check `voiceband.py` before
  downloading the full file; under 2% (Pitfall: 1.0%).

## Time
- A still at scale 0.4 takes about 15 to 17 s including the bundle; contact sheets of 10 to 20 stills take 3 to 6
  minutes. The full 1080x1920 render of the 39 s demo takes about 30 minutes in segments of 900 frames.
