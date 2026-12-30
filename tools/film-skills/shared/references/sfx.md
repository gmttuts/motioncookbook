# Sound effects straight from SFX Kit

**One of the choices, never the default.** Use this file only after the person has chosen SFX Kit as the source of the effects. Not asked yet? Ask: *Where should the sound effects come from?* **Made by Claude in code** · **SFX Kit** (320 finished sounds, free) · **their own files or another library** · **none**. Fetch nothing before the answer.

[SFX Kit](https://github.com/wyzowl/sfx-kit) by Wyzowl: 320 effects in 28 groups, WAV 48 kHz. **CC0: free for any film, commercial too, no credit needed.** They are made by code, not recorded, and matched in loudness. Each has a **sync point**, the instant that must meet the picture. Read on 31 December 2026.

`scripts/sfx.mjs` takes them from there: the list (0.6 MB) once, then only the sounds you name, mostly under 0.3 MB each, from one fixed version, every file checked against its fingerprint. Nothing about the person or the film is sent. Choosing this source is the yes to these downloads; say in one line what was fetched.

## Three steps

```bash
node <skill>/scripts/sfx.mjs find "card slides in" --length 0.5
node <skill>/scripts/sfx.mjs get whoosh-medium-soft foley-card-touch
node <skill>/scripts/sfx.mjs mix cues.json effects.wav
```

`find` wants plain English for **what happens on the screen**. Read its "not" line too. `--voice` puts sounds last that cover speech. `get` is only needed to hear or use single files; `mix` fetches what is missing.

`cues.json`, with times taken from the code of the movement, never from the board:

```json
{ "length": 6.6, "peak": -6, "voice": "voice.wav", "cues": [
  { "id": "impact-medium-firm", "at": 0.66, "note": "it lands" },
  { "id": "whoosh-slow-medium", "from": 1.56, "to": 2.54, "pan": 0.2 },
  { "id": "data-countup-medium", "from": 3.3, "to": 4.5 },
  { "id": "foley-wood-touch", "at": 2.1, "gain": -4, "rate": 0.97 },
  { "file": "rain.wav", "at": 0 } ] }
```

- **`at`** is the moment on the picture. The tool starts the sound earlier by its sync point. Do not subtract anything yourself.
- **`from` and `to`** for whatever lasts: a whoosh peaks at the fastest point (`"ease": "out"` or `"in"` when the movement is not even), a count is stretched to the length, a riser ends on `to`.
- **`gain`** in dB, **`pan`** -1 to 1, **`rate`** within what the sound allows. **`voice`** turns down by itself what sounds under speech.
- **`peak`** is the loudest point of the finished layer: -6 under music or a voice, -1.5 when the film has effects only.
- Lines with `!` are warnings: wrong length, covers a voice, two strong sounds at once. Settle each one.

## Which one

| On the screen | Look at first |
|---|---|
| Appears, disappears | `pop-small-in`, `pop-medium-in`, `pop-small-out`, `appear-dissolve` |
| Moves across | `whoosh-fast-…` up to 0.4 s, `-medium-` to 0.8 s, `-slow-` to 1.5 s, each soft, medium, hard; `swish-…` for a flick |
| Lands, locks into place | `impact-light-…` to `impact-deep-…`, `foley-wood-touch`, `mechanical-latch-heavy` |
| Is sucked in, builds up to a cut | `reverse-whoosh-…`, `riser-…` |
| Several things one after another | `tone-step-1` to `tone-step-5`, or one matter with a changing `rate` |
| Pointer, button, typing | `click-…`, `keyboard-…` |
| Number, chart | `data-countup-…`, `data-number-land`, `data-chart-reveal` |
| Paper, card, glass, wood, cloth | `foley-…`, `props-…` |
| The logo at the end | `sting-warm-short`, also bright, bold, minimal, playful, tech, airy |

## Rules

1. **Matter first.** What is the thing on the screen made of? A paper card gets card, a lock gets metal. A whoosh is only air: it goes with a body that moves.
2. **Few.** One sound for each cause, not for each layer. In a ten-second film five to twelve moments are enough. A run of small ones (letters, tiles) counts as one: 4 to 6 dB lower than the hit it leads to.
3. **Never the same file twice in a row** at the same rate: change the rate by 2 to 3 %, or take turns between siblings.
4. **Big moments need quiet before them:** a quarter to half a second with nothing.
5. **Tuned sounds** (tones, stings, shimmers) are in C major. With music in another key leave them out, or take effects without a note.
6. **It has no places:** no rain, street, crowd or wind. Make those yourself with filtered noise and add them as `file`.
7. Stings and 808 basses say "the end" or "the brand". One in a film.

Nobody has heard the mix when you finish it: say so, and send the film for listening.
