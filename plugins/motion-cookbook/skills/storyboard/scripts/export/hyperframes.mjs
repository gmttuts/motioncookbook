// HyperFrames: a project that plays the approved board at its real times, one file per scene, every layer an element.
import fs from 'node:fs'; import path from 'node:path';
import { faceWeight, shapes, font, metrics, put, freshDir, asset, colour, pathD, box, shift } from '../core.mjs';
import { storyboardMd } from './plan.mjs';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), n2 = n => Math.round(n * 100) / 100;
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'layer';
export function html(b, s, file) { // shared by HyperFrames; returns the elements of one scene
  const used = {}, id = p => { const k = `${s.id}-${slug(p.name)}`; used[k] = (used[k] || 0) + 1; return used[k] > 1 ? `${k}-${used[k]}` : k; };
  const one = (p, ox, oy) => {
    const o = p.opacity < 1 ? `opacity:${p.opacity};` : '', at = (x, y, w, h) => `left:${n2(x - ox)}px;top:${n2(y - oy)}px;width:${n2(w)}px;height:${n2(h)}px;`, line = p.stroke ? `border:${n2(p.sw)}px solid ${p.stroke};` : '', bg = p.fill ? `background:${p.fill};` : '';
    if (p.kind === 'rect') return `<div id="${id(p)}" style="${at(p.x, p.y, p.w, p.h)}${bg}${line}${p.r ? `border-radius:${p.r}px;` : ''}${o}"></div>`;
    if (p.kind === 'ellipse') return `<div id="${id(p)}" style="${at(p.x - p.rx, p.y - p.ry, p.rx * 2, p.ry * 2)}${bg}${line}border-radius:50%;${o}"></div>`;
    if (p.kind === 'path') { const g = box(p.subs), m = p.stroke ? p.sw : 0; return `<svg id="${id(p)}" style="${at(g.x - m, g.y - m, g.w + 2 * m, g.h + 2 * m)}overflow:visible;${o}" viewBox="${-m} ${-m} ${n2(g.w + 2 * m)} ${n2(g.h + 2 * m)}"><path d="${pathD(shift(p.subs, -g.x, -g.y))}" fill="${p.fill || 'none'}"${p.rule === 'evenodd' ? ' fill-rule="evenodd"' : ''}${p.stroke ? ` stroke="${p.stroke}" stroke-width="${n2(p.sw)}" stroke-linecap="round" stroke-linejoin="round"` : ''}/></svg>`; }
    if (p.kind === 'image') return `<div id="${id(p)}" style="${at(p.x, p.y, p.w, p.h)}overflow:hidden;${p.r ? `border-radius:${p.r}px;` : ''}${p.rot ? `rotate:${n2(p.rot)}deg;` : ''}${o}"><img src="${file(p.src)}" alt="" style="width:100%;height:100%;object-fit:${p.fit === 'contain' ? 'contain' : 'cover'}"></div>`;
    if (p.kind === 'text') { const f = font(b, p.font), m = metrics(b, p.font), up = (p.leading - (m.asc + m.desc) * p.size) / 2 + m.asc * p.size, w0 = b.size[0], half = Math.min(p.x, w0 - p.x) > 20 ? Math.min(p.x, w0 - p.x) : w0, W = p.align === 'center' ? half * 2 : p.align === 'left' ? (w0 - p.x > 20 ? w0 - p.x : w0) : (p.x > 20 ? p.x : w0), x = p.align === 'left' ? p.x : p.align === 'center' ? p.x - half : p.x - W; return `<div id="${id(p)}" style="${at(x, p.y - up, W, p.leading * p.lines.length)}font:${p.weight} ${p.size}px/${p.leading}px '${f.family}',sans-serif;letter-spacing:${p.track}em;text-align:${p.align};white-space:pre;${p.rot ? `rotate:${n2(p.rot)}deg;transform-origin:${p.align === 'left' ? 0 : p.align === 'center' ? '50%' : '100%'} ${n2(up)}px;` : ''}${o}">${p.lines.map(l => `<div style="position:static;color:${l.fill}">${esc(l.t) || '&nbsp;'}</div>`).join('')}</div>`; }
    if (p.clip) { const g = box(p.clip); return `<div id="${id(p)}" style="${at(g.x, g.y, g.w, g.h)}clip-path:path('${pathD(shift(p.clip, -g.x, -g.y))}');${o}">${p.children.map(c => one(c, g.x, g.y)).join('')}</div>`; }
    return `<div id="${id(p)}" style="${at(ox, oy, b.size[0], b.size[1])}${o}">${p.children.map(c => one(c, ox, oy)).join('\n')}</div>`;
  };
  return shapes(b, s).map(p => one(p, 0, 0)).join('\n');
}
export function copyFiles(b, dir, sub) { const m = {}; const to = path.join(b.dir, 'out', dir, sub); fs.mkdirSync(to, { recursive: true }); return src => { if (!m[src]) { let n = path.basename(src), i = 2; while (Object.values(m).includes(n)) n = `${i++}-${path.basename(src)}`; m[src] = n; fs.copyFileSync(asset(b, src), path.join(to, n)); } return m[src]; }; }
export default function (b) {
  const [W, H] = b.size, dir = freshDir(b, 'hyperframes'), cp = copyFiles(b, dir, 'assets'), faces = Object.entries(b.fonts || {}).filter(([, f]) => f.file).map(([k, f]) => `@font-face{font-family:"${f.family}";src:url("assets/${cp(f.file)}");font-weight:${faceWeight(b, k)}}`).join('\n');
  for (const s of b.scenes) put(b, dir + '/compositions', `${s.id}.html`, `<template>
<style>
${faces}
#root{position:absolute;inset:0;overflow:hidden;background:${colour(b, 'bg')}}
#root *{position:absolute;box-sizing:border-box;margin:0}
</style>
<!-- ${esc(s.no + '. ' + s.name)}
     moves: ${esc(s.move)}
     voice: ${esc(s.voice || 'none')}
     sound: ${esc(s.sound)}
     next:  ${esc(s.cut?.how || 'end')} -->
<div id="root" data-composition-id="${s.id}" data-width="${W}" data-height="${H}" data-duration="${s.duration}">
${html(b, s, f => 'assets/' + cp(f))}
</div>
<script>
const tl = gsap.timeline({ paused: true });
tl.to({}, { duration: ${s.duration} }, 0); // holds the approved picture: animate from here
window.__timelines = window.__timelines || {}; window.__timelines["${s.id}"] = tl;
</script>
</template>
`);
  put(b, dir, 'index.html', `<!doctype html>
<html lang="${b.language}"><head><meta charset="utf-8"><title>${esc(b.title || b.brand)}</title>
<style>*{margin:0}html,body{width:${W}px;height:${H}px;overflow:hidden;background:${colour(b, 'bg')}}#root{position:relative;width:${W}px;height:${H}px;overflow:hidden}</style>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${b.duration}" data-width="${W}" data-height="${H}" data-fps="${b.fps}">
${b.scenes.map((s, i) => `<div id="${s.id}" class="clip" data-composition-id="${s.id}" data-composition-src="compositions/${s.id}.html" data-start="${s.start}" data-duration="${s.duration}" data-track-index="1" data-track-kind="graphics" data-width="${W}" data-height="${H}"></div>`).join('\n')}
</div>
<script>window.__timelines = window.__timelines || {}; const tl = gsap.timeline({ paused: true }); tl.to({}, { duration: ${b.duration} }, 0); window.__timelines["main"] = tl;</script>
</body></html>
`);
  put(b, dir, 'STORYBOARD.md', storyboardMd(b, true)); put(b, dir, 'hyperframes.json', JSON.stringify({ $schema: 'https://hyperframes.heygen.com/schema/hyperframes.json', paths: { blocks: 'compositions', components: 'compositions/components', assets: 'assets' } }, null, 1));
  return [`Code     ${path.join('out', dir)}: plays the board at its real times`, 'Next     npx hyperframes check, then animate scene by scene: references/handoff.md, part 4'];
}
