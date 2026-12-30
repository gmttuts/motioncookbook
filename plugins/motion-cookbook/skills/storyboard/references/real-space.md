# Real light and real space

For looks 22, 27, 33 and the whole group "Matter and space" in `looks.md`. Paper drawn flat in HTML looks like a cartoon of paper, and extruded letters made of shadows look like a word processor. What makes matter believable: **shadows that get softer with distance, surfaces that bend, focus, and blur where something moves.** That takes a small 3D scene; it does not take a big one.

## Which way

| | For | Cost |
|---|---|---|
| **HTML and CSS** (`visual.md`) | Screens, cards, type, glow, a tilted window | Nothing |
| **`relight`** (`assets/relight.js`) | One photograph in new light: night, lamp, a word thrown on a wall | Nothing |
| **`stage`** (`assets/real-light.js`) + three.js | Paper, cards, prints, drawers, simple solids on a table or a wall | about half a second a frame on a strong computer; three.js (MIT) is one download: ask |
| **Blender** without its window | Heavy 3D letters, glass, metal, cloth, things that must look bought and photographed | 5 to 30 s a frame; a large program: only if it is there or they want it |
| **A picture model** (`pictures.md`) | One still world that need not move much | their account |

## The order for these looks

A flat drawing cannot promise a 3D look, and a finished scene is half the film. So:

1. The sketch stays grey and simple, as always.
2. For the look: build **one** object in its real light, one still for each frame of `looks.json` (`image` layers). Drop the look here if the matter does not convince.
3. For the board: pose the scene for every shot, take a still, put it in as an `image` layer that fills the frame, with `"words"` for what can be read in it. Keep file names and moments, so that the film can match them.
4. Before the board is shown, look at one frame a second of the whole film side by side: a 3D scene tempts you into **the same camera** for five shots. Low over the edge, straight down, very near, very wide.

## `stage`: paper and things on a table

The head of `real-light.js` shows the call. `sheet(THREE, w, h, texture)` gives a page that can bend. Print on it by drawing into a canvas: words, lines, a photograph; then a little cloudiness over everything. Work in centimetres, then lamp, lens and paper behave.

- **One lamp from one side** for the whole film, warm; the sky weak and cool. A shape between lamp and table (window bars, leaves) gives shadow without showing the thing.
- **Nothing is perfectly flat or straight**: curl 0.0005 to 0.002 × x², a turn of one or two degrees, edges cut by hand.
- **Paper lands from one side to the other**, with air under it. It never drops like a board.
- `lens` 0.2 to 0.5 for a table seen from 50 cm; 0 for a plan from above. Focus on what is being said.
- Grounds dark and dull (linoleum, felt, oak): the paper is the light thing.
- Words people must read: at least 90 px high in the picture, on a strip or a card of their own, at rest and in focus.

**Glass and plastic.** Bright solid colours under soft light look like toys. What makes them grown up: one large lamp with an edge that fades, no point lights; a dark room at the horizon and a little light from above; coloured glass that throws a coloured shadow; a bevel of about 5 % of a part's width (more looks like sweets); the focus on one named edge, not on the middle. HyperFrames can trace real light paths itself (its own reference `path-tracing.md`): good for one simple object such as a logo.

## Blender: heavy letters

`blender -b --python scene.py -- <first> <last>` renders without a window. What worked for a vertical advert:

- Letters one by one, depth about half of their width, a small bevel (without it there is no light on the edge), standing on a floor that curves up into the wall in **the same** colour.
- **Camera level, the lens shifted** up or down instead of tilted: verticals stay upright, and the front faces fit exactly on flat letters in HTML. That makes the cut from 3D to interface invisible.
- View transform `Standard`, not `AgX` or `Filmic`: the brand's colours arrive as they are.
- White on a strong colour turns the colour's shade. Give the wall a paler colour for reflected light than for the camera (Light Path node).
- Cycles, 24 to 64 samples, denoised; motion blur on; a test at a quarter of the size first.
- Weight is in the timing: fast down, one or two frames of nothing, a small rebound, dust or a shake of the neighbours. No soft landing.

## Into the film

- **Rendered pictures** become a clip, not hundreds of files: `ffmpeg -framerate 30 -i %04d.jpg -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -crf 10 -g 1 -bf 0 -colorspace bt709 -color_primaries bt709 -color_trc bt709 a.mp4`. Every frame a key frame, or seeking shows the wrong one. Count the frames afterwards. In HyperFrames: `<video muted>` with `data-start` and `data-duration`.
- **WebGL in HyperFrames**: the root gets `data-no-timeline`, or every page waits 45 s for one; a promise in `window.__hf.buildReady["film"]` that resolves when textures and fonts are there; draw in `window.addEventListener('hf-seek', e => { … e.detail.waitUntil?.(promise) })` for `e.detail.time`. Everything follows from the time, nothing from the frame before.
- Very long drawing commands are stopped by the graphics driver and the render stands still. Many short passes (`stage` does this), 32 to 128 samples, not 512; heavy scenes once into a clip. A heavy frame can take 20 s and more while the processor looks idle, because the graphics chip works: before you call a render dead, see whether its files still grow. Better: draw heavy frames once into pictures, in short batches that can be continued, and let the film play them; keep the scene for changes.
- Long renders run as a background task of your tool, not with `&`: some renderers stop when the shell that started them closes.
