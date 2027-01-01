# board.json

`examples/tea/board.json` in this skill is a complete small one: six scenes, 9:16, Vietnamese, everything drawn as shapes.

## The film

```json
{
  "brand": "ấm", "title": "ấm, quảng cáo trà sen", "message": "One sentence the viewer repeats",
  "type": "advert", "typeName": "Quảng cáo", "style": "Cận cảnh sản phẩm",
  "ui": "vi", "language": "vi", "ratio": "9:16", "fps": 30, "duration": 15,
  "voice": { "mode": "free", "label": "Giọng nữ miền Bắc" },
  "stage": "grey", "round": 1,
  "theme": { "bg": "#F6F1E4", "ink": "#22301F", "mute": "#7C8472", "accent": "#C8553D", "on": "#FFFFFF", "soft": "#E4DCC6", "dark": "#22301F" },
  "fonts": { "main": { "family": "Be Vietnam Pro", "file": "assets/BeVietnamPro-SemiBold.ttf", "weight": 600 } },
  "scenes": []
}
```

- `means`: `"2d"`, `"3d"` or `"mix"`, as the person chose before the sketch; in a mixed film also `"means": "3d"` on the scenes that are. Options in `styles.json` and `looks.json` carry `means` and `needs` (`means.md`).
- `type`: launch, saas, knowledge, showreel, logo, brand, advert, title. `typeName` and `style` are shown on the board: write them in the person's language.
- `ui` is the language of the board, `language` that of the film (`en` or `vi`).
- `ratio`: 16:9 (1920 × 1080), 9:16, 1:1, 4:5, 21:9, or `"size": [w, h]`.
- `voice.mode`: none, free, api, own. `voice.speed` changes the counting (words or syllables a second) when a real voice was measured.
- `theme`: the grey round ignores it, so it may stay empty until then. Add more names if the brand has more colours.
- `fonts`: `file` lets the board and the code show it (woff2, ttf, otf). A file that holds one weight says which in `weight`; a second weight is a second entry with the same `family` and its own file, and layers ask for it with `"weight": 700`. After Effects and Illustrator need the font **installed**; they look for `Family-Style`, such as `InterTight-SemiBold`. If the real name differs, give it: `"ps": { "600": "MyFont-DemiBold" }`. A layer picks another font with `"font": "second"`.

## A scene

```json
{ "id": "pour", "name": "Rót trà", "duration": 2.5,
  "see": "Dòng trà rót vào chén, nhìn rất gần",
  "move": "Dòng trà rơi, mặt trà dâng lên",
  "voice": "Trà sen, ướp một đêm.", "say": "",
  "sound": "Tiếng nước, chưa có nhạc",
  "cut": { "type": "match", "how": "Vòng miệng chén thành vầng trăng" },
  "arrows": ["M540 300V900"],
  "note": "",
  "layers": [] }
```

- `id` stays the same through all rounds: Latin letters, digits and hyphens. It names files and shows what changed.
- `cut.type`: cut, match, wipe, push, zoom, camera, morph. `cut.how`: what the viewer sees that causes it. The last scene has none.
- `arrows`: SVG paths in frame pixels, drawn in blue on the grey board only.
- Lengths must be whole frames: at 30 fps, steps of 1/30 s; halves and tenths are fine. Cuts on the beat of a track seldom are (0.75 s is not): set `"fps": 60`, or move the cut to the nearest frame, counted from the start of the film so that the total stays right (`beats.mjs` of motion-process gives the beats).

## Layers

Drawn in the order they are written, the last on top. Coordinates are pixels of the frame, from the top left. **Give every layer a `name`**: people will read it in Figma, After Effects and Illustrator.

| kind | Needs | Also |
|---|---|---|
| `rect` | x, y, w, h | radius, fill, stroke, strokeWidth |
| `ellipse` | x, y (middle), rx | ry, fill, stroke, strokeWidth |
| `path` | d (SVG path) | x, y, scale (move and size the path), fill, stroke, strokeWidth, `"rule": "evenodd"` |
| `text` | x, y (**baseline** of the first line), size, text | text as a list = several lines; align left/center/right, weight, tracking (share of the size, -0.03), leading (1.12), fill (one, or a list with one per line), font |
| `image` | x, y, w, h, src | `"picture": "<id>"` instead of src while it is still to be made (`pictures.md`), alt (what the grey box says), radius, `"fit": "contain"`, `"grey": "plain"` for many small ones; full frames better as JPG at 90 %: the pages carry every picture inside them, and with PNG they grow to 50 MB; `"words": ["…"]` when the words are part of the picture (light on a wall, print on paper), so that they are counted, listed and compared like any others |
| `svg` | x, y, w, src | a logo or icon file; every shape stays editable. `fill` paints it in one colour |
| `html` | src | a frame, or part of one, written in HTML and CSS: `visual.md`, last part. Without x, y, w, h it fills the frame. Real look only; the grey round needs its own simple drawing (`"stage": "grey"`) |
| `group` | layers | at [x, y], scale, rotate, `"clip": [x, y, w, h, radius]` |

All take `rotate` (degrees, clockwise, around the middle; text around its anchor), `opacity`, and `"stage": "grey"` or `"brand"` to show a layer in one round only. Text that is part of the picture and not to be read (a label on a bottle, a blurred page) (also a legal line at the foot) gets `"decor": true`: it is not counted, checked or listed. A line that already stood in the scene before gets `"held": true`: shown, but not counted as new reading.

Colours are names from `theme` (`bg ink mute accent on soft dark`) or hex values. With names, the grey round and the real look come from the same drawing: in grey, `bg` turns white and `ink` black, also when the brand is dark. A hex value only loses its colour and stays as light or dark as it is, so use names for grounds and words. `on` is for words on the accent.

A group is one thing that moves together. In After Effects a group of plain shapes becomes one shape layer; a group with text or pictures becomes a null with its layers hanging on it. So group what will be animated together, and leave apart what will not.

Gradients, shadows, blur, perspective: with an `html` layer. Not possible: video, 3D. Say it in `see` and `move`, and show a still of it.

**Many similar things** (a wall of tiles, a grid of dots): write a small throw-away script that puts the layers into `board.json`. The file stays the only source.

## Styles and looks

One command, `styles <file>`, puts options side by side. The page and its picture take the name of the file.

**`styles.json`: ways to tell the film.** `brand`, `ui`, `language`, `ratio`, `theme`, `fonts` as above, `title`, and:

```json
"options": [ { "name": "Một vật dẫn chuyện", "why": "Khi nào hợp, và ý tưởng cho thương hiệu này", "frames": [ { "layers": [] }, { "layers": [] }, { "layers": [] } ] } ]
```

`"sketch": true` draws all of it in grey. **A sketch shows the whole film:** give the file `"duration"`, `"type"` and `"voice"`, and every frame `"id"`, `"name"`, `"duration"`, `"see"` and, if known, `"move"` and `"voice"`, like a scene of the board. They are printed under the pictures, and `styles` says when scenes or seconds are missing. `take styles.json <n>` makes `board.json` out of option n.

`styles` also compares the options: `ALIKE` means that a person will see the same thing twice, `SAME` that two looks are one drawing in two coats (an error; for a logo, or with `--same-layout`, only a note), `LOOK` that the drawing is the same and only its colours or surface change.

**`looks.json`: the same scenes in several looks.** Also `"board": "board.json"`. A frame is then the `id` of a scene of that board, drawn with this option's own `theme` and `fonts`, or `{ "layers": [] }` where the drawing differs. Use the same scenes in every option.

```json
"board": "board.json",
"options": [ { "name": "Giấy cắt lớp", "why": "…", "theme": { "bg": "#1B2E23" }, "frames": ["lotus", { "layers": [] }, "name"] },
  { "name": "Hộp ô", "means": "2d", "why": "…", "fonts": { "main": { "family": "Geist", "weight": 600 } },
    "frames": [ { "id": "ask", "layers": [ { "kind": "html", "src": "frames/bento-ask.html" } ] } ] } ]
```

## Commands

`node <skill>/scripts/storyboard.mjs <command> <file>`: `styles`, `check`, `draw`, `round`, and for the hand-over `figma`, `ae`, `ai`, `hyperframes`, `remotion`, `plan`.
