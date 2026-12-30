# Where the pictures come from

Facts about services were read on the makers' own pages on 30 December 2026. Models and prices change every few weeks: look again before a paid film.

## The brand's own pictures come first

A film about a brand that shows nothing of the brand could be about anybody. So before anything is drawn or generated:

1. **Look what was given.** `node <skill>/scripts/storyboard.mjs material <folder>` puts every picture, vector and film of a folder on one sheet and writes `MATERIAL.md`: size, and what each is good for. Look at the sheet yourself. Also look through the pages of their link for product pictures, screens, photos and films, and list the good ones with their address.
2. **Give each scene its picture.** Fill the column "Scene". The best picture gets the biggest frame; a screen shows the real product; a cut-out can move. Each of the brand's good pictures is used, or left out for a reason you can say.
3. **Say what you found and what you would do with it**, by scene: "Your photo of the terrace fills scene 1, the app screen stands large in scene 4, the logo file closes the film. For scene 3 there is nothing yet."
4. **Suggest what they could still send**, the two to four things that would help *this* film most, not a long list:

| Film | Worth asking for |
|---|---|
| Launch, software | Logo as SVG, 3 to 5 clean screens at full size or a screen recording, the product's icon set |
| Food, shop, place, product | Photos of the thing very near, of hands using it, of the place; a cut-out of the product |
| Brand, showreel | Finished work, photos of people at work, the brand book |
| Knowledge | Real documents, maps, photos with their source; permission to show them |
| Advert | The product cut out, the packaging, the exact offer |

Pictures on a website may be *looked at*; ask before you save one, and name file, address and size. Public is not permission: the brand itself may say yes for its own site, for anybody else it is a private trial. A rule such as "do not alter the logo" holds here too.

**A picture is changed as little as possible:** crop it, put it in a frame of the film, set words beside it. No filters over a product, no redrawing of it in vector "in the same style". Never send a brand picture to an image model without asking.

## Ask, every time

Once per film, before the looks are drawn, also when nothing seems to be missing: a look with photographs is only possible when somebody has or makes them. First run `material` on what they gave, then `node <skill>/scripts/storyboard.mjs services`, and look which image tools you have as connectors. Then one message, in their language:

> Where shall the pictures come from?
> 1. **The brand's own pictures (Recommended).** I found these: … and would use them in scenes … . Helpful would be: … .
> 2. **I draw them**, as vector shapes. Free, sharp, every part can move on its own. Good for diagrams, signs, interface, simple objects; not for people, food or places that must look real.
> 3. **An image service makes them**, through a connector (MCP) or an API: Higgsfield, OpenAI (ChatGPT), Gemini, FLUX, Seedream, Ideogram, Recraft, Grok, Krea, Leonardo and others. Your account; it costs money or credits. I show the price and one sample first. Or you make them in your own app from prompts I write.
> 4. **Other:** give me the path of a folder with pictures you have.

**This order is fixed**, and the first is the recommended one, also when nothing was given yet: then its line says which two to four pictures to send. With question cards, three options in this order; "Other" is the free field, so say in the question that a folder path can go there. Several may be chosen.

- **A folder comes back:** run `material` on it, show the sheet, say which picture goes in which scene, wait for the yes. Read it only; copy what is used into `assets/` and leave the folder as it is.
- **1 does not cover every scene** (it seldom does): fill the gaps with 2, and offer 3 where a scene needs people, food, a place or a mood that cannot be drawn. Say it scene by scene, one line each.
- **3:** name the two or three services that fit this film, not the whole list.

Then ask only what the choice leaves open: which service, and the most they want to spend. **Send nothing, buy nothing and download nothing before the answer.** Skip the question when they have answered it already ("with Higgsfield"), or the brand's own pictures fill every scene.

**No questions wanted:** 1 for everything they gave, 2 for the rest. Say so among the assumptions, with the list of what they could send.

## Which service

| They need | Try first |
|---|---|
| One key, many models to compare | `openrouter` (about 70), `fal`, `replicate` |
| No key, only a sign-in; pictures and video in one place | Higgsfield, Krea, Leonardo or Runway as a connector |
| Follows long directions, edits with reference pictures | `openai`, `gemini` |
| Photographs, light, skin, food | `bfl` (FLUX), Seedream through `openrouter`, Higgsfield |
| Lettering in the picture | `ideogram`, `openai`; better: set the words on the board |
| **Drawings that stay editable** | `recraft` with a `_vector` model, or `openai` with `"params": {"output_format": "svg"}`. They arrive as shapes, so they can be moved apart in every hand-over |
| A cut-out object on nothing | `gemini`, `openai`, `ideogram` with `"transparent": true` |
| Nothing may leave the computer, or no money | `comfyui` with a model they have; look at the licence of that model |
| Something not named here | A connector for it; or `compatible`, for services that speak like OpenAI; or by hand |

This is advice from what the makers say, not a test of ours. When two fit, make the *same* picture with both and let them choose with their eyes.

A subscription to ChatGPT or Gemini is not an API key: the API is paid apart. Say so before they set one up, and offer their own app with your prompts.

**Gemini, before they start:** the key needs three things, and each fails with its own message: the Gemini API switched on in its project, the key allowed to call it, and money in AI Studio. New accounts pay in advance there (usually 5 USD at least). Credit in Google Cloud is another purse: the welcome credit of accounts opened after 2 March 2026 does not pay for Gemini, other credits only while there is a prepaid balance too (aistudio.google.com/docs/billing, read 30 December 2026).

## Through a key

1. **The person sets the key themselves**, as an environment variable (`services` prints the name and the page). Never ask for it in the chat, never write it into a file, never print it. If they paste one, do not use it: say that it should be replaced.
2. Write `pictures.json` beside `board.json`, and give the layer in the board the same name: `{"kind": "image", "picture": "pour", "name": "Hands", "alt": "…", "x": …}` without `src`.

```json
{
  "service": "openai",
  "style": "Soft window light from the left, muted greens, 50 mm, shallow focus, natural skin.",
  "references": ["assets/style.png"],
  "pictures": [
    { "id": "pour", "prompt": "Two hands pour tea from a clay pot, very near. Quiet space on the right for words." },
    { "id": "pot", "prompt": "A clay teapot, whole, from the side", "transparent": true, "w": 1200, "h": 1200, "service": "gemini" }
  ]
}
```

   Size comes from the layer. Each picture may have its own `service`, `model`, `quality` (`low` to `max`), `references`, and `params`: fields sent to the service as they are, so every option of every model can be used. A field set to `null` is left out.
3. `storyboard.mjs pictures pictures.json plan` prints size, scene and price. Show it, say what is sent where, and ask.
4. After the yes: `… make --said "their words"`. It makes **one** picture. Look at it, show it, agree on the look. Then use it as the reference for all others and run `… make --all --said "…"`.
5. Another try: `make --only pour --said "…"`. Every version is kept; `use pour 1` goes back.

ComfyUI: they start it and export their workflow with "Export (API)"; put `%prompt%`, `%width%`, `%height%` and `%seed%` where they belong, and name the file as `"workflow"`.

## Through a connector (MCP)

`services` prints the addresses. If the tools are not there, tell the person how to add the connector and let them sign in; never sign in for them. In Claude: *Settings > Connectors > Add custom connector*. In Claude Code: `claude mcp add --transport http <name> <address>`, then `/mcp` to sign in. The same for any image connector that is not in the list.

1. Write `pictures.json` as above, without `service`. `… prompts` writes the finished texts, with the style in each.
2. Ask the connector for the cost of one picture and for the balance, if it can tell; some cannot (Figma's does not), then say so. Say it, wait for the yes. A connector spends credits as soon as you call it.
3. One picture first, then the others with it as the reference.
4. Save each result and bring it in: `… add pour <file> --from "Higgsfield, <model>"`. It is copied, noted and put into the board.

## In their own app

`… prompts` writes `PROMPTS.md`: one text for each picture, with its shape and file name. They paste, choose, send the files; you `add` them with `--from "ChatGPT"`.

## Own files

`… add pour photo.jpg --from "photo by the client" --rights "owned by the brand"`. Ask who took it, who can be seen in it and where the film may run.

## Prompts that fit a film

- What is seen, how near, from where, what is in focus, where the quiet space for words is. The story stays on the board.
- **One `style` for all pictures**, in things one can see: light, colours, lens, material. Not a living artist's name, not "in the style of" another brand or film.
- The same person or product in several scenes: the first good picture is the reference for all others.
- No words, logos or real product screens in a picture: letters get broken. Set them on the board as text and as the original logo file. The script asks for this by itself; `"text": true` turns it off.
- **Think of the movement.** One flat picture can only drift and be cropped. Where something moves, ask for the ground and the object apart: the ground without the object, the object with `"transparent": true`. Then they are two layers in After Effects, Figma and code.
- Look at every picture yourself, large: hands, eyes, letters, the edge of cut-outs, light from the same side as its neighbour, **a maker's logo on a laptop, phone, shoe or bottle**, which models add without being asked. Crop it out of the file itself, not only out of the frame: on a canvas and in the animation the hidden part shows again. What is wrong is made again, not hidden.

## Rights and care

- **Send out only what may leave.** Reference photos, unpublished products and faces go to another company. Ask first; for a client, ask whether the client agrees.
- Real people: only with their consent. Never a public figure, never a child from a photo.
- An AI picture never shows the product doing what it cannot do, a customer who does not exist or a place as if it were a photo of it. Where it could be taken for one, write "Concept" ("Hình minh họa") in the frame.
- Read the service's own terms for commercial use on *their* plan, and write the answer down: `--rights`. "Not checked" in `PICTURES.md` is an open point at the hand-over. Higgsfield's help page says that commercial use is not restricted and that free plans may add a watermark; Google marks every picture with an invisible SynthID.
- `PICTURES.md` keeps where each picture came from, model, date, cost and prompt. It goes along with the film.

## Moving pictures

Some of these services make video too. For the board take one still: the moment to be remembered. The clip itself belongs to the animation, after the board is approved, with this still as its first frame; every try costs, so not earlier.
