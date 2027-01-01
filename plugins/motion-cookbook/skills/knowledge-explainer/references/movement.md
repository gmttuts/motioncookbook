# How things move

Good frames and a flat film go together all the time: the pictures were designed, the movement was left to one soft slide for everything. Read this before the first scene is animated, and keep `scripts/moves.js` at hand: it has every curve named here as a plain function of time, for any engine.

**Where the numbers come from:** those marked *measured* were counted in 27 logo films and in launch and explainer films of the study. The others are starting values that we set and tried on our own films. Frames are at 30 a second. Change a number for a reason, never leave it to the default of the tool.

## 1. Speed has a shape

A move that matters has three parts: a **creep** of 5 to 20 frames in which it hardly moves, a **burst** of 2 to 5 frames that covers 15 to 30 % of the way in one or two of them, and a **tail** two to three times as long as the way up *(measured)*. Everything at a middling, smooth speed is the first cause of a flat film.

| Curve in `moves.js` | For | As CSS |
|---|---|---|
| `burst` | a large move between two rests, a camera | `cubic-bezier(.83, 0, .17, 1)` |
| `arrive` | what answers a press, a hit or a cut | `cubic-bezier(.16, 1, .3, 1)` |
| `leave` | into a cut, out of the frame | `cubic-bezier(.7, 0, .84, 0)` |
| `throwTo(p, .27)` | burst early, long tail | none: use the function |
| `fall` | what has weight and nothing holds it | none: use the function |
| straight line | belts, clocks, conveyor, credits, drift | `linear` |

`ease`, `ease-in-out`, `sine` and `power1` are not for a main move. Bounce and elastic are out; one overshoot of 3 to 8 % (`land`) is for playful brands and light things.

## 2. Which move gets what

| What happens | Curve | Frames | Mind |
|---|---|---|---|
| A label, icon or small part comes | `arrive` | 8 to 12 | from 12 to 40 px away, out of the thing that caused it |
| A card or window comes | `arrive` | 12 to 16 | from 40 to 120 px, not from outside the frame, unless it is thrown |
| A layout becomes another | `burst` | 24 to 36 | parts that stay move; parts that go are gone by the burst |
| One thing becomes another | `burst` | 15 to 25 | *(measured)*; 35 to 40 when it also travels across the frame |
| Something leaves | `leave` | 6 to 10 | always faster than it came |
| Into a cut, out of a cut | `leave`, then `arrive` | 6 to 9, then 10 to 14 | same direction and speed on both sides |
| A number changes | `arrive`, digit by digit | 12 to 20 | the last digit settles last; no counting up from nought |
| A line draws itself | `burst` | 20 to 30 | what it reaches answers in the next frame |
| A heavy thing drops | `fall` | 8 to 14 | no soft landing; the ground and its neighbours answer |
| Paper, cloth, a leaf comes down | `arrive` with sway | 30 to 60 | it turns while it falls |

Three speeds in one scene at the least: one thing quick, one slow, one at rest.

## 3. Weight

Two boxes of the same size weigh what their movement says. Decide the matter of each leading thing and keep to it.

| Matter | Starts | Stops | What hangs on it: `follow(leader, t, heavy, damp)` | Answer around it |
|---|---|---|---|---|
| Stone, a machine, a full crate | late: 6 to 10 frames of creep | dead, in 1 or 2 frames | nothing swings | frame jolts 2 to 4 px for 5 frames, dust, neighbours hop |
| Wood, a box, a book | 3 to 5 | 2 to 3, one small rock | `24, .6` | a shadow that snaps to its edge |
| A card, a phone, glass | 1 to 3 | long tail | `14, .8` | shadow grows softer as it lifts |
| Paper, a label | at once | flutters | `20, .45` | air: what lies near lifts a corner |
| Cable, strap, hair, a tag on a string | after its leader | swings past twice | `26, .3` | |
| Liquid in a cup | 2 to 4 behind the cup | sloshes on for a second | `34, .18` | light on its surface runs |

What is carried moves with its carrier and lags by 1 to 4 frames. A hand that lifts a crate goes down a little first.

## 4. Who moves first

**One cause, three to five consequences, each set off by the one before.** Write the chain with "so": *the parcel lands, so the scale's needle jumps, so the price turns, so the slip is printed.* Two neighbours joined by "and then": cut the second or give it a cause.

- Ranks: the leader, its body, followers, the ground, the camera. Three to five of them are alive at the peak, and the eye still knows whom to follow.
- **Many parts:** 1 to 3 frames from one to the next, all started within 12 to 15 frames, **the nearest to the cause first**. Equal steps from left to right look like a list being read out. `wave(distance)` gives the delay.
- Nothing starts in the same frame as the thing that causes it: 1 to 3 frames later. Nothing waits longer than 6, or the link is lost.

## 5. The camera

It moves for a reason: to go closer to what matters now, to show that there is more, or to go along with something. One move in a shot. Without a reason it stands, which is always allowed.

| Move | It says | Frames | How | Not when |
|---|---|---|---|---|
| **Into a part** | this is the point | 24 to 36 `burst` | land with the part filling a third of the frame; the rest goes soft | there is nothing new inside |
| **Along** | this, then this | 24 to 40 `burst`, or a slow straight line | over one surface; stops where the next thing happens | both stops can be seen at once |
| **Out** | there is much more | 30 to 50 `throwTo(p, .3)` | starts on something that keeps its place in the wide view | the wide view says nothing new |
| **Turn and straighten** | this is a thing, then: read it | 30 to 40 `burst` | 12 to 20 degrees, flat and still before anybody has to read | on a page full of small text |
| **With the thing** | follow it | as long as it travels | 2 to 4 frames behind it, `follow(…, 18, .9)` | the thing hardly moves |
| **Focus from near to far** | now that | 8 to 14 | one plane blurs as the other clears; nothing else moves | both have to be read |

- **Layers move unlike:** near 1.4, the subject 1, far 0.7, sky 0.2 of the camera's way (`depth`). All layers together is a picture being pushed about.
- **Zoom by ratio, not by sum:** `zoom(1, 4, p)`. A scale that is simply tweened seems to rush at the start and crawl at the end.
- **Camera and scene take turns.** While a part acts or words are read, the camera stands or drifts by no more than 1 or 2 % a second.
- It starts 3 to 6 frames after what it reacts to, and it does not shake for excitement.
- The next shot may not repeat the last camera move.

## 6. An interface that lives

People who build software see a fake one by these details. Frames at 30 a second:

| Detail | How |
|---|---|
| **Pointer travels** | 14 to 24 frames on a slightly bent line, `burst`; slows over the target |
| **Before the press** | the first press of a film waits 12 frames (0.4 s), so that people find the pointer; later ones 5. The target shows its hover state as soon as the pointer is on it |
| **Press** | down to 96 or 97 % in 3 frames, back in 8 (`press`); the answer starts in the frame after the lowest point |
| **Typing** | 2 to 3 frames a letter with small irregularities, 5 to 8 after a word; after the third word three times as fast (`typed`). The caret stands still while typing and blinks at rest |
| **A list makes room** | the neighbours move away first, 10 to 12 frames, each 1 frame after the one nearer; then the new row comes into the gap |
| **A row is taken out** | it goes in 6 to 8 frames, the gap closes after it, not with it |
| **Selection** | the same mark slides to the next item in 8 to 10; it does not go out here and on there |
| **Switch, tab, tick** | 6 to 8; the tick is drawn, 5 frames |
| **Waiting** | shown for as long as it is believable, 15 to 30, then shortened openly the next time |
| **Dragging** | the thing lifts (shadow, 2 % larger), lags 2 frames behind the pointer, tilts up to 3 degrees with the speed; the place where it will land opens before it arrives |
| **A panel opens** | grows out of the control that opened it, from that corner, 10 to 14; its content 2 to 4 frames later |

Real words and numbers everywhere. What is only surroundings keeps its real text at 25 to 35 % strength, goes out of focus, or is cut by the frame.

## 7. Blur

A thing that moves more than about 60 px between two frames at 1080p, or more than its own width, breaks into copies. Draw 8 to 16 moments inside the frame and average them (`moments`, half a frame long). Fewer moments show as copies at hard edges. Words that are being read are never blurred. Blur in place of movement, a soft picture that fades in, is not motion blur.

## 8. Joins

The change of ground, matter or drawing happens **at the fastest moment**, in 3 to 6 frames, best while something large crosses the picture. Cut inside a movement, about a third of the way in, and go on with the same direction and speed on the other side. In a calm moment use a hard cut on a beat, never a slow fade. The same wipe a second time is already a habit.

## 9. Rest

After a burst comes a rest: that is where people read. One small thing may live in it. Without a voice no picture stands still for more than about 3 s in the middle of a film; the last picture stands 2 to 3 s, 3.5 with an address. A large photograph has something moving inside it: light that passes, a drawer that opens.

## 10. Try the hardest joins in grey

Stills cannot show weight or rhythm. So the first thing that moves, right after the storyboard has its yes, is **one or two seconds of grey for the two hardest joins of the film**: plain shapes, the right curve and frames, no colour. Watch them at full speed, side by side with a second version that has other numbers. Good while ugly is good. Show them together with the first scene.

Then build in this order: the leading movement of every scene, the camera, the followers, the details, blur last.

`node scripts/pace.mjs film.mp4` draws the speed shot by shot. Hard cuts are set aside, so it speaks about movement only. It sees neither depth nor beauty nor the idea.

## 11. Before it is shown

- [ ] Say for each scene: who leads, which curve, how many frames, what follows. "It slides in" for more than a third of them: do it again.
- [ ] Every movement has a cause that can be seen.
- [ ] At least three different speeds, and no two scenes in a row with the same one.
- [ ] The camera moved for a reason each time, and its layers did not move as one.
- [ ] Heavy things are heavy. Nothing that stands for a real thing floats to a stop.
- [ ] Watched once without sound and once at a quarter of the speed.
