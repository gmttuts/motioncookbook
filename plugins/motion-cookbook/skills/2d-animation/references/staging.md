# Staging: where the figure stands, and why it does not look like clip art

Good acting on an empty ground still looks cheap. A simple figure in a good place looks made. This page is craft practice, not measured in the films; change the numbers by eye. `examples/one-orange/` uses all of it: four ways of drawing, five places, 23.7 s.

## Three sizes for every scene

| Size | The figure is | It answers | Hold |
|---|---|---|---|
| **Wide** | 20–40 % of the frame height | Where are we, what time is it, how big is the trouble | 1.5–3 s |
| **Middle** | 50–80 %, feet or knees to head | What does the body do | 1.5–4 s |
| **Near** | Cut by the frame: a face, two hands, an eye | What does it cost, what does it think | 0.8–2 s |

- Never two shots of the same size in a row. Jump by at least half again as large, or do not cut.
- Near shots are cut boldly. Half a helmet out of the frame is right; a head that just touches the edge is wrong.
- The size follows the story: wide for the place, near for the effort, middle for what comes of it.
- Draw the scene once and move a camera over it: `cam(x, y, zoom)`. Then hands stay on what they hold in every size.

## Silhouette and eye line

- Fill the figure with black. The act must still be read. Arms and things leave the outline of the body; they do not lie in front of it.
- The place behind head and hands is the quietest part of the picture.
- Leave room on the side to which it looks or goes: about 60 to 40.
- **Somebody looks, then we see it.** The next shot shows what they looked at, on the side they looked to.
- One direction for the whole film. What leaves on the right comes in on the left.

## Where ground and background come from

Ask three questions first: **where exactly, what time, where is the light?** "A street" is nothing. "A corner shop at five in the morning, the shutter still down" gives colour, props and a reason to act.

Then three planes:

1. **Near:** one or two dark shapes, cut by the frame, without detail: leaves, a doorpost, reeds. They move fastest.
2. **Acting:** the figure, the ground it stands on, the one thing it uses. Strongest contrast, most detail, purest colour.
3. **Far:** two or three flat shapes, lighter or closer to the colour of the air, hardly any lines. 20 to 30 % less contrast than the middle.

- Horizon above or below the middle, never on it.
- **Group the values.** Squint, or shrink the frame to 120 px: three or four large masses of light and dark, not twenty small ones. The figure is the lightest thing on dark, or the darkest on light.
- Detail is a budget. Spend it round the act. Five good things in a shop beat fifty.
- Let the place take part: a shutter that sticks, a bridge with a lip, a wall with an edge.
- Words belong to the place when they can: on a sign, a box, a door.

## Light and shadow in flat drawing

- One light. Say where it is, and put every shadow on the other side.
- Shadow is a **shape**, not a soft gradient. Two values for each part: light and shade. A third, small, only where the eye shall go.
- The shade is another colour, not the same with black in it: warm light, cool shade, or the other way round.
- The edge between them tells the material: torn by a dry brush, cut with scissors, dots of a print.
- Shadows lie on the ground, lean away from the light and get smaller when the figure leaps.
- **Let the light change once, with a cause.** A door opens and the whole street turns warm: nothing is cheaper or stronger.

## Cutting

- Cut on movement: the shutter starts to rise near, and arrives in the middle shot.
- Cut when the new picture says something new: the face after the failure, the wide after the noise.
- From one world to another keep one thing: its place, its direction, its speed or its colour. In the example an orange rolls out of each world into the next.
- A camera move needs a reason too. It follows what falls, or it stands still.

## A figure that is not clip art

Clip art is what comes out when every choice is the middle one: round head, even limbs, safe proportions, one line width, a smile.

1. **One mass decides.** About 70 / 25 / 5: one large shape, one middle, one small. A huge pear on tiny feet; legs without end on a bicycle too short. No two parts of the same size.
2. **Shape language.** Round is soft, square is stubborn, pointed is quick. Choose one for the whole figure. Give two figures different ones.
3. **Straight against curved.** In every limb one side is straighter than the other. Two parallel curves make a sausage.
4. **One odd trait, and it has a job.** A helmet she never takes off, until an orange falls on it. If nothing ever happens with the trait, take another.
5. **Four or five colours**, taken from the place. One is kept for what matters and used nowhere else.
6. **The surface belongs to one material:** brush, ink, print, paper. Everything in the scene is made of it, people and ground alike. Without texture, flat vectors look like a template.
7. **Lines have pressure:** thin at the start, wide where they turn, dry at the end. `stroke()` in `examples/draw.js` does it.
8. Draw **five black outlines** before the first face. Keep the one that somebody else can describe in three words.

Use no living artist's hand and no known character as the model. Take the material and the time of day as the model instead.

## Checklist

- [ ] Place, hour and light can be said in one sentence
- [ ] Three planes, horizon off the middle, far plane paler
- [ ] At 120 px: three or four masses, the figure still clear
- [ ] At least three sizes of shot, no two alike in a row
- [ ] The act is clear in black
- [ ] One light, shade as a shape, in its own colour
- [ ] One large decision of form, one odd trait with a job
- [ ] The most important colour is used once
- [ ] Every cut has a cause, one thing is carried over it
- [ ] Without the figure the place would still be worth looking at
