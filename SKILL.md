---
name: blockcast
description: Make viral "In this world..." blocky 3D story Shorts (block-built characters with drawn faces in bright sunny 3D towns, a fast pitched-up storyteller voice, a cut every 1.5 seconds, one big coloured caption word, pop-up numbers like "-1 INCH"), from an idea to a finished 1080x1920 MP4 that renders in a few minutes on the user's own computer, not hours. Everything is built and animated in code with three.js inside Remotion with free CC0 skies and textures; no Blender, no AI video or image generator, no paid kit. Guides the user step by step and waits for their OK at every gate - install the tools, a strange rule and a story with 3 titles and the hook, the script in the proven "In this world" formula, the voice (ElevenLabs or their own, pitched and sped up the way the big channels sound), the look as stills, every shot cut on a spoken word, music and sound, the render, captions and upload copy. Use it whenever the user asks for a blockcast short, "In this town" or "In this world" animations, Roblox-style or blocky animated story Shorts, Shorts like Gneef, "a world where every lie makes you shrink" kind of stories, or block character story animations made with Claude.
---

# blockcast: "In this world..." block story Shorts, from idea to upload

blockcast turns one strange rule into a 30 to 45 second vertical Short. "In this world, every promise you break makes
you shorter." Two quick examples show the rule, a hero is the extreme of it, a flashback plants a tiny innocent moment,
and the payoff scene makes the rule fire in public, with a twist in the last line. On screen: block-built people with
drawn faces that blink, talk, cry and gasp, standing in bright sunny 3D streets, bedrooms, schoolyards, playgrounds and
wedding gardens under real HDR skies, a cut every 1.5 to 2 seconds, one big coloured caption word, pop-up numbers.

Nothing is generated as an image or a video. Every frame is rendered from code on the user's computer, so a 40 second
Short renders in 1 to 3 minutes at 1080x1920 on an Apple Silicon Mac (the popular paid kits quote 3 to 4 hours a minute in Blender), it can
be changed in seconds, and every story gets its own cast and world.

Who does what: **you (Claude) run the whole pipeline; the user decides.** Never skip a gate. At each gate show the
result, ask one clear question, and wait. The user can say "do it all" to merge gates; respect that, but still stop
before anything that costs money (voice credits) unless they already said yes to the cost.

Talk to the user in plain, friendly language. Many users have never used a terminal or a video tool: explain each
step in one or two sentences the first time it comes up, and say what you are about to install or run before you do.

## The order

```
0. Setup     install the tools and the free sky and texture kit      gate: user OKs the install
1. Pitch     the rule, the story, 3 titles, the first line            gate: user picks
2. Script    the "In this world" formula, ~130 to 160 words           gate: user approves the script
3. Voice     ElevenLabs or own audio, pitched up and sped up          gate: user picks the route and the cost
4. Look      the first 4 shots as stills                              gate: user OKs the look
5. Shots     one shot per 1.5 to 2 s, every action on a spoken word   (contact sheets after each pass)
6. Sound     music under the voice, effects on the same words         gate: user provides or OKs the music
7. Render    1080x1920 MP4 (2160x3840 if they want), phone copy
8. Package   title, description, hashtags, pinned comment             gate: user uploads it themselves
```

Paths: `SKILL` = this skill's folder. Shorts live in `$BLOCKCAST_HOME` (default `~/blockcast-videos`), one folder
each, `NNN-short-story`. Commands run from the short's folder unless they say `remotion/`. `./py` is the skill's own
Python.

---

## Step 0. Setup (first time on a computer)

1. `bash SKILL/scripts/setup.sh check` and show the user the list.
2. If anything is missing, say what will be installed and why, then ask "Shall I install these?" and wait:
   - **Node.js 20+** runs Remotion (the video engine: React code rendered to frames) and three.js (the 3D engine).
   - **ffmpeg** cuts, mixes, pitches and encodes audio and video.
   - **Python 3.9 to 3.13** with numpy and **faster-whisper** (finds the time of every spoken word, free and offline).
   - **Remotion, three.js and the render browser**, installed once in `~/.blockcast/kit`, shared by every short.
   - **The kit**: 5 HDR skies and 11 surfaces (grass, asphalt, concrete, brick, plaster, roof tiles, wood, tiles,
     carpet...) from Poly Haven, CC0 (free for anything, no credit needed), about 45 MB in `~/.blockcast/assets`.
   Then `bash SKILL/scripts/setup.sh install`. On a Mac without Homebrew the script prints the official command; it
   needs the user's password, so the user runs it in their own terminal. Linux: it prints the apt line. Windows: WSL.
3. Prove it: `bash SKILL/scripts/setup.sh demo` builds the demo short (Pinky Promise, 39 s, 25 shots) as stills and a
   contact sheet. Show `remotion/out/demo/sheet-01.jpg`.
4. If a render fails: `bash SKILL/scripts/setup.sh doctor`. It clears a stale bundle cache (the usual cause of
   "Waiting for root component to load") and tries software GL.

Works in Claude Code (the terminal, the desktop app's Code tab, or an IDE). It does **not** run in the claude.ai chat
or the phone app: those cannot install or run programs. Any paid Claude plan works.

## Step 1. Pitch (gate)

Read `references/story.md` (the formula and the rule machine). In short:
1. `bash SKILL/scripts/setup.sh new 001-short-story` makes the folder (it starts as the demo). Notes go in `brief.md`.
2. Pick **one rule**: a thing people do every day, tied to a body or world change you can see. Lies shrink you,
   compliments make you glow, every hour on the phone ages you a year. Then a hero who is the extreme of the rule, and
   one small innocent moment from the past that the rule remembers.
3. (after `setup.sh new`, which makes `./py`) `./py ytsearch.py "in this world you shrink"` (and the rule in other words): skip a rule a big channel already used.
4. Show the user: the rule, the story in three lines, **3 titles** ("In This World, You Shrink For Every Broken
   Promise", searched for copies), and **the first line as it will be spoken**. Ask "Which one?" Wait.

## Step 2. Script (gate)

Read `references/script.md`. In short: line 1 states the rule. Two quick examples, each costs more (an inch, then a
foot: these become pop-up numbers). The hero, the extreme of the rule, in two lines. "Well, except one time." The
flashback in one long warm sentence. A time skip. The payoff scene where the rule fires in front of everyone, the cost
in a number, a gasp, the twist, and a last line of three or four words that lands it. 130 to 160 words. No intro, no
outro, no "subscribe". Write it in your own words: never copy a channel's story or lines.
Write `script.md` (`### NN Title` + one fenced block per part, a direction tag first), then `./py script2tts.py`
(words, length, credits) and `./py est-timeline.py` (a timing estimate to build shots before any voice exists).
Show the script and ask for the user's edits. YouTube wants a human pass on every script.

## Step 3. Voice (gate)

The sound of the genre is a warm male storyteller pitched up about 1.6x and sped up 1.25x: bright, fast, a little
cartoon. `pace.sh` does it (pitch and tempo in `project.json` `voice`), so any normal voice works.
Say the cost first: `./py tts.py --estimate` (about 1.2 ElevenLabs credits per character on eleven_v4; a take of a short is ~1,000).
- **A. ElevenLabs.** A friendly storyteller voice (tested: "Liam, Friendly US Storyteller") in `project.json`
  `voice.voice_id`, model eleven_v4 with the direction tags. Use the ElevenLabs connector if this Claude has one (one
  take of the whole script works best: one breath, one energy; then `./py split-voice.py voice/full.mp3`), or the API:
  the user runs `export ELEVENLABS_API_KEY=...` in their own terminal (never in chat, never in a file), then
  `./py tts.py`. Make 2 takes and keep the one Whisper reads word for word.
- **B. Own audio.** One file of the whole script: `./py split-voice.py voice/full.mp3`.
Then:
```
mkdir -p voice/orig && mv voice/[0-9][0-9].mp3 voice/orig/   # split-voice writes voice/NN.mp3
bash pace.sh                 # pitch 1.6, tempo 1.25, pauses cut; target 230 to 260 words a minute
cp voice/[0-9]*.mp3 voice/raw/ && ./py transcribe.py voice/raw/[0-9]*.mp3 && ./py align.py && ./py timeline.py
```
Measured on the big channel: narrator median pitch about 230 Hz, about 255 words a minute. Every cue now sits on the
real spoken word. Shots whose start is a `cue()` (as in the demo) move with the voice by themselves; a start written as a
plain number does not. Spoken numbers listed in `numbers.txt` ("three whole feet = 3 whole feet") show as digits in the
captions; cue such a phrase by its first word.

## Step 4 and 5. Look, then shots

Read `references/world.md` (the engine: cast, poses, faces, sets, moods, framing, pop-ups) before writing a shot.
- The short is `remotion/src/shots.tsx`: one function per shot, `SHOTS = [[Shot, start second], ...]`, and
  `Overlays` (the pop-up numbers). The demo's 25 shots are the worked example: a close hook, a shrink on the word, an
  angry mom, a whisper, a crowd shock, a walk with a tall hero, a low angle, a placard, a swing flashback, a pinky
  promise, a car leaving, a night swing, a wedding with an arch and blossom trees, a priest, a shrink with a camera
  shake, gasping guests, doors bursting open, a crying close-up. Study them, then write the story's own.
- **Cut on words, every 1.5 to 2 seconds.** Each shot starts on a word: `[S07, cue(4, 'leo')]` and `t0={cue(4, 'leo')}`
  (`cue(6, 'he', 1)` is the second "he") and the main
  action lands on another word (`shrink(t, cue(9, 'shrank'), TALL, SHORT)`).
- Frame close and low: most shots are a face and chest (`h` 1.2 to 1.7) or one full person (`h` 2.6 to 3.2). The 9:16
  frame is only 56% as wide as it is tall: two people side by side need `h` 2.3 or more.
- **Look gate:** build the first four shots, render stills, show them: "Is this the look?" Then build the rest.
Checks after every pass:
```
cd remotion && node stills.mjs Video 0.4 out/s1 $(seq 0.6 1.5 40) && cd .. && bash sheet.sh remotion/out/s1
```
Read every sheet at full size. Fix: a face cut by the top edge, a person hidden behind a pole, an empty frame, a
caption over a face, a dark or blown-out sky, a person floating or sunk in the floor. Live preview:
`cd remotion && npx remotion studio`.

## Step 6. Sound (gate)

Read `references/sound.md`. Two tracks: a quirky, sneaky one for the rule and the examples, then a soft piano from
the flashback on. Pick music with `./py voiceband.py music/*` under about 2% (the high pitched voice needs room).
Effects on the same words as the action: a cartoon fall on every shrink, a squeak on every pop-up, a crowd gasp, a
door. No audio ships with the skill; use tracks the user has the rights to (YouTube Audio Library is free).
```
./py mix.py && ./py sfx.py && ./py gap.py     # -14 LUFS, music ducked, voice ~25 dB over the music while talking
```

## Step 7. Render

```
cd remotion && nohup node render.mjs 1 > out/render.log 2>&1 &    # 1080x1920, 30 s segments, flash-checked, resumable
cd .. && bash finish.sh                                           # out/<slug>.mp4 with the mix, and a phone copy
```
Tell the user how long: about 1 to 3 minutes for a 40 s short at 1080x1920 on an Apple Silicon Mac; about 4x that at 2x.
A segment is reused only if it was clean and newer than every file in src/ and public/. If flicker.py finds the same
flash in all 3 tries, it is real content (something passing the lens), not a render glitch: look at that frame and fix
the shot. Then stills every 2 s from the final file, and `./py srt.py` for the captions file to upload.

## Step 8. Package (gate)

Fill `upload.md`: 3 titles ("In This World, ..." under 60 characters), a one-line description with 3 hashtags, a
pinned comment with one easy question ("Would you survive in this world?"). The user watches the phone copy and
uploads it themselves. Shorts settings: not made for kids; altered or synthetic content: yes if the voice is AI.

---

## Rules that protect the channel

- YouTube does not pay for mass-produced, repetitive content. Every short gets its own rule, story, script, cast and
  shots, and the user's own human pass on the script. Never re-upload or copy another channel's video, script,
  characters, title or thumbnail. Study what works; make everything new.
- The look is "block-built people", not any game's characters: no game logos, names, UI or brand characters.
- Never store API keys or passwords in any file. Never sign in or upload for the user.

## Files

| File | Does |
|---|---|
| `scripts/setup.sh` | `check`, `install`, `new NNN-story`, `demo`, `doctor` |
| `scripts/fetch.py` | the CC0 Poly Haven kit (`kit`), or one more sky or surface (`search`, `hdri`, `texture`) |
| `scripts/ytsearch.py` | YouTube search results with views, age and length (no API key) |
| `scripts/script2tts.py`, `est-timeline.py` | script.md to voice/voice-tts.json; an estimated timing |
| `scripts/tts.py`, `split-voice.py`, `pace.sh` | ElevenLabs by API (key from the environment only); one long take cut into parts; pitch, tempo and pauses |
| `scripts/transcribe.py`, `align.py`, `timeline.py` | word timings (Whisper) on the script's own words, into timeline.json |
| `scripts/mix.py`, `sfx.py`, `gap.py`, `voiceband.py` | the ducked -14 LUFS mix, effects on cue words, checks |
| `scripts/srt.py`, `flicker.py`, `finish.sh`, `sheet.sh` | captions file, one-frame flash check, final files, contact sheets |
| `templates/remotion/src/engine/` | `stage.tsx` (canvas, moods, sun and sky, camera, `shot()`), `post.tsx` (ambient occlusion, bloom, ACES, grade), `block.tsx` (the people: looks, 17 faces, hair, clothes, poses), `props.tsx` (street, houses, school, trees, rooms, furniture, swings, cars, signs), `overlay.tsx` (captions, pop-ups, placards), `glow.tsx` (a person who glows), `assets.ts` (kit surfaces, painted materials), `time.ts` (cue, kf, talking, blink) |
| `templates/remotion/src/shots.tsx` | the demo's 25 shots, the cast and the sets: the worked example |
| `templates/project/` | per-short files: script.md and brief.md (the demo), project.json, upload.md |
| `references/` | story (the formula and the rule machine), script, world (the engine guide), sound, lessons |

Read `references/lessons.md` before the first render: every mistake already made with this pipeline.
