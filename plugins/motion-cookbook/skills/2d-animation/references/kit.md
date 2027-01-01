# The kit: `scripts/character.js` and `examples/draw.js`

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
7. Stop: `stand()` sets one foot down after the other, the one in the air first. Then `settle()` lets belly, hair and strap swing out. A figure that ends on one leg was forgotten here.

**Leap:** one number for the height, taken away from hips, body, arms **and** feet. Crouch 5 pictures, legs long, toes leave last and point down, land soft.

**Hold something:** the hand's target is a point of the thing, and `hold()` must reach it. Look at `DRAW.misses` after a render; when it has a line, lower the hips, lean, or step closer. Three moments, never together: the hand closes, the arm goes straight, the thing moves. Face: effort, not a smile. `chart` in `examples/four-kinds/scenes.js` tows with a strap over the shoulder, `pull` in `examples/one-orange/shop.js` lifts a stuck shutter.

## The second half: `examples/draw.js`

Load it after `character.js`; everything is in `window.DRAW`. Also without a library and without memory. Copy it into the project.

| Function | Gives |
|---|---|
| `stroke(c, points, {w, press, bend, dry, seed})` | A line as a filled shape. `press`: widths along the way as parts of `w`, `[.2, 1, .7, .05]`. `bend`: wider where it turns. `dry`: last part in which the brush runs out. Another `seed` every two or three pictures makes it boil |
| `settle(t, t0, {amp, swings, rest, late})` | What is added to a part after the body stopped at `t0`. Exactly 0 after `rest` seconds. Each part gets its own `late` |
| `stand(W, t, t0, [x0, x1], {ground, ankle})` | The feet of `walk()` come to stand, one after the other |
| `spine(hip, length, lean, bend, turn)` | One line of action from hip to neck. `off(u, d)` is a point beside it: build the outline of the body from such points. `turn` moves the shoulders against the hips |
| `arc(a, b, p, k)` | The way of a hand on a curve; `k` .1 to .3, the sign chooses the side. It must not pass through the face |
| `hold(shoulder, target, l1, l2, side, give, name)` | `ik()` for a hand that holds: the shoulder gives way a little; if that is not enough, `DRAW.misses` says by how much |
| `clearBrow(face)` | For faces of lines: brow and lid never cross |
| `curve(points)`, `rough(outline)` | A smooth outline from a few points, `[x, y, 1]` is a corner; then the small faults of a hand |
| `paint(c, points, colour, [[points, colour, border]])` | A flat shape with masses of shade inside, their border torn by a dry brush |
| `tile(c, colour, cover, kind)` | Streaks `brush`, grains `speck` or fibres `paper` as a fill. Set `DRAW.zoom` to the zoom of the camera, and the grain keeps its size |

Two arms never do the same at the same time: 15 % of height and 2 to 3 pictures apart.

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

**Not in the kit:** turning in space, cloth, crowds. Four ways of drawing are in `examples/one-orange/`, to learn from and not to copy. A turn is best made as a quick change of view behind a blink or a smear of two frames. For many joints, meshes or a ready file use Rive, Spine or Lottie.
