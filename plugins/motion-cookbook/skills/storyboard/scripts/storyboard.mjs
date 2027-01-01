#!/usr/bin/env node
// node storyboard.mjs <command> <board.json>
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { load, fail, pad } from './core.mjs';
const HELP = `node storyboard.mjs <command> <file>
  styles  styles.json   page with 3, 5, 10 or more options to choose from: sketches with every scene, or looks
  looks   [kind] --n 5 --brand "Name"   proposes looks that are far apart (always add --about "the subject"); --page <folder> shows all 170 as pictures
  take    styles.json <n>  the chosen sketch becomes board.json, all scenes of it
  check   board.json    times, spoken lines, readability, missing pictures
  draw    board.json    check, then out/board-<stage>-round-<n>.html and .png and out/frames/*.svg
  round   board.json    keep this round in rounds/ and start the next one
  mark <logo> [vi]      reads a logo: colours, pieces, grounds, what to ask for; writes MARK.md
  material <folder>     the brand's pictures on one sheet, with what each is good for
  machine               what this computer can draw: 2D, 3D in the browser, Blender
  services              image services: which have a key, which need only a sign-in
  pictures pictures.json  plan (prices) | make --said "…" | prompts | add <id> <file> --from "…" | use <id> <version>
  claude  <file>        styles.json, looks.json or board.json as an editable canvas on claude.ai; --back <files> brings edits home
  figma | ae | ai   styles.json <n> or looks.json <n>   copy the chosen sketch or look; several numbers or "all" are fine
                        HTML frames become live layers; --flat keeps each as one picture; svg writes the same layers as files
  figma | ae | ai | svg | hyperframes | remotion | plan   board.json    hand over an approved board`;
const [cmd, file, ...rest] = process.argv.slice(2);
if ([cmd, file].some(x => x === '--help' || x === '-h')) { console.log(HELP); process.exit(0); }
if (cmd === 'looks') { (await import('./looks.mjs')).run(process.argv.slice(3)); process.exit(0); }
if (cmd === 'services') { (await import('./pictures.mjs')).services(); process.exit(0); }
if (cmd === 'machine') { await (await import('./machine.mjs')).machine(); process.exit(0); }
if (!cmd || !file) { console.log(HELP); process.exit(cmd ? 1 : 0); }
if (cmd === 'mark') { await (await import('./mark.mjs')).mark(file, rest[0]); process.exit(0); }
if (cmd === 'material') { await (await import('./material.mjs')).run(file); process.exit(0); }
if (cmd === 'pictures') { await (await import('./pictures.mjs')).run(file, rest); process.exit(0); }
const b = load(file), show = p => path.relative(process.cwd(), p) || p;
const picture = async html => { const { shoot } = await import('./shoot.mjs'), png = html.replace(/html$/, 'png'); try { const m = await shoot(html, png); console.log('picture ', show(png)); if (cmd === 'draw') { const big = html.replace(/html$/, 'frames.png'); await shoot(html, big, { width: 2000, hash: '#look' }); console.log('frames  ', show(big)); } for (const x of m.o) if (x.hit) console.log(`WARN   scene ${x.n}: "${x.t}" crosses the edge of a shape or picture: look at it`); else if (x.x0 < -2 || x.x1 > x.w + 2) console.log(`WARN   scene ${x.n}: "${x.t}" runs out of the frame (${x.x0} to ${x.x1} of ${x.w}); fine only if cropped on purpose`); for (const f of m.f) if (!f.endsWith('loaded')) console.log('WARN   font not used or not loaded:', f); } catch (e) { console.log('No picture taken:', e.message); } };
if (cmd === 'take') { const { take } = await import('./board.mjs'); take(b, +rest[0], rest[1]).forEach(l => console.log(l)); process.exit(0); }
if (cmd === 'styles') { const { styles } = await import('./board.mjs'), h = await styles(b), film = b.board ? load(path.resolve(b.dir, b.board)) : b, coats = !!b.sketch || film.type === 'logo' || rest.includes('--same-layout'); let again = 0; console.log('page    ', show(h)); if (fs.existsSync(path.join(b.dir, 'out/html')) && JSON.stringify(b.options).includes('"html"')) console.log('frames   out/html/*.jpg at full size: look at each one'); await picture(h);
  try { const { alike } = await import('./alike.mjs'), P = v => Math.round(v * 100) + ' %', nm = x => [x.a, x.b].map(i => `${i + 1} "${b.options[i].name}"`).join(' and '), all = await alike(h, h.replace(/html$/, 'png')), same = x => (x.lines > .78 && x.colour < .3) || (x.place < .1 && x.colour < .15), coat = all.filter(x => !same(x) && x.lines > .78);
    const near = [...all].sort((p, q) => q.lines - p.lines)[0]; if (near) console.log(`compared ${b.options.length} options; the closest two are ${nm(near)}: ${P(near.lines)} of the lines in the same place (good sheets: 35 to 60 %)`);
    if (!coats && all.some(same)) again = 1;
    for (const x of all.filter(same)) console.log(`ALIKE  ${nm(x)}: ${P(x.lines)} of the lines stand in the same place, in nearly the same colours. A person sees one option twice: draw one of them again, made in another way.`);
    if (coat.length && !coats) { again = 1; for (const x of coat) console.log(`SAME   ${nm(x)}: ${P(x.lines)} of the lines stand in the same place. That is one drawing in two coats, not two looks. Before anybody sees the sheet, compose one of them anew: something else is largest, nearer or further, other letters, other matter (looks.md, "Two looks are two films"). Only if the person asked for the same layout: --same-layout.`); }
    else for (const x of b.sketch ? [] : all.filter(x => !same(x) && x.lines > .62 && !coats)) console.log(`CLOSE  ${nm(x)}: ${P(x.lines)} of the lines stand in the same place. Good sheets have 35 to 60 %.`);
    if (coat.length && coats) console.log(`LOOK   the same drawing under other colours or surfaces: ${coat.map(x => `${x.a + 1}-${x.b + 1}`).join(', ')}. Right for a logo. For any other film change distance, light or what things are made of as well.`); } catch (e) { console.log('Not compared:', e.message); } process.exit(again); }
const { bake, stamp } = await import('./bake.mjs'), { check: look, report } = await import('./check.mjs');
if (cmd === 'round') { /* the raw file is kept, nothing to bake */ } else b.seen = await bake([[b, b.scenes]]);
const check = b => [...look(b), ...(b.seen || [])];
if (cmd === 'check') process.exit(report(check(b)) ? 1 : 0);
if (cmd === 'draw') { const bad = report(check(b)); const { draw } = await import('./board.mjs'), h = draw(b); console.log('page    ', show(h)); await picture(h); process.exit(bad ? 1 : 0); }
if (cmd === 'round') {
  const dir = path.join(b.dir, 'rounds'), keep = path.join(dir, `round-${b.round}.json`); fs.mkdirSync(dir, { recursive: true });
  if (fs.existsSync(keep)) fail(`${show(keep)} is there already: "round" in board.json was not raised.`);
  const raw = JSON.parse(fs.readFileSync(b.file, 'utf8')); fs.writeFileSync(keep, JSON.stringify(stamp(b, structuredClone(raw), path.join(dir, `round-${b.round}`)), null, 1)); raw.round = b.round + 1; raw.scenes.forEach(s => delete s.note); fs.writeFileSync(b.file, JSON.stringify(raw, null, 1)); console.log(`kept ${show(keep)}, now round ${raw.round}`); process.exit(0);
}
const EX = { claude: 'claude', figma: 'figma', ae: 'aftereffects', ai: 'illustrator', svg: 'svg', hyperframes: 'hyperframes', remotion: 'remotion', plan: 'plan' }[cmd];
if (!EX) { console.log(HELP); process.exit(1); }
if (b.options && ['figma', 'ae', 'ai', 'svg'].includes(cmd)) { // a copy of the chosen sketch or look, before the film goes on
  const { pick } = await import('./board.mjs'), mod = await import(`./export/${EX}.mjs`), at = rest.findIndex(x => x.startsWith('--')), own = at < 0 ? rest : rest.slice(0, at), more = at < 0 ? [] : rest.slice(at), nos = own[0] === 'all' ? b.options.map((_, i) => i + 1) : own.map(Number);
  if (!nos.length || nos.some(n => !Number.isInteger(n))) fail(`Which one? ${b.options.map((o, i) => `${i + 1} "${o.name}"`).join(', ')}. Give the number they chose, several, or "all".`);
  if (more.includes('--send') && nos.length > 1) fail('With --send: one option at a time.');
  for (const n of nos) { const x = pick(b, n); await bake([[x, x.scenes]]); for (const l of await mod.default(x, more)) console.log(l); }
  process.exit(0);
}
if (cmd !== 'claude' && b.stage !== 'brand' && !rest.includes('--grey')) fail('This board is still grey. Hand over the approved board in its real look, or add --grey if the person wants the grey one.');
if (b.options && cmd !== 'claude') fail('This file holds options, not a board: "take" the chosen one first. Only "claude", "figma", "ae", "ai" and "svg" work with options.');
if (!rest.includes('--back') && !b.options && report(check(b))) fail('Not handed over: fix the errors first.');
const m = await import(`./export/${EX}.mjs`); for (const l of await m.default(b, rest)) console.log(l);
if (['hyperframes', 'remotion', 'plan'].includes(cmd)) { // frames in HTML go along as source, so that their parts can move
  const src = new Set(), go = l => { if (l.html) src.add(l.html); (l.layers || []).forEach(go); }; b.scenes.forEach(s => s.layers?.forEach(go));
  if (src.size) { const to = path.join(b.dir, 'out', 'frames-html'), { pageOf } = await import('./bake.mjs'); fs.mkdirSync(to, { recursive: true }); for (const f of src) fs.writeFileSync(path.join(to, path.basename(f)), pageOf(b, { src: f })); console.log(`HTML     ${src.size} frames with their styles in ${show(to)}: in the film, put this markup in the scene in place of the picture`); }
}
