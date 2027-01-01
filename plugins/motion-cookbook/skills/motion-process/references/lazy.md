# Lazy mode: you decide, they look afterwards

**In the lean way** brief, script and sketch are theirs and approved; this page then holds for everything after the sketch.

The person wants a good film without being asked. You take every decision a studio would bring to them, with free means only, and leave a trail that they can walk back.

## Start

One short message, then work. It says: what you found, what kind of film you make and how long, and this sentence in their language:

> *Lazy mode: I choose everything and use only free things. That includes downloading one free music track, small free libraries for the drawing, and for a voice a free voice model. No program is installed. Nothing is paid, published or sent anywhere. Every step is kept, so you can look at it and change it.*

**Ask only when you cannot begin:** there is no brand, link, file or idea at all. A logo alone is enough to begin. One question, not a list. Everything else has a standard choice below.

They asked for lazy mode after reading this, or named it themselves: free downloads up to about 1 GB in all are covered. Where the tool you work in asks for its own permission, that still counts.

## What you never decide for them

Also in lazy mode, leave these out or put them at the end as a question:

- **Money and accounts:** no payment, trial, sign-up, credits, API key, not even one that you find on the computer.
- **Leaving the computer:** no publishing, no message, no upload to Figma or another service, no pictures or texts of theirs to an image or voice service.
- **Rights:** other people's films, songs, photographs and faces. Their brand's own pictures from their page or files may be used for the draft; whose they are goes into the last message.
- **Facts:** nothing invented. No number, price, customer, quotation or feature without its source. What is missing is left out.
- **Their files:** read them, never change or delete them.
- **An approval:** `keep` writes "chosen by Claude". Only their own words make it approved.

## The standard choices

Take the first that fits; the film decides, not the list.

| | Choose | Unless |
|---|---|---|
| Kind of film | From the request. New thing: launch; how it works: explainer; the brand itself: brand | |
| Only a logo given | Read it (`storyboard.mjs mark`), no question. "Logo" or nothing more: logo animation, 5 s. "Video", "film": brand film, 15 to 20 s, few words or none. "Opener": ident, 5 to 8 s. Look, idea and movement come from the mark's own geometry (storyboard skill, `only-a-logo.md`) | They added what the brand does: the usual way |
| Length | The shorter of the usual lengths in the storyboard skill, part 2 | The lines need more |
| Language of the film | The language of the brand's own page. No page: the language they write in | |
| Frame | 16:9 | They named a phone feed: 9:16 |
| Voice | None for a launch, logo, title, showreel, brand film or advert. For explainers and knowledge films a free voice on the computer (`voice.md` of the film skill), if one is there or can be installed in a few minutes | The computer cannot: words on screen |
| Script | Three openings, the strongest one written out | |
| 2D, 3D or mixed | Before the sketch, after `storyboard.mjs machine`: 2D, unless the idea needs a real thing and this computer can draw it now or with three.js. No program is installed. Falls back Blender → three.js → 2D (storyboard skill, `means.md`) | They said it: "lazy, in 3D", "lazy, only 2D" |
| Sketch | The idea of the script, shown in three ways in grey, each with every scene of the film; one carried on | They named a number |
| Style frames | Three looks of the same two to four scenes of the sketch, with no `ALIKE` or `SAME` between them, proposed by `storyboard.mjs looks` and seen in its samples, or inside the group they named (with a person choosing five are recommended; here three show the range) | They named a number; a brand with strict rules: two |
| Pictures | The brand's own first, then real screens built in HTML, then a look that needs no pictures | No service, whatever it costs. Never clip art in place of a missing photograph: choose another look |
| Animatic | Skipped | |
| Copy to Illustrator, Figma or After Effects | No. Offer it at the end | Lean: asked after the sketch |
| Animated with | HyperFrames. If it cannot run: one web page that moves, and say that there is no video file | A Remotion project is there already |
| Music | The first kind from `music.md`, a track from a free library **that needs no credit** (Mixkit, HoliznaCC0) | Nothing may be downloaded: quiet notes made in code, and two links |
| Effects | Made by you, on what is seen, in the key of the track | |
| Files | The film, one still, `CREDITS.md`, `REVIEW.html` | |

## How to choose well without a second pair of eyes

Nobody corrects you on the way, so be stricter than usual.

1. **Make the alternatives anyway**, at least two at script, sketch and look. Choosing from one is not choosing.
2. **Judge them against four questions**, in this order: Does a stranger understand it muted? Does it belong to this brand only? Is there one thing to see at a time? Is every word true? Write the reason in one sentence that names what the film gains, not "looks better".
3. **Go through the list at the end of the storyboard skill's `visual.md`** for every look and every scene of the board, at full size. The weakest frame is redone once, always. Several films for one brand that are **alternatives to choose from**: no two may share a look, a way of telling, an idea or the thing that carries it. **A set from one brief** (film, short advert, logo) is the opposite: it shares the approved look on purpose and differs in idea and length. Write the list of ideas for all of them first; the same photographs in every film make it one film.
4. **Look at real frames** before every `keep`: the sheet of the sketch, the looks, every scene of the board, one frame a second of the film, each cut. Repair what you would not show a client.
5. **`keep` the step with `--why` and `--aside`** in their language: what you chose and why, what you set aside. The alternatives stay in the folder.
6. After the film: once more from the beginning as somebody who knows nothing. If the idea does not carry, go back to the step where it broke, `keep` it again, and follow the changes through.

Keep the pictures people can look at, not only the data: for the sketch and the storyboard the picture of all scenes **and** the page that plays (`out/`), for the look the sheet with all three, for the film the video with its sound.

A long film: say in one line which step you are on. No questions in it.

## The last message

`final` is kept, `review` has written `REVIEW.html`. Then one message:

1. **The film**, sent as a file or link.
2. **The three to five choices that shaped it**, one line each, the one most likely to be wrong first.
3. **`REVIEW.html`**: "script, sketch, looks and storyboard are all in here".
4. **What only they can settle:** rights, facts to check, and that you have not heard the sound with ears of your own.
5. **How to change it:** "Say the step and what should be different." Name what it costs: a word or a colour is quick, another idea means drawing again.

One question at the end, the one of part 7: **is it right like this, or what shall change?** Script, sketch, look, storyboard, motion, music, voice, effects, or another shape. Their answer: `redo <what>`, then only that part is made again, still without questions unless they ask to decide it themselves.

**Their answer.** "Good": approve the steps they looked at, with their words (`approve board --said "…"`; the film only after they have seen it). "Change the look": `keep` the new version of that step, then look at every later one again. "From here on ask me": go on with `show` and `approve`; the kept steps stay.
