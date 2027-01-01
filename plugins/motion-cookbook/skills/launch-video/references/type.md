# Choosing the letters

A typeface is heard before a word is read. Choose it in this order; the first two questions already rule out most.

1. **Is there one already?** The brand's own face comes first, if it has every letter the film needs (part 2). If it lacks Vietnamese, take a face of the same build for those words, and say so; never mix single letters from another face.
2. **What does the film say with it?** Shouts, explains, whispers, counts. A poster word wants character; a caption wants silence.
3. **Where does the thing come from?** A workshop, a bank, a kitchen, a school: letters that lived there once. Signs, labels, tickets and forms are better teachers than lists of fashionable fonts.
4. **What moves?** Heavy, closed shapes can be cut, filled, thrown and looked into. Thin ones can be drawn and cannot be thrown. Many widths or weights in one file (wdth, wght) can stretch and breathe.
5. **How large, how long?** Under 40 px: a plain face with open shapes. Over 200 px: every clumsy curve and mark shows, so look at it at that size.

**One face is enough** for most films: two weights and two sizes, far apart (about 1 to 3). A second one must be clearly different in build, not a cousin. Three are a collage and need a reason.

| Together | Why it works |
|---|---|
| A heavy grotesque + the same family in normal weight | calm; difference only by weight and size |
| A condensed poster face + a wide, quiet sans | shape against shape |
| A serif with contrast + a plain sans for facts | voice and information |
| A sans + a monospaced for values, times, codes | says: this is measured |
| One lettered word, drawn for this film + a plain sans | the word is the picture |

Not together: two geometric sans, two high-contrast serifs, a script and a display face that both want to be first.

## 2. Vietnamese

**Test before you fall in love:** `Ổ bánh mì nửa · Quyển sổ cũ · ngoằn ngoèo · ưỡn ẹo · ĐẶNG HỮU LỄ` at 400 px. A face without `ơ ư ạ ế` borrows them from another one and the word falls apart; the storyboard skill's script names such letters. Then look: does the hook sit on the hat or beside it, is the horn of ơ and ư part of the letter, do stacked marks close up in the heavy weight?

**Drawn and looked at by us (1 January 2027), all letters there:**

| Use | Faces | Seen |
|---|---|---|
| Plain, for everything | **Be Vietnam Pro**, **Inter**, **Geist**, Plus Jakarta Sans, Manrope, IBM Plex Sans | Be Vietnam Pro has the clearest marks. In Inter and Geist they are small and low: fine large, tight when very heavy |
| Friendly, round | **Lexend Deca**, Nunito, Quicksand, Montserrat | open shapes, large marks |
| Heavy, with character | **Epilogue**, **Kanit** (strong italics), Work Sans | marks stay open at 900 |
| Narrow, technical | **Barlow Condensed**, Barlow, Saira, Exo 2 | Exo 2's hook stands a little apart |
| Posters, capitals only | **Phudu** (marks flat and low: lines may stand close), **Bungee** | Phudu's marks get thin below 60 px |
| To read, literary | **Newsreader**, **Crimson Pro**, Cormorant Garamond | Cormorant only large: its marks are hairlines |
| Values, code | **JetBrains Mono**, IBM Plex Mono, Geist Mono | |
| Script | Pinyon Script | formal; large only |

**Said to have Vietnamese by Google Fonts, not drawn by us:** Archivo, Bricolage Grotesque, Hanken Grotesk, Onest, Space Grotesk, Unbounded, Anybody, League Spartan · Anton, Oswald, League Gothic, Big Shoulders, Dela Gothic One, Protest Strike, Black Ops One · Playfair Display, Lora, Fraunces, Source Serif 4, Literata, EB Garamond, Roboto Slab, Rokkitt · Dancing Script, Charm, Mali, Patrick Hand, Playpen Sans, Lobster, Pacifico · Space Mono, VT323, Xanh Mono. **The file counts, not the name:** a web font saved as its "latin" part has none of these letters. Take the "vietnamese" part as well, or the whole family.

**Popular and without Vietnamese:** Poppins, DM Sans, Outfit, Jost, Rubik, Syne, Sora, Figtree, Urbanist, Albert Sans, Instrument Sans and Serif, Lato, Red Hat Display, Bebas Neue, Archivo Black, DM Serif Display, Abril Fatface, Bodoni Moda, Cinzel, Orbitron, Michroma, Caveat, Courier Prime, Special Elite, Lilita One, Luckiest Guy; on a Mac also Futura, Didot, Bodoni 72, Gill Sans, Optima, Trebuchet. They are fine for a name without marks, and then the rest of the film needs a partner.

| Instead of | For Vietnamese |
|---|---|
| Poppins, Outfit, Jost, Futura | Lexend Deca, Be Vietnam Pro, League Spartan |
| Bebas Neue | Barlow Condensed in a heavy weight, Anton, League Gothic |
| DM Sans, Figtree | Plus Jakarta Sans, Hanken Grotesk |
| Instrument Serif, DM Serif Display | Newsreader, Playfair Display |
| Syne, Michroma | Unbounded, Anybody in its wide setting |
| Caveat | Patrick Hand, Mali, Playpen Sans |
| Courier Prime, Special Elite | American Typewriter (Mac), IBM Plex Mono |

## 3. Setting

- **Space between lines.** Without marks 0.95 to 1.05. Vietnamese lower case 1.15 to 1.2; capitals with marks (`Ổ Ễ Ậ`) 1.25, in posters with Phudu 1.1. Below that a mark touches the line above.
- **Masks and boxes** that reveal a line need 0.3 of the letter size free above and 0.2 below. That is where hats get cut off.
- **Cropping on purpose:** cut through the body of a letter, never through a mark or so that another word remains (`dậy` is not `dạy`). Cut by at least a tenth of the letter, or it looks like a mistake. Mark it with `data-crop`, so that the check knows.
- **Spacing:** large and heavy -0.03 to -0.05 em, Vietnamese at most -0.03; small text 0; small capitals +0.04 to +0.08.
- **Numbers that change** need figures of one width (`font-variant-numeric: tabular-nums`).
- **Break lines** by phrase. Never inside a Vietnamese compound (`cà phê`, `thanh toán`); use a space that does not break. No last line with one short word.

## 4. Sizes, contrast and edges

Heights at 1080p. Other frames: in proportion to the short side.

| | Size | Contrast to its ground |
|---|---|---|
| The line of the scene | **90 to 160 px**; 72 and more when a voice says it too; 170 and more when it is the picture | 3 : 1 |
| Second line, labels to be read | 36 to 60 px | 4.5 : 1 |
| The smallest that must be read | 28 px; 40 px for a phone in a tall frame | 4.5 : 1 |
| Surroundings nobody has to read | any | may be faint |

Over a picture or a moving ground, measure at the lightest spot behind the words. Three sizes in one frame at the most.

**Keep 5 % of the frame free at every edge** for what has to be read: 96 px at the sides and 54 px above and below in 1920 × 1080. In a tall 1080 × 1920 frame the apps lay their own buttons over it: keep about 250 px at the top, 340 px at the bottom and 120 px at the right free of words and faces.

**Names on a title card:** role small, name two to three times as large, at least half of the small size between them; the same place on every card.
