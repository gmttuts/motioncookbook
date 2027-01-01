# Where the sound comes from

Licences were read on the makers' own pages on 30 December 2026. They change: look again before a paid or commercial film.

## Ask first

**When:** after the storyboard is approved and copied, right after the question about the animation tool, and before the first video is rendered. The first video they see has its sound. **Earlier, before the storyboard, for a film that is cut to music:** a showreel, a title sequence, a brand film without words, or any film they want on the beat. There the music sets the lengths of the scenes.

Three things are asked, because each may come from somewhere else: **voice, music, effects**. Leave out what is settled (the voice usually is, since the brief), and what the film does not need.

1. **Music: first the kind, then the source.** `music.md` has both questions: three kinds that fit this film, one recommended; then free library, paid library or service, made by Claude, or something else.
2. **Effects: the source.** Made by Claude in code (recommended: free, no licence, exactly on the movement), **SFX Kit** (320 finished effects, CC0, fetched one by one and set on the movement by `scripts/sfx.mjs`; only when chosen, see `references/sfx.md`), the free effects of the animation tool, another free library, a paid service, or none.
3. **Voice, if still open:** a free voice on their computer, an online service, their own recording, or none. Claude writes no voice in code.

Kind and sources fit on one card, each with its own answers. **Make, download and call nothing before the answer.** Then ask only what the choice leaves open, such as whether the film is commercial.

**No questions wanted:** the first kind from the table in `music.md`, a track from a free library that needs no credit, effects by Claude, no voice unless one was asked for. Lazy mode covers the free download (`lazy.md`). Anywhere else a download still needs their yes: without it, leave the music out and name two tracks with links. Say so among the assumptions.

## 1. Made by Claude

A short script writes a WAV file: tones, plucked strings, noise with a filter, a little echo. Keep the script in the project, so that every sound can be moved or changed. Take the tempo from the cuts. Few notes in one scale, with silence between them. If it sounds like a telephone, say so and offer another source.

What something is made of lies in its overtones and in how fast they die, the higher ones first. Add sine waves at these multiples of the base note, each quieter than the one before, a very short click of noise at the start, and shift every multiple a little so that no two hits are the same:

| Matter | Multiples of the base note | Rings for |
|---|---|---|
| Wood, a tapped bar | 1 · 2.76 · 5.40 | 0.08 to 0.25 s |
| Marimba | 1 · 4 · 10 | 0.4 to 1 s |
| Glass, a bowl | 1 · 2.3 · 4.25 · 6.6 | 0.6 to 2 s |
| Bell | 0.5 · 1 · 1.2 · 1.5 · 2 · 2.5 · 3 | 2 to 6 s |
| Skin, a drum | 1 · 1.59 · 2.14 · 2.30 | 0.1 to 0.4 s, the note falls a little at the start |
| Paper, cloth | no note: noise through a filter between 1 and 6 kHz that opens and closes with the movement | as long as the movement |

Set each sound from the time of its movement in the code, not from the board: things land a little after they start. Two sounds on one frame add up: limit the finished effects layer, not only each sound. Then mix by the table below. Keep music, effects and voice as separate files beside the mix, so that one can be changed alone.

### Levels

From an editor's daily practice, checked against studies, standards and sound designers. Sources and what they do not say: `references/levels.md`.

**First question: does somebody speak?** One thing leads, the rest steps back. With a voice, the voice leads. Without one, the music takes its place and goes up by about 5 dB; the effects do not go up with it.

| Peak of each layer, alone | **With a voice** | **Without a voice** |
|---|---|---|
| **Voice** | -1 to -2 dB; -2 to -3 when music and effects play under it | |
| **Music** | -14 to -20 dB while somebody speaks; up to -11 in a passage of 2.5 s or more without a word | **-8 to -12 dB** |
| **Effects** | -6 to -10 dB; high sounds near -10, low ones near -6, long ones down to -13 | -6 to -12 dB, by the same rule; only the one or two big moments near -6 |

| Loudness, which decides | **With a voice** | **Without a voice** |
|---|---|---|
| **Leads** | Voice, about -16 LUFS | Music, about -17 to -20 LUFS |
| **Music** | 8 to 10 LU below the voice while it speaks | |
| **Effects** | 7 LU or more below the voice while it speaks | 2 to 5 LU below the music over the whole film; a single hit may stand out for an instant |
| **The film** | -14 to -16 LUFS online, true peak -1 dBTP or lower | The same: the target counts everything together |

A track with strong drums may miss one of the two. Then the distance between the layers counts first, the peak second: press the drums by up to 4 dB, and leave it there.

No music either: the effects lead; keep their peaks and raise the finished mix.

**A peak is a ceiling, loudness is what people hear.** Two layers can both stand in their range and still cover each other. So set the peaks, then measure:

```bash
node <skill>/scripts/levels.mjs --voice voice.wav --music music.wav --effects effects.wav --mix master.wav
```

It gives peaks, loudness, the distance to the voice **only while somebody speaks**, and the seconds where something stands too close.

**The order**, voice first:

1. **Voice.** Take out rumble below 80 to 100 Hz, hold single peaks down, set it, and leave it.
2. **Effects, one by one.** Fewer is better: take one away before you add one. By pitch as in the table; then by length, since a whoosh of a second feels far louder than a click with the same peak. In the key of the music, or without a pitch. Below about 150 Hz a phone plays nothing: add some of its overtones.
3. **Music.** While somebody speaks: down within 20 to 50 ms, just before the word, and back slowly, in about 600 ms, so that it does not pump in every pause. Take 3 to 4 dB out of the music around 1 to 4 kHz, where consonants live, only during speech; then it needs less turning down. Drums that hold the peak while the rest is too quiet: press them together gently.
4. **The whole.** Raise or lower the finished mix to its loudness, never one layer. With these ranges it is a step of 1 or 2 dB.
5. **Listen**, or ask the person to: on a phone, on speakers, and very quietly. Quietly, the voice must still be clear and the music still be there. Nobody has listened yet: say so, with the measured values.

"I cannot hear the music": first turn the voice down 1 dB and press the drums, then raise the music. "The effects hurt": not all of them; find the one between 2 and 5 kHz.

## 2. What the animation tool brings

Read on 30 December 2026.

| | Effects | Music |
|---|---|---|
| **HyperFrames** | About 20 files come with its `media-use` skill (whoosh, click, typing, pop, chime, riser, impact …), from Pixabay under the [Pixabay licence](https://pixabay.com/service/license-summary/): commercial use, no credit needed. More through [Openverse](https://openverse.org), only CC0 and CC BY; CC BY needs the credit | No files of its own. The [HeyGen catalogue](https://developers.heygen.com/docs/hyperframes-heygen) after a sign-in, by its skill more than 10,000 tracks. The pages we read do not state the licence for commercial films: ask HeyGen first. Without a sign-in it makes music with Google's Lyria (a key) or MusicGen, whose model is **not for commercial films** |
| **Remotion** | [`@remotion/sfx`](https://www.remotion.dev/docs/sfx/): 32 sounds. The package is MIT, each sound has its own licence on its own page: `whoosh` is CC0, while meme sounds such as [`vineBoom`](https://www.remotion.dev/docs/sfx/vine-boom) are not explicitly free. Open the page of every sound you use | None |
| **Claude Motion** | Makes its own effects | Makes its own score, no voice unless its instructions offer one |
| **After Effects** | None from this skill: use parts 1, 4 or 5, or SFX Kit when chosen | The same |

The files are ordinary sound files, so the effects of one can be used in the other when their licence allows it.

## 3. On the computer

| | Take | Know |
|---|---|---|
| Voice | The tools in part 2 of `<film skill>/references/voice.md` | Kokoro for English, VieNeu for Vietnamese |
| Music | **[ACE-Step 1.5](https://github.com/ace-step/ACE-Step-1.5)** | Code and model under MIT; runs on Apple computers; from under 4 GB of graphics memory by its own account. The models are large: 4.7 GB for the smaller, about 9 GB for the larger one, more with the language part. Not tried with this skill. Its makers ask you to check that the result is original and to say that AI made it |
| Not for commercial films | MusicGen | Its model is CC BY-NC. Some video tools fall back to it on their own: check which model made the file |
| Read the terms first | Stable Audio Open | Own licence, with separate terms for commercial use |

Before a download say what, from where and how big, and wait for the yes.

## 4. Through a service

| | Know |
|---|---|
| Voice | The table in part 3 of `<film skill>/references/voice.md` |
| Music | The paid libraries and services in part 3 of `music.md` |
| **[ElevenLabs Sound Effects](https://elevenlabs.io/docs/overview/capabilities/sound-effects)** | Up to 30 s each, paid in credits. The page says nothing on commercial use: read the terms of their plan |
| A service they already use | Read its page for the call, the price and the rights |

The key stays with the person, as an environment variable: never in the chat, never in a file. Say the cost before the first call, make one short piece first, let them hear it.

## 5. Something else

- **Their file:** ask where it comes from and where the film will be shown. A streaming subscription is no licence for a film.
- **A free library:** the table below. Usually the best music without cost.
- **A composer or an editor:** hand over the film without sound, `timing.json` and the board, with the moments that need a hit.

### Free music libraries

Read on 30 December 2026. "Free" is never "no conditions": note the licence of the one track you use, with its link, in `CREDITS.md`.

| | Commercial film | Credit | Know |
|---|---|---|---|
| **[Mixkit](https://mixkit.co/free-stock-music/)** | Web, social media, online adverts | Not needed | Not for TV, radio, games, CDs or DVDs. No account |
| **[Pixabay Music](https://pixabay.com/music/)** | Yes, as part of a larger work ([licence](https://pixabay.com/service/license-summary/)) | Not needed | Some tracks are registered with Content ID and may be claimed on YouTube: look for the shield. Many are made with AI, and say so |
| **[Incompetech](https://incompetech.com/music/royalty-free/music.html)** (Kevin MacLeod) | Yes, CC BY 4.0 | **Needed**, in the description | Search by tempo and feeling. Where no credit is possible, a paid licence |
| **[Scott Buckley](https://www.scottbuckley.com.au/library/)** | Yes, CC BY 4.0 | **Needed** | Orchestral, large, emotional. Videos without the credit are claimed |
| **[Audionautix](https://audionautix.com/)** | Yes, CC BY 4.0 | **Needed** | Simple, many styles |
| **[YouTube Audio Library](https://support.google.com/youtube/answer/3376882)** | On YouTube | Only for some tracks | Needs a YouTube account. Nothing is said about other places |
| **[Free Music Archive](https://freemusicarchive.org/License_Guide)**, **[ccMixter](http://dig.ccmixter.org/free)**, **[Openverse](https://openverse.org)** | Depends on the track | Mostly | Only CC0 and CC BY. Never NC (no adverts) or ND (not under a film) |

Not a source: FreePD has closed. Uppbeat's free plan does not cover client work and paid adverts. HeyGen's [terms](https://www.heygen.com/terms) keep what the free plan makes to personal, non-commercial use.

**How to choose one with them:**

1. The kind of music is settled (`music.md`). Then the tempo from the cuts, and whether there is a voice. Under a voice take music without a leading melody.
2. Three or four tracks per film from at least two libraries, not ten.
3. **Let them hear each track on the film**, not alone: a small local page with the film (voice and effects, no music) and one button per track, playing from the library's own address. Start the music where the film wants it, lower it a little under the voice (to about 60 %, not to nothing), give music, voice and effects a slider each, offer a later part of the track (the first seconds are often only an introduction). Nothing is downloaded for this. Serve the page from `localhost`; opened as a file, the music may be blocked.
4. After their choice: say file, source and size, wait for the yes, download that one track.
5. Then fit it. **`node <skill>/scripts/beats.mjs track.mp3 --film 30 --turn 18`** finds tempo and bars, shows where the track is loud and quiet, and names the stretches whose rise falls on the turn of the film: the first seconds are often the weakest. Joining two parts: both on a bar line, same place in the four-bar phrase, 20 to 60 ms of crossfade. Then cut on a bar, let a strong beat fall on the main cut, end on a real ending or a fade, and tune your own notes (chimes, clicks with a pitch) to its key, or leave them out.

## Always

1. The voice was made before the movement (step 6), because it sets the times. Choosing another voice now moves cuts: say so.
2. Effects sit on what is seen, music steps back under the voice, the film still works muted.
3. Every sound goes into `CREDITS.md`: source, tool and version, licence, date.
4. **You cannot hear.** Measure loudness, peaks and times, say that nobody has listened yet, and ask them to.
