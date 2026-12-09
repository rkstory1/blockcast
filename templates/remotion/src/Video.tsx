// The whole short: the shots on the voice timing, the captions, the voice and the music.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Captions, chunks } from './engine/overlay';
import { allWords, END } from './engine/time';
import { Overlays, SHOTS } from './shots';
import TL from './timeline.json';
import AUDIO from './audio.json';

const FPS = 30;
const list = chunks(allWords() as any);

export const Video: React.FC<{ captions?: boolean }> = ({ captions = true }) => {
  const t = useCurrentFrame() / FPS;
  return <AbsoluteFill style={{ background: '#000' }}>
    {SHOTS.map(([Shot, start], i) => {
      const from = Math.round(start * FPS), to = i + 1 < SHOTS.length ? Math.round(SHOTS[i + 1][1] * FPS) : Math.ceil(END * FPS);
      return <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)} layout="none" premountFor={0}><AbsoluteFill><Shot t={t} /></AbsoluteFill></Sequence>;
    })}
    <Overlays />
    {captions && <Captions list={list} y={0.66} />}
    {(AUDIO as any).voice && (TL as any).parts.map((p: any) => <Sequence key={p.n} from={Math.round(p.start * FPS)} layout="none">
      <Audio src={staticFile(`voice/${String(p.n).padStart(2, '0')}.mp3`)} /></Sequence>)}
    {(AUDIO as any).mix && <Audio src={staticFile('mix.wav')} />}
  </AbsoluteFill>;
};
