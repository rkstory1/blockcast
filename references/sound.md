# Music, effects and the mix

No audio ships with this skill. Use only music and effects the user has the rights to on YouTube (YouTube Audio
Library is free; Epidemic Sound, Artlist and similar need a subscription; or their own). Credit them in the
description when the licence asks.

## Music

- Two tracks: **quirky and sneaky** (pizzicato, light percussion) for the rule and the examples, then **soft solo
  piano** from the flashback to the end. The demo: "Pitfall" (Arthur Benson) from part 1, "Rylee's Tears" (Franz
  Gordon) from part 6, both Epidemic Sound.
- `./py voiceband.py music/*` shows how much of each track sits in the 1 to 4 kHz voice band. **Under about 2%** or the
  pitched-up voice gets lost. (The demo's first pick was at 17%: rejected. Pitfall is at 1.0%, the piano at 2.3%.)
- project.json: `"music": [ { "file": "music/a.mp3", "from": 1 }, { "file": "music/b.mp3", "from": 6 } ]`
  (`from` = the part where the track takes over, with a 2.5 s crossfade).
- Music at -28 LUFS before ducking, sidechain ratio 5: a steady bed that dips under speech.

## Effects

project.json `"sfx"`: `{ "file": "sfx/shrink.wav", "at": "9:shrank", "off": -0.05, "peak": -12 }` (part:word, offset
seconds, peak dBFS). The genre's set:
- a cartoon fall or warble on **every shrink** (the demo's "Cartoon, Warble, Flutter, Fall"),
- a squeak or pop on **every pop-up number**,
- a crowd gasp on "gasped", a heavy door on "burst open", a whoosh on a fast camera move.
Keep effects -11 to -17 dBFS peak: they punctuate, they never cover a word.

## Mix and checks

```
./py mix.py && ./py sfx.py && ./py gap.py
```
`gap.py`: the voice should sit about 18 dB or more above the music while talking (the demo: 25 dB, worst 10% 17.5 dB).
The master is -14 LUFS with a limiter at about -1.5 dBTP.
