# What makes a frame look like a real film

Read before the first frame in the real look. It comes from about 90 highly rated films looked at frame by frame (software, launches, adverts, identities, logos, reels, titles, knowledge films) and from 6,295 films that were measured. Principles only: never rebuild somebody's frame.

## Three questions before drawing

1. **What is the one thing to look at?** It takes a third of the frame or more, or it stands alone. Hide the rest, blur it, or let it run out of the frame.
2. **Where does the light come from, and how far away is the camera?** No answer means a flat drawing.
3. **Would this frame make sense as a poster?** If it needs the next one to be interesting, it is the wrong moment.

## Why drawn frames look like a cartoon, and what to do

| What gives it away | Do instead |
|---|---|
| Screens made of outlines, grey bars for text, one icon | A real screen: real words, real names and numbers, the product's own radius, spacing and colours, at 2 to 4 times its size, cropped |
| Everything in the middle, everything middle-sized | One part huge and cut off by the edge; or one line alone |
| White ground in every scene | Two to four grounds in the film, changed where the story turns; or one coloured ground kept on purpose |
| Flat clip-art objects (lamp, cloud, robot, rocket) | A photograph, a real screen, a rendered object, or only words. Drawn things only in a look that is drawn from the first to the last frame |
| Even outlines, pastel fills, round smiling shapes | No outlines on things that are real. Edges come from light and shadow |
| One hard shadow, or none | Two or three shadows: tight where it touches, wide and soft for its height. On dark ground, a thin light edge |
| Text at 40 to 60 px everywhere | Three sizes far apart (below) |
| A window floating in the middle of a blurred gradient | Near the surface; or the window on a photograph, large, cut by the edge |

**Drawn is a choice, not a fallback.** Cut paper, ink, flat shapes and characters are fine looks for knowledge films, adverts, titles and brands, when the hand is visible in every frame. For software, a launch or anything that must be believed, build it real.

## Colour

- **Ground first.** Strong launch films stand on near-white (40 %), black or near-black (41 %), rarely on mid grey. Few use a gradient; when they do it is so pale or so deep that text never fights it.
- **How many:** half of the strong launches use two grounds, a quarter four or more; the main one fills about 70 % of the time. Weak films stay on one.
- **Three systems that work:** (1) neutral ground, ink, **one** accent that only marks what matters; (2) one saturated colour per chapter (the measure script will then call the number of grounds "above": on purpose), everything else white or black; (3) two or three colours only, in every frame, strictly (black, cream, orange).
- White is seldom pure: #FBFAF7 (paper), #F6F7FB (cool), #EDEBE6 (stone). Black is seldom pure either: #0B0B0E, #14110F; pure #000 for word cards.
- The colour of a photograph may set the ground of its scene. Take the ground from the picture, two steps darker or lighter.
- Colour comes from **what is shown** (the product, the picture), not from decoration around it.

## Type

Heights as share of the frame height; px for 1080.

| Job | Strong films | px |
|---|---|---|
| The line of the scene | 6 to 10 %, median 7.8 % (launch), 10 % (brand), 9.5 % (teaching) | 90 to 160 font size |
| Words as the picture | 25 to 60 %, cut by the edge | 300 to 700 |
| A quiet line on a dark or photographic ground | 4 to 5 % | 56 to 72 |
| Words inside a screen that must be read | 3 % and more | 34 to 60 |
| Everything else in the screen | as it falls; it is texture | – |

- **At least 2.5 times** between one size and the next. Two sizes and one weight are enough for most films.
- Large words tight: tracking -0.03 to -0.05, line height 0.95 to 1.05; Vietnamese 1.15 to 1.2, capitals with marks 1.25, tracking -0.02. Which face, which pair, tested Vietnamese faces: `references/type.md`.
- Weight 450 to 600. Bold only for posters. Medium grey for the half of a sentence that is not the point.
- One word in the accent colour, a different face, a highlight or a circle drawn around it: one of these, once a scene.
- Break the line where a speaker would breathe. At most two lines, seldom more than six words.
- **The face decides the brand** more than the colour: neutral grotesque (tools), warm serif (thinking, AI, books), mono (developers), condensed or custom (sport, music, events), hand (food, children).

## Where things stand

- **Centre** for one line or one object (most strong films). **Cropped** for a screen: two edges run out of the frame. **Split** words left and thing right only once or twice in a film. **Full** for photographs, macro, worlds.
- Vary the distance: very near → whole → alone. Never the same layout in three scenes in a row.
- Leave a third of the frame empty in word scenes; fill it to the edge in picture scenes. Not half of each.
- Repeat one position: the line, the cursor or the object stays in the same place across a cut, and everything else changes.

## Screens

1. Choose **one part**: the field, the button, the row, the card. 55 % of the strong launch films show parts, 5 % whole windows; the weak ones 22 % and 32 %.
2. Build it in HTML from the real product: labels, order, radius, spacing, states (hover, selected, typing). Ask for screenshots if you cannot see it.
3. **Write believable content**: a name, a price that is not round, a date, a half-typed sentence, somebody's comment. Such sample content is allowed on a screen that is marked as an illustration, and you tell the person which of it you made up; claims about the brand (users, results, customers, prices of the product itself) are never made up. One story through the whole film.
4. Enlarge until the words of the part that matters are 50 to 110 px (the film's own line is 90 to 160). Let neighbours run out of the frame: they say there is more.
5. Give it a height: lifted card over the page, page over the ground.
6. Around it at most one helper: a cursor 90 to 140 px, a name tag, a selection frame, a glow while something is thinking.
7. The whole window once, for a second.

**A wide screen in a tall frame** (9:16) leaves more than half of it empty if you shrink it. Take a part that is tall by nature (a side panel, a list, a phone, a chat), or make the window as tall as the frame and let the camera travel across it: panel, page, panel, one stop for each thing that happens. Each stop fills the width; the stop lasts at least a second.

## Depth and light

| Means | How in HTML | When |
|---|---|---|
| Lift | `.up1 .up2 .up3` | Every card on a light ground |
| Rim | `.rim` and a ground that is not quite black | Dark looks |
| Lean | `.lens` + `.plane` with rotateX 15 to 30, rotateY ±15 to 30 | Dark, premium; two or three scenes, not all |
| Focus | `.far` on neighbours, `.near` on something that crosses the lens | To say where to look |
| Fall-off | A radial gradient of the ground's colour over the edges | With lean and macro |
| Coloured light | One wide blurred shape behind the thing, or a coloured shadow | While something is active |
| Grain | `.grain` | Over gradients and dark grounds |
| Mirror, floor shadow | Flipped copy, masked, 10 to 20 % | One object in a studio |

Light keeps its direction for the whole film.

**Paper, heavy letters, cloth, glass, things on a table:** not with these means. `references/real-space.md` has a small stage with real shadows and focus, the way into the film, and when Blender is worth it.

## Pictures

- A photograph fills the frame or a clean rectangle. Never a cut-out with a white edge, never small beside text.
- All pictures of a film share one treatment: same light, same colour of ground, or the same print effect (duotone, halftone, engraving).
- Objects and places are safer than faces; real people only with their consent.
- **Light a photograph again** instead of laying a colour over it. `relight` (`assets/relight.js`, loaded when a frame uses it) takes the picture as material, works out where light falls, and only then lays on two tones: a dark house, one lamp, words thrown on a wall as light. The head of the file shows the call.
- **Something printed or put into a photograph** (a poster, a sign, a flag) belongs there only if it has the room's perspective, the wall's own shadows over it (the same piece of the photograph on top, `mix-blend-mode: multiply`, a little contrast), two shadows of its own, things in front of it, and the picture's softness and grain.
- A picture 1200 px wide is sharp to about half the frame. Nearer needs a larger file, or dark, light and movement that hide it.
- No pictures at all? Choose a look that needs none (`storyboard.mjs looks --made H,V`) and say what one good picture would add.

## By kind of film

| Film | Looks right when | Typical size of the line |
|---|---|---|
| **Launch** | The product is touched in the first third; words alternate with screens; the end is quiet | 90 to 170 |
| **Software explainer** | One example with real data; the part named by the voice is the sharpest thing in the frame | 72 to 100, sits still |
| **Knowledge** | The cause can be seen: an object, a map, a diagram that grows. Collage, print, ink, rendered models. Every number has its unit | 90 to 160; numbers 300 and more |
| **Showreel** | The work fills the frame; type is one small, strict system; name at both ends | Labels 32 to 44, name 150 and more |
| **Logo** | One material, one light, one move. Nothing else in the frame | The mark 25 to 45 % of the width; an upright symbol 45 to 60 % of the height |
| **Brand** | A system seen working: shape, colour, type, then in use. Three grounds or more | 140 to 700 |
| **Advert** | One picture that stays in the head; the product as hero; the offer readable without sound | 120 to 300; terms 32 and more |
| **Title** | One world with its own texture; names inside the picture, not over it | Names 48 to 72, title anything |

## Building a frame in HTML

A layer `{ "kind": "html", "name": "Send panel", "src": "frames/send.html" }` holds the inside of `<body>`; without x, y, w, h it fills the frame. The board's colours are there as `var(--bg)`, `var(--ink)`, `var(--accent)`…, its fonts as `var(--font-main)`, and `assets/frame-kit.css` of this skill is loaded: read it once, it is short. Put `data-main` on the line of the scene, `data-decor` on what need not be read, and `data-quiet` on the scene when it shows something and nothing in it has to be read (a timeline, a wall of cards). Pictures by relative path, nothing from the net. A script only for a canvas (`relight`, a pattern): put its promise into `window.ready`, and let the same values always give the same picture.

`draw`, `styles` and every hand-over turn it into a picture in `out/html/`. The HTML stays the source: in HyperFrames or Remotion use its markup in the scene, so that button, words and cursor move apart. Figma gets a picture; if layers are wanted there, the Figma connector can take the HTML itself.

**The other way round is as good:** for a scene that leans, springs or is drawn by code, build the scene of the film first and take the board's frame from it, at the second that shows it best: `google-chrome --headless=new --virtual-time-budget=5000 --dump-dom` for HTML, a still for a canvas. One source, so board and film cannot drift apart; the board is still shown and approved before the movement is finished.

Write a small script when several frames share parts (one function for a message, a field, a cursor). Then **look at every frame at full size**, not only on the sheet.

## Before showing

- [ ] Seen at the size of a stamp, each frame still says one thing.
- [ ] Covering the words, somebody would guess the product or the subject.
- [ ] No bars, no "Lorem", no Lisa Smith, no round numbers, no empty avatar circles.
- [ ] The thing the scene is about is whole, sharp and not hidden by a cursor, tag or edge.
- [ ] Three sizes of type at the most; the line is at least 90 px (72 with a voice).
- [ ] Not three frames in a row with the same layout, not all on the same ground.
- [ ] Light from one side. Shadows on everything that floats, on nothing that lies flat.
- [ ] Put beside three films of this kind (`motion-cookbook` directory, or ones the person likes): does it belong there? Name the weakest frame and redo it before they see it.
