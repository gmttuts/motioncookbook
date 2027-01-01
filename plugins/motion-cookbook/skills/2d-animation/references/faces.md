# Faces: feeling, thinking, speaking

A face is **eyes, lids, brows, mouth and the tilt of the head**, in that order of importance. In the study a black dot with two white bars (Grok Bot) carries a whole film by the angle, length and place of the bars alone. So first get the few numbers right, then the drawing.

## The parts, and what they say

| Part | Says | From, to |
|---|---|---|
| **Brows** | The feeling. Inner ends up: sad, afraid, pleading. Inner ends down: angry, straining. One up: doubt, curiosity | Height and tilt, each side by itself |
| **Upper lid** | How much energy. Cuts the pupil: tired, bored, proud. White above the pupil: shock | |
| **Lower lid** | Whether a smile is true. It rises with the cheek. A smiling mouth under calm eyes is politeness, or a lie | |
| **Look** | What it thinks about. Up and to the side: thinks. Down: ashamed, sad. Jumps: searches | |
| **Mouth corners** | Agrees or refuses | One corner alone: smug, sceptical |
| **Mouth opening** | Strength, and the voice | |
| **Head** | Attitude. Forward: interest, threat. Back: pride, disgust. Tilted: question, tenderness | 5–12° is enough |
| **Whole shape** | Stretched: surprise. Pressed: effort, laughing | 5–12 % |

## Thirty expressions

Ready as numbers in `FACE.FEEL`:

- **Warm:** calm, glad, laugh, proud, tender, shy, hopeful
- **Mind:** curious, thinking, doubt, confused, idea
- **Sudden:** surprise, amazed, afraid, shock
- **Low:** worried, sad, crying, hurt, bored, tired, asleep
- **Against:** annoyed, angry, effort, disgust
- **Playful:** smug, mischief, wink

Four pairs that are often mixed up: **afraid / surprised** (afraid has slanted brows and a wide flat mouth, surprised round ones) · **proud / bored** (both half shut; the chin and corners go up or down) · **effort / angry** (effort shuts the eyes) · **crying / laughing** (nearly the same mouth: brows and corners decide).

Use strength: 0.4 to 0.7 for ordinary talk, 1 for the turn of the story, above 1 only for comedy. **Do not go through a list of feelings.** One film has one main feeling and one change that matters.

## Changing from one to the next

1. The thought comes first: a jump of the eyes or a blink, then the brows about one drawing later, the mouth two, the head three. `feel()` does this.
2. **Quick in, slow out.** Surprise and laughter arrive in 3 to 5 pictures at 24, sadness in 10 to 20. They fade more slowly than they came.
3. Opposites go through a blink or a neutral picture. Neighbours (glad, laugh) do not.
4. Not the same on both sides. A little higher, a little later on the side it looks to.
5. **Do not hide it.** If the body makes a large move at the same moment, nobody sees the face. First the face, then the body; or hold the body still.
6. Hold an expression that matters for at least 0.7 s after it is complete.

**Blinks:** they shut faster than they open; a study by Disney Research found that lids which close fully and move like that look more natural, on a cartoon face too. Two quick ones: nervous. A slow one: tired, or in love. None for long: afraid, staring, or a trick.

## Speaking

Order of work: **voice, thoughts, face, gestures, mouth last.** With the mouth covered it should still be clear what is meant.

1. **Record or make the voice** and keep its text word for word. Words with times from the voice service are best; ask for them.
2. `node scripts/speech.mjs voice.wav --text "…" --lang vi --out mouth.json` gives words, mouth shapes, the loudest word of each phrase, and pauses.
3. Write the thoughts over the text, one per phrase: *stop! · wait, free? · I do not believe it · let me think · oh!* Each is one expression and at most one gesture. Expression 3 to 5 pictures **before** the words it belongs to: the thought makes the word.
4. `talk(feel(…), shapes, t)` puts the voice into the mouth and keeps the feeling in corners, eyes and brows. The gesture lands on the word in `accents`.
5. Look at it once with sound at full speed, once with the sound off, once picture by picture on b, m, p.

**Nine shapes**, lettered as in Rhubarb Lip Sync, so that its files work too:

| | Mouth | English | Vietnamese (our own rules) |
|---|---|---|---|
| A | Pressed shut | p, b, m | b, m, p; final -m, -p; also the end of ong, ông, ung, oc, ôc, uc |
| B | Teeth nearly together | s, t, k, ee | most consonants; i, y, ê, ư |
| C | Open | e as in men | e, ơ, â |
| D | Wide open | a as in father | a, ă |
| E | A little round | o as in off | o |
| F | Pushed forward | oo, w | u, ô; o or u as a glide: oa, qu, -ao, -au |
| G | Teeth on the lip | f, v | ph, v |
| H | Tongue up | l | l |
| X | At rest | pause | pause |

Simple figures: A, C, D, F and X are enough. A dot without a mouth speaks by small squashes on the accents.

- **A pressed mouth is never left out**, not even for one picture. Others shorter than two drawings are.
- The mouth is 1 to 2 drawings early. Late is always seen, early hardly ever.
- From wide open to shut goes through one picture in between.
- Loud words open more. The same vowel is not always the same size.
- Shouting is not a bigger mouth only: brows, neck and shoulders join.
- At 12 drawings a second hold every shape for one drawing (two pictures at 24), at 24 for two.

**How good are the times?** Tested on four sentences of a clean computer voice (three Vietnamese, one English, 71 words) against the true times of that voice: half the words within 0.02 s, nine of ten within 0.05 s, the worst 0.15 s, in English. Not tested on a person's recording, with noise, music or dialect. For English dialogue use Rhubarb Lip Sync. No published table of mouth shapes for Vietnamese was found, so ours comes from how the sounds are made; have a Vietnamese speaker look.

## The one who listens

Mostly forgotten, and half of a dialogue. The listener does little: looks at the speaker, blinks at the ends of their phrases, reacts 4 to 8 pictures after the word that matters, nods once and not all the time. In `examples/faces/` the orange does this while the other one speaks.

## Faces that are more than a face

Seen in the study, each good for one moment:

- **The face fills the picture** and is a landscape: we stand between the eyes (Mood).
- **The feeling leaves the face** and becomes the world: anger makes points grow out of ground and outline, calm draws soft rings (Mood).
- **The screen is the face.** A small computer changes a few squares after each claim: O, wink, hearts, laugh (MacPip).
- **The hole in a letter is the mouth** (Notion Q&A).
- **Heads grow out of the head**, each with another feeling, then only one is left (Heads loop).
- **Parts are exchanged** while the look stays the same: hair, glasses, hat (Notion Faces).
- **Eyes only**, everything else is dark (ours).

## Drawing the same face in another style

`flat()`, `ink()`, `strokes()` and `pixel()` draw the same numbers. Write one for your own figure: take the numbers, not the drawing. Keep these distances: the eyes sit in the middle of the head or lower for young and cute, higher for grown and serious; near together is comic, far apart is gentle. Move the features more than the head when it turns; that alone gives depth.

A moustache, a mask, a beak: the mouth moves what is on it. Glasses, hair, a hat: the brows go above or in front of them, or they are lost.

**Brow and lid must not cross.** In a face of lines a low or slanted brow already is the lid: leave the lid out (`DRAW.clearBrow`). In a painted face the angry brow lies on the lid as one dark mass.

A wide mouth pulls the chin down by 4 to 8 % of the face, and the lips keep their colour open or shut. In `examples/faces/` the speaker shows both.
