# The logo as a solid thing

For the *deep* idea of part 3 in `SKILL.md`, or whenever someone asks for a 3D logo. It needs three.js or Blender. A finished scene to read and take apart is in `examples/solid-last-piece/`.

**Two ways not to do it:** an extruded logo that spins, and a dark mark on a light ground with dark sides, where nobody sees that it is solid at all.

## Build

- **Give the sides a matter of their own.** Front in the logo's colour, sides in something light the brand knows: paper edges, wood, metal, layers. Ours are black letters with the edges of a book. Depth is about half the height of the letters. A black mark with black sides stays flat however thick it is.
- **Let every letter be its own body** with its own hinge, so it can stand up, lean and give way.
- **One hard light from the side**, a weak one from everywhere, one wall close behind that takes the shadow. The shadow tells how far things are apart; it also announces what is about to come in.
- Extruded SVG has y the wrong way round. If it is mirrored, change the order of the triangles too, or the light falls on the wrong side.

## Camera

Three places, joined by two bursts:

1. **Very near and low** on one part, for the act.
2. **Along the letters.** The camera travels beside what the eye follows, at letter height and at an angle of 30 to 55 degrees, so that the name stands like a street. It arrives a little after the leader. The first try with the camera far away showed small letters in an empty picture: that is the usual mistake.
3. **Straight in front**, at the size of the lockup.

**Every leg of the way has its own shot**, and the camera arrives 2 to 6 frames after what it follows:

| What happens | Shot |
|---|---|
| The throw | Back and up, straight in front, so that the whole flight fits |
| The catch | A short push in, 8 to 12 frames, a slight tilt |
| Drawn away | Beside and a little behind it, the letters rise in passing |
| The turn | Round the piece, low, from one side to the other: the picture turns when the movement does |
| Brought back | Ahead of it, looking along the letters it has still to pass |
| The lock | A still moment near by, then out to the front in one burst |

Keep the piece at least a tenth of the picture away from every edge while the camera turns: that is where it slips out.

## The last piece in space

- The logo stands complete **except for one piece**. **Never let that piece vanish and come back:** from the blow until it is caught it flies one unbroken path in sight. Up and towards the lens, turning over two times, and it is caught where it hangs. The camera makes room for it before it needs the room.
- **Nothing travels by itself.** What is thrown goes up and comes down; if it is to go sideways, somebody has to take it there. (First version of our example: the piece left the picture. Second: it sailed off to the right on its own. The owner refused both; in the third the pointer catches it, and every way it goes has a reason.)
- **Use the way out as well as the way back.** Drawn away, it makes something: each letter gets up at the moment the piece is above it. Brought back, it completes it.
- Whoever brings it (pointer, hand, crane, bird) takes it **past the name**, and the letters answer as it goes by: they lean away and come back.
- Then a short stop above the place, 6 to 10 frames, with something that shows the aim: guides, a shadow, a gap that opens.
- **It locks in 4 to 6 frames.** In the same moment, and not before: the light spreads, thickness goes to nothing, the camera goes to the front, the letters close up, one wave runs through the name.
- The tool leaves by itself, quickly, before the rest. It never lies over the logo that is meant to be looked at.

## Becoming flat

- One value from 0 to 1 mixes each lit colour with the plain colour of the file, over about half a second with a burst. Sides end in the colour of the front, or they leave a rim.
- Depth goes to almost nothing in the same time, and the shadow with it.
- When nothing moves any more, the original SVG takes over. Compare the two pictures: only single pixels at the edges may differ.

## Time

| Part | Share |
|---|---|
| Near: the act and its burst | 20 % |
| It opens, the name stands up | 15 % |
| The piece is brought | 20 % |
| Lock, flat, front | 10–15 % |
| Rest | 30–35 % |

Motion blur needs 12 to 20 moments a frame here, because the camera moves the whole picture. A second of such film took a few seconds to render at 1920 × 1080 on a laptop.
