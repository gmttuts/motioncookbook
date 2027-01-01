---
name: motion-process
description: Take a motion or animation film through a studio's whole process, one approved step at a time - brief, script, sketch, style frames, storyboard, animation with sound, final files. Use when someone wants to make a film step by step, asks for the full process or workflow of a motion design studio, wants to approve each stage, asks for lazy mode (Claude makes every choice with free means and keeps all steps for review), works for a client, brings a brief or a script and wants a film from it, or wants to go from storyboard to video. Works for launch films, software explainers, knowledge films, showreels, logo animations, brand films, adverts, and titles and openers, animated with HyperFrames, Remotion, After Effects, plain web code or another tool. For only a storyboard use storyboard.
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
- **You never leave out a step.** Only they can, in words about that step. You think sketch, style frames or storyboard are not needed because the film is short, the look is known, they are in a hurry or liked a test? Then ask: *Leave out style frames and storyboard and animate now, or do every step?* Their answer goes into `skip look board --said "..."`.
- **One answer closes one step.** "Number 3 is good" chooses a sketch; it does not approve the look, the storyboard or the film.
- **"All three", "make mockups of them", "try every idea" widens the step you are in, it does not jump ahead.** After the ideas it means three grey sketches with every scene, not three films. Their wish closes the script with all ideas open: `approve script --file all --said "..."`; one sketch is drawn for each idea, nobody asks how many, and they choose the idea at the sketch.
- **Nothing moves before the storyboard has its yes.** They ask for movement or music earlier: say which steps that jumps over and ask whether to do them first. A test of movement they asked for is a test: it is shown beside its step, never instead of it, and never becomes the finished film. The same holds for the short grey movements that show a logo idea or a character: they belong to the sketch (or the character sheet), stand beside its pictures, and close nothing else.
- **A new idea starts again at the brief, in the same way of working.** Ideas change quickly; the steps do not.
- **Every stop begins with where they are:** *Step 3/7 · Sketch. After your yes: style frames.* `show` prints the line.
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

It refuses a step whose earlier ones are open or whose approved work was changed since, refuses to approve what changed after it was shown, to leave out a step without their words, to close two steps with one old answer, to take a question or a remark for a yes, and to approve something seconds after it was shown. A refusal is the reason to ask them, not something to work around. After a pause, a new session or a shortened conversation run `status` before anything else: it says what comes next. Never write an approval that the person did not give: `--said` holds their words.

## The first message

**Did `motion-cookbook` ask its two rounds already?** Then kind, way, place, length, language and voice are settled: begin with step 1 and ask only what is still open. Called directly, this message comes first, and nothing is made before it is answered.

Look at what they gave you first: the link, the files, the logo. Then, in one message:

1. two lines on what you found;
2. which kind of film it is, and why, if they did not say;
3. then the way, as a question of its own, unless they or a film skill have settled it: **full** (*làm kĩ, duyệt từng bước*; every step its own yes; **the standard, recommended for every kind and length**), **lean** (*làm tinh gọn, duyệt brief, kịch bản và sketch*; they approve brief and script together, then one sketch, then see the film), or **lazy mode** (*Claude tự quyết*) below. In this order; name the steps they will approve in each; never mark lean or lazy as recommended and never describe full as slow. Take lean or lazy mode only when they choose it in words about the way of working, and give those words to `start --way short --said "..."`. "Quickly, please", a short film or a near date is not a choice: ask;
4. "Do you have a brief, or shall I write it from this?", with the questions of step 1 that are still open.

Speak their language. The language of the film is a separate question.

After their answer repeat the way in one line with the stops you will make: *Full, then: I wait for your yes after the brief, script, sketch, style frames, storyboard and film.*

**Lean** is full up to the sketch and lazy after it. Brief and script are shown and approved, together if they like. The sketch is step 3 as written below, with its two questions, and gets its own yes: a wrong idea costs minutes here and the whole film later. Everything after the sketch is chosen as `references/lazy.md` says, with what they answered already; style frames and storyboard are still made, looked at hard and filed with `keep`, then `skip animatic --why "straight to animation"`; tool, music and effects are chosen too. Nobody is stopped for them. Say it once, with the sketches: *after your choice I use only free things, and that includes downloading one free music track.* With the film they get one line: *looks and storyboard are kept: say if you want to see or change one.* `start --type launch --way short --said "..."`.

The third way is **lazy mode**: you decide everything, with free means only, and they look at the result and at every step afterwards. "Lazy", "you decide everything", "no questions" mean this one. "You choose" about one question, "feel free" or "go ahead" answer that question only.

## Lazy mode

The person hands you every choice. **It saves them the questions, not the work:** brief, script, sketch, style frames, storyboard, film with sound and final files are all made, in this order and as carefully as with approvals, and kept so that they can look at any of them later. Read `references/lazy.md` first: what you may decide, the standard choices, the check before each step is closed, what still needs the person, and the last message.

```bash
node <skill>/scripts/process.mjs start --type launch --way lazy --said "lazy, you decide" --ui en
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

The idea was chosen in step 2 and is not asked again (unless they kept several: then each sketch is one idea). **Ask two things in one message, before anything is drawn:**

- ***2D, 3D or mixed?*** **2D · 3D · Mixed · You suggest**. Look at the computer first (`storyboard.mjs machine`), recommend one for this film with a reason, and say what each needs here. Table and words: storyboard skill, `means.md` in its references.
- ***How many sketches?*** **3 · 5 (Recommended) · 10 · Other**, their own number.

The first answer holds for the rest of the film: the style frames choose the look inside it. It is printed on every sketch, and a change goes back to them.

Then: *How should it be shown?* Show that many ways with their eyes, not in words: storyboard skill, part 3 and its `ways.md`, with `"sketch": true` in `styles.json`, so that the frames are grey. They may bring a drawing or a film they like: say what you take from it (order, distance, rhythm) and never copy its pictures.

**The ways must also begin, join and end differently.** When the film skill of this kind is installed, its `moments.md` (for a logo `resolves.md`) names the default of the kind and many other ways with their causes. No two sketches share an ending, and none is the default.

**Each way shows the whole film**, every scene with its length and one line on what is seen, not three samples. The chosen one becomes the board (`storyboard.mjs take styles.json <n>`) and is worked out: storyboard skill, part 4. Ask by scene number: *Keep going with this sketch, or change something?* They named a number and nothing in that sketch changed since: that is the yes to step 3 and to nothing more. The worked-out board is not shown apart; when order, times or words had to change against the sketch they chose, name it at the next stop, in the lean way in one line before you go on. 

**Three answers at the sketches, the style frames and the storyboard, every time one of them is shown:** *1. approve, or choose a number · 2. tell me what to change · 3. **change the design yourself**, I open it in Claude's Design · **Other**, in your own words.* With buttons, the third is one of them, and the free field is Other. It needs Claude with artifacts on claude.ai; with another assistant, or without those tools, offer instead notes by scene number or a copy in Figma. When they choose it: open it, give the link, wait for their "done", bring their edits home, then go on. Rules: storyboard skill, "Three answers" in part 4; how: its `claude-canvas.md`.

### After the yes: go on, or copy it to a design app first?

**Asked after the yes to the sketch, to the style frames and to the storyboard, each time**, in the full way; in the lean way after the sketch. First the yes, then this question, then the next step:

***Go on to the next step, or copy this first?*** **Go on · Illustrator · Figma · After Effects · Other** (several are fine). *Làm bước tiếp theo luôn, hay chép sang Illustrator, Figma hoặc After Effects trước? Hoặc khác, bạn nói theo ý mình.*

- Their yes says it already ("good, go on", "duyệt, chép qua Figma"): do that, do not ask.
- **Other holds wishes in a row**, such as "copy it to Figma, then the next step" · "chép sang Figma rồi qua bước tiếp theo": repeat the order in one line, then do it all without another stop: `approve`, `copy --to figma`, the copy, its link, and the questions of the next step.
- Say what each gives, that a new Figma file appears in their account, and that Illustrator or After Effects has to be open on their computer. This answer is also the yes to open that app, nothing more.
- Record it: `copy sketch --to figma --said "..."`, or `--to none`. The script refuses the next step until this is answered.
- **Only a copy**, or will they go on designing there? If they go on: `--until "they finish"`; everything later waits, their changes come home and the step gets a new yes.
- Commands, and how changes come back: storyboard skill, `handoff.md`, "A copy after every yes".

## 4. Style frames

**Always made, also when the look seems clear:** a known brand, a character they already have or a page to follow still leaves light, depth, type and ground open. Then the looks stay close to it; they are not left out.

Ask first: ***How many looks shall I draw?*** **3 · 5 (Recommended) · 10 · I choose from all 170 myself · Other**: their own number, or a look they already have in mind. For the fourth, `storyboard.mjs looks --page <folder>` of the storyboard skill makes a page of pictures: they click and send the numbers. One is enough only when the brand's rules leave no room. Ten: draw them in two groups of five, so that comparing stays easy, and let them keep the two or three best.

Let `storyboard.mjs looks <kind> --n 5 --brand "Name" --about "the subject in a few words"` of the storyboard skill propose them from its stock of 170: different groups, far apart, inside what was chosen at the sketch (`--means 2d` or `3d`). Open the sample picture of each, swap what does not suit the brand, and build them as its `visual.md` says: real screens, light, depth, three sizes of type. Then the look part of the film skill for this kind (table in `references/by-film.md`).

In the same message, or right after it: ***Where shall the pictures come from?*** Always in this order: **1. the brand's own pictures (Recommended)**, say which there are and in which scene each goes; **2. I draw them** as vector shapes; **3. an image service**, through a connector or their own API key (Higgsfield, OpenAI, Gemini, FLUX and many others), or their own app with my prompts; **Other:** the path of a folder with pictures they have. They may mix; name the price before anything is sent: storyboard skill, `pictures.md` in its references. A look that needs photographs is shown with one real sample, not with a promise.

Take **two to four scenes from the approved sketch**: a full one, one with words, the most difficult one, and the end when more than the logo stands in it. Do not draw new ones. The same scenes, words and facts in every look, **but each look composes the frame in its own way**: another thing is largest, nearer or further, made of something else. The same drawing in other colours is refused by the script (`SAME`). Looks differ in something a stranger would name: a real screen very near, a dark room, a photograph, print, only type. Another colour is not another look. All stay inside the brand.

`looks.json` for the storyboard skill's `styles` command: `"board": "board.json"`, and per option `name`, `why`, its own `theme` and `fonts`, and `frames`: a scene's id to reuse it, or new `layers`.

For each: what it is, why it suits them, what it costs in the animation ("needs real photos", "slowest to animate"). Recommend one, and give the three answers of step 3; for *change it yourself*, `storyboard.mjs claude looks.json`. Mixing two is a normal answer: draw the mix once and show it. **After the yes: go on, or copy it first?** as at the sketch.

Pictures that are still missing after the choice: make one sample first, then the rest at step 5.

## 5. Storyboard

**A film cut to music needs its track now**, not at step 6 (a showreel, a title sequence, a brand film without words, or any film they want on the beat): ask the sound questions of step 6 before this board, run `beats.mjs`, and set the lengths of the scenes from the beats.

Storyboard skill, part 5: **the approved sketch, scene by scene, refined and drawn in the chosen look**, with its time, movement, line, sound and cut. All pictures are made now, from the source chosen at step 4. The order and the times of the sketch stay. Where the look forces a change, say so.

Give the three answers of step 3 again: approve, tell me, or **change it yourself in Claude's Design**, where words, places, colours and times can be changed by hand. **After the yes: go on, or copy it first?** as at the sketch.

Say that **the button on the page plays the board at its real speed**: this is the moment to notice a scene that is too short. After this yes, words, order, times and look are fixed; the animation decides only how things move.

### Animatic: offer it, recommend skipping it

A logo has no cuts to test: say nothing, the script has closed this step. For every other film, in the same message as the board, one line: *Next is the animation. We can test the timing in an animatic first, but I would skip it: the board already plays in real time, and with code a first pass of the real animation comes just as fast.*

- **They skip it, or say nothing about it with their yes:** `skip animatic --why "straight to animation"`.
- **They want it:** the board as a film with its real cuts, a draft of the voice, and music or a click at its tempo; nothing moves yet. From the code hand-over of the storyboard skill, rendered as a draft.
- **Say honestly when it is worth more:** the animation is drawn by hand in After Effects, or each shot costs money in a video model. Then a late change of timing is dear.

## 6. Animation and sound

The copy question after the storyboard is answered and the copy is made. It is never on the same card as the questions of this step. Run `ready film`. Ask: *What shall it be animated with?* Recommend one from `references/animate.md`:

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
5. **Finish**: overlaps, followers, blur, details, the final mix, and the film skill's check. When a movement changes, its sound moves with it. Show it. The yes here closes picture and sound.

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
