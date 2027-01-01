// Frames written in HTML and CSS: real type, light, depth, blur and perspective, which plain shapes cannot give.
// { "kind": "html", "name": "…", "src": "frames/send.html" } is taken as a picture by Chrome and then travels
// through the board and every export like any other picture. The HTML stays the source; the film can use it live.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { asset, fail, faceWeight } from './core.mjs';
const RELIGHT = fileURLToPath(new URL('../assets/relight.js', import.meta.url));
const LOOKS = fileURLToPath(new URL('../assets/look-kit.js', import.meta.url)), USES = /\bK\.\w+\(|url\(#(rough|torn|wob|dry|worn|goo)\)|class="[^"]*\bpaper\b/;
const KIT = fileURLToPath(new URL('../assets/frame-kit.css', import.meta.url));
export function pageOf(b, l) { // the full page Chrome opens: kit, the brand's colours and fonts, then the frame
  const src = asset(b, l.src); if (!fs.existsSync(src)) fail(`File not found: ${l.src}`);
  const vars = Object.entries(b.theme || {}).map(([k, v]) => `--${k}:${v}`).join(';'), fam = Object.entries(b.fonts || {}).map(([k, f]) => `--font-${k}:"${f.family}"`).join(';');
  const faces = Object.entries(b.fonts || {}).filter(([, f]) => f.file).map(([k, f]) => `@font-face{font-family:"${f.family}";src:url("${pathToFileURL(asset(b, f.file)).href}");font-weight:${faceWeight(b, k)}}`).join('');
  const inside = fs.readFileSync(src, 'utf8'), light = /\brelight\(/.test(inside) ? `<script>${fs.readFileSync(RELIGHT, 'utf8')}</script>` : '';
  return `<!doctype html><html lang="${b.language || 'en'}"><meta charset="utf-8"><base href="${pathToFileURL(path.dirname(src)).href}/"><style>${faces}:root{${[vars, fam].filter(Boolean).join(';')}}${fs.readFileSync(KIT, 'utf8')}</style><body>${light}${USES.test(inside) ? `<script>${fs.readFileSync(LOOKS, 'utf8')}</script>` : ''}${inside}</body></html>`;
}
// Every html layer in `list` (a scene list or option frames) becomes an image layer. Returns what to look at.
export async function bake(sets) {
  const jobs = [], seen = {}, warn = [];
  for (const [b, scenes] of sets) {
    if (b.stage === 'grey') continue;
    const dir = path.join(b.dir, 'out', 'html'), go = (l, s) => {
      (l.layers || []).forEach(k => go(k, s)); if (l.kind !== 'html' || l.stage === 'grey') return;
      const [W, H] = b.size, w = Math.round(l.w || W), h = Math.round(l.h || H), clear = !(w === W && h === H), page = pageOf(b, l), kids = fs.existsSync(asset(b, l.src)) ? [...page.matchAll(/(?:src=|url\()["']?(?!data:|https?:|file:)([^"')\s>]+)/g)].map(m => { const f = path.resolve(path.dirname(asset(b, l.src)), m[1]); return fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0; }) : [];
      const id = crypto.createHash('sha1').update('4' + page + w + h + kids).digest('hex').slice(0, 10), out = path.join(dir, `${path.basename(l.src, '.html')}-${id}.${clear ? 'png' : 'jpg'}`);
      Object.assign(l, { kind: 'image', html: l.src, src: out, x: l.x || 0, y: l.y || 0, w, h });
      if (seen[out]) { seen[out].at.push([s, l]); return; } fs.mkdirSync(dir, { recursive: true });
      const note = out.replace(/\.\w+$/, '.json'), j = seen[out] = { out, w, h, clear, scale: clear ? 2 : 1, page: out.replace(/\.\w+$/, '.page.html'), note, at: [[s, l]], H };
      if (fs.existsSync(out) && fs.existsSync(note)) { j.m = JSON.parse(fs.readFileSync(note, 'utf8')); return; }
      fs.writeFileSync(j.page, page); jobs.push(j);
    };
    scenes.forEach(s => s.layers?.forEach(l => go(l, s)));
  }
  if (jobs.length) { const { bakeAll } = await import('./shoot.mjs'), r = await bakeAll(jobs); jobs.forEach((j, i) => { j.m = r[i]; fs.writeFileSync(j.note, JSON.stringify(r[i])); fs.rmSync(j.page, { force: true }); }); }
  for (const j of Object.values(seen)) for (const [s, l] of j.at) {
    const m = j.m, W = t => warn.push(['WARN', s.no, `${l.html}: ${t}`]), main = m.text.filter(t => t[2]), top = Math.max(0, ...m.text.map(t => t[1]));
    l.words = m.quiet ? '' : (main.length ? main : m.text.filter(t => t[1] >= 40)).map(t => t[0]).join(' ');
    if (m.broken.length) warn.push(['ERROR', s.no, `${l.html}: picture not found: ${m.broken.join(', ')}`]);
    if (m.fonts.length) W(`font not loaded: ${m.fonts.join(', ')}`);
    if (m.missing?.length) W(`letters this face does not have, drawn in another one: ${m.missing.join('; ')}. Take a face that has them (or the font is not installed here).`);
    const k = m.marks || {};
    if (k.lost?.length) warn.push(['ERROR', s.no, `${l.html}: a mark is cut off, the word reads as another one: ${k.lost.join(', ')}. A letter's body may be cropped, never its marks.`]);
    if (k.touch?.length) W(`marks touch the next line: ${k.touch.join('; ')}. Open the lines (capitals with marks need 1.2 or more) or shift one line sideways.`);
    if (k.over?.length) W(`words lie on words: ${k.over.join('; ')}.`);
    if (k.edge?.length) W(`large words are cut by an edge: ${k.edge.join(', ')}. On purpose: data-crop on the element. Else move them or make them smaller.`);
    if (m.over) W('something makes the page larger than the frame: crop with overflow on the scene.');
    if (m.bars >= 3) W(`${m.bars} empty bars stand where words should be. Write the real words: bars are what makes a screen look like a drawing.`);
    if (!m.quiet && m.text.length && top < 40 * j.H / 1080) W(`the largest words are ${top} px high: nothing here can be read in passing.`);
    for (const t of [...main].sort((a, c) => c[1] - a[1]).slice(0, 1)) if (t[1] < 56 * j.H / 1080) W(`main line "${t[0].slice(0, 30)}" is ${t[1]} px; the films people rate highly set it at 65 to 110 px in 1080.`);
    if (/lorem ipsum|placeholder text/i.test(m.text.map(t => t[0]).join(' '))) W('placeholder text.');
  }
  return warn;
}
export const sha = f => fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 10) : 'gone';
// When a round is kept: copy its HTML frames beside it and note what each one was, so that a change shows later.
export function stamp(b, raw, dir) {
  const go = l => { if (l.kind === 'html') { const f = asset(b, l.src); l.sha = sha(f); if (fs.existsSync(f)) { fs.mkdirSync(dir, { recursive: true }); fs.copyFileSync(f, path.join(dir, path.basename(f))); } } (l.layers || []).forEach(go); };
  raw.scenes.forEach(s => s.layers?.forEach(go)); return raw;
}
