---
name: motion-process
description: Take a motion or animation film through a studio's whole process, one approved step at a time - brief, script, sketch, style frames, storyboard, animation with sound, final files. Use when someone wants to make a film step by step, asks for the full process or workflow of a motion design studio, wants to approve each stage, asks for lazy mode (Claude makes every choice with free means and keeps all steps for review), works for a client, brings a brief or a script and wants a film from it, or wants to go from storyboard to video. Works for launch films, software explainers, knowledge films, showreels, logo animations, brand films, adverts, and titles and openers, animated with HyperFrames, Remotion, After Effects, plain web code or another tool. For only a storyboard use storyboard; for a quick draft without stops use the film skill itself.
license: Apache-2.0
---

# Motion process

Each step decides one thing, while changing it is still cheap. The person approves it, and only then does the next one start.

| | Step | Decides | They see |
|---|---|---|---|
| 1 | **Brief** | What it is for, for whom, how long, where | One page |
| 2 | **Script** | What is said and read, in which order | Lines with seconds |
| 3 | **Sketch** | How it is told: idea, shots, rhythm | Five ways, or as many as they want, each with **every scene of the film**, grey and rough |
| 4 | **Style frames** | How it looks | Two to four scenes **taken from the sketch** in five looks, or as many as they want |
| 5 | **Storyboard** | Every scene, final picture and time | **The whole sketch again**, refined and finished in the chosen look; it plays in real time |
| | *Animatic* | *Timing, if they want to test it apart* | *Usually skipped, see below* |
| 6 | **Animation and sound** | How it moves and what is heard | A film with its sound, from the first version on |
| 7 | **Final files** | Which files leave, in which shapes | The finished files |

This is for motion design. A cartoon with acting characters is type `animation`: the `2d-animation` skill adds the character sheet, the poses and the faces.

It needs the `storyboard` skill for steps 3 to 5 and one film skill for the craft: launch-video, saas-explainer, knowledge-explainer, showreel, logo-animation, brand-motion, advert-video, title-sequence or 2d-animation. A scene of any film that needs a character calls `2d-animation` as well. If one is missing, say which, and work from `references/by-film.md`.

**The kind of film comes first.** Not clear from the request: ask *What do you want to make?* and name all nine (launch film, software explainer, knowledge film, showreel, logo animation, brand film, advert, title or opener, 2D animation), with the one you would take. Then load that film skill: its parts belong to the steps as the last table of `references/by-film.md` says.

## Rules of the approvals

- **Every step starts with who does it**: "Do you have one, or shall I write it?" Their words stay as they are. What you add to fit a form, such as pictures and seconds beside their lines, is marked as yours. Problems are named, with a proposal; nothing is rewritten in silence.
- **Every step ends with one question**: approved, or what should change? Then stop. Only a clear yes in their own words closes a step. "Nice" about one frame is not a yes, and neither are silence or a yes to an earlier step.
- **Show, then ask about that step only.** At the sketch nobody discusses colour, at the style frames nobody discusses the lines. Notes for a later step are written down and kept for it.
- **Two rounds are usual, more are fine.** At the third round on one step, offer two clear alternatives.
- **Going back is allowed.** Say what it costs: which later steps have to be looked at again.
- **What they already have comes first, not in its turn.** They arrive with a script or a sketch: check it, write the earlier steps from it, and show both in one message (`show script SCRIPT.md --brought "I have a script"`, then `approve brief script`). Nobody is asked twice.
- **One person decides.** If several will, ask who gives the yes, and for their notes in one list.

The script keeps the record, so that nobody has to remember:

```bash
node <skill>/scripts/process.mjs start --type launch --ui en     # in the project folder
node <skill>/scripts/process.mjs show script SCRIPT.md           # keeps this version; then show it and wait
node <skill>/scripts/process.mjs approve script --said "yes, go on"
node <skill>/scripts/process.mjs change script --said "line 3 is too long"
node <skill>/scripts/process.mjs status                          # also after a pause, or in a new session
```

It refuses a step whose earlier ones are open or whose approved work was changed since, and refuses to approve what changed after it was shown. Never write an approval that the person did not give: `--said` holds their words.

## The first message

**Did `motion-cookbook` ask its two rounds already?** Then kind, way, place, length, language and voice are settled: begin with step 1 and ask only what is still open. Called directly, this message comes first, and nothing is made before it is answered.

Look at what they gave you first: the link, the files, the logo. Then, in one message:

1. two lines on what you found;
2. which kind of film it is, and why, if they did not say;
3. the way, unless they or a film skill have settled it: **step by step** (every step its own yes; recommended for a client, a new brand or a film over 15 s), or the **short way** (four stops: brief with script, sketch with style frames, storyboard, finished film with sound; good for a logo, a 6-second advert, a small job). "Quick" means the short way;
4. "Do you have a brief, or shall I write it from this?", with the questions of step 1 that are still open.

Speak their language. The language of the film is a separate question.

The third way is **lazy mode**: you decide everything, with free means only, and they look at the result and at every step afterwards. "Lazy", "you decide", "no questions", "just make it" mean this one.

## Lazy mode

The person hands you every choice. **It saves them the questions, not the work:** brief, script, sketch, style frames, storyboard, film with sound and final files are all made, in this order and as carefully as with approvals, and kept so that they can look at any of them later. Read `references/lazy.md` first: what you may decide, the standard choices, the check before each step is closed, what still needs the person, and the last message.

```bash
node <skill>/scripts/process.mjs start --type launch --way lazy --ui en
node <skill>/scripts/process.mjs keep look out/looks.png --why "B: ..." --aside "A: ... · C: ..."   # after every step
node <skill>/scripts/process.mjs review                                                             # REVIEW.html, at the end
```

**Wherever parts 1 to 7 below say "ask", "show" or "wait", lazy mode takes the answer from `references/lazy.md`, uses `keep` and goes on.** Nothing is called approved until they say so.

## 1. Brief

Ask: *Do you have a brief? If not, I write one and you correct it.*

Write `BRIEF.md` from `references/brief.md`. Ask only what you cannot find out, in one message, at most five things: length, English or Vietnamese, where it will be seen, a voice or not (free on the computer, an online service, their own recording) and whether there will be music; where the music and effects come from is asked at the start of step 6, and what people should do afterwards. This list replaces the questions of the film skills. Offer lengths and directions from the film skill; that choice belongs here.

**Look at their pictures now**, not at step 4: storyboard skill, `storyboard.mjs material <folder>`. Say which you would use, and suggest the two to four that would help most if they can send them (logo as SVG, clean screens, photos of the thing very near).

**Only a logo and no more?** Storyboard skill, `only-a-logo.md` in its references: `storyboard.mjs mark logo.svg` reads colours, pieces and grounds, one question replaces the list above, and a table says which films a logo can carry. A film it cannot carry is not begun.

Every fact carries its source. Nothing is invented. Show: the one sentence the film must leave behind, the audience, the length, what may be shown, what is missing.

## 2. Script

Ask: *Do you have a script or lines? If not, I write two openings and one full script.*

`SCRIPT.md`, one row per moment:

```
| # | Seconds | Spoken | On screen | Picture |
|---|---|---|---|---|
| 1 | 3 | You’re up against the dog video. | – | A feed runs past |
```

- Offer **two or three ideas** first when the brief leaves the idea open: two lines each, different in what carries the film, not in wording. Recommend one.
- Then `process.mjs time SCRIPT.md --lang en`: a line that does not fit is shortened now, not in the animation.
- Read it aloud in your head. Picture and voice do not say the same thing.
- A script they bring that is too long: show by how much, and offer a cut version beside theirs.

Films without lines have another second step: a logo its idea, a showreel its running order, a title its names. See `references/by-film.md`.

## 3. Sketch

The idea was chosen in step 2 and is not asked again. **Ask two things in one message, before anything is drawn:**

- ***2D, 3D or mixed?*** **2D · 3D · Mixed · You suggest**. Look at the computer first (`storyboard.mjs machine`), recommend one for this film with a reason, and say what each needs here. Table and words: storyboard skill, `means.md` in its references.
- ***How many sketches?*** **3 · 5 (Recommended) · 10 · Other**, their own number.

The first answer holds for the rest of the film: the style frames choose the look inside it. It is printed on every sketch, and a change goes back to them.

Then: *How should it be shown?* Show that many ways with their eyes, not in words: storyboard skill, part 3 and its `ways.md`, with `"sketch": true` in `styles.json`, so that the frames are grey. They may bring a drawing or a film they like: say what you take from it (order, distance, rhythm) and never copy its pictures.

**The ways must also begin, join and end differently.** When the film skill of this kind is installed, its `moments.md` (for a logo `resolves.md`) names the default of the kind and many other ways with their causes. No two sketches share an ending, and none is the default.

**Each way shows the whole film**, every scene with its length and one line on what is seen, not three samples. The chosen one becomes the board (`storyboard.mjs take styles.json <n>`) and is worked out: storyboard skill, part 4. Ask by scene number: *Keep going with this sketch, or change something?* 

**Three answers at the sketches, the style frames and the storyboard, every time one of them is shown:** *1. approve, or choose a number · 2. tell me what to change · 3. **change the design yourself**, I open it in Claude's Design.* With buttons, the third is one of them. When they choose it: open it, give the link, wait for their "done", bring their edits home, then go on. Rules: storyboard skill, "Three answers" in part 4; how: its `claude-canvas.md`.

## 4. Style frames

Ask first: ***How many looks shall I draw?*** **3 · 5 (Recommended) · 10 · Other**: their own number, or a look they already have in mind. One is enough only when the brand's rules leave no room. Ten: draw them in two groups of five, so that comparing stays easy, and let them keep the two or three best.

Choose them from the stock of 70 in the storyboard skill, `looks.md`, from different groups and inside what was chosen at the sketch (2D, 3D or mixed), and build them as its `visual.md` says: real screens, light, depth, three sizes of type. Then the look part of the film skill for this kind (table in `references/by-film.md`).

In the same message, or right after it: ***Where shall the pictures come from?*** Always in this order: **1. the brand's own pictures (Recommended)**, say which there are and in which scene each goes; **2. I draw them** as vector shapes; **3. an image service**, through a connector or their own API key (Higgsfield, OpenAI, Gemini, FLUX and many others), or their own app with my prompts; **Other:** the path of a folder with pictures they have. They may mix; name the price before anything is sent: storyboard skill, `pictures.md` in its references. A look that needs photographs is shown with one real sample, not with a promise.

Take **two to four scenes from the approved sketch**: a full one, one with words, the most difficult one, and the end when more than the logo stands in it. Do not draw new ones. Draw the same scenes in every look, so that only the look is compared. Looks differ in something a stranger would name: a real screen very near, a dark room, a photograph, print, only type. Another colour is not another look. All stay inside the brand.

`looks.json` for the storyboard skill's `styles` command: `"board": "board.json"`, and per option `name`, `why`, its own `theme` and `fonts`, and `frames`: a scene's id to reuse it, or new `layers`.

For each: what it is, why it suits them, what it costs in the animation ("needs real photos", "slowest to animate"). Recommend one, and give the three answers of step 3; for *change it yourself*, `storyboard.mjs claude looks.json`. Mixing two is a normal answer: draw the mix once and show it.

Pictures that are still missing after the choice: make one sample first, then the rest at step 5.

## 5. Storyboard

**A film cut to music needs its track now**, not at step 6: ask the sound questions of step 6 before this board, run `beats.mjs`, and set the lengths of the scenes from the beats.

Storyboard skill, part 5: **the approved sketch, scene by scene, refined and drawn in the chosen look**, with its time, movement, line, sound and cut. All pictures are made now, from the source chosen at step 4. The order and the times of the sketch stay. Where the look forces a change, say so.

Give the three answers of step 3 again: approve, tell me, or **change it yourself in Claude's Design**, where words, places, colours and times can be changed by hand.

Say that **the button on the page plays the board at its real speed**: this is the moment to notice a scene that is too short. After this yes, words, order, times and look are fixed; the animation decides only how things move.

### Animatic: offer it, recommend skipping it

A logo has no cuts to test: say nothing, the script has closed this step. For every other film, in the same message as the board, one line: *Next is the animation. We can test the timing in an animatic first, but I would skip it: the board already plays in real time, and with code a first pass of the real animation comes just as fast.*

- **They skip it, or say nothing about it with their yes:** `skip animatic --why "straight to animation"`.
- **They want it:** the board as a film with its real cuts, a draft of the voice, and music or a click at its tempo; nothing moves yet. From the code hand-over of the storyboard skill, rendered as a draft.
- **Say honestly when it is worth more:** the animation is drawn by hand in After Effects, or each shot costs money in a video model. Then a late change of timing is dear.

### Copy the design to Figma or Illustrator: ask before the animation

After the yes to the storyboard, and **before anything about motion or sound**, a question of its own: ***Shall I copy the design to a design app too?*** **Figma** · **Illustrator** · **both** · **no, go on.** Never put it on the same card as the question about the animation tool: first the answer, then the copy, then step 6. Say what each gives (frames or artboards per scene, live text, named layers), that a new Figma file appears in their account, and that Illustrator has to be open on their computer. If they say yes, ask or read from their answer: *only a copy, or will you go on designing there?* How, and how changes made there come back: storyboard skill, part 5 and `handoff.md`. Finish it while the storyboard is fresh, then go on to motion. If they go on designing there, the animation waits for them.

## 6. Animation and sound

The question about copying the design is answered and the copy is made. Run `ready film`. Ask: *What shall it be animated with?* Recommend one from `references/animate.md`:

1. **HyperFrames:** code, from HTML, a video file.
2. **Remotion:** code, from React; companies of four or more need a licence.
3. **Claude itself:** Claude Motion on claude.ai, watched, commented on and exported there; or one web page that moves.
4. **After Effects:** the board as comps with layers, animated there.
5. **Something else:** an open tool that you suggest for this film (fframes, OpenMotion, Motion Canvas, Revideo, Manim, EffectCraft), or one they name.

Always in this order.

**Right after it, before anything is built or rendered, settle the sound**, so that the first video they see already has it. Suggest first, then ask where from:

1. **The kind of music.** Offer three that fit this film, one recommended with a reason (table in `references/music.md`): *"For a launch I suggest light electronic, around 118 beats: it builds towards the reveal."*
2. **Where the music comes from:** a **free library** (recommended to begin with), a **paid library or service**, **made by Claude** in code (for a sound mark or a quiet pulse; thin for a whole film), or **something else**: their own file, a tool on their computer, a composer, none.
3. **Where the effects come from:** **made by Claude** (recommended: exactly on the movement, no licence), **SFX Kit** (320 finished effects, free, fetched one by one: `references/sfx.md`), the effects that HyperFrames and Remotion bring, a library, a service, or none.

The voice is usually settled since the brief; if not, ask for it here. Make, download and call nothing before the answer. Let them hear three or four tracks on their own film before anything is downloaded. The questions, the tools and the licences: `references/music.md` and `references/sound.md`.

Then, with the film skill's rules for building, and `references/animate.md`:

1. **Voice first**, if there is one: real sentences set the real times. A line that is longer than its scene goes back to the board as a named change.
2. **First pass**: the whole film, every scene moving, all cuts there, no fine detail. For more than 30 s, or a look you have not animated before, first show only the hardest scene. Look at it yourself.
3. **Sound on the first pass**, from the source they chose: tempo from the cuts, effects on what is seen, music lower under the voice. **Never send a silent video to be approved**, unless they chose no sound. Then `show film`.
4. Notes by time or scene number. New lines, scenes or looks are not notes on the movement: say which step they belong to and what going back means.
5. **Finish**: easing, overlaps, details, the final mix, and the film skill's check. When a movement changes, its sound moves with it. Show it. The yes here closes picture and sound.

## 7. Final files

Ask nothing new about picture or sound here. Music needs a licence for every place where the film is shown: check that now.

The files: main film, other shapes they asked for in the brief (each one laid out again, not cropped), captions, a still for the cover, `CREDITS.md` with every licence. Heavy grain makes files several times larger: keep the grain fine, and make the copy for sending with a second pass (H.264, two passes, about 8 to 10 Mb/s in 1080p). Watch the exported file, not the preview: length, size, first and last frame, loudness, every line readable on a phone.

`show final`, last yes, done. Say what is still open: rights nobody has confirmed (`PICTURES.md`, `CREDITS.md`), facts to check, what was assumed.

### After the finished film: ask what they would like to change

**The delivery is not the end.** In the message with the files, or right after their yes, ask every time: ***The film is finished. Would you like to change a part of it, or make another version?*** In Vietnamese: *Phim đã xong. Bạn muốn đổi phần nào, hay làm thêm một phiên bản khác?* A question card holds four at most, so ask in two steps: **Keep it as it is · Picture · Sound · Words**, then the part. In plain text name them all:

| They want to change | `redo` | Made again | Stays |
|---|---|---|---|
| **Script**: words, facts, order of ideas | `script` | lines, the scenes they stand in, voice, film | look, sketch of the other scenes |
| **Sketch**: another way to tell it | `sketch` | board, film; the other sketches are still there to choose from | script, look |
| **Style frame**: another look | `look` | every scene in the new look, film; the other looks are still there | script, sketch, times, sound |
| **Storyboard**: one or more scenes | `board` | those scenes and their neighbours, film | the rest |
| **Motion**: speed, easing, a transition | `motion` | those seconds, their effects | everything else |
| **Music** · **Voice** · **Sound effects** | `music` · `voice` · `effects` | that layer and the mix; a new voice or tempo can move the times: say so first | the picture |
| **Files**: another shape, length, language, captions | `files` | that version, laid out again | the film |

1. **Say what it costs before you start**: what is made again, what stays, what money or downloads it needs.
2. `process.mjs redo <what> --said "<their words>"`. It opens only the steps that hang on it.
3. **Bring back the choices, do not start over.** Look, sketch and music: show the ones that were set aside first, then offer new ones (3 · 5 · 10 · Other). Sketch, style frame and storyboard: the three answers, *change it yourself in Claude's Design* among them.
4. Several changes at once: do them in the order of the steps, script first, and render once at the end.
5. **The delivered film is never overwritten.** The new one is `-v2`; send both, or a still of before and after, and say what differs.
6. Then ask again, until they are content.

## Files

```
<brand>-film/
  BRIEF.md  SCRIPT.md  board.json  looks.json  styles.json
  process.json  APPROVALS.md      the record; made by the script
  approvals/                      every version that was shown
  rounds/  out/                   made by the storyboard skill
  film/                           the animation; its sound in film/sound/, each layer as its own file
  sound/                          tracks, scripts and recordings the sound is made from
  <brand>-<seconds>s.mp4  CREDITS.md  REVIEW.html (lazy mode)
```

Why the steps stand in this order, and who works like this: `references/sources.md`.
