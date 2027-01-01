# Handing over

Hand over an approved board (`"stage": "brand"`, no errors in `check`), or copy a sketch, a look or the storyboard into a design app right after its yes (next part). A worked-out grey board can go too: add `--grey`.

All commands: `node <skill>/scripts/storyboard.mjs <target> board.json`. Results go to `out/`. **After every hand-over, compare each scene with the large frames of the board, `out/board-….frames.png`; a sketch or look with `out/styles.png` or `out/looks.png`.** "It ran without an error" is not a check: a centred word once stood half outside its frame while the app reported no problem.

Say what does not travel: movement, music and voice are described, not made. Gradients, shadows and blur are not on the board.

## A copy after every yes: sketch, style frames, storyboard

Asked after the yes to **each** of the three, before the next step begins, in their language:

> Go on to the next step, or copy this to a design app first?
> 1. **Go on.**
> 2. **Illustrator:** a new document, one artboard per scene, live text. Illustrator opens on your computer.
> 3. **Figma:** one frame per scene, live text, named layers. A new file appears in your account, or give me a link to yours.
> 4. **After Effects:** one comp per scene with its layers and its length, and a main comp with the cuts, in the project that is open.
> 5. **Other:** in your own words, for example "copy it to Figma, then go on", "only scenes 2 and 5", "another app".

A question card with four places holds 1 to 4; its free field is Other. Several wishes in one answer are done in their order without another stop: copy, compare, give the link, begin the next step. Another app (Sketch, Affinity, Canva, Penpot, PowerPoint): offer the SVG files of each scene, which most of them open, and say what may be lost. Several are fine ("Figma and After Effects"). Not asked in lazy mode, nor for a step that the person left to you; the last message says that it can be done afterwards.

| After the yes to | Command | Folder in `out/` |
|---|---|---|
| **Sketch** | `figma`, `ai` or `ae` with `styles.json <number>` (or several numbers, or `all`) | `figma-sketch-2`, `illustrator-sketch-2`, `after-effects-sketch-2` |
| **Style frames** | the same with `looks.json <number>` | `figma-look-2` and so on |
| **Storyboard** | the same with `board.json` | `figma`, `illustrator`, `after-effects` |

Sketches arrive in grey, looks in their colours and fonts. A style frame without a length gets 3 s in After Effects.

Recommend by what they said before: Figma when they design screens or share with a team, Illustrator when they draw or print, After Effects when they will animate there themselves, go on when they only want the film. The answer is also the yes to open that app and to make that new file, nothing more.

Then one thing decides what happens next: **only a copy, or will they go on designing there?**

- **Only a copy:** make it, compare, give the link or the path, go on. Put the round into the file name, so nobody takes an old copy for the current design.
- **They go on there:** the file of that stage and every later step wait (with `motion-process`: `copy <step> --to figma --until "they finish" --said "..."`). When they say they are finished, bring the changes home first: in Figma, read the frames again with the connector (texts, places, sizes, colours by layer name) and take a picture of each; from Illustrator, ask for an SVG or PNG of each artboard, or read the document with their yes; from After Effects, a still of each comp. Change `styles.json`, `looks.json` or `board.json`, draw, show what you took over and what it forced, and take a new yes to that step. There is no command that does this by itself, as there is for the canvas on Claude: check scene by scene against the pictures.

An app or connector is missing: say so, offer the files in `out/frames/` (SVG) to drag in, and go on.

## 1. Figma

**With a Figma connector** (tools to create a file, upload assets and run plugin code):

1. A new file, unless they gave a link to theirs; ask only when they never chose Figma. A new one appears in their account: say so, with its name.
2. `figma board.json` writes one SVG per scene and `finish.js`.
3. Ask the connector for one upload address per scene (`upload_assets`, `count` = number of scenes) and save its answer in a file, then `figma board.json --send answer.json`. The frames go straight to Figma.
4. Run the text of `out/figma/finish.js` once with the connector's code tool. It turns the import into live text, rectangles, circles, pictures and paths with their names, and writes the notes below each frame. Frames of an earlier round stay; the new ones stand beside them.
5. Read `problems` in its answer. "Google Sans Medium stands in Google Sans Flex Medium": that font is not available to Figma's servers, and the text got its nearest relative, or Inter. Line widths change a little: look at buttons and long lines. Tell them that in the Figma desktop app, where fonts on their computer work, they can select the text and choose the right font.
6. Look at a picture of the page.

A picture that is used many times is sent once. If the command warns that a scene is over 10 MB, make its pictures smaller first.

**Without a connector:** drag the files from `out/frames/` into Figma. Shapes stay editable; text may lose its spacing and lines may be split. Say so.

HTML frames arrive as one picture each. If somebody wants to design on in Figma, offer to rebuild those screens there as layers, from the same HTML.

## 2. After Effects

Tested in After Effects 2027. Text colours per line need version 24.3 or newer.

1. **Ask first**, unless they just chose After Effects at the copy question: that is the yes. They may have work open. The script adds a folder to the project that is open and changes nothing else, but it is their project. Offer to do it, or to let them run it.
2. `ae board.json` writes `out/after-effects/storyboard-ae.jsx`.
3. They run it: *File > Scripts > Run Script File*. Or, on a Mac, after their yes: `osascript -e 'tell application "Adobe After Effects 2027" to DoScriptFile "/full/path/storyboard-ae.jsx"'`. Do not save, close or change anything else of theirs.
4. Read `report.txt` beside the script: scenes, their start and end, and problems (missing fonts, pictures). If scripts may not write files, a window shows the same text; the setting is *Settings > Scripting & Expressions*.
5. Look at every comp, not only at the report.

They get: a folder with one comp per scene; shapes as shape layers with named parts, centred on their own middle so that scale and rotation behave; live text; pictures as footage with a mask; groups as nulls. The main comp holds the scenes at their cuts, with one marker per scene (line, movement, sound, cut). To overlap two scenes, extend a comp and move it on the main timeline.

Pictures are linked, not copied: keep the project folder where it is.

HTML frames arrive as one flat picture each: good as a template to trace, not to animate in parts. Say so before they choose After Effects; for much interface work, motion with code keeps the parts.

## 3. Illustrator

Tested in Illustrator 2027.

1. **Ask first**, as above, unless they just chose Illustrator at the copy question. The script makes a **new** document and touches no other.
2. `ai board.json` writes `out/illustrator/storyboard-ai.jsx`.
3. They run it: *File > Scripts > Other Script*. Or, after their yes, on a Mac: `osascript -e 'tell application "Adobe Illustrator" to do javascript (read POSIX file "/full/path/storyboard-ai.jsx" as «class utf8»)'`.
4. The answer names artboards, objects and problems. The file is saved in `out/illustrator/`, with a new number if one exists.
5. Look at each artboard.

One artboard and one layer per scene, objects named, text live, pictures embedded and cropped by a clipping path. At most 100 artboards. For After Effects from Illustrator, use part 2 instead: it brings times and layers.

## 4. Motion with code

**Frames written in HTML** come as pictures in the project, and as source in `out/frames-html/`, styles and brand colours included. A picture can only be moved as a whole: take the markup into the scene, give the parts that move an id, and keep the picture beside it to compare the first still frame.

Ask which engine, or follow the project they have. Nothing known: HyperFrames when they want HTML and no licence question, Remotion when they work with React. Remotion is free for individuals and companies of up to three people; others need a licence.

**HyperFrames.** `hyperframes board.json` writes `out/hyperframes-round-<n>/`: `index.html` with every scene at its time, `compositions/<id>.html` with every layer as an element whose id is `<scene>-<layer>`, `assets/`, and `STORYBOARD.md` in the form HyperFrames works from. Check with `HYPERFRAMES_NO_TELEMETRY=1 npx -y hyperframes@0.10.81 check` (the version this was tested with); until you animate, it reports still stretches and silence, which is expected. **One line, sheet or camera that runs through every cut does not fit into one file per scene:** then build one composition for the whole film, take times, words and places from `board.json`, and use the export as the picture to compare with. It loads GSAP from the network; for a film that must render offline, put a copy into `assets/`. It does not see a wrong picture: render a draft (`... render -o renders/draft.mp4 --quality draft`), take one frame from the middle of each scene and hold them against the `.frames.png` of the board.

**Remotion.** `remotion board.json` writes `out/remotion-round-<n>/`: `src/Film.tsx` with one `Sequence` per scene, `src/SceneNN.tsx` with every layer as a named group, `public/`. Then `npm install`, `npx tsc -p .` and `npm run render`.

Both play the approved board as still pictures with the right cuts. Handing over again makes a new folder; what was animated in the old one stays, and has to be carried over by hand.

**Any other engine** (Claude Motion on claude.ai, fframes, Motion Canvas, Revideo, Manim, GSAP, Three.js, Lottie, SwiftUI, a video model; which one for what, with licences: `animate.md` in the references of the motion-process skill): `plan board.json` writes

- `SHOTS.md`: the shot list for people;
- `STORYBOARD.md`: the same with full direction for an agent;
- `timing.json`: starts and lengths in seconds and frames;
- `voice.<language>.txt`: the lines to be spoken; `captions.srt`: captions on time.

`out/frames/*.svg` are the pictures; their groups carry the layer names.

**Then animate.** With a film skill at hand (launch-video, saas-explainer and the others, or an engine's own skill), give it `STORYBOARD.md`, and say that times, words, order and pictures are approved: it decides only how things move. Without one, animate scene by scene from `move` and `cut.how`:

1. Record or make the voice first; if a sentence is longer than its scene, correct `board.json`, not the code.
2. For each scene, the approved frame is the resting picture. Build the way in, a hold, and the start of the way out.
3. Then join the scenes: whatever causes the cut must be at the same place, size and speed on both sides.
4. Render, measure the cuts against `timing.json`, and look at a frame just before, at and after each one.

## Voice and music

The board only holds the choice. When the film is made: a free local voice needs a check of its licence, an online one their account and their yes to the cost, their own recording a quiet room and one file per scene, named by scene number. Music needs a licence that covers where the film will be shown.
