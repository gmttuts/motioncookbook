# Example: a solid logo, and a hand that sets the last piece

6.6 s, 60 pictures a second, three.js. It joins two things from `../../references/resolves.md`: way 25 (someone sets the last piece) and the solid treatment of `../../references/solid.md`.

*The keyframe strikes the cover, so the pages burst open, so it is thrown up, turns over and hangs above the pages, so somebody can catch it in the air, so it is dragged to the right and every letter it passes gets up, so the name stands one piece short, so it is swung round and brought back, so it locks and everything becomes the flat logo.*

**See it.** Copy the folder `logo-animation` into a working folder, there `npm i three` and serve that folder with any small web server (the scene asks for `/node_modules/three/`). Open `scene.html?play&w=960`. `draw(frame)` draws one frame, `shot(frame, moments)` returns it as a picture: a program that steps through 396 frames makes the film. `node sound.mjs sound.wav` makes the sound, from noise and simple waves only.

**For another logo** the scene has to be thought again, not only given another file: the book opens because this symbol is a book. What carries over is in `solid.md`. The logo here belongs to Motion Cookbook and is not part of the licence.

**Sound, two ways.** `sound.mjs` makes every sound in code. `cues.json` places finished ones from SFX Kit on the same moments: `node ../../scripts/sfx.mjs mix cues.json effects.wav`. Ask the person which they want.
