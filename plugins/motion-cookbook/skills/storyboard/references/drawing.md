# Drawing frames

A frame is one moment: the one a person would remember of that scene. Not the first moment and not the emptiest.

## Any round

- **One subject, large.** It fills a third of the frame or more, or stands alone in much room. If everything is middle-sized, nothing is seen.
- **Change the size from scene to scene:** very near, the thing at work, the whole.
- **Words** 90 to 160 px high in a 1080p wide frame (72 when a voice says them too), up to 230 when a few stand alone; 80 to 140 in a tall one. Nothing that must be read below 28 px, 40 in a tall frame.
- **Tall frames:** keep words and the mark out of the top tenth, the bottom fifth and the right eighth, where apps put their buttons: in 1080 × 1920 use y 192 to 1536 and x up to 945; the address and the button of an advert better above y 1250. Stack, never two columns.
- **What carries the film is in nearly every frame** and can be recognised without colour.
- Draw what the voice does not say.
- Objects may run out of the frame: it shows that the world goes on. Words may not, unless they are cropped on purpose.
- No decoration to fill holes: no corner labels, floating dots, dotted globes, blurry coloured clouds.

Text has its *baseline* at `y`. Capitals are about 0.72 of the size high, so a word looks centred in a box when the baseline is at the middle plus 0.36 of the size. Vietnamese capitals with marks (Ễ, Ộ) need about 0.35 of the size more room above: leading of at least 1.25 for lines that hold them. Break lines between phrases, never inside a compound word ("thương / hiệu" is wrong).

## Grey round

- White ground, black words, greys by importance: what matters is darkest.
- A picture is a box with one line saying what it will show ("hands pour tea, very near"). If the idea lives from what is *in* the picture, draw it as simple shapes instead: a circle for a head, a rounded box for a phone.
- One or two arrows a frame, on what moves most. None when the movement is clear.
- Words are real from the first round; placeholder text hides the problems this round should find.

## Real look

**Read `visual.md` first**: sizes, colour, depth, screens, and why drawn frames look like a cartoon. What follows is the short form.

- Colours, letters, radius and the way pictures are cropped come from the brand's own material. A paid typeface you do not have: take the nearest open one and say which.
- One accent. Change the ground when the story turns.
- The logo is the original vector file (`svg`), whole, never redrawn. Only a PNG or JPG: use it as an image and ask for the vector.
- Screens: rebuild the one part that matters in HTML, two to four times its real size, with its real labels and believable content. Not a small picture of a whole window, never bars in place of words.
- Words over a picture: put a calm ground under them, or crop the picture so that the words stand beside it.

## Drawing things as vector shapes

Only in a look that is drawn on purpose, and in the grey round.

Build a thing from three to eight simple shapes: outline, one shadow side, one light, the detail that makes it *this* thing. Keep one line width, one corner radius and one angle of light through the whole board. Draw it once as a `group`, then use it again with `at`, `scale` and `rotate`. Look at it small: if you cannot tell what it is at the size of a stamp, the outline is wrong, and more detail will not help.
