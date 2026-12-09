# The world: the engine guide

Everything is in `remotion/src/engine/`. A shot is a React component that gets the absolute time `t` (seconds) and
returns a `<World>` with things in it. Units are metres; y is up; a person at turn 0 faces +z (the default camera).

## A shot

```tsx
const S21: S = ({ t }) => {
  const at = cue(9, 'shrank'), hit = t > at;                       // the second "shrank" is said
  return <World mood={MOODS.day} t={t} t0={29.89} cam={shot([0, 1.4, -5.4], 3.1, 0, 4, 50)} push={0.06} shake={hit && t < at + 0.5 ? 0.05 : 0}>
    <Wedding t={t} />
    <Block look={LEO_SUIT} pose={hit ? POSE.shock() : POSE.stand(t)} face={{ e: hit ? 'shock' : 'happy', blink: blink(t) }}
      at={[-0.75, 0, -5.4]} turn={50} scale={shrink(t, at, TALL, SHORT)} />
  </World>;
};
export const SHOTS: [S, number][] = [[S01, 0], [S02, 1.19], ...];   // [shot, start second]: a cut on a word
export const Overlays = () => <Pop text="-3 FEET" at={cue(9, 'three')} until={cue(10, 'everyone')} y={0.24} />;
```
`t0` = the shot's start (the camera's slow push-in counts from it). `push` = metres a second the camera creeps in
(0.06 to 0.25). `shake` = a short shake on an impact (0.04 to 0.05).

## Camera

`shot(at, h, yaw, pitch, fov)`: look at `at`, show `h` metres of height, from `yaw` degrees around (0 = from +z, 90 =
from +x), `pitch` degrees above (negative = looking up at them). Or a free camera `{ p: [...], tg: [...], fov }`.
- **Head heights**: an adult's head centre is at 1.52 m x scale (+0.16 on a sidewalk). Aim a face close-up at it.
- **h values**: 1.2 to 1.4 a face, 1.6 to 1.8 face and chest, 2.6 to 3.2 one full person, 2.3+ two people side by
  side (the 9:16 frame is only 56% as wide as tall), 4+ a wide.
- **Low and wide** is the genre: fov 46 to 56, pitch -25 for "the tallest guy in town", 0 to 6 otherwise.
- A moving subject: compute its position from `t` and build the camera from it (S07, the walk).

## People: `Block`

`<Block look={LOOK} pose={POSE.x(t)} face={{ e, talk, blink, look, tears }} at={[x,y,z]} turn={deg} scale={s} hold={...} holdL={...} />`
- **Look**: `skin` (SKIN.peach, tan, brown, dark, pale, classic yellow), `hair` (none, short, balding, spiky, swoop,
  bob, long, pony, bun, curly, cap; avoid 'messy'), `hairColor`, `top` (tee, hoodie, jacket, shirt, suit, sweater,
  overalls, dress, tank, apron), `topColor`, `pattern` (plain, stripes, plaid, knit, dots) + `pattern2`, `inner`
  (shirt under a jacket or suit), `pants`, `shoes`, `sleeve` (1 long, 0.45 t-shirt, 0 none), `eyes` (dot, big,
  lash), `glasses`, `beard` (stubble, moustache, full), `blush`, `freckles`, `hat` (cap colour).
- **Scale**: 1 = an adult (1.72 m), 0.72 a six-year-old, 1.24 "seven feet", 0.71 "four feet".
- **Faces** (`e`): neutral, smile, grin, happy, sad, cry, sob, angry, shock, scared, smirk, worried, sleepy, love
  (heart eyes and blush), proud, think, evil. `talk` 0..1 opens the mouth (`talking(t, [parts])` follows the voice),
  `blink: blink(t, seed)`, `tears` 0..1.
- **Poses** (`POSE`): stand(t, seed), walk(t), run(t), wave(t), point, cheer(t), shrug, hug, facepalm, cry, hold,
  carry, shock, angry(t), think, sad(t), sit(t), talk(t), armsOut, hipsHands, kneel. Arms are `[forward, out]`
  degrees: `{ ...POSE.stand(t), ra: [128, -14] }` raises the right arm. `mix(a, b, k)` blends two poses;
  `kfArm(t, [[0, [10, 6]], [cue(6, 'pinky'), [128, -14]]])` moves an arm on a word.
- **Shrink or grow on a word**: `scale={shrink(t, cue(n, 'word'), from, to)}` (eased over 0.45 s).
- **Something in a hand**: `hold={<Box s={[0.26, 0.26, 0.75]} p={[0.32, 0.1, 0.42]} m={paint(skin)} />}` (sizes in
  block units, one unit = 0.33 m; +z points down the arm past the hand). The demo's `pinky()`.
- **Sitting**: `POSE.sit(t)`, lift `at` y by the seat height minus about 0.05 (guests on chairs: 0.42).

## Sets (`props.tsx`) and the demo's sets (`shots.tsx`)

Street (z = centre line; sidewalk top at y 0.16), Grass, Path, House (bright lap siding, `color`, `roof`, `door`,
`night`), School, Tree (`pink` for blossom), Bush (`flowers`), Lamp, Fence, Mailbox, Car, Room (walls, floor 'wood',
'tiles' or 'carpet', `paper` for wallpaper), Table, Chair, Plate, Fridge, Counter, Couch, Desk, Board, Clock, Frame,
Rug, Bed, Swing, Sign, Podium, Bunting, and Box, Cyl, Ball for anything else.
The demo builds bigger sets from these: `Town`, `Bedroom`, `Yard`, `Playground`, `Wedding` (aisle, chairs with
guests, flower arch, blossom trees, petals, a doorway with two doors that burst open). Copy and change them.
Materials: `surf('kit_name', repeatX, repeatY, { tint })` for a kit surface, `paint('#hex', roughness)` for a colour.
More skies and surfaces: `./py ../fetch.py search grass` then `./py ../fetch.py texture <slug>`.

## Moods (light follows the story)

`MOODS.day` (bright sun, blue sky with clouds), `golden`, `dusk`, `night` (stars, lamps on), `inside`,
`insideNight`. Make a variant: `const WARM = { ...MOODS.day, post: { warm: 0.5 } }`.
- The sun comes from `sunPos` relative to what the camera looks at. Day's sun is from +z: a shot looking toward -z at
  a face is lit, a shot looking toward +z (at a doorway) is backlit and dark. Turn the sun for those shots:
  `{ ...MOODS.day, sunPos: [6, 20, -20], skyRot: 60 }` (the demo's DOORS).
- `golden` blows out when the camera faces the sunset: use a warm day (WARM) for memories instead.

## Glow (`glow.tsx`)

`<Glow at={[x, groundY, z]} k={glowUp(t, cue(5, 'smiled'), 0, 1)} t={t} s={scale} />`: a halo, a light on the ground and
sparks around a person (k 0 none, 1 a person, 5 "a thousand watts"). The halo hides from the ambient occlusion pass
(otherwise it is a black card). Keep it at the body: a light in front of a face washes it to white, and k above 2 with
post bloom above 0.5 blows the whole frame out. Lantern or rain moods: keep rain streaks 1.5 m or more from the camera.

## On top of the 3D (`overlay.tsx`)

- Captions are automatic: a small white line and the last word big, in caps and one colour, at `y` 0.66.
- `<Pop text="-1 INCH" at={...} until={...} y={0.24} />`: the pop-up number. Keep it above the head.
- `<Placard text={'PROMISE\nME?'} p={[x, y, z]} w={0.9} t={t} at={...} />`: a speech card over a head, facing the
  camera.

## Checklist for every sheet

A face cut by the top edge, a person hidden by a pole or a chair back, an empty frame (the subject outside the narrow
frame), a caption over a face, a dark wall (sun on the wrong side), a blown-out sky, someone floating or sunk, two
shots in a row from the same angle.
