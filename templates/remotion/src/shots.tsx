// Pinky Promise: 25 shots, each one cut on a spoken word (cue(part, 'word')). A shot gets the absolute time t.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { paint, rnd, surf } from './engine/assets';
import { Block, Look, mix, POSE, SKIN } from './engine/block';
import { Placard, Pop } from './engine/overlay';
import { Box, Ball, Bed, Bush, Car, Couch, Cyl, Fence, Frame, Grass, House, Lamp, Mailbox, Path, Rug, Room, School, Street, Swing, Tree, Window } from './engine/props';
import { camAt, key, MOODS, shot, V3, World } from './engine/stage';
import { blink, cue, kf, kfArm, talking } from './engine/time';

// ---- the cast --------------------------------------------------------------------------------------------------------
const MAN: Look = { skin: SKIN.classic, hair: 'short', hairColor: '#2a1d14', top: 'tee', topColor: '#ff7a2f', pants: '#2f5fc4', sleeve: 0.45 };
const MOM: Look = { skin: SKIN.peach, hair: 'bob', hairColor: '#e0622a', top: 'sweater', topColor: '#3fc1b4', pattern: 'knit', pants: '#39425a', eyes: 'lash' };
const KID: Look = { skin: SKIN.tan, hair: 'short', hairColor: '#3a2416', top: 'hoodie', topColor: '#7a3fe0', pants: '#3f5f96', shoes: '#f2f2f2' };
const GIRL: Look = { skin: SKIN.pale, hair: 'pony', hairColor: '#f0c04a', top: 'tee', topColor: '#ff5c8a', pants: '#2f4a7a', eyes: 'lash', sleeve: 0.45 };
const BOY2: Look = { skin: SKIN.brown, hair: 'curly', hairColor: '#1a1410', top: 'jacket', topColor: '#2fae5a', inner: '#f2f2f2', pants: '#2a2a33' };
const BOY3: Look = { skin: SKIN.peach, hair: 'cap', hat: '#d63b3b', top: 'tee', topColor: '#3a8ae0', pants: '#4a4a52', sleeve: 0.45 };
const LEO: Look = { skin: SKIN.pale, hair: 'spiky', hairColor: '#4a2a16', top: 'sweater', topColor: '#ebe4d2', pattern: 'knit', pants: '#3a7a4a', shoes: '#f2f2f2' };
const LEO_KID: Look = { ...LEO, top: 'tee', topColor: '#f4efe2', sleeve: 0.45, freckles: true };
const LEO_SUIT: Look = { ...LEO, top: 'suit', topColor: '#1c1c24', inner: '#f6f6f6', pants: '#1c1c24', shoes: '#141414' };
const MIA_KID: Look = { skin: SKIN.peach, hair: 'long', hairColor: '#17131a', top: 'overalls', topColor: '#3a63a8', inner: '#f6eef0', pants: '#3a63a8', eyes: 'lash', blush: true };
const MIA: Look = { skin: SKIN.peach, hair: 'long', hairColor: '#17131a', top: 'dress', topColor: '#9cc6f2', pattern: 'dots', pattern2: '#ffffff', pants: '#f2c9a5', eyes: 'lash', sleeve: 0, shoes: '#f2f2f2' };
const BRIDE: Look = { skin: SKIN.tan, hair: 'bun', hairColor: '#8a4a2a', top: 'dress', topColor: '#fbf8f4', pants: '#fbf8f4', eyes: 'lash', sleeve: 0, shoes: '#fbf8f4' };
const PRIEST: Look = { skin: SKIN.pale, hair: 'balding', hairColor: '#c9c9cc', top: 'shirt', topColor: '#f4f1ea', inner: '#1c1c22', pants: '#f4f1ea', beard: 'moustache', glasses: true };
const GUESTS: Look[] = [
  { skin: SKIN.dark, hair: 'short', hairColor: '#111', top: 'suit', topColor: '#2f4a8a', inner: '#fff', pants: '#2a2a33' },
  { skin: SKIN.pale, hair: 'bob', hairColor: '#e0622a', top: 'dress', topColor: '#3fc1b4', pants: '#3fc1b4', eyes: 'lash', sleeve: 0 },
  { skin: SKIN.tan, hair: 'balding', hairColor: '#8a8a8a', top: 'suit', topColor: '#5a3a2a', inner: '#fff', pants: '#2a2a33', beard: 'full' },
  { skin: SKIN.peach, hair: 'long', hairColor: '#f0c04a', top: 'dress', topColor: '#e85a9a', pants: '#e85a9a', eyes: 'lash', sleeve: 0 },
  { skin: SKIN.brown, hair: 'curly', hairColor: '#1a1410', top: 'shirt', topColor: '#f2d24a', pants: '#2a2a33' },
  { skin: SKIN.pale, hair: 'swoop', hairColor: '#3a2416', top: 'suit', topColor: '#3a3a44', inner: '#fff', pants: '#3a3a44', glasses: true },
];
const WARM = { ...MOODS.day, post: { warm: 0.5, sat: 1.32 } };
const DOORS = { ...MOODS.day, sunPos: [6, 20, -20] as V3, skyRot: 60 };
const TALL = 1.24, SHORT = 0.71, KIDS = 0.72;   // 7 feet, 4 feet, a six-year-old

// ---- sets -------------------------------------------------------------------------------------------------------------
const SW = 0.16;   // sidewalk top
const Town: React.FC<{ night?: boolean }> = ({ night }) => <>
  <Grass /><Street z={4} />
  <House at={[-10, 0, -6.5]} color="#9cc8ee" night={night} />
  <House at={[0, 0, -7]} color="#f6d88e" roof="#46586a" door="#2f5a9a" night={night} />
  <House at={[10, 0, -6.5]} color="#f4b4aa" roof="#6a4a3a" door="#2f6a4a" night={night} />
  <House at={[20, 0, -6.5]} color="#c4e6a8" roof="#5a4a6a" night={night} />
  <House at={[-8, 0, 15.5]} ry={180} color="#e6d0f2" night={night} /><House at={[4, 0, 15.5]} ry={180} color="#ffe2b0" roof="#46586a" night={night} />
  <Tree at={[-5, 0, -2.6]} seed={3} /><Tree at={[5, 0, -2.8]} seed={5} s={1.1} /><Tree at={[15, 0, -2.6]} seed={7} />
  <Bush at={[-2.6, 0, -2.4]} flowers="#ff5a8a" /><Bush at={[2.4, 0, -2.4]} flowers="#ffd24a" /><Bush at={[-12.5, 0, -2.4]} flowers="#ff7a3a" />
  <Fence from={[-14, 0, -1.9]} to={[-6, 0, -1.9]} /><Fence from={[6, 0, -1.9]} to={[14, 0, -1.9]} />
  <Mailbox at={[-3.6, SW, -0.2]} /><Lamp at={[8, SW, 0.2]} on={night} /><Lamp at={[-8, SW, 0.2]} on={night} />
</>;
const Bedroom: React.FC = () => <>
  <Room w={7} d={6} wall="#f6c9d2" paper="#ffffff" floor="carpet" />
  <Bed at={[-2.2, 0, -1.6]} color="#5a86d0" /><Rug at={[0.6, 0.01, 0.4]} w={3} d={2.2} color="#4ab0e0" />
  <Frame at={[1.6, 1.9, -2.98]} w={0.8} h={0.6} seed={2} /><Frame at={[-0.6, 2.0, -2.98]} w={0.5} h={0.7} color="#f2b84a" seed={4} />
  {Array.from({ length: 14 }, (_, i) => { const r = rnd(i + 3); const c = ['#e2403a', '#f2c230', '#3a7ae0', '#3fae5a', '#fbfbfb', '#c04dff'][i % 6];
    return <Box key={i} s={[0.2 + r() * 0.3, 0.06 + r() * 0.2, 0.2 + r() * 0.3]} p={[-2.5 + r() * 5, 0.06, -1 + r() * 3]} r={[0, r() * 90, 0]} m={paint(c, 0.5)} />; })}
</>;
const Yard: React.FC = () => <>
  <Grass /><School at={[0, 0, -14]} />
  <Path from={[-20, 0, -4]} to={[20, 0, -4]} w={3} />
  <Tree at={[-7, 0, -6]} seed={2} /><Tree at={[8, 0, -7]} seed={9} s={1.2} /><Tree at={[-14, 0, 2]} seed={4} />
  <Fence from={[-18, 0, 4]} to={[-6, 0, 4]} /><Bush at={[5, 0, -3]} flowers="#ffd24a" /><Bush at={[-4, 0, -3]} flowers="#ff5a8a" />
</>;
const sand = () => surf('concrete_floor_02', 10, 10, { tint: '#f2d58e', rough: 0.95 });
const Playground: React.FC<{ t: number; night?: boolean; swing?: number }> = ({ t, night, swing = 0 }) => <>
  <Grass />
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow material={sand()}><circleGeometry args={[9, 48]} /></mesh>
  <Swing at={[-1.1, 0, -3]} t={t} swing={swing} /><Swing at={[2.6, 0, -3]} t={t + 1} swing={night ? 14 : 0} />
  {/* a slide */}
  <group position={[-6, 0, -3]} rotation={[0, 0.5, 0]}>
    <Box s={[1.6, 2.2, 1.6]} p={[0, 1.1, 0]} m={paint('#3a7ae0', 0.4)} />
    <Box s={[0.9, 0.1, 3.6]} p={[0, 1.1, 2.4]} r={[-32, 0, 0]} m={paint('#ffcf2a', 0.3)} />
    <Box s={[1.8, 0.4, 1.8]} p={[0, 2.4, 0]} m={paint('#e2403a', 0.4)} />
  </group>
  <Tree at={[6, 0, -5]} seed={6} s={1.2} /><Tree at={[-9, 0, -8]} seed={8} /><Tree at={[10, 0, 3]} seed={1} />
  <Fence from={[-12, 0, -9]} to={[12, 0, -9]} />
  {!night && <Bush at={[4, 0, -4]} flowers="#ff5a8a" />}
</>;
// the wedding: a pink stone garden, an aisle, rows of chairs, a flower arch, blossom trees, petals everywhere
const petal = paint('#ff9cc0', 0.6);
const Petals: React.FC<{ seed?: number; n?: number; R?: number }> = ({ seed = 1, n = 260, R = 12 }) => {
  const r = rnd(seed);
  return <>{Array.from({ length: n }, (_, i) => <mesh key={i} position={[(r() - 0.5) * R * 2, 0.025, (r() - 0.5) * R * 2]} rotation={[-Math.PI / 2, 0, r() * 6]} material={petal}><circleGeometry args={[0.06 + r() * 0.06, 5]} /></mesh>)}</>;
};
const Arch: React.FC<{ at: V3 }> = ({ at }) => <group position={at}>
  {[-1.6, 1.6].map((x) => <Cyl key={x} r={0.12} h={3.2} p={[x, 1.6, 0]} m={paint('#fbf8f2', 0.4)} />)}
  {Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (i / 12); return <Bush key={i} at={[Math.cos(a) * 1.6, 3.1 + Math.sin(a) * 1.0, 0]} s={0.42} color="#4f9a3a" flowers={i % 2 ? '#ffffff' : '#ff7ab0'} />; })}
  {[-1.6, 1.6].map((x) => <Bush key={x} at={[x, 0, 0]} s={0.7} flowers="#ff7ab0" />)}
</group>;
const Doorway: React.FC<{ open: number; z?: number }> = ({ open, z = 10 }) => {
  const stone = surf('painted_plaster_wall', 3, 2, { tint: '#f2ece4' }), wood = surf('wood_planks', 1, 2, { tint: '#c08a5a' });
  return <group position={[0, 0, z]} rotation={[0, Math.PI, 0]}>
    <Box s={[5, 5, 0.6]} p={[-4.3, 2.5, 0]} m={stone} round={0} /><Box s={[5, 5, 0.6]} p={[4.3, 2.5, 0]} m={stone} round={0} />
    <Box s={[3.6, 1.4, 0.6]} p={[0, 4.3, 0]} m={stone} round={0} />
    {[-1, 1].map((sd) => <group key={sd} position={[sd * 1.8, 0, 0.2]} rotation={[0, sd * (Math.PI / 180) * open, 0]}>
      <Box s={[1.8, 3.6, 0.16]} p={[-sd * 0.9, 1.8, 0]} m={wood} />
      <Box s={[1.7, 0.12, 0.05]} p={[-sd * 0.9, 1.0, 0.1]} m={paint('#3a3a40', 0.4, { metal: 0.7 })} />
      <Box s={[1.7, 0.12, 0.05]} p={[-sd * 0.9, 2.8, 0.1]} m={paint('#3a3a40', 0.4, { metal: 0.7 })} />
    </group>)}
  </group>;
};
const SEATS: V3[] = [];
for (let row = 0; row < 4; row++) for (const x of [-3.4, -2.6, -1.8, 1.8, 2.6, 3.4]) SEATS.push([x, 0, -2.4 + row * 1.6]);
const Wedding: React.FC<{ t: number; guests?: (i: number) => { e: any; pose: any } ; doors?: number }> = ({ t, guests, doors = 0 }) => <>
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={surf('painted_plaster_wall', 30, 30, { tint: '#ffd3df', normal: 0.4 })}><planeGeometry args={[60, 60]} /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow material={paint('#fbf6f2', 0.9)}><planeGeometry args={[1.6, 14]} /></mesh>
  <Petals />
  <Arch at={[0, 0, -7]} />
  {[-7, -9, 7, 9].flatMap((x, i) => [-8, -2, 4].map((z, j) => <Tree key={`${i}${j}`} at={[x + (j % 2) * 0.8, 0, z]} pink seed={i * 3 + j + 1} s={1.1} />))}
  {SEATS.map((p, i) => {
    const g = guests ? guests(i) : { e: 'smile', pose: POSE.sit(t + i) };
    return <group key={i}>
      <Box s={[0.6, 0.08, 0.6]} p={[p[0], 0.46, p[2]]} m={paint('#fbf8f2', 0.4)} />
      <Box s={[0.6, 0.7, 0.08]} p={[p[0], 0.85, p[2] + 0.3]} m={paint('#fbf8f2', 0.4)} />
      {i % 6 !== 2 && <Block look={GUESTS[i % GUESTS.length]} pose={g.pose} face={{ e: g.e, blink: blink(t, i) }} at={[p[0], 0.42, p[2]]} turn={180} />}
    </group>;
  })}
  <Doorway open={doors} />
</>;

// ---- helpers -----------------------------------------------------------------------------------------------------------
type S = React.FC<{ t: number }>;
const pinky = (skin: string) => <Box s={[0.26, 0.26, 0.75]} p={[0.32, 0.1, 0.42]} m={paint(skin, 0.6)} />;
const shrink = (t: number, at: number, from: number, to: number) => kf(t, [[0, from], [at, to]], 0.45);

// ---- the shots ----------------------------------------------------------------------------------------------------------
// 1 "In this world": a man on a sunny street, close
const S01: S = ({ t }) => <World mood={MOODS.day} t={t} t0={0} cam={shot([0, 1.55, -0.7], 1.25, 20, -6, 48)} push={0.12}>
  <Town /><Block look={MAN} pose={POSE.stand(t)} face={{ e: 'smirk', blink: blink(t) }} at={[0, SW, -0.7]} turn={15} />
  <Block look={GIRL} pose={POSE.walk(t)} at={[-3 + t * 1.2, SW, 1.2]} turn={90} face={{ e: 'smile' }} />
</World>;
// 2 "every promise you break makes you shorter": wide and low, he shrinks on "shorter"
const S02: S = ({ t }) => {
  const at = cue(1, 'shorter'), s = shrink(t, at, 1, 0.5);
  return <World mood={MOODS.day} t={t} t0={cue(1, 'every')} cam={shot([0, 0.9, -0.7], 3.0, -18, 2, 50)} push={0.1}>
    <Town /><Block look={MAN} pose={t > at ? POSE.shock() : POSE.stand(t)} face={{ e: t > at ? 'shock' : 'neutral', blink: blink(t) }} at={[0, SW, -0.7]} turn={-10} scale={s} />
  </World>;
};
// 3 "Promise your mom you'll clean your room": mom, angry, pointing
const S03: S = ({ t }) => <World mood={MOODS.inside} t={t} t0={cue(2, 'promise')} cam={shot([0.4, 1.5, 0], 1.7, -14, 2, 46)} push={0.1}>
  <Bedroom /><Block look={MOM} pose={{ ...POSE.angry(t), ra: kfArm(t, [[0, [20, 20]], [3.6, [85, 4]]]) }} face={{ e: 'angry', talk: Math.abs(Math.sin(t * 11)) * 0.8 }} at={[0.4, 0, 0]} turn={-12} />
</World>;
// 4 "and then don't? You lose an inch": the kid plays games in a messy room, and shrinks a little
const S04: S = ({ t }) => {
  const at = cue(2, 'lose');
  const pad = <Box s={[1.4, 0.35, 0.7]} p={[0, 0, 0.3]} m={paint('#2a2a33', 0.3)} />;
  return <World mood={MOODS.inside} t={t} t0={cue(2, 'and')} cam={shot([0.6, 0.8, 0.6], 2.0, 24, 8, 50)} push={0.1}>
    <Bedroom /><Block look={KID} pose={{ ...POSE.sit(t), la: [62, -8], ra: [62, -8], head: [0, 10, 0] }} face={{ e: t > at ? 'shock' : 'grin', blink: blink(t, 2) }} at={[0.6, 0.02, 0.6]} turn={10} scale={shrink(t, at, KIDS, KIDS * 0.9)} hold={pad} />
  </World>;
};
// 5 "Promise to keep your best friend's secret": a whisper in the schoolyard
const S05: S = ({ t }) => <World mood={MOODS.day} t={t} t0={cue(3, 'promise')} cam={shot([0, 1.25, 0], 1.6, 8, 2, 46)} push={0.12}>
  <Yard />
  <Block look={KID} pose={{ ...POSE.stand(t), ra: [120, -30], lean: 10, head: [-20, 0, -8] }} face={{ e: 'smirk', talk: talking(t, [3]) * 0.4 }} at={[-0.35, 0, 0]} turn={70} scale={KIDS} />
  <Block look={GIRL} pose={{ ...POSE.stand(t, 2), head: [10, 0, 6] }} face={{ e: 'happy', blink: blink(t, 3) }} at={[0.4, 0, 0]} turn={-40} scale={KIDS} />
</World>;
// 6 "and spill it? There goes a whole foot": she tells everyone, and drops a foot
const S06: S = ({ t }) => {
  const at = cue(3, 'whole');
  return <World mood={MOODS.day} t={t} t0={cue(3, 'spill')} cam={shot([0, 0.9, 0], 2.6, -10, 6, 50)} push={0.1}>
    <Yard />
    <Block look={GIRL} pose={t > at ? POSE.shock() : POSE.talk(t)} face={{ e: t > at ? 'scared' : 'grin', talk: t < at ? Math.abs(Math.sin(t * 12)) : 0 }} at={[0, 0, 0.3]} turn={0} scale={shrink(t, at, KIDS, KIDS * 0.6)} />
    <Block look={BOY2} pose={POSE.shock()} face={{ e: 'shock' }} at={[-1.1, 0, -0.6]} turn={30} scale={KIDS} />
    <Block look={BOY3} pose={POSE.shock()} face={{ e: 'shock' }} at={[1.1, 0, -0.6]} turn={-30} scale={KIDS} />
    <Block look={KID} pose={POSE.angry(t)} face={{ e: 'angry' }} at={[0.1, 0, -1.5]} turn={0} scale={KIDS} />
  </World>;
};
// 7 "Leo was the tallest guy in town": he walks down the street, a head over everyone
const S07: S = ({ t }) => {
  const x = -3 + (t - 10.02) * 1.1;
  return <World mood={MOODS.day} t={t} t0={cue(4, 'leo')} cam={{ p: [x + 4.2, 0.7, 2.6], tg: [x + 0.6, 1.7, -0.6], fov: 56 }} push={0}>
    <Town />
    <Block look={LEO} pose={POSE.walk(t)} face={{ e: 'happy', blink: blink(t) }} at={[x, SW, -0.6]} turn={90} scale={TALL} />
    <Block look={BOY2} pose={POSE.walk(t + 0.4)} face={{ e: 'smile' }} at={[x + 2.4, SW, 0.1]} turn={90} scale={1} />
    <Block look={GIRL} pose={POSE.walk(t + 0.2)} face={{ e: 'shock' }} at={[x + 6 - (t - 10) * 2.2, SW, 0.3]} turn={-90} scale={1} />
  </World>;
};
// 8 "Almost seven feet": looking up at him
const S08: S = ({ t }) => <World mood={MOODS.day} t={t} t0={cue(4, 'almost')} cam={shot([0, 1.9, -0.6], 3.0, 10, -26, 54)} push={0.15}>
  <Town /><Block look={LEO} pose={{ ...POSE.hipsHands(), head: [0, -6, 0] }} face={{ e: 'proud', blink: blink(t) }} at={[0, SW, -0.6]} turn={8} scale={TALL} />
</World>;
// 9 "Because he never promised anybody anything": a friend asks, he shrugs
const S09: S = ({ t }) => {
  const ask = cue(4, 'never');
  return <World mood={MOODS.day} t={t} t0={cue(4, 'because')} cam={shot([0.1, 1.5, -0.6], 3.3, -16, 2, 48)} push={0.1}>
    <Town />
    <Block look={LEO} pose={t > ask + 0.3 ? POSE.shrug() : POSE.stand(t)} face={{ e: t > ask + 0.3 ? 'smirk' : 'neutral', blink: blink(t) }} at={[0.9, SW, -0.6]} turn={-50} scale={TALL} />
    <Block look={BOY3} pose={POSE.talk(t)} face={{ e: 'happy', talk: Math.abs(Math.sin(t * 9)) }} at={[-0.8, SW, -0.3]} turn={60} />
    <Placard text={'PROMISE\nME?'} p={[-0.8, 2.35, -0.3]} w={0.9} t={t} at={ask - 0.2} />
  </World>;
};
// 10 "Well, except one time": close on his face, slow push
const S10: S = ({ t }) => <World mood={MOODS.day} t={t} t0={cue(5, 'well')} cam={shot([0, 2.05, -0.6], 1.3, 6, 0, 44)} push={0.25}>
  <Town /><Block look={LEO} pose={{ ...POSE.stand(t), head: [12, 4, 6] }} face={{ e: 'worried', look: 0.4, blink: blink(t) }} at={[0, SW, -0.6]} turn={-6} scale={TALL} />
</World>;
// 11 "When he was six, on the playground swings": golden memory
const S11: S = ({ t }) => {
  const sw = Math.sin(t * 2.4) * 18;
  return <World mood={WARM} t={t} t0={cue(6, 'when')} cam={shot([-1.1, 1.0, -3], 2.6, 28, 6, 50)} push={0.12}>
    <Playground t={t} />
    <group position={[-1.1, 2.68, -3]} rotation={[(Math.PI / 180) * sw, 0, 0]}><Block look={LEO_KID} pose={{ ...POSE.sit(t), la: [150, -8], ra: [150, -8] }} face={{ e: 'grin', blink: blink(t) }} at={[0, -2.55, 0.05]} scale={KIDS} /></group>
    <group position={[2.6, 2.68, -3]}><Block look={MIA_KID} pose={{ ...POSE.sit(t), la: [150, -8], ra: [150, -8] }} face={{ e: 'happy', blink: blink(t, 4) }} at={[0, -2.55, 0.05]} scale={KIDS} /></group>
  </World>;
};
// 12 "he pinky promised his best friend Mia": two hands up, she blushes
const S12: S = ({ t }) => {
  const up = cue(6, 'pinky');
  const arm = kfArm(t, [[0, [10, 6]], [up, [78, -32]]]);
  return <World mood={WARM} t={t} t0={cue(6, 'he', 1)} cam={shot([0.6, 0.85, 1.6], 2.5, 8, 4, 46)} push={0.14}>
    <Playground t={t} />
    <Block look={LEO_KID} pose={{ ...POSE.stand(t), ra: arm }} face={{ e: 'happy', blink: blink(t) }} at={[0.08, 0.02, 1.6]} turn={38} scale={KIDS} hold={pinky(LEO.skin)} />
    <Block look={MIA_KID} pose={{ ...POSE.stand(t, 1), la: arm, head: [0, 8, 6] }} face={{ e: 'love', blink: blink(t, 5) }} at={[1.12, 0.02, 1.6]} turn={-38} scale={KIDS} holdL={pinky(MIA_KID.skin)} />
  </World>;
};
// 13 "that one day, they'd get married": she hugs him, he grins
const S13: S = ({ t }) => <World mood={WARM} t={t} t0={cue(6, 'that')} cam={shot([0.4, 0.8, 1.6], 2.6, -20, 2, 48)} push={0.12}>
  <Playground t={t} />
  <Block look={LEO_KID} pose={{ ...POSE.cheer(t), y: 0 }} face={{ e: 'grin' }} at={[0, 0.02, 1.6]} turn={30} scale={KIDS} />
  <Block look={MIA_KID} pose={POSE.hug()} face={{ e: 'love' }} at={[0.75, 0.02, 1.75]} turn={-60} scale={KIDS} />
</World>;
// 14 "Then her family moved away": the car leaves, Leo waves from the sidewalk
const S14: S = ({ t }) => {
  const cx = 1 + Math.max(0, t - 21.4) * 6;
  return <World mood={DOORS} t={t} t0={cue(7, 'then')} cam={{ p: [-4.4, 1.0, -2.6], tg: [1, 0.9, 2], fov: 54 }} push={0}>
    <Town />
    <Car at={[cx, 0, 2.2]} color="#3a7ae0" />
    <Box s={[1.1, 0.5, 1.2]} p={[cx - 0.4, 2.0, 2.2]} m={paint('#c08a5a', 0.7)} />
    <Block look={LEO_KID} pose={POSE.wave(t)} face={{ e: 'sad', tears: 0.6 }} at={[-1.6, SW, -0.6]} turn={120} scale={KIDS} />
  </World>;
};
// 15 "Years went by": the empty swing at night
const S15: S = ({ t }) => <World mood={MOODS.night} t={t} t0={cue(7, 'years')} cam={shot([2.6, 1.0, -3], 2.8, 0, 4, 46)} push={0.2}>
  <Playground t={t} night />
</World>;
// 16 "and Leo forgot all about it": grown up on his couch, happy
const S16: S = ({ t }) => <World mood={MOODS.inside} t={t} t0={cue(7, 'and')} cam={shot([0, 1.15, -1.3], 3.2, 16, 6, 48)} push={0.12}>
  <Room w={8} d={7} wall="#bfe0f2" floor="wood" />
  <Couch at={[0, 0, -1.6]} color="#e0624a" /><Frame at={[0, 2.0, -3.48]} w={1.1} h={0.7} seed={6} />
  <Block look={LEO} pose={{ ...POSE.sit(t), la: [40, 40], ra: [40, 40] }} face={{ e: 'happy', blink: blink(t) }} at={[0, 0.35, -1.35]} scale={TALL} />
</World>;
// 17 "Until his wedding day": the whole garden
const S17: S = ({ t }) => <World mood={MOODS.day} t={t} t0={cue(8, 'until')} cam={{ p: [1.2, 3.4, 6.2], tg: [0, 1.4, -5], fov: 50 }} push={0.2}>
  <Wedding t={t} />
  <Block look={LEO_SUIT} pose={POSE.stand(t)} face={{ e: 'happy' }} at={[-0.75, 0, -5.4]} turn={90} scale={TALL} />
  <Block look={BRIDE} pose={POSE.stand(t, 1)} face={{ e: 'love' }} at={[0.75, 0, -5.4]} turn={-90} />
  <Block look={PRIEST} pose={POSE.stand(t)} face={{ e: 'smile' }} at={[0, 0, -6.5]} />
</World>;
// 18 "The priest turned to him and asked": the priest, close
const S18: S = ({ t }) => <World mood={MOODS.day} t={t} t0={cue(8, 'the')} cam={shot([0, 1.5, -6.5], 1.6, -16, 2, 44)} push={0.12}>
  <Wedding t={t} />
  <Block look={PRIEST} pose={{ ...POSE.talk(t), head: [kf(t, [[26.2, 0], [26.4, -26]]), 0, 0] }} face={{ e: 'smile', talk: talking(t, [8]), blink: blink(t) }} at={[0, 0, -6.5]} />
</World>;
// 19 "do you take her to be your wife?": over Leo's shoulder to the bride
const S19: S = ({ t }) => <World mood={MOODS.day} t={t} t0={cue(8, 'do')} cam={{ p: [-1.5, 2.0, -3.6], tg: [0.75, 1.45, -5.4], fov: 46 }} push={0.1}>
  <Wedding t={t} />
  <Block look={LEO_SUIT} pose={POSE.stand(t)} face={{ e: 'happy' }} at={[-0.75, 0, -5.4]} turn={90} scale={TALL} />
  <Block look={BRIDE} pose={POSE.stand(t, 1)} face={{ e: 'love', blink: blink(t, 3) }} at={[0.75, 0, -5.4]} turn={-90} />
</World>;
// 20 "I do, Leo said": Leo, close and happy
const S20: S = ({ t }) => <World mood={MOODS.day} t={t} t0={cue(9, 'i')} cam={shot([-0.75, 1.9, -5.4], 1.4, 62, 0, 44)} push={0.12}>
  <Wedding t={t} />
  <Block look={LEO_SUIT} pose={POSE.stand(t)} face={{ e: 'grin', talk: t < 29.2 ? Math.abs(Math.sin(t * 12)) : 0, blink: blink(t) }} at={[-0.75, 0, -5.4]} turn={90} scale={TALL} />
</World>;
// 21 "And right there, he shrank three whole feet": the drop, with a shake
const S21: S = ({ t }) => {
  const at = cue(9, 'shrank'), hit = t > at;
  return <World mood={MOODS.day} t={t} t0={cue(9, 'and')} cam={shot([0, 1.4, -5.4], 3.1, 0, 4, 50)} push={0.06} shake={hit && t < at + 0.5 ? 0.05 : 0}>
    <Wedding t={t} />
    <Block look={LEO_SUIT} pose={hit ? POSE.shock() : POSE.stand(t)} face={{ e: hit ? 'shock' : 'happy', blink: blink(t) }} at={[-0.75, 0, -5.4]} turn={50} scale={shrink(t, at, TALL, SHORT)} />
    <Block look={BRIDE} pose={hit ? POSE.shock() : POSE.stand(t, 1)} face={{ e: hit ? 'shock' : 'love' }} at={[0.75, 0, -5.4]} turn={-50} />
    <Block look={PRIEST} pose={hit ? POSE.shock() : POSE.stand(t)} face={{ e: hit ? 'shock' : 'smile' }} at={[0, 0, -6.6]} />
  </World>;
};
// 22 "Everyone gasped": the guests, from the front
const S22: S = ({ t }) => <World mood={MOODS.day} t={t} t0={cue(10, 'everyone')} cam={{ p: [-0.2, 2.5, -5.4], tg: [-2.6, 0.8, -1.2], fov: 50 }} push={0.15}>
  <Wedding t={t} guests={(i) => ({ e: i % 3 ? 'shock' : 'scared', pose: { ...POSE.sit(t + i), la: [38, 42], ra: [38, 42], lean: -8 } })} />
</World>;
// 23 "Then the doors burst open"
const S23: S = ({ t }) => {
  const at = cue(10, 'burst');
  return <World mood={DOORS} t={t} t0={cue(10, 'then')} cam={{ p: [0.6, 1.5, 4.8], tg: [0, 1.9, 10], fov: 50 }} push={0.08} shake={t > at && t < at + 0.35 ? 0.04 : 0}>
    <Wedding t={t} doors={kf(t, [[0, 0], [at, 100]], 0.25)} />
  </World>;
};
// 24 "It was Mia, in tears": she stands in the doorway
const S24: S = ({ t }) => <World mood={DOORS} t={t} t0={cue(11, 'it')} cam={{ p: [0.3, 1.4, 5.4], tg: [0, 1.4, 10.2], fov: 46 }} push={0.2}>
  <Wedding t={t} doors={100} />
  <Block look={MIA} pose={POSE.sad(t)} face={{ e: 'cry', tears: 1, blink: blink(t) }} at={[0, 0, 10.2]} turn={180} />
</World>;
// 25 "holding up her little finger. I kept mine.": close, the pinky goes up
const S25: S = ({ t }) => {
  const up = cue(11, 'holding');
  return <World mood={DOORS} t={t} t0={cue(11, 'holding')} cam={{ p: [0.4, 1.55, 7.2], tg: [0, 1.65, 10.2], fov: 48 }} push={0.18}>
    <Wedding t={t} doors={100} />
    <Block look={MIA} pose={{ ...POSE.stand(t), la: kfArm(t, [[0, [4, 5]], [up, [118, -24]]], 0.5), head: [0, 4, 0] }} face={{ e: 'cry', tears: 1, blink: blink(t, 2), talk: talking(t, [11]) > 0 && t > 37.4 ? talking(t, [11]) * 0.5 : 0 }} at={[0, 0, 10.2]} turn={180} holdL={pinky(MIA.skin)} />
  </World>;
};

const Pops: React.FC = () => <>
  <Pop text="-1 INCH" at={cue(2, 'an')} until={cue(3, 'promise') - 0.05} y={0.24} />
  <Pop text="-1 FOOT" at={cue(3, 'whole')} until={cue(4, 'leo') - 0.05} y={0.24} />
  <Pop text="-3 FEET" at={cue(9, 'three')} until={cue(10, 'everyone') - 0.05} y={0.24} size={170} />
</>;

export const SHOTS: [S, number][] = [
  [S01, 0], [S02, cue(1, 'every')], [S03, cue(2, 'promise')], [S04, cue(2, 'and')], [S05, cue(3, 'promise')], [S06, cue(3, 'spill')], [S07, cue(4, 'leo')], [S08, cue(4, 'almost')], [S09, cue(4, 'because')],
  [S10, cue(5, 'well')], [S11, cue(6, 'when')], [S12, cue(6, 'he', 1)], [S13, cue(6, 'that')], [S14, cue(7, 'then')], [S15, cue(7, 'years')], [S16, cue(7, 'and')], [S17, cue(8, 'until')],
  [S18, cue(8, 'the')], [S19, cue(8, 'do')], [S20, cue(9, 'i')], [S21, cue(9, 'and')], [S22, cue(10, 'everyone')], [S23, cue(10, 'then')], [S24, cue(11, 'it')], [S25, cue(11, 'holding')],
];
export const Overlays = Pops;
