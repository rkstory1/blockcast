# Writing the script

- **130 to 160 words**, 10 to 12 parts of one to three sentences. At the blockcast pace (tempo 1.25) that is 35 to 42 s.
- **Line 1 is the rule**, starting "In this world," (or "In this town,"). No intro, no question, no "did you know".
- **Examples as second person**: "Promise your mom you'll clean your room, and then don't? You lose an inch." The
  number at the end becomes a pop-up, so end the sentence on it.
- **Short sentences, spoken words**: "seven feet", "three whole feet", never digits. Names short and easy to hear
  (Leo, Mia). One name for the hero, one for the twist person, no more.
- **The turn is its own part**: "Well, except one time." Give it a part so it gets its own shot.
- **The flashback is one long warm sentence** with the age, the place and the act.
- **The payoff has the dialogue** in the narrator's voice ("The priest asked, do you take her to be your wife? I do,
  Leo said."). No second voice: the format is one narrator.
- **The last line is 3 or 4 words** and is spoken by the twist person, in the narrator's voice.
- Direction tags (eleven_v4): `[playful]` for the rule and the examples, `[storytelling]` for the rest, `[warm]` on
  the flashback, `[emotional]` on the last part.

## script.md format

```
### 01 Rule
` ``
[playful] In this world, every promise you break makes you shorter.
` ``
```
(one `### NN Title` and one fenced block per part; `./py script2tts.py` reads them).
Then `./py script2tts.py` (words, characters = credits, length) and `./py est-timeline.py`.

## Checks before the voice

- Read it aloud at speed: every sentence one breath.
- Every number is an amount the screen can show.
- Nothing taken from another channel's script.
