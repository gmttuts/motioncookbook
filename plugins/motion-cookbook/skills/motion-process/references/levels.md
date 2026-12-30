# Where the levels come from

Read on 30 December 2026. The peak ranges for voice, effects and music in `sound.md` are the daily practice of the editor this skill was made with. This page says what confirms them, what corrects them and what stays open.

| What | Found | Weight |
|---|---|---|
| Music under a commentary | At least **10 LU** quieter, ambience at least 15. Listeners without training wanted 4 LU more distance than experts | [Torcoli and others, 2019](https://cris.fau.de/publications/234640600), 22 people with normal hearing, television documentaries. Read: the abstract |
| The least distance of speech and background | 4 LU, named as a guideline that experience may overrule | Reported in [Torcoli and others, 2024](https://arxiv.org/abs/2405.17364) for the British broadcasters' DPP and older Netflix rules |
| Peak against loudness | The peak is only the loudest instant; loudness is averaged over the film | [Frame.io on delivery specifications](https://blog.frame.io/2017/08/09/audio-spec-sheet/) |
| Music goes down and comes back | Ratio about 2:1, attack 15 or 20 ms, release up to 600 or 700 ms, so that the music does not come up in short pauses | [Sound on Sound, Duck Tales](https://www.soundonsound.com/techniques/duck-tales) |
| High and low sounds | The ear is most sensitive between 1 and 5 kHz, most of all near 4 kHz; other tones need more level to seem as loud | [Simon Fraser University, equal loudness](https://www.sfu.ca/sonic-studio-webdav/cmns/Handbook5/handbook/Equal_Loudness_Contours.html) |
| Effects and music | The studio Sono Sanctus plays its effects in the key of the music, leaves room for them in the music, and removes more than it adds. Not every film needs effects. They give no levels in decibels | [School of Motion, interview](https://www.schoolofmotion.com/blog/sono-sanctus-podcast-podcast) |
| Streams | -18 LUFS for speech, -16 for music: advice for streaming services, not for people who mix | [Ian Shepherd on AES TD1008](https://productionadvice.co.uk/td1008/) |

## With a voice and without one

| Source | Music under a voice | Music alone | Effects |
|---|---|---|---|
| [Pixflow](https://pixflow.net/blog/audio-mixing-premiere-pro/) | -18 to -25 dB | near -10 dB | -12 to -18 dB |
| [VideoEditingTips](https://videoediting.tips/en/techniques/audio/mixing-basics) | -18 to -24 dBFS | -12 to -9 dBFS | -12 to -6 dBFS |
| [Krotos](https://krotos.studio/blog/how-to-balance-music-and-sound-effects) | about -20 dB | "space to be louder", no figure | hits about -10 dB |
| [Tunary](https://tunaryinstruments.com/guides/mixing-music-under-dialogue/) | 12 to 18 dB below the voice | within a few dB of it, or it takes over | |
| The editor of this skill | -14 to -20 dB, peak | higher than that | -6 to -10 dB, peak |

- **All that make the distinction say the same: without speech the music goes up**, by about 8 to 12 dB in their figures. Here it is about 5, because this skill keeps the music under a voice higher than they do.
- **None gives another range for effects without a voice.** That effects stay behind the music comes from a measured collection: of 39 motion design videos 35 had sound and in 34 of these the music led; single effects stood 8 to 20 dB above the middle level of the music, for an instant ([earshot](https://github.com/Leonxlnx/earshot/blob/main/docs/motion-sfx-study.md); measured on finished mixes, so quiet effects were not found). "2 to 5 LU below" is our reading of it, tried on one film.
- **The loudness of the finished film stays the same.** The European broadcasters measure everything together, without favouring speech, music or effects ([EBU R 128 s1](https://tech.ebu.ch/docs/r/r128s1.pdf)).

**Guides for editors do not agree**, and most do not say whether they mean peak or average: voice -12 to -15 ([PremiumBeat](https://www.premiumbeat.com/blog/how-to-set-audio-levels-for-video/)), -18 to -9 ([Image Studio](https://imagestudio.com/editorial/post/audio-mixing-for-video/)), or peaks of -6 to -3 ([VideoEditingTips](https://videoediting.tips/en/techniques/audio/mixing-basics)); music under a voice from -18 down to -35; effects -6 to -12 or -10 to -20. So never compare two numbers before you know what each one measures.

**Why 8 to 10 LU here, when the study says 10 or more.** The study is about documentaries, where the words are everything. In short films with a leading track an editor found the music gone at a larger distance. Teaching, older viewers or many foreign words: take 10 to 13.

*From use:* in one film every layer stood in its peak range, and still the effects covered the voice for two seconds; only the loudness during speech showed it. A voice that peaks at -1.5 leaves no room for anything else: with music and effects the sum went over the limit by 2 dB. At -2 the limiter had less to do.

**Not read:** the present specifications of Netflix, YouTube and EBU. A client with a delivery sheet: their sheet wins.
