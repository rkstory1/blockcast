#!/bin/bash
# pace.sh [tempo] [pitch]: the cartoon narrator. Run in the video folder.
# voice/orig/NN.mp3 (the untouched takes) -> voice/NN.mp3: lead-in silence cut, every pause over 0.30 s shortened to
# 0.30 s, then the voice raised by PITCH (1.5 = a fifth up, the bright "kid cartoon narrator" sound of the big block
# channels) and the whole part played at TEMPO (1.12 = 12% faster). Both default to project.json voice.pitch / voice.tempo.
# How the pitch works: asetrate plays the audio faster (higher and shorter), atempo then puts the length back, so
# the result is TEMPO times faster and PITCH times higher, with no robot sound. Prints the words a minute of every part.
set -e
TEMPO=${1:-$(python3 -c "import json;print(json.load(open('project.json'))['voice'].get('tempo',1.1))")}
PITCH=${2:-$(python3 -c "import json;print(json.load(open('project.json'))['voice'].get('pitch',1))")}
AT=$(python3 -c "print(round($TEMPO/$PITCH,4))")
echo "tempo $TEMPO, pitch $PITCH"
for f in voice/orig/[0-9][0-9].mp3; do
  n=$(basename $f)
  ffmpeg -v error -y -i $f -af "aresample=44100,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,silenceremove=stop_periods=-1:stop_duration=0.30:stop_threshold=-42dB,asetrate=44100*$PITCH,aresample=44100,atempo=$AT,apad=pad_dur=0.05" -c:a libmp3lame -b:a 192k voice/$n
done
python3 - <<'PY'
import json, re, subprocess, glob, os
tts = json.load(open('voice/voice-tts.json')); tw = td = 0
for f in sorted(glob.glob('voice/[0-9][0-9].mp3')):
    k = os.path.basename(f)[:2]; d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    w = len(re.sub(r'\[[a-z ]+\]\s*', '', tts.get(k, '')).split()); tw += w; td += d
    print(k, f'{d:5.1f} s', w, 'words', round(w / d * 60), 'wpm')
print('total', round(td, 1), 's', tw, 'words', round(tw / td * 60), 'wpm (the block channels run 240 to 260)')
PY
