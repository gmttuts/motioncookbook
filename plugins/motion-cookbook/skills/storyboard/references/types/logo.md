# Logo animation

The mark comes to life in one act, then rests. A storyboard for it shows **states**, not scenes: six to ten frames of one unbroken move, each frame as its own entry with its time.

**Lengths to offer:** 3, 5 or 8 s. End card of a film 2–5 s, more than half of it still. Opening of an app: 1 s at most.

**Needed:** the vector file. Without it, ask; do not trace or redraw a logo. Ask also whether a sound belongs to it, and on which ground it will stand.

**Look at the mark first** and write down: its parts, how it is built (one line, blocks, circles, a letter turned), what it is a picture of, and the one part people would draw from memory. The act must come from there. If the same act would suit a competitor's logo, look again.

## Six styles

| Style | What happens | Choose it when | It fails when |
|---|---|---|---|
| **Drawn in one line** · Vẽ bằng một nét | A line runs and becomes the mark | One-line marks, scripts, signatures | A solid shape is outlined, then filled |
| **Built from parts** · Lắp từ các mảnh | Parts slide, stack or lock into place | The mark has blocks, layers, members | A whole shape is broken into random splinters |
| **One shape becomes another** · Hình này hóa hình kia | A simple form changes, by way of something the brand is about | Simple rounded marks; symbol with a name | It passes through a blob |
| **A real thing becomes the logo** · Vật thật thành logo | What the brand makes or uses turns out to be the mark | Food, shops, tools, places | A light bulb for "idea" |
| **It is a character** · Nhân vật | The mark looks, waits, jumps, reacts | Creatures, hidden faces, playful brands | Eyes stuck on any shape |
| **Light and matter** · Ánh sáng và chất liệu | Glass, cloth, stone, a beam, a shadow makes it visible | Bold, simple marks; beauty, craft, night, stage | Only a shine runs across it |

For a bank, an insurer or a law firm start with the first two.

## The states

| State | Time | What the frame shows |
|---|---|---|
| Before | 5–10 % | The ground and the one thing that will act |
| Getting ready | 10 % | A small movement the other way |
| The burst, one or two frames | 5–8 % | The fastest moment: something large crosses the picture, the ground changes behind it |
| The consequences, two to four frames | 25–35 % | What the burst sets off, each caused by the one before; three to five things alive |
| Landing | 10–15 % | A long tail into the exact place |
| Name | overlaps the landing | Comes out of the act, not by a fade |
| Rest | 30–40 %, at least 1.5 s | The original file, unchanged; shape and place hold |

- `cut.type` is `morph` for all of them. `move` says what travels from this state to the next, and how fast.
- Between states, draw the frame that explains the trick: the moment where it is half one thing and half the other.
- The ground may change once, inside the burst, hidden by what crosses the picture.
- Say for each state what is nearest to the lens, where the light comes from and how large the mark is: near, whole, small. A board in one plane and one size becomes a flat film.
- With the `logo-animation` skill installed, its `motion.md` has the curves, the followers and the ways to depth. Offer ways of telling that differ in space (flat, deep, rich) and try the big move in grey before the look is chosen.
- Draw the last frame first: the exact file, at its final size. Then go backwards.

## On every logo board

- One act and what it causes. No trick that nothing caused.
- The ways of telling also differ in how the logo becomes complete: the symbol comes last, the camera pulls back out of a letter, a last piece closes it, the frame shrinks into the mark, the ground leaves. Not three times "symbol moves left, name comes out to the right". The `logo-animation` skill lists thirty-four in its `resolves.md`.
- Proportions, colours and the space between symbol and name are those of the file.
- Accidental pictures: does any state look like a face, a play button, a loading ring?
- It still works in one colour, small, and without sound.
- For loops, the last state leads into the first.

In code and After Effects this is **one** continuous scene: after the hand-over, put the states on one timeline as key poses instead of joining clips.

## Check

Show the frames without the last one. Can someone who knows the brand guess it? Can someone who does not say what happened, in one verb?
