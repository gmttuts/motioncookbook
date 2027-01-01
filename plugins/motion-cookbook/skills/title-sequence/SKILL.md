---
name: title-sequence
description: Design, build and review titles and openers in code (HyperFrames, Remotion or any engine that renders HTML, SVG or React). Use when someone wants an opening title sequence or title card for a film, series, documentary or game, an intro for a YouTube channel, podcast, show or course, an opener for a conference, gala, festival or company event, a countdown or waiting loop, a walk-on card for a speaker, award nominees and winner, lower thirds and name labels, chapter cards or bumpers, or end credits. Asks first where it will play, offers the jobs that fit, then draws ideas from ten ways of telling. Treats names, credit order and diacritics as facts. Works from rules drawn from watching 126 released title films, with a script that measures the result. To animate only a logo use logo-animation, to invite people to an event use launch-video.
license: Apache-2.0
---

# Titles and openers

A title is a door. It takes people out of the room they are in and puts them into another one, and it says the name of the place. If the same sequence could stand before another film, it is wallpaper.

Read `references/craft.md` before designing, above all parts 1, 2, 4, 6 and 11. `references/study.md` says where the rules come from and what they cannot tell you. **Before the first scene moves read `references/movement.md`** (curves, frames, weight, camera, how an interface answers; code in `scripts/moves.js`, check with `scripts/pace.mjs`), and **before you choose letters `references/type.md`** (which face, which pair, tested Vietnamese faces, sizes and edges).

## Step by step is the standard

Unless the request already says which, ask this in your first message:

1. **Full, step by step (recommended):** brief, script, sketch, style frames, storyboard, animation, sound. Each is approved before the next, and the person may bring any of them.
2. **Lean:** they approve brief and script, then the sketch; style frames and storyboard are made and kept by Claude, then they see the film.
3. **Lazy mode:** Claude makes every choice, with free means only. All steps are still made and kept, so that they can look at the script, the sketch or the storyboard afterwards and change any of it.

**Recommend only 1, for every film, short ones too**, with the most time for the style frames. Take 2 or 3 only when they choose it in words about the way of working ("lean", "only brief, script and sketch", "lazy", "you decide everything"). A short film, a near date, a full request or "go ahead" chooses nothing: ask, and without an answer it is 1. A fourth way is not in the list and never your idea: a **draft** without sketch, style frames or storyboard, by the parts below, when they ask for exactly that. **For 1, 2 and 3 the `motion-process` skill leads from here on** (type `title`): go to its step 1 without asking for the way again. The directions of part 1 below are offered there, as part of the brief, and its questions replace the ones in this file.

If `motion-process` is not installed, say so and give the command: `npx skills add gmttuts/motioncookbook --skill motion-process --skill storyboard`. If they go on without it, the processes still hold: in 1 stop for a yes after brief, script, sketch, style frames and storyboard, all shown before anything moves, in 2 after brief and script and after the sketch, and in both after the film.

**Does a scene need somebody** (a person, mascot, animal, hands, a thing with legs)? Load the `2d-animation` skill for that scene: it asks which kind of character and where the drawing comes from, and makes it act. This film keeps leading. Use a character only when it causes something in the picture. Not installed: say so, and draw at most a hand or a simple object.

**When a `process.json` lies in the project folder, one of the three is under way.** Run the process script's `status`, then use this skill for its rules, not for its questions: place and names (parts 1 and 2) are the brief; secret and said (part 3) is the script; ways of telling (part 4) are the sketch. What is approved is not asked, offered or rewritten again. Times, words, order and pictures come from the approved `board.json`; here you decide how they move. A rule of this skill that an approved step breaks is named once, with a proposal; the person decides.

## 1. Where will it play?

This is the first question, because it decides nearly everything. Offer only the jobs of that place.

| It plays | Jobs | Length to start from |
|---|---|---|
| **Before or after a film, series, documentary, game** | **A** Title card: the name, then on | 2–10 s |
| | **B** World and mood: what kind of place am I entering? | 20–90 s |
| | **C** What you must know first: premise, history | 30–90 s |
| | **K** End credits | As long as the list needs |
| **On a channel: video series, podcast, programme, course** | **D** Show opener, the same every time | 3–8 s online, 10–20 s for a programme |
| **On a stage, in a hall** | **E** Event opener: it begins now | 30 s–2 min |
| | **F** Waiting screen: countdown or loop | Loop of 20 s or longer; countdown as needed |
| | **G** Person on stage | 5–10 s |
| | **J** Nominees and winner | By the script of the evening |
| **Inside a video that exists already** | **H** Name label over the picture | 3–6 s |
| | **I** Section break: chapter, "up next" | 2–5 s |

1. **When the place is clear**, show the two to four jobs that fit, in the person's language and in plain words: what it is and when to choose it, the length, and **what it would show for this film, show or evening**. Number them 1, 2, 3 for the person. When it is not clear ("an intro"), ask where it will play and give one example for each place.
2. **Recommend one** and say why in one sentence. Say what else could be made from the same idea: an opener with speaker cards and a waiting loop is one set, not three films. Ask whether they want the piece or the set.
3. **Wait for the answer.** If your tool has question cards, use one, with the explanation above it. Skip the choice when the request names the job ("a countdown", "lower thirds", "a card with the title"), and say what you understood. "Opening titles for my documentary" does not: A, B and C all fit and are very different films. When the person asked for no questions, follow part 11 of `references/craft.md`.

Online, shorter is right: people came for what follows. Netflix reported in 2022 that its button for skipping intros was pressed 136 million times on a typical day. For a channel recommend 5 s or less, after a first strong moment of the episode rather than before it.

**Send elsewhere:** only the logo moving is logo-animation, also as an ident; inviting people or selling the film with its best scenes is launch-video (D and F there); a recap of the evening is showreel.

**No voice by default.** If the person wants one, or the piece announces something aloud, offer the four choices in part 1 of `references/voice.md` and make none before the answer.

**Then open `references/directions.md` and read the section of the chosen job.** Where it differs from the parts below, it wins.

## 2. Names are facts

Write `NAMES.md` before designing: every word that will be on screen, one line each, copied from what the person sent.

- **Never invent, complete, translate or correct** a name, role, title, sponsor, nominee, date or place. Not even an obvious slip: ask. A placeholder looks like a placeholder: [director].
- **Order, size and wording of credits** are often agreed in contracts. Keep the order you were given; if there was none, ask whether any rule applies. "&" between two writers and "and" do not mean the same in some countries: leave them as they are.
- **Diacritics:** use a typeface that has them designed, check every name at full size, give capitals with two marks (Ễ, Ộ, Ậ) more room above, and let a letter and its marks move as one. Family names keep their place. No capitals and no removal of marks without asking.
- **One approved list**, and one person who may change it. Keep the names in a data file, so that a correction does not touch the design.

## 3. What must stay secret, what must be said

Ask what the title must **not** give away: who dies, who wins, who comes as a surprise. Then ask what the piece is about underneath its story, in one sentence: "a town that forgets its own children". That sentence, not the plot, is what you draw.

## 4. Ways of telling

*For A to E and for openers of a set. **F to K are tools**: they follow the look that exists, or one quiet rule of their own (how a line is drawn, how a plate opens). For them skip the three ideas, the swap test and the sentence of part 3; show one design with the longest and the shortest name, and go on.*

Counted in the 126 title films of the study, with how many were rated strong.

| Way | Suits | Strong / films | Weak idea when |
|---|---|---|---|
| **Drawn scenes** that flow one into another | Stories, food, children, history, festivals | 17 / 20 | The scenes are only listed |
| **One thing that changes** until it is the title | Events, shows, one clear theme | 11 / 15 | The changes have no reason |
| **A journey through one world** | Places, epics, games | 6 / 9 | The camera flies and nothing is learned |
| **Collage** of photographs, papers, prints | Documentary, biography, crime, politics | 14 / 23 | Nobody has real material |
| **Things seen very near**: tools, fabrics, traces | Crime, craft, food, memory | 3 / 5 | The things are bought props |
| **Quick pieces** of the programme | Sport, talk, magazine | 4 / 10 | It looks like a trailer |
| **Patterns and light** | Music, technology, a series of talks | 6 / 13 | It would suit any other event |
| **Letters are the picture** | Channels, comedy, language; no material | 4 / 13 | The words only fly in |
| **Numbers** | The minutes before it begins | 2 / 3 | The figure is the only idea |
| **One still card** | A grave subject, a cold open; a part inside a video | 1 / 11 | It was all there was time for |

The table says what was common and liked in two galleries, not what is right for this film. Real photographs, papers and footage must be supplied, with the right to use them; **never make up a newspaper page, a document or an old photograph** for something true.

Offer **three ideas from three different ways**, two lines each: what the first picture is, what changes, how the name arrives. **Read `references/moments.md` first:** 12 openings, 16 ways names and pictures join, 14 ways the title arrives, each with its cause. The three ideas share none of them, and "everything clears, the name stands in the middle of an empty ground" is not one of the three. Recommend one. If nobody has told you the theme, take it from what is certain (who meets, where, what they make), and call the idea provisional. **Swap test:** put another title at the end. If it still fits, return to the sentence of part 3.

## 5. Build

- **One thing goes through it** (A to E) and carries the names: a line of water, a thread, a road, a beam. It ends as the title, or uncovers it. In the study films with such a thing were more often strong (39 % of the strong ones had an object that stays; of the weak ones, only seven in all, one).
- **The title is the event** (A to E). Everything before it leads there. It arrives once, large, and rests: 1.5 s at the very least, 2.5 s or longer when it closes the sequence.
- **Names sit in calm places.** Decide where they go before you draw. One card holds one role and as many names as can be read twice; 2 to 3 s for a short one. They keep one size and one place, or belong to the scene; not both.
- **Music first**, if there is a composer or a track. Ask for the tempo and its turning points, and put cards on phrases, not on every beat. If there is no music yet, build to a steady pulse and say so.
- **Frame rate and size** come from the film, the channel or the hall. Ask; in Vietnam and Europe television is 25. Never convert at the end.
- **Over other pictures** (H, sometimes G and I) deliver with a transparent ground: ProRes 4444, or what the playback software asks for. An ordinary MP4 has none.
- **On a stage** ask for the plan of the screen in pixels; it is rarely 16:9. Letters that must be read are at least as tall as the distance of the last row divided by 200: 25 m, 12.5 cm. Nothing important where people, stairs or a lectern stand. Thin lines flicker on coarse walls.
- **Flashes:** never more than three in a second. Halls and drums tempt people to more.
- **Another language later?** Keep a version without words, and the words as data.

## 6. Look, measure, fix

```bash
node scripts/measure.mjs draft.mp4 --type title --sheet frames.jpg
```

1. **Names.** Read every card letter by letter against `NAMES.md`, marks included. Then ask the person to do the same. It is the one mistake nobody forgives.
2. **Where am I?** Show the sheet of frames without the title. Which kind of film or evening would people expect? Is it this one?
3. **Seen ten times.** For D, F, H and I play it ten times in a row. What becomes annoying goes.
4. **From the last row.** For a stage, look at it at the size it would have from there; for a telephone, at 400 px wide.
5. **Read the numbers.** They show the middle half of 119 title films rated 3 or better, most of them B, D and E together. For A, F, G, H, I and K use only the sheet of frames.
6. **The join.** Watch the last two seconds together with what follows, and the first with what came before.
7. Go through part 9 of `references/craft.md` and do the check of the job.

Give the person: the film in the format of the place, a version without words where one was agreed, `NAMES.md`, and a list of what they still have to confirm: spelling, order, music, pictures.
