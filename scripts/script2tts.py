"""script2tts.py -> voice/voice-tts.json from script.md (each part is "### NN Title" followed by a fenced block).
Prints parts, words, characters (about 1.2 ElevenLabs credits per character on eleven_v4) and the voice length at 250 words a minute (the blockcast pace),
and warns about long dashes and questions (both read badly in text to speech)."""
import re, json, os
s = open('script.md').read()
blocks = re.findall(r'### (\d+) (.*?)\n```\n(.*?)\n```', s, re.S)
if not blocks: raise SystemExit('no parts found: every part needs "### NN Title" and a fenced block under it')
d = {n: b.strip() for n, _, b in blocks}
who = {n: ('b' if re.search(r'\(voice:\s*b\)', t) else 'a') for n, t, _ in blocks}   # (voice: b) = a character line
os.makedirs('voice/raw', exist_ok=True); json.dump(d, open('voice/voice-tts.json', 'w'), indent=1); json.dump(who, open('voice/voices.json', 'w'), indent=1)
clean = lambda b: re.sub(r'\[[a-z ]+\]\s*', '', b)
w = sum(len(clean(b).split()) for b in d.values()); c = sum(len(clean(b)) for b in d.values())
print(f'{len(d)} parts, {w} words, {c} characters (about {round(c * 1.2)} ElevenLabs credits a take), about {w / 250 * 60:.0f} s of voice at the blockcast pace')
for n, b in d.items():
    if '—' in b or '–' in b: print(f'  part {n}: long dash, rewrite as two sentences')
    if '?' in clean(b): print(f'  part {n}: a question; statements read better in TTS (keep it if you want it)')
    if re.search(r'\d', clean(b)): print(f'  part {n}: digits; write numbers the way they are said')
