# blockcast

A free Claude Code skill that makes viral **"In this world..."** story Shorts with block-built 3D characters: bright
sunny towns, faces that blink, talk, cry and gasp, a fast storyteller voice, a cut every 1.5 seconds, one big coloured
caption word and pop-up numbers like **-1 INCH**.

![Frames from the demo short, Pinky Promise](docs/demo.jpg)

**The demo** (Pinky Promise, 39 seconds, 25 shots) renders at 1080x1920 in about half an hour on an Apple Silicon
Mac. No Blender, no AI video or image generator, no paid kit, no editing app: every frame is built from code with
three.js inside Remotion, with free CC0 skies and surfaces from Poly Haven, on your own computer.

Claude guides you through every step and waits for your OK:

1. **Setup**: installs Node, ffmpeg, Python packages, Remotion, three.js, the render browser and the free sky and
   texture kit. Nothing to download by hand.
2. **Pitch**: a new strange rule ("every hour on your phone ages you a year"), the story, 3 titles checked for copies,
   and the first line.
3. **Script**: the "In this world" formula (the rule, two examples with growing costs, the hero, "well, except one
   time", the flashback, the payoff, the twist) in 130 to 160 words.
4. **Voice**: ElevenLabs or your own recording, pitched up and sped up the way the big channels sound, timed to the word.
5. **Shots**: a cast, sets and a camera for every beat, every cut and every action on a spoken word. Stills before any render.
6. **Sound**: your music under the voice and effects on the same words, mixed to -14 LUFS.
7. **Render**: 1080x1920 (or 2160x3840), flash-checked, plus a phone copy.
8. **Package**: titles, description and a pinned comment.

## Install

Open Claude Code (the terminal, the Claude desktop app's Code tab, or VS Code) and say:
```
Install the blockcast skill from https://github.com/rkstory1/blockcast into ~/.claude/skills/blockcast, then run its setup.
```
or by hand:
```
git clone https://github.com/rkstory1/blockcast.git ~/.claude/skills/blockcast
bash ~/.claude/skills/blockcast/scripts/setup.sh install
bash ~/.claude/skills/blockcast/scripts/setup.sh demo      # the demo short as stills, proves it works
```
Then tell Claude: **"Make a blockcast short: in this world, every lie turns one of your hairs white"** (any rule you
like), or just **"Make a blockcast short. Find me a rule."**

Something not working? `bash ~/.claude/skills/blockcast/scripts/setup.sh doctor` checks every tool and test-renders
one 3D frame.

## What is in the engine

- **People**: block-built bodies with rounded edges, knit, denim and fabric textures, 12 hair styles, 10 tops with
  patterns, glasses, beards, blush, freckles, 17 drawn expressions with talking mouths, blinks and tears, 21 poses,
  arms you move on a word, anything in either hand, any height (shrink and grow on a word).
- **Sets**: streets with kerbs and lane marks, painted houses with roofs and windows, a school, trees and blossom
  trees, bushes with flowers, lamps, fences, cars, rooms with wallpaper, beds, couches, tables, swings, signs. The demo
  adds a town, a bedroom, a schoolyard, a playground and a wedding garden with an arch, petals and doors that burst open.
- **Light**: real HDR skies (day, golden, dusk, night, inside), sun shadows, ambient occlusion, bloom, ACES tone
  mapping and a warm grade.
- **Camera**: `shot(subject, height, angle)` frames like a camera operator, always pushing in, with a shake on impacts.
- **On top**: the genre's captions (small white line, big coloured word), pop-up numbers, speech placards.
- **Timing**: `cue(9, 'shrank')` is the second the voice says "shrank", so the shrink lands on it.

## Needs

macOS or Linux (Windows through WSL), Claude Code on any paid plan (the claude.ai chat and phone apps cannot run
programs). Node 20+, ffmpeg and Python 3.9 to 3.13 are installed for you. For the voice: an ElevenLabs account, or your
own recording. Bring your own music; none ships with the skill.

## Make it yours, keep it monetisable

YouTube does not pay for mass-produced, repetitive videos. blockcast is built for the opposite: your own rule, story,
cast and world in every short, and your own pass on every script. Do not remake other channels' videos, and do not use
any game's characters, logos or names.

## Licence

MIT. Skies and surfaces: Poly Haven, CC0.
