---
name: showreel
description: Make a film out of a person's or studio's real work, in code (HyperFrames, Remotion) or as an edit plan for any editor. Use when a motion designer, 3D or VFX artist, editor, photographer, architect or studio wants a showreel, demo or portfolio reel, a case-study film about one project, a breakdown or making-of, a film that introduces a freelancer or studio, a year in review, an event recap, or a reel for an actor, speaker or athlete, or wants an existing reel reviewed. Offers the directions that fit first. Works from rules drawn from watching released reels, with a script that measures the finished film against them. It arranges work that exists and never invents projects or clients. To announce a product use launch-video, for a logo animation use logo-animation, for an identity film use brand-motion.
license: Apache-2.0
---

# Showreel

A film of past work answers one question for someone who hires, pays or judges: *what would I get if I gave this person my project?* It shows taste as much as skill. The weakest shot sets the level people remember.

Read `references/craft.md` for joins, time and endings. `references/study.md` says where the rules come from and what they cannot tell you. **Before the first scene moves read `references/movement.md`** (curves, frames, weight, camera, how an interface answers; code in `scripts/moves.js`, check with `scripts/pace.mjs`), and **before you choose letters `references/type.md`** (which face, which pair, tested Vietnamese faces, sizes and edges).

## Step by step is the standard

Unless the request already says which, ask this in your first message:

1. **Full, step by step (recommended):** brief, script, sketch, style frames, storyboard, animation, sound. Each is approved before the next, and the person may bring any of them.
2. **Lean:** they approve brief and script, then the sketch; style frames and storyboard are made and kept by Claude, then they see the film.
3. **Lazy mode:** Claude makes every choice, with free means only. All steps are still made and kept, so that they can look at the script, the sketch or the storyboard afterwards and change any of it.

**Recommend only 1, for every film, short ones too**; the running order is its script. Take 2 or 3 only when they choose it in words about the way of working ("lean", "only brief, script and sketch", "lazy", "you decide everything"). A short film, a near date, a full request or "go ahead" chooses nothing: ask, and without an answer it is 1. A fourth way is not in the list and never your idea: a **draft** without sketch, style frames or storyboard, by the parts below, when they ask for exactly that. **For 1, 2 and 3 the `motion-process` skill leads from here on** (type `showreel`): go to its step 1 without asking for the way again. The directions of part 1 below are offered there, as part of the brief, and its questions replace the ones in this file.

If `motion-process` is not installed, say so and give the command: `npx skills add gmttuts/motioncookbook --skill motion-process --skill storyboard`. If they go on without it, the processes still hold: in 1 stop for a yes after brief, script, sketch, style frames and storyboard, all shown before anything moves, in 2 after brief and script and after the sketch, and in both after the film.

**Does a scene need somebody** (a person, mascot, animal, hands, a thing with legs)? Load the `2d-animation` skill for that scene: it asks which kind of character and where the drawing comes from, and makes it act. This film keeps leading. Use a character only when it causes something in the picture. Not installed: say so, and draw at most a hand or a simple object.

**When a `process.json` lies in the project folder, one of the three is under way.** Run the process script's `status`, then use this skill for its rules, not for its questions: the choice and the look at everything (parts 1 and 2) are the brief; the order (part 3) is the script; joins (part 4) are the sketch; card and labels (part 5) are the style frames. What is approved is not asked, offered or rewritten again. Times, words, order and pictures come from the approved `board.json`; here you decide how they move. A rule of this skill that an approved step breaks is named once, with a proposal; the person decides.

## 1. Let the person choose

**Look first**, as far as you can without asking: the site, the folder of clips, the profile. Count the projects that are strong enough to stand alone; for someone who does one craft, count shots.

### Offer the directions that fit

| | Direction | The viewer is asking | Choose it when | Length to start from |
|---|---|---|---|---|
| **A** | **Many projects** (the showreel) | "What would I get if I hired you?" | At least four strong projects, or five strong shots of one craft | 30–60 s, never over 2 min |
| **B** | **One project** (the case film) | "What was the problem, what did you do, did it work?" | One piece is far stronger than the rest, or there is only one; a client wants proof; an award entry | 45 s–2 min |
| **C** | **How it was made** (breakdown) | "What exactly did you do, and how?" | The finished shot hides the work; a team made it; VFX, 3D, colour | 45 s–2 min |
| **D** | **Who we are** | "Who is this, and would I like to work with them?" | A freelancer or studio introduces itself, also with only two or three projects; there is a way of working to show | 20–60 s |
| **E** | **Looking back** | "What happened, and what did it add up to?" | A year, an anniversary or an event has just ended | 1–3 min |

A rarer one: **F** a person who performs (actor, presenter, speaker, athlete) and wants to be booked. Offer it only to them.

1. **Show those that fit the material**, in their language and in plain words: what it is and when to choose it, the length, and what it would show of *their* work. Number them 1, 2, 3 for the person.
2. **Recommend one** and say why in one sentence. With too little for A: B if one piece stands out, D if two or three are about equally good. Practice pieces are named as such or left out. If the words "sizzle reel" are used, ask what it is for: it can mean A, E, a launch or a pitch.
3. **Wait for the answer.** Skip the choice when the request names it ("breakdown of this shot", "our year"), or when the person asked for no questions; then say what you chose and follow part 11 of `references/craft.md`. "Showreel", "demo reel" and "portfolio reel" name A.
4. **For A and E, ask who it is for**, in the same message. It changes what goes in: see `references/directions.md`.

**Then open `references/directions.md` and read the section of the chosen direction.** Where it differs from the parts below, it wins. Parts 3 and 4 are written for A. Of the rest, the end card (part 5) and the short cut (part 6) are for A and D; everything about facts, rights and checking holds for all.

A film about the values or the look of a company, with little work in it, is brand-motion. News of a new studio is launch-video.

### Only real work

- Use only clips the person made or had a clear part in. Never generate filler shots, invented brands or invented clients.
- Ask what they did on each team project, and credit it.
- Ask whether each client allows the work to be shown. Leave out what is under a confidentiality agreement.
- Ask about music: they need a licence for the track, on every platform where the reel will be posted.
- A reel has no voice by default. For a film that explains one piece of work, ask whether it should: offer the four choices in part 1 of `references/voice.md` and make none before the answer.

If someone has too little work for A, say so. A strong 20-second reel of four projects is better than a minute of padding, and B may be better still.

A film made only of generated shapes and the word MOTION is not a reel. It proves that the tool runs.

## 2. Look at everything first

Make a sheet of frames for every clip, then list the shots in `SHOTS.csv`:

| Column | What to write |
|---|---|
| file, in, out | The best 1 to 4 seconds, not the whole piece (B, C and F need longer pieces) |
| project, client, role, year | As the person confirmed it |
| kind | 2D, 3D, type, interface, film, character |
| main colour, light or dark | For the order |
| movement | Direction, speed, where the eye is at the first and last frame |
| grade | 1: would send it on its own. 2: supports. 3: leave out |

Use every 1, a few 2, no 3. Then ask the person which kind of work they want more of. That kind gets the first and the last place.

### Then offer three ideas

For A, C and D, and for B when the film needs more than the piece itself. **Read `references/moments.md`:** 15 openings, 16 ways one job becomes the next, 15 endings, each with its cause, and which ones leave a client's work whole. Offer three ideas that differ in the join (B number), made from what `SHOTS.csv` really holds: one from a thing several jobs share, one from the frame they are shown in, one from cause and effect. Two lines each and which clips would do it. Recommend one; skip the stop if the person asked for no questions. "Title card, clips on hard cuts, name on black" is not an idea. If the archive offers nothing, say so: two or three honest hand-overs among good hard cuts beat a device laid over everything.

## 3. Order

1. **Open on work.** A strong image within the first second. A name may come first only if the title is itself a piece of work, and is over in 2 to 3 seconds.
2. **The first five seconds hold the best shot**, not the build-up to it.
3. **Group by eye, not by project.** Two shots belong together when shape, direction, colour or subject carries over. Keep a project together only if it needs its own small story.
4. **Change the pressure.** Runs of quick shots, then one that is allowed to breathe. A reel at one speed is tiring however fast it is.
5. **Let the finished movement finish.** Cut after the action lands or while it is moving, never just before the landing.
6. **Second-best shot at the end**, then the card.

Change grounds often. It is the opposite of a launch film: here variety is the content, and a single frame (title, edge, type, sound) holds it together.

## 4. Joins

Most cuts are straight cuts, chosen well. Look at the last frame of one shot and the first of the next, side by side:

- same place in the frame, or same direction of travel;
- circle to circle, line to horizon, hand to cursor;
- **the same thing in another project**: door to door, lamp to lamp, stairs to stairs, day to night. When several projects share a thing, make that the idea of the whole reel: it is then about this person and nobody else;
- colour that spreads and becomes the next ground.

Leave the work alone. No filters over it, no glitch or flash between shots, no re-timing that spoils the original easing. Do not crop out a client's credit.

**Try the cut before the board.** With clips that exist, a rough cut on the beat takes minutes and says more than grey boxes. Make it from the list, look at four frames a second, then fill in the board from it.

## 5. Card and labels

- End card: name, one line on what they do, one address. Held for 2 to 3 seconds. A wall of small stills from the reel is a good ground for it.
- **For clients:** project labels only if the person wants them, in one small style in one fixed place, on screen long enough to read.
- **For a studio that hires one craft:** a label on every shot: project, *what you did on it*, and the tool. Studios that hire for effects and animation ask for this, because the shots were made by teams.
- No skill bars, no "available for work" in the middle.

## 6. Build

**An edit plan for another editor** is one table: number, start in the reel, file, in, out, what is seen, label, how it joins the next, sound. Add the music with its tempo, and a list of what is missing.

In code, keep the list as data (`file, in, out, note`) and let one component play it, so the order can change without touching anything else. Keep each clip at its own frame rate and proportion; put clips that are not 16:9 on a ground taken from the clip, not on a blurred copy of it. A tall film fills the wide frame as three moments side by side, all three there from the first frame. If the projects kept their effects as a layer of their own, cut that layer with the same list as the picture: every sound then sits on its movement, and no old music comes with it. Export one wide master, then a 15 to 20 second cut with only grade 1 shots for social media, rearranged and not simply cropped.

Set the cuts against the track: accents of the picture on accents of the music, most cuts on the beat, some deliberately off it.

## 7. Look, measure, fix

```bash
node scripts/measure.mjs reel.mp4 --type showreel --sheet frames.jpg
```

1. **Look at `frames.jpg`.** Mark the three weakest frames. Take those shots out and look again; with fewer than ten shots, look only at the weakest.
2. **Read the numbers.** They show the middle half of 60 films made of real work and rated 3 of 5 or better, nearly all of direction A. They describe what is usual, not what makes a reel good. For a reel of one craft with labels or breakdowns, and for B to F, use only the sheet of frames and the check of the direction.
3. **Watch the first five seconds alone.** Would you go on watching, and write to this person?
4. **Watch it muted.** The order must still make sense.
5. **Check every name, role and year** with the person before it is published.
