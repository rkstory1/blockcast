"""timeline.py -> remotion/src/timeline.json from the real voice (replaces the estimated one).
Parts back to back with a short breath (GAP); a longer breath where project.json "breaths" says so (after the hook and
at each section change, where the music comes up). project.json "gap" (default 0.22 s) is the pause between parts and "tail" (default 15 s) keeps the end screen on."""
import json, os, re, subprocess
# numbers.txt ("spoken words = written form"): the on-screen captions show the written form as one word (cue it by its
# first spoken word, e.g. cue(9, 'three') for "three whole feet")
NUM = sorted([tuple(x.strip() for x in l.split('=', 1)) for l in (open('numbers.txt') if os.path.exists('numbers.txt') else [])
              if '=' in l and not l.startswith('#')], key=lambda x: -len(x[0].split()))
def merge(ws):
    out, i = [], 0
    while i < len(ws):
        for sp, wr in NUM:
            k = sp.lower().split()
            if [w['w'] for w in ws[i:i + len(k)]] == k:
                out.append({**ws[i], 't': wr + ws[i + len(k) - 1]['t'][len(ws[i + len(k) - 1]['t'].rstrip(',.!?;:')):], 'e': ws[i + len(k) - 1]['e']}); i += len(k); break
        else: out.append(ws[i]); i += 1
    return out
cfg = json.load(open('project.json'))
INTRO, GAP, TAIL = 0.35, cfg.get('gap', 0.22), cfg.get('tail', 0.8)   # fast news pace: short gaps between parts
BREATH = {int(k): v for k, v in cfg.get('breaths', {}).items()}
tts = json.load(open('voice/voice-tts.json')); keys = sorted(tts, key=int)
def dur(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
parts, t = [], INTRO
for k in keys:
    n = int(k); d = dur(f'voice/{k}.mp3'); ws = json.load(open(f'voice/{k}.json'))
    parts.append({'n': n, 'start': round(t, 3), 'dur': round(d, 3),
                  'words': merge([{'w': w['text'].strip(' ,.!:;"?').lower(), 't': w['text'].strip(' "'), 's': round(t + w['start'], 3), 'e': round(t + w['end'], 3)} for w in ws])})
    t += d + BREATH.get(n, GAP)
end = t - BREATH.get(int(keys[-1]), GAP) + TAIL
json.dump({'fps': 30, 'end': round(end, 3), 'estimated': False, 'parts': parts}, open('remotion/src/timeline.json', 'w'))
print('video length', f'{int(end // 60)}:{int(end % 60):02d}', f'({sum(p["dur"] for p in parts) / 60:.1f} min of voice)')
for p in parts: print(f"  part {p['n']:02d} at {int(p['start'] // 60)}:{p['start'] % 60:05.2f}, {p['dur']:.1f} s")
