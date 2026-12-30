# The kit: `scripts/character.js`

A plain script for the canvas, no library. After loading it, everything is in `window.CHAR`. Pixels, x to the right, y down. **Every function depends only on what you give it**, so any frame can be drawn alone. For SVG or React use the same numbers and write them into attributes; `limbPath` gives the outline as points.

| Function | Gives |
|---|---|
| `ik(a, b, l1, l2, side)` | Knee or elbow between two points: `{joint, end, full}`. `side` 1 or -1 decides which way it bends. Facing right: knees 1, elbows -1. `end` is where the limb can really reach; draw hand and thing there |
| `limb(c, a, joint, b, [w0, w1, w2], colour, {soft, line, lw})` | A tapered limb. `soft` .1 a clear knee, .45 cloth, .9 rubber hose. `line` draws an outline |
| `walk(s, {step, duty, lift, bob, ankle, toe, heel, ground})` | From the way travelled `s`: both ankles with angle, the bob of the hips, the swing of the arms. `duty` .6 walks, .35 runs. `ground(x)` for hills and stairs |
| `act(keys, t, late)` | Poses at times, each value on its own way: `act([{t: 0, lean: 0}, {t: .4, lean: -.1, ease: "inout"}, {t: .6, lean: .5, ease: "over"}], t, {head: .08, hand: .05})` |
| `hop(stops, t, {rest, high, deep})` | Leaps from stop to stop with crouch, arc, stretch and landing: `{x, y, v, a, i, land}` |
| `squash(v)` | `[along, across]` with the same area; v from `hop` |
| `spring(t, swings, damping)` | 0 to 1 and past it, for what hangs or lands |
| `blink(t, seed, [times])` | How far the eye is open. Another seed for each figure |
| `mouth(env, t, round)` | Opening and width from the loudness of a voice alone, when there is no text. With a text use `speech.mjs` and `FACE.talk` |
| `twos(t, 12)` | Time in steps. Give it to the figure, not to the camera |
| `EASE` | `inout`, `out`, `in`, `snap`, `over` (past the end), `wind` (back first) |

## A figure in seven lines of thought

1. `s` = how far it has come. `W = walk(s, …)`.
2. Hips: `x + s`, ground minus the leg (about 95 % of its length) plus `W.bob`.
3. Shoulders from the hips by the lean. Head from the shoulders, later and less.
4. Legs: `ik(hip, foot, …)` with the feet of `W`.
5. Arms: free, they swing with `W.arms`; when they hold something, the hand's target **is the point of the thing**.
6. Draw far arm, far leg, near leg, body, head, near arm. Far parts darker.
7. Stop: mix the steps into two standing feet over 0.4 s, lifting one foot after the other.

Pull something: put the thing's end where the hand is, not the hand where the thing is. Lean forward 0.5, shorten the step, lower the hips by 10 %. In `examples/four-kinds/scenes.js` the function `chart` does it.

## The face: `scripts/face.js`

Load it after `character.js`; everything is in `window.FACE`.

| Function | Gives |
|---|---|
| `feel([{t, to, k, in, set}], t)` | The numbers of the face at a time. `to` one of the thirty names in `FEEL`, `k` strength, `in` seconds, `set` numbers of your own, e.g. `{lookX: -.6}` |
| `talk(face, shapes, t, {fps, on, size})` | Puts the voice into the mouth; `shapes` from `speech.mjs` |
| `blink(face, blinkAt(t, [times]))` | Lids that shut fast and open slowly |
| `flat`, `ink`, `strokes`, `pixel` `(c, face, colours, sizes)` | Four drawings of the same numbers. `lips(face)` and `lipsPath` give the mouth alone |
| `F({open: [1, .5], brow: .4})` | An expression of your own; pairs are left and right as the viewer sees them |

`scripts/speech.mjs` needs FFmpeg and Node, no service. `examples/faces/` shows both.

## Checked

Over 1,400 pairs of neighbouring moments, walking and running, on flat and rising ground: a standing foot moved by at most 1 px. Bones keep their length; a target out of reach is not reached. The same time gives the same pose.

**Not in the kit:** turning in space, cloth, crowds, drawing styles. A turn is best made as a quick change of view behind a blink or a smear of two frames. For many joints, meshes or a ready file use Rive, Spine or Lottie.
