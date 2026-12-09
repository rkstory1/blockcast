// A sandbox scene: a street, two houses, a dad and his kid. `node stills.mjs Test 0.5 out/test 0 1 2` renders it.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Block, Look, POSE, SKIN } from './engine/block';
import { Placard, Pop } from './engine/overlay';
import { Bush, Fence, Grass, House, Lamp, Mailbox, Path, Street, Tree } from './engine/props';
import { camAt, key, MOODS, shot, World } from './engine/stage';

export const KID: Look = { skin: SKIN.tan, hair: 'short', hairColor: '#3a2416', top: 'hoodie', topColor: '#6a2fb0', pants: '#3f5f96', shoes: '#f2f2f2' };
export const DAD: Look = { skin: SKIN.brown, hair: 'short', hairColor: '#1e1612', top: 'jacket', topColor: '#2f6e5a', inner: '#e9e4d6', pants: '#3a3f4a', beard: 'stubble' };
export const Test: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const cam = camAt([key(0, shot([0, 1.2, 0], [3.2, 7, 2.2][Math.min(2, Math.floor(t))], 18, [4, 10, 2][Math.min(2, Math.floor(t))]))], t, 0.01);
  return <AbsoluteFill>
    <World mood={MOODS.day} cam={cam} t={t} t0={0}>
      <Grass /><Street z={6} />
      <House at={[-6, 0, -6]} color="#b9d3ea" /><House at={[5, 0, -7]} color="#f2d3a6" roof="#5a6a7a" door="#2f5a9a" />
      <Path from={[-7.2, 0, -2.4]} to={[-7.2, 0, 4.6]} />
      <Fence from={[-2, 0, -1]} to={[2.5, 0, -1]} />
      <Tree at={[2.8, 0, -3]} seed={3} /><Tree at={[-11, 0, -2]} seed={5} s={1.2} />
      <Bush at={[-3.5, 0, -2.4]} flowers="#e85a8a" /><Mailbox at={[-5, 0, 3.6]} /><Lamp at={[3.5, 0, 4.4]} />
      <Block look={KID} pose={POSE.walk(t)} face={{ e: 'smile' }} at={[-0.6, 0, 0.4]} scale={0.82} turn={20} />
      <Block look={DAD} pose={POSE.talk(t)} face={{ e: 'happy', talk: Math.abs(Math.sin(t * 9)) }} at={[0.7, 0, 0]} turn={-15} />
      <Placard text={'I ALREADY\nATE!'} p={[0.7, 2.25, 0]} w={0.8} t={t} at={0} />
    </World>
    <Pop text="-1 INCH" at={0} until={10} y={0.22} />
  </AbsoluteFill>;
};
