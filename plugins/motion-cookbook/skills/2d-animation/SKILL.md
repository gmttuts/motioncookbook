---
name: 2d-animation
description: Design, build and review 2D animation and 2D characters in code (HTML canvas, SVG, HyperFrames, Remotion). Use when someone wants a cartoon or animated short, a character, mascot or figure that walks, runs, jumps, talks, reacts or dances, a looping gag, a sticker set, a talking character with lip sync, an animated story for children or social media, or a character inside another film such as a launch film, explainer, advert, logo or title. Works alone for films that are only animation, and is called by the other film skills whenever a scene needs somebody. Asks first what kind of character and where the drawing comes from, offers unlike kinds, then makes them act by weight, anticipation and cause. Brings a kit with walks whose feet do not slide, thirty expressions and mouth shapes from a voice in Vietnamese or English. Rules drawn from 65 strong character films. To move only a logo use logo-animation.
license: Apache-2.0
---

# 2D animation

A character is not a drawing that moves. It is somebody who wants something, and we see it in the body before it happens. If the figure could be cut out and the film would lose nothing, leave it out.

Two uses. **Alone:** a short, a gag, a story, a set of stickers. **Inside another film:** a figure that pulls the bar of the chart, carries the parcel out of the app, becomes the logo. For the second, read `references/with-graphics.md` first.

Read `references/acting.md` before designing. `references/study.md` says where the rules of the whole set come from; what this skill rests on is at the end of `references/moments.md`.

## Called by another film skill

Then that film leads: its look, times, words and storyboard hold. Do only this: part 2 (who, and where the drawing comes from) if it is still open, one line on **what the character causes** in each scene, and parts 4 to 6. Ask nothing that film has already settled. Hand back a scene that is a function of time, in the film's own size, colours and frame rate.

## Step by step is the standard

For a film of its own, unless the request already says which, ask this in your first message:

1. **Full, step by step (recommended):** brief, script, sketch, style frames, storyboard, animation, sound. Each is approved before the next, and the person may bring any of them.
2. **Lean:** they approve brief and script, then the sketch; style frames and storyboard are made and kept by Claude, then they see the film.
3. **Lazy mode:** Claude makes every choice, with free means only. All steps are still made and kept.

**Recommend only 1, for every film, short ones too**, with the most time for the character sheet. Take 2 or 3 only when they choose it in words about the way of working ("lean", "only brief, script and sketch", "lazy", "you decide everything"). A short film, a near date, a full request or "go ahead" chooses nothing: ask, and without an answer it is 1. A fourth way is not in the list and never your idea: a **draft** without sketch, style frames or storyboard, by the parts below, when they ask for exactly that. **For 1, 2 and 3 the `motion-process` skill leads from here on** (type `animation`): go to its step 1 without asking for the way again. If it is not installed, say so and give the command: `npx skills add gmttuts/motioncookbook --skill motion-process --skill storyboard`. If they go on without it, the processes still hold: in 1 stop for a yes after brief, script, sketch, style frames and storyboard, all shown before anything moves, in 2 after brief and script and after the sketch, and in both after the film.

**When a `process.json` lies in the project folder, one of the three is under way.** Run the process script's `status`, then use this skill for its rules, not for its questions: part 1 is the brief, part 2 belongs to brief and style frames, part 3 is script and sketch, parts 4 to 6 the animation. What is approved is not asked again.

## 1. What kind of film?

Offer the two to four that fit, in the person's language, with what each would show for them. Recommend one.

| | Kind | Choose it when | Length |
|---|---|---|---|
| **A** | **Short story** | Somebody wants something, and it goes differently | 20–90 s |
| **B** | **Gag or loop** | One idea, one turn; for social media | 3–12 s |
| **C** | **Meet the character** | A mascot is new, or needs a life | 8–30 s |
| **D** | **Story that explains** | A thing is easier to understand when somebody lives through it | 30–120 s |
| **E** | **Advert with a figure** | A shop, a product, a service with a human moment | 10–30 s |
| **F** | **To music** | A song, a rhythm, a dance | 10–60 s |
| **G** | **Somebody speaks** | A host, a narrator, a dialogue | 10–60 s |
| **H** | **Set of actions** | Idle, walk, wave, point, think, cheer, for an app, a game, stickers, or for other films | 1–4 s each, looping |
| **I** | **A figure in another film** | The film exists; one or more scenes need somebody | as that film says |

Then open `references/directions.md` and read the section of the chosen kind.

## 2. Who, and where does the drawing come from?

**Always ask both. Never decide the kind of character alone:** people's taste differs here more than anywhere, and a figure that looks like clip art spoils a good film.

1. **Which kind of character?** Choose three from **three different groups** of `references/kinds.md` (eighteen kinds, from a dot with eyes to painted figures), each with one line on why it fits this subject. Show them as drawings in the same pose and the same colours, moving when you can. `examples/one-orange/` and `examples/four-kinds/` show some that are already built.
2. **Where does the drawing come from?**

| Source | Know |
|---|---|
| **Drawn by Claude in code** | Good for flat shapes, dots, objects with limbs, ink lines, silhouettes. Not for painted or finely drawn people |
| **Their own drawing** | SVG or PSD with separate parts is best: body, head, upper and lower arms and legs, hands, eyes, mouth. One flat picture: say that it must be cut and the hidden parts drawn |
| **Rive, Lottie, Spine or an After Effects file** | Uses the movements that are in it; ask for the states and for the right to use it |
| **An image service they choose** | For the look of the character; ask which one, the cost, and keep one approved sheet, or the face changes from picture to picture |
| **An illustrator** | For hand-drawn work picture by picture. Hand over the board and the pose sheet of this skill |

Ready drawings, rigs and tools with their licences: `references/sources.md`. Ask also: how old, how lively, what it must never do, and whether it belongs to somebody. **Never imitate a known character, a living artist's hand or a real person** without the right to it.

**Design the form before the face:** one large mass, one odd trait that has a job, four or five colours from the place, one material. `references/staging.md` says how a figure stops looking like clip art.

**The sheet, before any scene:** front or side, three-quarter if needed, six faces from `references/faces.md` (calm, the main feeling, its opposite, thinking, surprise, effort), five mouths if it speaks, both hands open and closed, size beside a thing from the film, at most five colours, **shared with the ground**. Test it as a black silhouette at 80 px: who is it, and what is it doing?

## 3. The story in causes

Write one line: **"… wants …, but …, so …"**. Then a list of causes: what the figure does, and what in the picture changes *because of it*. A scene in which it only stands beside something is cut or gets a cause.

**Read `references/moments.md`** and offer three ideas that share no opening, no join and no ending. "The figure stands in the middle of the frame, waves, and a text comes up beside it" is the default of this kind and not one of the three. Skip the stop if the person asked for no questions.

**Movement is the same craft as in every film:** read `references/movement.md` (how fast, how it lands, what leads) before the first pose, and `references/type.md` before choosing letters, above all with Vietnamese words.

**Then stage it, with `references/staging.md`:** for every scene the place, the hour and the one light; three planes; a wide, a middle and a near size; what the eye follows over each cut. A figure in front of an empty ground is not a scene yet.

## 4. Act

The rules with numbers are in `references/acting.md`. The six that decide most:

1. **Before, during, after.** Every action has a wind-up against its direction (4 to 10 frames at 24), a fast middle, and an end that swings past and settles. The wind-up tells the viewer where to look.
2. **Weight comes from the hips.** Hips lead, chest follows, head and hands come 2 to 4 frames later. Nothing starts or stops together.
3. **Feet stand still while they stand.** A sliding foot is the first thing people see. Move the body from the steps, not the steps from the body.
4. **Eyes first.** The eyes go 2 to 4 frames before the head, the head before the body. Whoever looks makes the viewer look.
5. **The face acts too.** Before a figure feels, thinks or speaks, read `references/faces.md`. One main feeling, one change that matters; the thought shows before the word.
6. **Hold.** After every action half a second in which only breath, a blink and hair move. Without rest nothing was important.

**Rhythm:** in the 65 films, 19 changed the drawing 10 to 15 times a second, the others 24 or more. Twelve looks drawn by hand and forgives a rough line; twenty-four is smoother and suits flat shapes. One rhythm for the character through the film. The camera, the words and the charts go on at the full rate.

## 5. Build

`scripts/character.js` is a small kit without any library: bones that reach a point, steps that do not slide, on any ground, a run, leaps with squash and stretch, poses in which the parts follow one another, blinking, a mouth from a voice, twelve drawings a second. `scripts/face.js` adds thirty expressions that pass from eyes to brows to mouth, and `scripts/speech.mjs` turns a recorded voice and its words into mouth shapes, for Vietnamese and English. `examples/draw.js` is the second half: lines with the pressure of a hand, paint with a dry edge, a line of action for the body, arcs for hands, an arm that says when it cannot reach, and a proper rest at the end. `references/kit.md` explains them. `examples/one-orange/` is a whole film in four ways of drawing, `examples/faces/` shows somebody speaking and somebody listening. **Draw the body yourself for this character**: the kit has no figure in it, and those in `examples/` are examples, not the house style.

- Everything is a function of time. No state from one frame to the next, or the render breaks.
- **Big shapes, few lines.** In the strong films people are seldom seen whole and small in the middle: they are cropped, fill the frame, or are shown as a hand, a face, a pair of shoes. Change the size of the shot at least once in ten seconds.
- One light side, one shade colour per part, far arm and far leg darker. That is enough depth for flat figures.
- Hands: a mitten with a thumb is better than five weak fingers. Give each hand something to do.
- The ground takes part: a shadow that shrinks in a leap, dust at a start, a plank that bends.

**Voice:** offer the four choices in part 1 of `references/voice.md` first, and make none before the answer. **Sound:** ask where it comes from: made in code, SFX Kit (`references/sfx.md`), their own files, or none. Steps, landings, cloth and breath bring a figure to life more than music does.

## 6. Look, measure, fix

```bash
node scripts/measure.mjs draft.mp4 --type animation --sheet frames.jpg
```

1. **Silhouette.** Fill the figure with black in the ten most important pictures. Is each action still clear?
2. **Feet.** Step through one walk frame by frame at the ground line. Nothing may slide, sink or float. In a leap hips, legs and feet rise together; after the last step both feet stand.
3. **Joints.** Knees bend forwards, elbows backwards. No limb reaches further than it is long: `DRAW.misses` is empty, and every hand lies on what it holds.
4. **Without the figure.** Take it out. If the film still works, it was decoration: go back to part 3.
5. **Without sound**, then ask one person what happened. They should tell the story, not describe the picture.
6. **Read the numbers.** They show the middle half of 132 character films in 2D rated 3 or better: what is usual, not what is good.
7. Go through part 9 of `references/craft.md`.

Give the person: the film, the character sheet, the poses as a list with times, and for kind H each action on a transparent ground.
