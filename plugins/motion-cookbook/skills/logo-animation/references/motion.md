# How the best logos move

An idea can be right and the film still look flat. The idea says *what* happens; this file says how it moves. Read it before the first grey test.

**Where this comes from** (31 December 2026). 27 logo films of 12 makers, seen frame by frame on the makers' own pages: DIA, Studio Dumbar, Ordinary Folk, Buck, Wolff Olins, Ragged Edge, DixonBaxi, Porto Rocha, Mother Design, Panoply, Studio Moross, illo. Plus about 18 texts in which such people explain their work. Some films were excerpts, only four could be judged with sound, and studios that show their work only on Vimeo or Instagram are missing. Numbers marked *measured* were counted; take them as starting values, not as laws. Learn the device, never copy the film.

## 1. Speed has a shape

This is the first cause of a flat film: everything travels at a middling, smooth speed. In the measured films a big move has three parts:

| Part | Length at 30 fps | What happens |
|---|---|---|
| **Creep** | 5 to 20 frames | It already moves, hardly visible |
| **Burst** | 2 to 5 frames | 15 to 30 % of the way in one or two frames |
| **Tail** | 10 to 22 frames | Two to three times as long as the way up |

*Measured:* ADA by DIA goes 30 % of its way in 2 of 30 frames. Buck lands with 8 frames up and 22 down. Jumping letters by DIA do 61 % of the jump in a single frame. A headline by Ragged Edge covers a quarter of what is left in every frame.

| Use | Curve | Same thing as numbers |
|---|---|---|
| A big move between two rests | `burst` | GSAP `power4.inOut`, CSS `cubic-bezier(.83, 0, .17, 1)` |
| What answers a hit or follows a cut | `arrive` | `expo.out`, `cubic-bezier(.16, 1, .3, 1)` |
| Into a cut | `leave` | `expo.in`, `cubic-bezier(.7, 0, .84, 0)` |
| Burst early, long tail | `throwTo(p, .27)` | 8 frames up, 22 down |

Never `ease`, `ease-in-out`, `sine` or `power1` for the main move: they are what makes it look like a template. Bounce and elastic are banned; one overshoot of 3 to 8 % is allowed for playful brands only. It is rare: of the measured films one clearly passed its mark, and two landed too large and shrank into place. A plant that grows, smoke, a sunrise may go at an even speed: the curve must suit the thing.

`scripts/moves.js` holds these curves and the helpers named below as plain functions of time. They work in any engine and draw the same picture in every render.

## 2. One idea, a chain of consequences

"One thing happens" is true of the idea. Built word for word it becomes one tween, and that is the second cause of a flat film. The best films have **one cause and three to five consequences, each set off by the one before**:

- the symbol swallows the old name, then breathes the new one out;
- the old word crumbles, the crumbs fly past the lens, the star flies ahead and the new word condenses behind it;
- the cup swings, throws its label off, the drink sloshes later, the straw later still, the label flies back and slaps on.

Write it as a chain with "so": *The keyframe strikes the cover, so the pages burst open, so the keyframe is thrown up, so it lands above the book, so the gust throws the name open.* If two neighbours are joined by "and then" instead of "so", the second one is a trick: cut it.

**Three to five layers are alive at the peak**, with ranks: a leader the eye follows, the body, followers, the ground, the camera. Many may move if they share **one rule**: five lines on five clocks, hundreds of threads on one curve. A film with one layer is fine too, but then its speed has to be extreme.

**Followers have weight.** They start 1 to 4 frames after the leader, swing past and settle later. Liquid is slow and loose, a strap stiff. `follow(leader, t, heavy, damp)` does it.

## 3. Depth

People who say "too simple" nearly always mean: everything lies in one plane, evenly lit, at one size.

- **Three sizes:** a part cropped by the frame, the whole mark at work, the small quiet lockup. The jump between the first two is the burst.
- **Order before 3D:** something passes in front of the mark, something near is blurred, a page or a word crosses the lens. A flat film gets depth from this alone.
- **Real depth is light on one material**, not objects. One material, one or two colours, a dark ground, one hard light from the side that creeps over the edge; front and sides opposite in brightness. Even light from everywhere is what makes 3D look cheap.
- **The camera moves with the act:** near and low at an angle first, whipped to the front in the burst, then back to make room for the name.
- **To the flat file by a cut or by light:** either end the 3D frontal and almost evenly lit and cut to the flat mark about 12 % too large, settling in 14 frames; or let every part take on its plain colour within half a second while thickness goes to nothing. A slow melt is the weakest way.
- **Motion blur** on anything that crosses more than its own width in a few frames: draw 12 to 20 moments inside each frame and average them (`moments`). With hard edges fewer moments show as copies.

## 4. Hide the change in the burst

Ground, matter, drawing and cut change **at the fastest moment**, within 3 to 6 frames, best while something large crosses the picture. The eye takes the change for the move. Speed up into it for 6 to 9 frames, slow down after it. Never change the ground in a calm moment, never with a slow fade.

## 5. Teach the shape first

The outline, angle or path of the mark is already at work before the mark is there: faces in a tilted square whose angle is the logo's; photos circling on the orbit that later is the letter's stroke. When the mark arrives, the viewer knows it already. This is stronger than only opening on a part.

## 6. A clock

Put the strong moments on a beat, also in a silent film. 20 frames at 30 fps are 90 beats a minute, 15 are 120. Or let the gaps shrink: 17, 8, 9 frames; pictures of 4, then 3, then 2 frames. Then a true rest: speed belongs to the film, calm to the logo. Equal small delays between many parts are not a rhythm; they look like a list.

Not everything has to be tweened: drawings swapped every 2 to 3 frames (`drawing`), or a jump without in-betweens, take the computer out of the film at once.

## 7. The name

How symbol and name become one is chosen in `references/resolves.md`; often the name does not come after the symbol at all. Where it does, it comes out of the act and overlaps the landing by some frames. Better than sliding out from behind the symbol:

| Entrance | How |
|---|---|
| **One front** | The same edge that draws or colours the mark uncovers the name in passing |
| **Breathed out** | From a hairline to full height, letter after letter, 1 to 2 frames apart |
| **Condensed** | Grains or lines gather behind a leader that flies along the word |
| **Thrown open** | Each letter turns on its left edge like a page, pushed by what the symbol did |
| **Grown by size** | In reading order, small to large, when the name means growth |

A finished word may carry **one** ripple of 5 to 10 % that dies within 10 frames (`ripple`). Marks of letters stay with their letters: "Names with diacritics" in `SKILL.md`.

## 8. The rest

Shape and position hold for 1.2 to 2 s. Inside that you choose, on purpose: **dead still**, the safest and right for precise brands; or **one quiet thing goes on** that does not touch the shape: a gradient that travels on, a drift of 1 to 2 %, light that fades. Never a shine.

## 9. Sound

It grows with the speed, is loudest at the burst or up to three frames after it, and is gone before the rest. Followers get their own small, later sounds. This rests on few films.

## 10. Test the movement before the pictures

Stills cannot show weight or rhythm, so do not choose between ideas on stills alone. For each idea build **one or two seconds in grey**: plain shapes, the big move only, the right curve, no colour, no detail. Watch them at full speed, side by side, and keep the one that is good while ugly. Then the largest element, then the followers, details last. An idea that needs its light or its material to be interesting has not been found yet.

`node scripts/pace.mjs test.mp4` draws the speed frame by frame. What to look for: the peak at least three times the usual speed; the way down longer than the way up; two or more strong moments that are not evenly spaced; the ground changing near the peak. It cannot see depth, beauty or the idea, and a calm brand may stay below on purpose: then say so.
