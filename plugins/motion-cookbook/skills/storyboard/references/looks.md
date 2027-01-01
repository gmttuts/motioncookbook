# Looks: a stock of 170 to choose from

**Do not read all of this and take what comes to mind first: that is how every film ended up as cut paper, ink line or flat shapes.** Let the script propose, then look at the pictures:

```bash
node <skill>/scripts/storyboard.mjs looks launch --n 5 --brand "Name"     # kinds: launch software knowledge showreel logo brand advert title animation
#   --about "subject in a few words" (always)  --has photo,footage  --tone trust|play  --place vietnam  --means 2d|3d|mix  --made H,V  --not 30,31  --keep 17  --again 1
node <skill>/scripts/storyboard.mjs looks --page <folder>                 # all 170 as pictures, for the person: filter, click, copy the numbers
```

- `looks` takes them from different groups and as far apart as possible in colour and in how the frame is filled. `--means 2d|3d`, `--made H,V` (only what can be made without pictures or 3D), `--not 30,31` (seen already, or used in an earlier film for this brand), `--keep 17` (the person named it), `--again 2` (other proposals). Swap one when the brand gives a reason, and say the reason.
- **Look at the sample of each before you draw:** `assets/looks/<number>.jpg`. Its source, where there is one, is in `examples/looks/<number>-….html`: a working frame with the real means (halftone, dither, thread, lead, perforation, lens). Start from those means, never from its picture: the samples all tell one invented café, "Mai, 6:00". Numbers 30, 49 to 59, 123, 143, 145 and 146 to 160 come from `examples/looks/matter.py`. 65 and 67 need filmed people and have no sample.
- The person wants to choose alone, or says "show me more styles": make the page and give them the file.

**Two looks are two films, not one drawing in two coats.** Same scene, same words, same facts; but each look puts them on the frame in its own way. Between any two options on a sheet **at least four of these seven** must differ:

| | For example |
|---|---|
| 1 Where things stand | centred, cropped by the edge, a grid, a page, seen from above, filled to the corners |
| 2 What is largest | the words, one number, the object, a pattern, empty space |
| 3 How near | inside the surface, at arm's length, across the street, a map |
| 4 What it is made of | ink, light, thread, pixels, glass, photograph, real interface |
| 5 Where light comes from | none, one lamp, behind, the thing itself |
| 6 The letters | face, size, and what they do: stand, run, are cut, are the picture |
| 7 The ground | white, black, one loud colour, a photograph, a surface |

On one sheet at most **one** of 15, 30, 31, 39, 46 (the ones that come to mind first), and nothing twice from one group unless the person asked for that group. If the person has already named a direction, stay in it and let light, matter and distance differ. At least one is what the brand already does, one is calmer, one is bolder than they expect. Mixing two is allowed; three is not.

Kinds: **L** launch · **S** software explainer · **K** knowledge · **R** showreel · **G** logo · **B** brand · **A** advert · **T** title.
Made with: **H** HTML frames · **V** vector layers · **P** needs pictures · **F** needs footage · **3** needs 3D (three.js or Blender) · **I** drawing, by a person or an image service. When a look needs something that is not there, say so on the sheet (`"needs"`). 2D, 3D or mixed was chosen at the sketch (`means.md`): for 2D leave out the looks marked only **3**.
**One look from the story itself.** Before you settle, ask which object, paper or place of this story could be the frame: for a market app the face of the scale, for a cinema the seat plan, for a clinic the appointment card. It belongs to this brand alone and often wins. Use the nearest number of the stock for its means.

Letters: free faces as a place to begin. **A face with ° has no Vietnamese letters** (`ơ ư ạ ế` …): for a Vietnamese film take its partner from `references/type.md`, which also says how to choose and pair. Others: set `ớ ữ ặ Đ ễ` first; a letter that falls back to another face ruins the look (the script names such letters). The example sources ask for faces by name; where one is not installed, put the file beside the frame with `@font-face`.

## 1. The product, real

| # | Look | How it is built | For | Made with |
|---|---|---|---|---|
| 1 | **Real and very near** · Thật và rất gần | Product colours on light grey; fields and buttons 3 to 4 times their size, cut by the edge; black cards with one white line between | L S A | H |
| 2 | **Dark room, light edges** · Phòng tối, ánh viền | Near-black; screens lean 15 to 30°, one line in focus, rim light, fall-off; quiet 60 to 110 px words | L S G T | H |
| 3 | **Soft light** · Ánh sáng mềm | Off-white with two pale colours in the corners; white cards with a coloured glow while they work | L S | H |
| 4 | **Product on a photograph** · Sản phẩm trên ảnh | One large picture a scene, the window on top, cut by the edge; words on calm parts of the picture | L S B A | H P |
| 5 | **Warm paper** · Giấy ấm | Cream ground, faint grid or fibre, dark brown ink, serif for the thought and sans for the screen | L S K B | H |
| 6 | **One colour per chapter** · Mỗi chương một màu | Saturated ground per feature, its pictures in the same hue, white cards | L B A R | H |
| 7 | **Working table** · Bàn làm việc | An endless canvas seen from above: screens, notes, cursors with names; the camera travels | L S K | H |
| 8 | **Terminal** · Cửa sổ lệnh | One command window on a calm ground, mono 40 to 60 px, one colour for success, results rise out of it | L S T | H |
| 9 | **The answer beside the question** · Hỏi và đáp | Two halves that stay; left asks, right makes; only the right changes | L S K | H |
| 10 | **Phone as stage** · Điện thoại là sân khấu | A phone, 85 % of the height or cropped to its lower half; the world behind changes with the app | L S A | H P |
| 11 | **Glass and depth** · Kính và chiều sâu | Layers of frosted panels over a slow picture, 40 px blur, thin light edges, white type | L A | H P |
| 12 | **Exploded layers** · Tách lớp | One screen comes apart into planes in space, each named once | L S | H 3 |
| 13 | **Data wall** · Tường số liệu | Dark dashboard filling the frame, mono numbers, one orange or green, then one number alone | L S K | H |

## 2. Type leads

| # | Look | How it is built | For | Made with |
|---|---|---|---|---|
| 14 | **Letters as the picture** · Chữ là hình | Two or three words, 30 % of the height each, tight, on one flat colour | L B A R T | H V |
| 15 | **One quiet line** · Một dòng yên lặng | Black or paper, one sentence 60 to 110 px, everything else gone | L B T | H V |
| 16 | **Editorial** · Trang tạp chí | Serif headline, narrow column, one picture in a clean rectangle, much white | L K B | H P |
| 17 | **Swiss grid** · Lưới Thụy Sĩ | Strict columns, one grotesque in two sizes, black, white and one red; shapes align to the letters | K R B A | H V |
| 18 | **Marker on words** · Bút dạ trên chữ | Plain large sentence; highlight, circle, strike-out and arrow drawn by hand in one colour | L S K A | V H |
| 19 | **Pixel letters** · Chữ điểm ảnh | Chunky pixel type, one loud colour with black, hard steps instead of eases | L R G T | V H |
| 20 | **Every beat another face** · Mỗi nhịp một kiểu chữ | One word per beat, each its own typeface and ground, held together by two colours | R B T A | V H |
| 21 | **Repeated word** · Chữ lặp | The word stacked six to ten times, one line filled, an object passing between them | B A R T | H V |
| 22 | **Words in the room** · Chữ trong không gian | Type stands in a photograph or set, with its perspective, light and shadow; things pass in front | L B A T | P F 3 |
| 23 | **Condensed and loud** · Chữ hẹp, lớn | Condensed capitals from edge to edge, halftone or cut-outs behind, three inks | A R B T | H V P |
| 24 | **Type on a path** · Chữ chạy theo đường | One line of text becomes road, river, orbit; its shape is the story | B T K R | V |

## 3. Print and hand

| # | Look | How it is built | For | Made with |
|---|---|---|---|---|
| 25 | **Cut-out collage** · Cắt dán ảnh | Black-and-white photographs cut out, one or two flat colours, dotted paper, soft shadow | K T B A | P H |
| 26 | **Engraving** · Tranh khắc | Old engravings and coins, aged paper, one dark red; pieces move like flat puppets | K T | P H |
| 27 | **Desk of evidence** · Bàn đầy bằng chứng | Seen from above: prints, clippings, pen, magnifier; yellow strips as labels; the camera pushes in | K T S | P H |
| 28 | **Newsprint and halftone** · Báo in, chấm tram | Newspaper columns, raster dots, giant figures, black with one ink | K L A T | H P |
| 29 | **Risograph** · In riso | Two or three spot inks that overlap and misregister, grain, simple shapes | K B R A | V H |
| 30 | **Cut paper world** · Thế giới giấy cắt | Layers of coloured paper with depth and small shadows; stage sets slide in | K A T B | V I |
| 31 | **Ink and one colour** · Mực và một màu | Rough black drawing on white, one flat colour that means something | K T A | I V |
| 32 | **Blueprint** · Bản vẽ kỹ thuật | Thin even lines, measures, small mono labels; the real thing appears inside the lines | K S B G L | V H |
| 33 | **Paper form** · Giấy tờ, biểu mẫu | A receipt, ticket, index card or book page, macro, with real print on it | L K S B T A | H |
| 34 | **Chalk or marker board** · Bảng viết tay | One hand, one board, things are wiped and corrected | K S | I V |
| 35 | **Sticker kit** · Bộ nhãn dán | Thick black outline, four loud colours, tape and badges; boxes act out the process | S K R | V |
| 36 | **Painted world** · Thế giới tranh vẽ | One painter's palette and brush through all landscapes | A T B | I |
| 37 | **Woodcut, two tones** · Khắc gỗ hai màu | Black shapes and one colour, light and shadow change places | T A G | V I |

## 4. Shape and system

| # | Look | How it is built | For | Made with |
|---|---|---|---|---|
| 38 | **One family of shapes** · Một bộ hình khối | Circle, bar, arch taken from the mark; all scenes are built from them | B G R K | V |
| 39 | **Three flat colours** · Ba màu phẳng | No line, no gradient; scenes turn by shape becoming ground | K B A G | V |
| 40 | **Silhouette** · Bóng hình | One outline (bottle, hand, door) is mountain, tower, road in turn | A B G T | V |
| 41 | **Op pattern** · Hoa văn thị giác | Stripes, checks, moiré in two or three colours, turning into letters | G B T R | V H |
| 42 | **Tiles** · Ô gạch | The frame is a grid; tiles turn, fill, become picture or map | B G K L | V H |
| 43 | **Dots that gather** · Chấm tụ lại | A field of points with a meaning each; it becomes figure, map, count | K S L G | V H |
| 44 | **One line draws all** · Một nét vẽ hết | A single stroke travels through all scenes and writes the name | B G T A | V |
| 45 | **Editing handles** · Khung chọn và tay nắm | Selection frames, anchor points and guides become the graphic language | B L R G | V H |
| 46 | **Soft blur shapes** · Khối mờ mịn | Two or three grainy, out-of-focus shapes, small sharp type above | B L K G | H |
| 47 | **Orbits** · Quỹ đạo | Rings, small bodies, one thing in the middle; time and relation shown as distance | K S L T | V H |
| 48 | **Wire and signal** · Dây và tín hiệu | Dark ground, thin lines, a light that runs through and starts things | S L T A | V H |

**The trap of this group:** circles, halves, quarters and squares in many small tiles of many colours are bought-in pattern, and everybody has seen it. Keep **one** shape, give it two to four things it can do, two colours to a tile, tiles at least a seventh of the frame wide, and let something happen that only this brand's shape could do.

## 5. Matter and space

| # | Look | How it is built | For | Made with |
|---|---|---|---|---|
| 49 | **Studio object** · Vật thể trong phòng chụp | One thing, seamless ground, one large soft light; turns or comes apart | L A G B | 3 P |
| 50 | **Macro surface** · Bề mặt cận cảnh | So near that metal, fabric or glass becomes a landscape; light travels over it; the whole only at the end | G A L T | 3 P F |
| 51 | **Miniature room** · Căn phòng thu nhỏ | A cut-open set on a plain ground; it folds and changes into the next place | A L K | 3 |
| 52 | **Isometric town** · Thành phố nhìn nghiêng | Fixed angle, few colours, small things that work | S K L | 3 V |
| 53 | **Clay and felt** · Đất nặn, vải nỉ | Handmade figures, finger marks, 12 frames a second | A K B | 3 I F |
| 54 | **Soft toy matter** · Chất liệu mềm bóng | Rounded, glossy or matt shapes that press and bounce, one scale of hues | L A G R | 3 |
| 55 | **Woven, knitted** · Dệt, đan | Threads tighten into picture or mark | G B A | 3 V |
| 56 | **Light in the dark** · Ánh sáng trong bóng tối | Shards, beams, neon, embers on black, or a photograph lit again (`relight`, in `visual.md`); the shape is only seen where the light is | G T A L | 3 H P |
| 57 | **Fluid and particles** · Chất lỏng và hạt | One substance that gathers into the thing; short, once | G R A K | 3 H |
| 58 | **Field of blocks** · Cánh đồng khối | Hundreds of equal blocks, a few light up and act | L S K T | 3 H |
| 59 | **Scientific model** · Mô hình khoa học | Glossy molecules, organs, machines in deep blue; cut open, named with thin lines | K L | 3 |

## 6. Time, places, people

| # | Look | How it is built | For | Made with |
|---|---|---|---|---|
| 60 | **Old computer** · Máy tính đời cũ | Pixel windows, teal desktop, dialogue boxes as jokes about the problem | L A T | H V |
| 61 | **Tube screen** · Màn hình đèn hình | Scan lines, bloom, a stack of old monitors | T L R | H P |
| 62 | **Archive** · Phim tư liệu | Old footage or photographs in one grade, one sentence spread over the cuts | B T K L | F P |
| 63 | **Duotone world** · Thế giới hai tông | All pictures in the same two tones, night and lamp, light that moves (`relight`, in `visual.md`); letters as light or worn into the wall | T B A | P H |
| 64 | **One world, one hour of day** · Một thế giới, một thời khắc | Landscape at dusk or under snow; one bright trace crosses it | A T B L | 3 P F |
| 65 | **Placed words, real person** · Chữ quanh người thật | A person speaks in a quiet set, words stand around the head | B L K | F |
| 66 | **Windows of pictures** · Những ô ảnh | Black ground, rounded pictures come and go like thoughts, small subtitle | B T R | P F |
| 67 | **Everyday scene** · Cảnh đời thường | A kitchen, a train, a desk; the product is used, nobody presents it | A L B | F P |
| 68 | **Work fills the frame** · Tác phẩm tràn khung | Only the work, edge to edge; one strict label system; name at both ends | R | F P |
| 69 | **Poster row** · Dãy áp phích | Each chapter is a poster standing in space, with its one big word | A T L R | H P |
| 70 | **Game world** · Thế giới trò chơi | Side-scrolling pixel or low-poly stage, one small figure walks through the features | L S T K | V 3 |









## 7. Times and movements

Each belongs to its years. Take its way of building a frame, not a famous work of it, and give the brand a reason to be there.

| # | Look | How it is built | For | Made with | Letters |
|---|---|---|---|---|---|
| 71 | **Workshop geometry** · Bauhaus | Circle, bar and triangle in red, blue, yellow on warm white; type set at 90°; one diagonal carries the eye | B K T G | V H | geometric sans, lower case (Lexend Deca) |
| 72 | **Red wedge** · Chéo đỏ đen | One steep diagonal, photo in black dots, two inks on raw paper, capitals marching along the slope | A R B T | H P | heavy condensed capitals (Anton, Oswald) |
| 73 | **Gold fan** · Art Deco | Strict mirror symmetry, fans and steps in thin gold on black or bottle green, tall thin capitals | T G A L | V | tall fine capitals (Poiret One°, Limelight°) |
| 74 | **Whiplash line** · Art Nouveau | One long plant line frames the page and becomes the steam; muted olive, rose, ochre; lettering grows from the frame | B A T K | V I | soft display serif (Luminari, Federo°) |
| 75 | **Atomic fifties** · Thập niên 1950 | Kidney shapes, starbursts, fills that miss their outlines, teal, mustard and coral on cream | A B T K | V | loose script with a plain sans (Lobster, Montserrat) |
| 76 | **Record sleeve** · Bìa đĩa nhạc | One dark photo in a single tone, a huge word cut by the edge, small text in one strict row, much air | B T R L | H P | tight heavy grotesque (Archivo, Inter Tight) |
| 77 | **Melting letters** · Thập niên 1960 ảo giác | Letters swell until they fill a shape; two colours that fight (red on green, orange on violet); rings outside | T A R B | V | fat flowing lettering, drawn (Shrikhand as base) |
| 78 | **Running stripes** · Sọc thập niên 1970 | Four warm stripes run in from the edge, turn in round corners and end as the thing; brown, orange, cream | A L B T R | V | round heavy lower case (Baloo 2, Rubik°) |
| 79 | **Eighties playroom** · Memphis | Laminate patterns, squiggles and steps in mint, pink and black; nothing lines up, and it is exact | B R A L | V | wide plain sans (Syne°, Unbounded) |
| 80 | **Airbrushed dusk** · Chrome 1980 | Chrome letters with a horizon inside them, grid floor, one star glint, magenta to navy sky | L T R A | H V | wide bold italic (Saira, Michroma°) |
| 81 | **Photocopied and torn** · Photocopy, xé dán | Black toner at too much contrast, torn strips, tape, one fluorescent ink, letters of mixed size | R A T B | H P | typewriter and cut letters (Special Elite°, Anton) |
| 82 | **Acid flyer** · Tờ rơi nhạc acid | Warped checkerboard, liquid metal signs, acid green on black, type bent like a lens | R T A G | H V | wide extended sans (Unbounded, Syne°) |
| 83 | **Silver bubble** · Y2K | Pale silver-blue, soft plastic capsules, thin technical lines and small crosses, lens reflections | L B R G | H 3 | rounded wide techno (Orbitron°, Michroma°) |
| 84 | **Glossy sky** · Thời Aero 2000 | Clear sky, grass, water drops, glass buttons with a bright upper half; optimistic and very clean | L A S K | H | humanist sans (Open Sans, Nunito Sans) |
| 85 | **Cut-out encyclopaedia** · Sách tri thức thập niên 1990 | Photographs cut out on white with a soft shadow, large serif head, thin pointers and short captions all around | K S L B | H P | book serif with small sans (Newsreader, Source Sans 3) |
| 86 | **Raw boxes** · Khối thô | Thick black borders, hard shadows without blur, loud flat fills, default-looking type very large | L S R B | H | plain grotesque, heavy (Space Grotesk, Archivo) |

## 8. Printed things

Everyday print that people can read without learning. The format itself tells part of the story: a ticket is checked, a stamp is torn off, a puzzle is solved.

| # | Look | How it is built | For | Made with | Letters |
|---|---|---|---|---|---|
| 87 | **Matchbox label** · Nhãn hộp diêm | One emblem in a double frame, two or three inks that do not quite meet, tiny capitals all the way round | B G A T | V | small wood-type capitals (Bungee, Rye°) |
| 88 | **Sheet of stamps** · Tờ tem | Perforated edges, one engraved-looking picture, denominations; the sheet repeats and one stamp tears away | B K T L | H V | small fine serif and figures (Cormorant, Barlow) |
| 89 | **Security print** · Hoa văn tiền giấy | Woven fine-line rosettes in two pale inks, numbers in the corners, micro text; the picture is made of lines | L K T G | V H | engraved capitals (Cinzel°) |
| 90 | **Assembly sheet** · Tờ hướng dẫn lắp ráp | Even black outlines on white, step numbers, arrows, a small figure without words; one part in colour | S K L | V | plain bold numbers (Inter, Lexend Deca) |
| 91 | **Comic page** · Trang truyện tranh | Panels of uneven size, black outlines, dots in the shadows, one sound word that breaks the frame | A K T L | V I | comic capitals (Bangers) |
| 92 | **Speed and screentone** · Manga trắng đen | Black and white only, lines racing to one point, grey from dots, a close eye or hand, vertical type | A T L K | V I | brush capitals, vertical (Phudu, Bangers) |
| 93 | **Field-guide plate** · Bảng vẽ khoa học | Ink line with pale washes on cream, figure numbers in italics, every part shown from root to fruit | K B A T | V I | old-style italic (EB Garamond, Cormorant) |
| 94 | **Card with two halves** · Lá bài | Ornate frame, a figure mirrored top to bottom, numeral and name; cards flip, fan and answer each other | T B G A | V | engraved capitals with a numeral (Cinzel°, Cormorant) |
| 95 | **Colour chips** · Thẻ màu | White-footed swatches with a name and a code; the chips are the message, and the story is which one is taken | B L S A | H | small neutral grotesque (Inter, Helvetica-like) |
| 96 | **Market leaflet** · Tờ rơi siêu thị | Yellow, red and cut-out goods packed edge to edge, star bursts with huge prices; loud on purpose | A L | H P | fat condensed italics (Anton, Kanit) |
| 97 | **Stencil and spray** · Khuôn sơn xịt | Letters with bridges, mist at the edges, runs and overspray on concrete or plywood | A T R G | H P | stencil capitals (Saira Stencil One) |
| 98 | **Rubber stamps** · Con dấu | Round and square stamps in one or two inks, uneven pressure, turned a little; each scene is another stamp on the same paper | K S L T | V H | typewriter and capitals (Courier Prime°, Barlow Condensed) |
| 99 | **Written as music** · Bản nhạc | Staves run through the frame; notes become the things; rhythm of the film can be read before it is heard | B T G K | V | engraved italic (Cormorant, Bodoni) |
| 100 | **Puzzle page** · Trang câu đố | Crossword, word search or maze in which the message is found; the viewer solves it a second before the film does | K L A T | H V | newspaper sans and hand-written answers (Caveat°) |

## 9. Crafts of a place

Only when the brand, the subject or the people come from there, or know the craft; otherwise it is costume. Name the craft to the person, draw new motifs, leave sacred signs and living makers' works alone.

| # | Look | How it is built | For | Made with | Letters |
|---|---|---|---|---|---|
| 101 | **Village woodblock** · Tranh khắc gỗ dân gian | One block for each colour, black line last, shell-white glitter in the paper, warm flat red, yellow, green; figures fill the sheet | A K B T | V I | sturdy serif or hand-cut capitals |
| 102 | **Lacquer** · Sơn mài | Deep black-brown and cinnabar, gold leaf that is rubbed through, eggshell for white; slow light over a polished face | T B G A | V 3 | slim serif in gold (Cormorant, Cinzel°) |
| 103 | **Cement floor tiles** · Gạch bông | Four-colour tile, turned four ways until a carpet appears; the message is one tile that is different | B G L A | V H | slab or plain capitals on a plain tile (Josefin Slab°) |
| 104 | **Hand-painted shop sign** · Biển hiệu vẽ tay | Enamel paint, letters with a drop shade and a highlight, scrolls at the corners, a picture of the goods, sun-faded | A L B T | V I | lettered script and block with shade (Lobster, Sigmar) |
| 105 | **Painted public poster** · Áp phích màu bột | Flat gouache planes, two or three skin and sky tones, low viewpoint, strong diagonal light, short capitals at the foot | A T K B | I V | plain heavy capitals (Be Vietnam Pro, Phudu) |
| 106 | **Shadow theatre** · Rối bóng | Cut black figures with pierced ornaments behind a lit cloth; rods stay visible; warm light falls off to the sides | K T A B | V I | few words, or a light serif |
| 107 | **Ink wash** · Thủy mặc | Most of the sheet is empty; three strengths of black ink, soft wet edges, one red seal; the camera drifts sideways | T B A K | I V | brush script, small, upright |
| 108 | **Floating-world print** · Tranh khắc gỗ sóng nước | Prussian blue faded by hand into paper, even dark outline, big foreground cut by the edge, small far mountain | A T B K | V I | vertical title strip (any sturdy serif) |
| 109 | **Star lattice** · Hoa văn sao hình học | One star and its neighbours from straight lines crossing; gold line on turquoise and ink blue; grows from the middle | B G T K | V | fine humanist capitals (Cinzel°) |
| 110 | **Cut tissue bunting** · Cờ giấy cắt | Rows of bright tissue sheets with pierced pictures on strings against the sky; they flap one after another | A B T K | V | rounded cut-out capitals |
| 111 | **Wax and indigo** · Chàm và sáp ong | White line left by wax on deep blue cloth, fine cracks, bands of small signs; repeats like a textile | B T A K | V I | letters as a woven band, few words |
| 112 | **Blue on white glaze** · Gốm men lam | Cobalt brush on glazed white, strong and pale in one stroke, rim bands, much white; light slides over the curve | B A T K | V 3 | fine serif, cobalt |
| 113 | **Cross-stitch** · Thêu chữ thập | Everything from small crosses on visible cloth; thread has a shine; letters and pictures count stitches | B A K G | V 3 | letters drawn on the grid |
| 114 | **Stained glass** · Kính màu | Dark lead lines, glass that glows unevenly, light falls through and lies in colour on the floor | T B G A | V | uncial or condensed capitals, in lead |
| 115 | **Small stones** · Khảm đá | Little stones set along the contour, never in straight rows; grout visible; figures turn by changing stones | T G K B | V H | capitals set in stone |
| 116 | **Folded paper** · Giấy gấp | One sheet, flat planes that differ only in light, sharp creases; things change by folding, never by morphing | B G K L | V 3 | thin geometric sans, or letters folded from a strip |

## 10. Signals and instruments

| # | Look | How it is built | For | Made with | Letters |
|---|---|---|---|---|---|
| 117 | **Split-flap board** · Bảng lật sân ga | Rows of letters that fall into place; white and one yellow on black; sound and message arrive together | L T A K | H V | condensed grotesque capitals (Barlow Condensed) |
| 118 | **Lamp matrix** · Bảng đèn LED | Round lamps in a grid, two or three strengths of one or two colours, words run through; the unlit lamps stay visible | L A T K | H V | 5 × 7 dot letters |
| 119 | **One bit** · Đen trắng một bit | Only black and white pixels; greys from dither patterns; windows, cursors and pictures share the same grain | L T R K | H | pixel face (VT323, Pixelify Sans°) |
| 120 | **Picture of characters** · Ảnh bằng ký tự | A moving picture made of letters and signs; density gives light; the words of the film are hidden in it | L T R K | H | monospaced (JetBrains Mono, Space Mono) |
| 121 | **Vector scope** · Màn hình vẽ nét | Glowing green or white lines drawn by a beam, dots where it turns, a trail; objects only as wires | L T G K | V H | single-line letters |
| 122 | **Heat camera** · Ảnh nhiệt | False colours from violet to white by temperature; measuring cross and scale; shows what the eye cannot | K S A L | H P | narrow technical sans (Barlow Condensed) |
| 123 | **X-ray** · Ảnh X-quang | See-through greys on blue-black, edges brighter than middles, the inside is the story; a lamp-box frame | K S A L | 3 H | small technical sans |
| 124 | **Home tape** · Băng quay gia đình | Soft picture, colours that bleed to the side, date in the corner, tracking noise at the foot; memories and jokes | T A B L | H F | on-screen device letters (VT323) |
| 125 | **Weather map** · Bản đồ thời tiết | Fronts, pressure lines, symbols and a moving band over a calm map; an everyday format says something else | K A L T | V H | broadcast sans, heavy figures |
| 126 | **Contour map** · Đường đồng mức | Height lines on paper tint, one marked route, grid letters at the edge; the message is a place or a climb | K T L B | V H | small humanist italic, spaced capitals |
| 127 | **Line map** · Sơ đồ tuyến | Thick lines at 45 and 90 degrees, white stations, one line lights up; steps of a service as a journey | S L K | V | clear signage sans (Inter, Be Vietnam Pro) |
| 128 | **Star chart** · Bản đồ sao | Night blue, fine rings and degrees, dots joined into a figure that does not exist yet; quiet wonder | T K B L | V H | small engraved capitals, italics for names |
| 129 | **Instrument panel** · Bảng đồng hồ | Dials, needles and lamps on a dark panel, or one dial as large as the frame; change is a needle that moves | L A K S | V H 3 | technical capitals (Saira, Barlow) |
| 130 | **Broken signal** · Tín hiệu vỡ | The picture tears in blocks, colours split, rows slip; one clean word holds still in the middle; for a fault or a change | T L A R | H P | one heavy neutral sans |

## 11. Screens, seen another way

For software when groups 1 and 2 have been seen too often.

| # | Look | How it is built | For | Made with | Letters |
|---|---|---|---|---|---|
| 131 | **Box of cells** · Hộp ô bento | One large cell and four to six small ones with round corners, each a live detail; the camera goes into one | L S B | H P | neutral sans with tight figures (Inter, Geist) |
| 132 | **Boxes and cables** · Khối và dây nối | Nodes joined by soft cables on a dotted canvas; something travels along a cable and comes out changed | S L K | H V | small neutral sans, mono for values |
| 133 | **Picture in a spreadsheet** · Ảnh trong bảng tính | Cells are pixels: a dull sheet zooms out and is a picture; numbers and colours carry each other | S L K A | H | system sans at cell size |
| 134 | **Only messages** · Chỉ có tin nhắn | The whole story is a conversation, very large; pauses, typing dots, a picture sent; no interface around it | A L S T | H | rounded system sans, 80 px and more |
| 135 | **Through a lens** · Qua thấu kính | A clear drop or disc glides over the picture and bends and enlarges what is under it; rim light, no blur around | L S B G | H 3 | neutral sans seen large through the glass |
| 136 | **One day as a band** · Một ngày thành dải | Time runs left to right as light: night, dawn, noon; events sit on it; the camera rides along | K S L A | H V | light neutral sans, large figures |

## 12. Photography and light

One picture is enough for most of these, because the treatment does the work.

| # | Look | How it is built | For | Made with | Letters |
|---|---|---|---|---|---|
| 137 | **Contact sheet** · Bản in thử phim | Strips of small frames with edge numbers, red grease-pencil marks; the chosen frame grows | R T B A | P H | film-edge letters, hand marks |
| 138 | **Light trails** · Vệt sáng phơi lâu | Long exposure: lamps drawn into lines in the dark; letters or a route written with light; the place stays sharp | T A B L | V P 3 | words written as one light line |
| 139 | **Sun print** · In nắng cyanotype | White shapes on Prussian blue, brushed edges, leaves and lace laid on paper; soft where they were not flat | B K T A | P V | script or small serif in white |
| 140 | **Two coloured lamps** · Hai đèn màu | One object, hard light in two opposite colours from two sides, black between; colour changes on the beat | A R L T | P 3 H | wide or condensed heavy sans |
| 141 | **Double exposure** · Hai lần phơi | A second picture lives inside a silhouette; place inside person, morning inside cup; soft, few words | T B A K | P F | light serif |
| 142 | **Instant prints** · Ảnh lấy liền | White-framed square prints with handwriting, slightly faded, laid on top of each other; pictures develop | A B T R | P H | handwriting (Caveat°, Patrick Hand) |
| 143 | **On the scanner** · Đặt lên máy quét | Real things pressed on glass: even light from below, black behind, sharp near and dark further; dust stays | B A T K | P | tiny mono label, or hand tags |
| 144 | **Laid out in order** · Bày đồ ngay ngắn | Seen straight down, every part parallel with equal gaps on one colour; things arrive one by one and then act | K L A S | P 3 V | small caps or none |
| 145 | **City out of focus** · Đèn phố nhòe | One sharp thing near, behind it lamps melted into discs of colour; rain on the glass if it helps | T A L B | P F H | thin to medium sans, or neon-like script |

## 13. More matter

All need a small 3D scene: `examples/looks/matter.py` draws every one of them in Blender in 5 to 15 seconds a still (cups, letters, light, materials: change and reuse).

| # | Look | How it is built | For | Made with | Letters |
|---|---|---|---|---|---|
| 146 | **Liquid chrome** · Chrome lỏng | Swollen metal letters or mark that mirror a made-up studio: a bright sky band, a black horizon, one cold and one warm light | L G R T | 3 | very heavy, rounded at the corners |
| 147 | **Foil balloon** · Bóng bay giấy bạc | Numbers or letters full of air, tight skin, small creases at the seams, one strong hue on a paler one of the same | A L B R | 3 | round, fat |
| 148 | **Ice and cold glass** · Băng và kính lạnh | Clear letters with cracks and bubbles, light from behind, splinters on a wet floor; it melts, breaks or freezes over | A L G T | 3 | wide heavy sans |
| 149 | **Neon sign** · Biển đèn neon | Bent glass tubes on brick or a dark wall, a hot core with coloured glow, holders and cable; it flickers on | A T B R | 3 V | single-line rounded letters |
| 150 | **Blind emboss** · Dập nổi trên giấy | White on white: only pressed paper and one low lamp; shadows write the word | B G T | 3 | strong simple capitals, small line in spaced capitals |
| 151 | **Cast concrete** · Bê tông đúc | Letters as buildings, rough surface, hard sun, shadows longer than the letters | B T L G | 3 | heavy geometric or slab |
| 152 | **Painted wooden blocks** · Khối gỗ sơn | Cubes, cones and discs in four toy colours, soft daylight; the story is stacking, pushing and balance | A K B L | 3 | plain rounded sans on the faces |
| 153 | **Pearl and soap film** · Ánh ngọc trai | Pale swollen forms whose colour runs from rose to blue with the angle; dark violet ground, three coloured lights | L G A R | 3 | very heavy, rounded |
| 154 | **Long fur** · Lông xù | Letters or mark covered in long soft hair that follows every move; saturated on a warm flat ground | A R G B | 3 | very heavy, simple outline |
| 155 | **Raked sand** · Cát cào vân | Lines drawn in sand around one dark object, low sun; slow, calm, the line goes on writing | B A T K | 3 | almost no type |
| 156 | **Voxels** · Khối lập phương nhỏ | Everything from equal little cubes, fixed slanted view, a small world on a plate that builds itself | L S K A | 3 V | pixel face |
| 157 | **Low polygon** · Đa giác thô | Few flat-shaded faces, no texture, simple daylight; early game look, charming and quick to draw | L T K A | 3 | plain sans or pixel face |
| 158 | **Coloured panes** · Tấm kính màu | Upright transparent plates that overlap and mix their colours; one carries the word; the camera passes between them | L B S G | 3 V | medium neutral sans |
| 159 | **Made of the thing itself** · Xếp bằng chính món đồ | The word or picture is laid with the product: beans, screws, flowers, tickets; some roll away | A B K T | 3 P F | heavy, simple letters |
| 160 | **Bent wire** · Dây thép uốn | One wire drawn through the air and its shadow on the wall; from one angle only it is the picture | G B T A | 3 V | single-line letters |

## 14. Letters again

| # | Look | How it is built | For | Made with | Letters |
|---|---|---|---|---|---|
| 161 | **Elastic letters** · Chữ co giãn | Letters change width or height to fill the frame exactly; one grows while its neighbours give way | R B A L | H V | a family with many widths (Big Shoulders, Archivo) |
| 162 | **Picture inside letters** · Ảnh trong chữ | The film plays only inside giant letters; then the camera goes through them into the full picture | L B A T R | H P F | the heaviest face you have, tight |
| 163 | **Cut-out letters** · Chữ cắt từ báo | Every letter from another paper, colour and face, glued unevenly; funny, rude or threatening, seldom neutral | A T R B | H P | mix of five or more faces |
| 164 | **One brush stroke** · Một nét bút lớn | The word is written once, as tall as the frame, with dry ends and drops; nothing else happens | T B A G | I V | real hand lettering; never a brush font at this size |
| 165 | **Sliced letters** · Chữ bị cắt lớp | Big letters cut in bands that slide against each other and come back; the gap tells the story | R L B T | H V | heavy grotesque, one colour |
| 166 | **Typed page** · Trang đánh máy | Uneven black letters on real paper, corrections with x, hole punches, pencil notes; slow, literary, secret | T K B A | H P | typewriter (Cousine, Special Elite°) |
| 167 | **Letters with weight** · Chữ có trọng lượng | Letters fall, bounce and lie in a heap at the foot; what is left standing can be read | A R L B | H 3 V | round or very heavy faces |
| 168 | **Echo in depth** · Tiếng vọng của chữ | The same word again and again behind itself, smaller or shifted, so that it makes a tunnel, a stair or a trail | R T L B | V H | bold outline or solid, one face |
| 169 | **Words in the shape** · Chữ xếp thành hình | Running text takes the outline of the thing it speaks about; reads far away as picture, near as sentence | K B T A | V H | even text face, one size |
| 170 | **One number** · Một con số | A single figure larger than the frame; its unit small beside it; everything the film says hangs on it | K L A S B | H V | condensed or very heavy figures (Anton, Big Shoulders) |

## Choosing well

- **What the brand has decides more than taste:** good photographs → 4, 16, 25, 66, 76, 140, 141; one photograph → 72, 119, 120, 122, 139; good product → 1, 2, 7, 131, 132; strong mark → 38, 40, 44, 45, 109, 146, 154; only words → 14, 15, 17, 161 to 170; nothing → 14, 29, 33, 39, 71, 87, 90, 95, 117, 127.
- **Who must believe it:** money, health, work tools → 1, 2, 3, 5, 16, 127, 131. Drawn and handmade looks (30, 31, 35, 36, 53, 79, 91, 152) make a tool look like a toy: only when that is wanted.
- **What it costs:** H and V are the quickest and sharpest. 3, F and I need time, machines or money; say how much more.
- **A quotation needs a reason.** Times, printed things and crafts bring a meaning with them: a red wedge speaks of politics, a tarot card of fate, a banknote of value. Say that meaning in "why".
- **Tell them what each look does badly.** One line on the sheet is enough.
- Take the numbers for type, colour and depth from `visual.md`. A look is not finished because its name fits: hold it against the list at the end of that page.
