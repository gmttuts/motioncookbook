# 2D, 3D or mixed

Asked **before the first sketch is drawn**, together with the number of sketches: it decides camera, cuts, time and tools. At the style frames it is too late; there people choose the look inside it (3D: paper, glass or heavy letters?).

- **2D:** type, shapes, screens, photographs, footage. A tilted card, a photograph cut into layers or lit again is still 2D. So is a rendered still used like a photograph: it moves as layers; a camera that goes around the object is 3D.
- **3D:** things with volume, in one light, that a camera can go around.
- **Mixed:** a 2D film in which one to three things or scenes are 3D. Name them.

## Before asking: look at the computer

```bash
node <skill>/scripts/storyboard.mjs machine
```

It installs nothing and says what can be drawn now: 2D, 3D in the browser (three.js), and what only Blender can do. Never offer something as ready that this computer cannot do.

## The question

*"2D, 3D or a mix? For this film I would take …, because …"*

1. **2D**
2. **3D**
3. **Mixed**
4. **You suggest:** sketches of more than one kind, and I say which I would take

Put your recommendation first and mark it. Say next to each choice, in half a sentence, what this computer needs for it: *works now* · *needs three.js, small and free* · *better with Blender, a free program you would install*. Skip the question when they have said it already ("in 3D", a reference that is plainly one of them), and say that you took it from there.

| Film | Usually | 3D is worth it when |
|---|---|---|
| Launch | 2D or mixed | One object carries the film, or the product has a body |
| Software explainer | 2D | What the product does unseen needs a body |
| Knowledge | 2D | The cause lies in space: layers, order, inside and outside |
| Showreel | As the work is | – |
| Logo | Either | The mark is made of volumes that touch, stack or turn |
| Brand | 2D | Matter belongs to the brand |
| Advert | Mixed | Weight, size or the product itself is the joke |
| Title | 2D with photographs or footage | The world of the film is an object |

**The idea needs a real thing: 3D. The idea needs depth or feels too flat: that is 2D done badly**, and `visual.md` has the means (enlarging, light, photographs, shadow, focus). 3D costs two to five times the time, and every change is drawn again.

## On the sketch

Grey frames cannot show it, so it is written there:

- `styles.json`, for every option: `"means": "2d" | "3d" | "mix"` and `"needs"`: any of `"three"`, `"blender"`, `"photos"`, `"footage"`. The sheet prints both, with *this computer can do it now* when it is so. In `why`, for mixed: which scenes are 3D and why these.
- `board.json`: `"means"` for the film, and in a mixed film `"means": "3d"` on the scenes that are.

**Then it stays.** `check` stops a 3D scene in a 2D film, `styles` warns about a look of the other kind, and the process record reports a change. If the work shows that the other way is better, say so with one still of each, and ask.

## When something is missing

| Missing | Do |
|---|---|
| Blender | Letters, paper, glass, cards and simple solids with three.js (`real-space.md`). Cloth, liquids, complicated models: say that they need Blender, and ask whether they want to install it |
| three.js | A small free library: ask once, put it into the project folder |
| A fast graphics chip | Few and short 3D scenes, drawn once into pictures; or 2D |
| Any 3D at all | The same idea in 2D: a photograph lit again or cut into layers, one strong flat shape, type. Say what is lost |

**Lazy mode** asks nothing: look at the computer, take 2D unless the idea needs a real thing, choose only what works here now or with three.js, install no program. "Lazy, in 3D" or "lazy, only 2D" is followed. If the chosen way turns out not to work, go down one step in this order: Blender → three.js → 2D. Write into the record what was chosen, why, and what would be possible with more, such as *"with Blender the letters could fall like real blocks"*.
