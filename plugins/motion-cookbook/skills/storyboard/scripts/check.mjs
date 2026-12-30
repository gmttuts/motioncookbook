// Is this board complete, readable and in time? Prints ERROR (must be fixed), WARN (decide), INFO.
import fs from 'node:fs'; import path from 'node:path';
import { find } from './material.mjs';
import { shapes, walk, voiceTime, spoken, syllables, speed, colour, contrast, asset, pictureSize, font, faceWeight, box, toPath, readSvg, isHex, r3 } from './core.mjs';
const TYPES = ['launch', 'saas', 'knowledge', 'showreel', 'logo', 'brand', 'advert', 'title', 'animation'];
export function check(b) {
  const out = [], E = (s, m) => out.push(['ERROR', s, m]), W = (s, m) => out.push(['WARN', s, m]), N = (s, m) => out.push(['INFO', s, m]);
  const vi = b.language === 'vi', brand = b.stage === 'brand', unit = vi ? 'syllables' : 'words';
  if (!b.brand) E(0, 'No "brand".');
  if (!TYPES.includes(b.type)) E(0, `"type" must be one of ${TYPES.join(', ')}.`);
  if (!b.style) E(0, 'No "style": name the style the person chose.');
  if (!['en', 'vi'].includes(b.language)) E(0, '"language" of the film must be "en" or "vi": ask the person.');
  if (!(b.duration > 0)) E(0, 'No "duration": ask the person how long the film is.');
  if (!['none', 'free', 'api', 'own'].includes(b.voice.mode)) E(0, '"voice.mode" must be none, free, api or own: ask the person.');
  if (!b.scenes.length) { E(0, 'No scenes.'); return out; }
  if (Math.abs(b.total - b.duration) > .001) E(0, `Scenes add up to ${b.total} s, the film is ${b.duration} s: ${r3(b.duration - b.total) > 0 ? 'add' : 'take away'} ${Math.abs(r3(b.duration - b.total))} s.`);
  const ids = new Set();
  if (brand) for (const k of ['bg', 'ink', 'accent']) if (!isHex(b.theme?.[k])) E(0, `"theme.${k}" needs the brand's real colour as a hex value.`);
  for (const [k, f] of Object.entries(b.fonts || {})) if (f.file && !fs.existsSync(asset(b, f.file))) E(0, `Font file of "${k}" not found: ${f.file}`);
  for (const s of b.scenes) {
    const n = s.no, last = n === b.scenes.length;
    if (ids.has(s.id)) E(n, `The id "${s.id}" is used twice.`); ids.add(s.id);
    if (!(s.duration > 0)) { E(n, 'No duration.'); continue; }
    if (Math.abs(s.duration * b.fps - Math.round(s.duration * b.fps)) > .01) E(n, `${s.duration} s is not a whole number of frames at ${b.fps} fps.`);
    for (const k of ['name', 'see', 'move', 'sound']) if (!s[k]) E(n, `"${k}" is empty.`);
    if (!last && !s.cut?.type) E(n, 'No "cut.type": how does it go to the next scene?');
    if (!last && !s.cut?.how) E(n, 'No "cut.how": what does the viewer see that causes the next scene?');
    if (/\b(fade|dissolve|cross-?fade)\b/i.test(s.cut?.type || '')) W(n, 'A fade is the last resort: is there something in the picture that can cause the change?');
    const bare = l => l.kind === 'html' && !brand; if (s.layers?.length && s.layers.every(bare)) { E(n, 'The grey round needs its own simple drawing: HTML frames belong to the real look.'); continue; }
    if (!s.layers?.length) { E(n, 'Nothing is drawn.'); continue; }
    // voice
    const t = voiceTime(b, s), say = spoken(s);
    if (say && b.voice.mode === 'none') E(n, 'Has a spoken line, but the film has no voice.');
    if (/\d/.test(say)) E(n, 'The spoken line holds digits: write them out in "say" so that the time can be counted.');
    if (t > s.duration) E(n, `The line takes about ${t} s to say, the scene lasts ${s.duration} s. Cut about ${Math.ceil((t - s.duration + .2) * speed(b))} ${unit} or lengthen the scene.`);
    else if (t > s.duration - .2) W(n, `The line (${t} s) fills the whole scene (${s.duration} s): no air left before the cut.`);
    // weights a font file does not have
    { const seek = l => { if (l.kind === 'text') { const f = font(b, l.font), w = l.weight || f.weight || 600, fam = Object.keys(b.fonts || {}).filter(k => b.fonts[k].family === f.family && b.fonts[k].file); if (fam.length && !fam.some(k => { const v = faceWeight(b, k); return v === '100 900' || +v === w; })) W(n, `"${[].concat(l.text).join(' ').slice(0, 30)}" asks for weight ${w}, but no file of ${f.family} has it: add the file under "fonts" with its weight.`); } (l.layers || []).forEach(seek); }; s.layers.forEach(seek); }
    // drawing
    let list; try { list = shapes(b, s, b.stage); } catch (e) { E(n, e.message); continue; }
    const [Wd, H] = b.size, min = H > Wd ? 40 : Math.round(28 * Math.min(Wd / 1920, H / 1080, 1) + .4), flat = []; walk(list, p => p.kind !== 'group' && flat.push(p));
    let words = 0;
    flat.forEach((p, i) => {
      if (p.kind !== 'text') return;
      const txt = p.lines.map(l => l.t).join(' ');
      const inPicture = p.name === 'label';
      if (!inPicture) { if (!p.decor && !p.held) words += syllables(txt, b.language); if (p.size < min) W(n, `"${txt.slice(0, 30)}" is ${p.size} px high; at least ${min} px can be read.`); }
      if (H > Wd * 1.5 && !p.decor && !inPicture) { const t = box(toPath(p)), side = t.y < H * .1 ? 'top tenth' : t.y + t.h > H * .8 ? 'bottom fifth' : t.x + t.w > Wd * .875 && t.w < Wd * .75 ? 'right eighth' : ''; if (side) W(n, `"${txt.slice(0, 30)}" stands in the ${side}, where the apps put their own words and buttons (free in 1080 × 1920: y 192 to 1536, x up to 945).`); }
      const under = flat.slice(0, i).reverse().find(q => q.fill !== null && q.kind !== 'text' && covers(q, p)), g = !under ? colour(b, 'bg') : under.kind === 'image' ? null : under.fill;
      if (!g) { if (brand && !(under.w >= Wd && under.h >= H)) W(n, `"${txt.slice(0, 30)}" stands on a picture: look at it, calm the picture behind it or give it a ground.`); }
      else if (g && !inPicture) for (const l of p.lines) if (contrast(g, l.fill) < 3 && p.opacity > .6) { W(n, `"${l.t.slice(0, 30)}" has a contrast of ${contrast(g, l.fill).toFixed(1)} to its ground; 3 is the least for large words.`); break; }
    });
    { const add = l => { if (l.words && !l.held && (!l.stage || l.stage === b.stage)) words += syllables([].concat(l.words).join(' '), b.language); (l.layers || []).forEach(add); }; s.layers.forEach(add); }
    walk(list, p => { // a logo that vanishes on its ground
      if (!p.file || !p.children.length) return;
      const q = box(p.children.flatMap(toPath)), at = flat.indexOf(p.children[0]), under = flat.slice(0, at).reverse().find(r => r.fill && r.kind !== 'text' && (() => { const g = box(toPath(r)); return g.x <= q.x + q.w / 2 && g.y <= q.y + q.h / 2 && g.x + g.w >= q.x + q.w / 2 && g.y + g.h >= q.y + q.h / 2; })()), g = under ? under.fill : colour(b, 'bg', b.stage);
      const own = p.children.filter((c, i) => { const m = box(toPath(c)); return !p.children.slice(0, i).some(d => { const g = box(toPath(d)); return g.x <= m.x && g.y <= m.y && g.x + g.w >= m.x + m.w && g.y + g.h >= m.y + m.h; }); }); // parts that do not lie on another part
      const best = Math.max(...own.map(c => contrast(g, c.fill || c.stroke || g))), worst = Math.min(...own.map(c => contrast(g, c.fill || c.stroke || g)));
      if (worst < 1.35) W(n, `Part${best < 1.35 ? 's' : ''} of ${p.file} can hardly be seen on ${brand ? 'this ground: use the version of the logo made for it' : 'the white ground of the grey round: give the layer a "fill": "ink" copy with "stage": "grey"'}.`);
    });
    const need = Math.max(words > 2 ? 1.2 : words ? .8 : 0, words / (vi ? 4 : 3));
    if (need > s.duration + .05) W(n, `${words} ${unit} on screen need about ${need.toFixed(1)} s to read, the scene lasts ${s.duration} s.`);
    if (last && s.duration < 1.5) W(n, 'The last picture needs at least 1.5 s of rest, 2 to 3 s with an address.');
    // pictures and files
    const seek = l => { if (l.stage && l.stage !== b.stage) return; if (l.kind === 'image' || l.kind === 'svg') {
      if (!l.src) { (brand ? E : N)(n, `Picture missing: "${l.alt || l.name || 'image'}".${brand ? ' Stop and ask where it comes from: references/pictures.md.' : ''}`); }
      else if (!fs.existsSync(asset(b, l.src))) E(n, `File not found: ${l.src}`);
      else if (l.html) { /* measured when it was taken */ }
      else if (l.kind === 'image') { const z = pictureSize(asset(b, l.src)); if (!z) E(n, `Cannot read ${l.src}: use PNG or JPG.`); else { if (!['png', 'jpg'].includes(z[2])) W(n, `${l.src} is ${z[2]}: turn it into PNG or JPG, After Effects and Illustrator may refuse it.`); if (l.w > z[0] * 1.5) W(n, `${l.src} is only ${z[0]} px wide and shown at ${l.w} px: it will look soft.`); } }
      else for (const w of readSvg(asset(b, l.src)).warn) W(n, `${l.src}: ${w}`);
    } (l.layers || []).forEach(seek); if (!l.name) W(n, `A ${l.kind} layer has no name: names are what people see in Figma, After Effects and Illustrator.`); };
    s.layers.forEach(seek);
  }
  for (let i = 2; i < b.scenes.length; i++) if (b.scenes[i].duration === b.scenes[i - 1].duration && b.scenes[i].duration === b.scenes[i - 2].duration) { W(i + 1, 'Three scenes in a row have the same length: vary them on purpose.'); break; }
  if (b.means && !['2d', '3d', 'mix'].includes(b.means)) E(0, '"means" is "2d", "3d" or "mix".');
  else if (!b.means) W(0, 'Is this film 2D, 3D or mixed? The person decides it before the sketch: "means": "2d" | "3d" | "mix" (references/means.md).');
  else { const solid = b.scenes.filter(s => s.means === '3d').length; if (b.means === '2d' && solid) E(0, `${solid} scene(s) are 3D, but 2D was chosen. Draw them in 2D or ask.`); if (b.means === 'mix' && !solid) W(0, 'Mixed was chosen: mark the scenes that are 3D with "means": "3d".'); }
  if (brand) {
    let n = 0; const used = new Set(), go = l => { if (l.kind === 'image' || l.kind === 'svg') { n++; if (l.src) used.add(asset(b, l.src)); if (l.html) for (const m of fs.readFileSync(asset(b, l.html), 'utf8').matchAll(/(?:src=|url\()["']?([^"')\s>]+)/g)) used.add(path.resolve(path.dirname(asset(b, l.html)), m[1])); } (l.layers || []).forEach(go); }; b.scenes.forEach(s => s.layers.forEach(go));
    let have = []; try { have = find(b.dir).filter(m => ['picture', 'vector'].includes(m.k) && !m.f.includes(`${path.sep}pictures${path.sep}`)); } catch { }
    const names = new Set([...used].map(f => path.basename(f))), left = have.filter(m => !names.has(path.basename(m.f))); if (left.length) N(0, `${left.length} of the brand's pictures are not used: ${left.slice(0, 6).map(m => path.basename(m.f)).join(', ')}${left.length > 6 ? ' …' : ''}. Leave them out on purpose, not by accident.`);
    if (!n) W(0, 'Every frame is put together from plain shapes. That looks like a drawing, not like a product film: fine for a drawn look they chose, wrong for software and launches. Build the screens in HTML (references/visual.md) and ask for its pictures or suggest a source: references/pictures.md.');
  }
  try {
    const T = JSON.parse(fs.readFileSync(new URL('../references/scenes-per-length.json', import.meta.url))).types[b.type], r = T?.find(x => b.duration >= x.seconds[0] && b.duration < x.seconds[1]), c = b.scenes.length;
    if (r && b.type !== 'logo') N(0, `${c} scenes in ${b.duration} s. Half of ${r.films} decent ${b.type} films of ${r.seconds[0]} to ${r.seconds[1]} s have ${r.scenes[0]} to ${r.scenes[2]}${c < r.scenes[0] || c > r.scenes[2] ? ': outside, so have a reason' : ''}.`);
  } catch { /* the table is only a hint */ }
  if (b.voice.mode !== 'none') { const v = b.scenes.reduce((a, s) => a + voiceTime(b, s), 0); N(0, `The voice speaks about ${v.toFixed(1)} of ${b.total} s, counted at ${speed(b)} ${unit} a second. Measure the real recording later.`); }
  if (font(b).family && !font(b).file) N(0, `No font file for "${font(b).family}": the board shows it only if it is installed.`);
  return out;
}
function covers(q, p) {
  const x = p.x + (p.align === 'left' ? p.size : p.align === 'right' ? -p.size : 0), y = p.y - p.size * .3;
  if (q.kind === 'rect' || q.kind === 'image') return x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h;
  if (q.kind === 'ellipse') return ((x - q.x) / q.rx) ** 2 + ((y - q.y) / q.ry) ** 2 <= 1;
  if (q.kind === 'path') { if (!q.fill) return false; let c = false; for (const s of q.subs) for (let i = 0, j = s.pts.length - 1; i < s.pts.length; j = i++) { const [a, b] = s.pts[i], [d, e] = s.pts[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; }
  return false;
}
export function report(list) { const seen = {}; for (const x of list) seen[x.join('|')] = (seen[x.join('|')] || 0) + 1; for (const x of list) { const [k, s, m] = x, n = seen[x.join('|')]; if (!n) continue; seen[x.join('|')] = 0; console.log(k.padEnd(6), s ? `scene ${s}:` : 'film:', m + (n > 1 ? ` (${n} times)` : '')); } const e = list.filter(x => x[0] === 'ERROR').length, w = list.filter(x => x[0] === 'WARN').length; console.log(`${e} errors, ${w} warnings`); return e; }
