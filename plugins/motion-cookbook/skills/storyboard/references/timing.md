# Time

Where the numbers come from is said with each. "Study" is the Motion Cookbook study of 6,295 published films (December 2026); it tells what is usual, not what works.

## How many scenes

Middle half of films rated 3 of 5 or better, counted from their cuts (study). A film that is one unbroken move has one cut-free scene; on the board, give each new picture its own scene even when nothing cuts.

A film of exactly 25 or 40 s belongs to the row that begins with it.

| Length | Launch | Software explainer | Brand | Advert | Showreel | Title |
|---|---|---|---|---|---|---|
| 8–18 s | 1–6 | 4 | 2–8 | 2–7 | 6–8 | 2–5 |
| 18–25 s | 3–9 | 1–8 | 3–10 | 4–10 | 4–16 | 2–9 |
| 25–40 s | 4–12 | 2–9 | 6–15 | 6–14 | 9–18 | 3–14 |
| 40–55 s | 5–18 | 2–9 | 5–18 | 7–17 | 17–32 | 8–15 |
| 55–75 s | 8–23 | 5–12 | 16–36 | 12–26 | 25–49 | 10–17 |

Logo animations: 1–2 below 8 s, 1–4 up to 18 s. Knowledge films: too few to say (1–4 up to 25 s in films with little voice). `check` prints the row for your film; groups with few films are named with their number.

## How long a scene

- Usual scene in decent films (study, middle half): launch 1.9–5.9 s, software explainer 2.7–8.5, knowledge 2.5–8.3, showreel 1.0–1.8, logo 2.2–6.2, brand 1.3–5.1, advert 1.5–4.1, title 1.8–5.7.
- The first cut came after about 3 s in most groups (study).
- Nothing to read may stand for less than 1.2 s; one or two words, such as a name, 0.8 s.
- A scene needs time to arrive (0.3–0.7 s), time to be understood, and a moment at rest. Movement carries, the hold is where people read.
- Three equal lengths in a row feel like a machine unless a beat makes them.
- With music: choose the tempo first and let cuts fall on beats. At 120 beats a minute a beat is 0.5 s, a bar 2 s.

## Reading on screen

Working values in the check: 3 English words or 4 Vietnamese syllables a second, with everything on screen counted, at least 1.2 s (0.8 s for one or two words). Something else moving at the same time: allow a third more. Professional subtitle rules point the same way: Netflix allows 20 characters a second for English, 17 for Vietnamese, 42 characters a line, and nothing shorter than 20 frames at 24 a second (read December 2026).

## Speaking

| | Count | From |
|---|---|---|
| English | 2.3 words a second | working value from recorded films |
| English, the free voice Heart | about 3.3 at speed 0.94 | measured on one film; `time --speed 3.3` |
| Vietnamese | 4 syllables a second; a lively voice about 5 | the same |
| Between sentences | a third of a second | the same |

- `check` counts this for every line. A line may fill its scene up to about 0.2 s before the cut. If it is too long, cut words, never speed up the voice.
- Budget for the whole film: a voice that speaks half to two thirds of the time leaves room for the picture. 30 s hold about 35 to 45 English words, or 60 to 80 Vietnamese syllables.
- A line may run over a cut only if you mean it. Put it into the scene where it starts, split at the natural pause, and count both halves.
- Write out what will be spoken: "2.300.000" is "hai triệu ba trăm nghìn", "24/7" is "twenty-four seven". The caption keeps the figure in `voice`; the spoken form goes into `say`.
- A recorded voice wins over all of this: measure each sentence and correct the scene lengths before handing over.

## English and Vietnamese

The same thought is usually longer in Vietnamese when spoken and wider on screen. Do not translate line by line: write the Vietnamese line for the time it has. Two languages are two boards with their own lengths; keep the scene `id`s the same so that they can be compared.
