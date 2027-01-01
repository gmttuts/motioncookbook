// SVG files with live layers: for apps that have no connector or script here (Sketch, Affinity, Penpot, Figma by hand).
// Everything is inside the file: pictures too. Hidden layers stay hidden in the app and can be switched on there.
import fs from 'node:fs';
import { put, asset, colour, pad, pictureSize, sweep } from '../core.mjs'; import { live, svgOf } from '../layers.mjs';
export default async function (b, rest = []) {
  const S = await live(b, rest, 'svg'), href = f => { const t = pictureSize(asset(b, f))[2]; return `data:image/${t === 'jpg' ? 'jpeg' : t};base64,${fs.readFileSync(asset(b, f)).toString('base64')}`; }; sweep(b, 'svg');
  const out = b.scenes.map(s => put(b, 'svg', `${pad(s.no)}-${s.id}.svg`, svgOf(b, S.of(s), { href, ground: colour(b, 'bg'), ids: true })));
  return [...S.log, ...out.map(f => `SVG      ${f}`)];
}
