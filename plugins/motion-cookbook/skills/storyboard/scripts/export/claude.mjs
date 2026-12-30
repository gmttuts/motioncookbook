// A canvas on claude.ai that people can edit (artifact type "Design"), and the way back.
//   claude board.json              board.json -> out/claude/project/: one artboard per scene, one note per scene
//   claude board.json --back f...  edited files -> board.json; what a script cannot decide is listed
//   claude styles.json | looks.json   the same for the sketches or the looks: one row of artboards per option
// Every layer is an element of its own and carries its place in board.json in data-l ("3.1" = layer 3, child 1).
import fs from 'node:fs'; import path from 'node:path';
import { bake } from '../bake.mjs';
import { load, fail, r3, pad, asset, colour, font, metrics, faceWeight, parsePath, pathD, box, readSvg, GREY, isHex } from '../core.mjs';

const n2 = n => Math.round(n * 100) / 100, near = (a, b) => Math.abs(a - b) < .6;
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const css = o => Object.entries(o).filter(([, v]) => v !== null && v !== undefined).map(([k, v]) => `${k}: ${typeof v === 'number' && !['opacity', 'line-height', 'font-weight'].includes(k) ? n2(v) + 'px' : v}`).join('; ');
const W = { // the words of the notes; the first word of a line says which field of the scene it is
  en: { duration: 'Length', voice: 'Voice', see: 'On screen', move: 'What moves', sound: 'Sound', cut: 'To the next scene', s: 's', dec: '.', grey: 'Chosen sketch', brand: 'Storyboard', ways: 'Sketches', looks: 'Style frames' },
  vi: { duration: 'Độ dài', voice: 'Lời đọc', see: 'Trên hình', move: 'Chuyển động', sound: 'Âm thanh', cut: 'Sang cảnh sau', s: 'giây', dec: ',', grey: 'Phác thảo đã chọn', brand: 'Storyboard', ways: 'Các phác thảo', looks: 'Khung phong cách' } };
const FIELDS = ['duration', 'voice', 'see', 'move', 'sound', 'cut'];
const words = b => W[b.ui] || W.en;
const noteText = (b, s) => { const U = words(b); return FIELDS.map(f => { const v = f === 'duration' ? s.duration && String(s.duration).replace('.', U.dec) + ' ' + U.s : f === 'cut' ? s.cut?.how : s[f]; return v || (f === 'voice' && b.voice.mode !== 'none' && !b.options) ? `${U[f]}: ${v || ''}` : null; }).filter(Boolean).join('\n'); };

// Each stage of the work is a page of the one canvas. A scene of the sketches or looks brings its option's own colours and fonts.
const leaf = b => b.page || b.stage, own = (b, s) => s.look ? { ...b, theme: s.look.theme, fonts: s.look.fonts } : b;

// ---------- sizes
const lines = l => [].concat(l.text).map(String), lead = l => l.leading || 1.12;
const textBox = l => { const m = Math.max(...lines(l).map(t => t.length)); return [Math.max(1, m) * l.size * .62 + l.size * .4, lines(l).length * lead(l) * l.size]; };
const rise = (b, l) => { const m = metrics(b, l.font); return ((lead(l) - m.asc - m.desc) / 2 + m.asc) * l.size; }; // from the top of the box to the baseline
const half = l => l.stroke ? (l.strokeWidth || 6) / 2 : 0;
const shown = (b, l) => !l.stage || l.stage === b.stage;
const span = q => { const x = box(q); return Array.isArray(x) ? { x: x[0], y: x[1], w: x[2] - x[0], h: x[3] - x[1] } : { x: x.x ?? x.x0, y: x.y ?? x.y0, w: x.w ?? x.x1 - x.x0, h: x.h ?? x.y1 - x.y0 }; };
function bounds(b, l, k) { // [x0, y0, x1, y1] in the parent's space, times k
  const r = (x, y, w, h) => [x * k, y * k, (x + w) * k, (y + h) * k], p = half(l);
  if (l.kind === 'rect' || l.kind === 'image') return r(l.x - p, l.y - p, l.w + 2 * p, l.h + 2 * p);
  if (l.kind === 'ellipse') { const c = l.ry || l.rx; return r(l.x - l.rx - p, l.y - c - p, 2 * (l.rx + p), 2 * (c + p)); }
  if (l.kind === 'path') { const q = span(parsePath(l.d)), s = l.scale || 1; return r((l.x || 0) + (q.x - p) * s, (l.y || 0) + (q.y - p) * s, (q.w + 2 * p) * s, (q.h + 2 * p) * s); }
  if (l.kind === 'text') { const [w, h] = textBox(l); return r(l.x - ({ center: w / 2, right: w }[l.align] || 0), l.y - rise(b, l), w, h); }
  if (l.kind === 'svg') { const g = readSvg(asset(b, l.src)), w = l.w || l.h * g.w / g.h; return r(l.x, l.y, w, l.h || w * g.h / g.w); }
  const s = l.scale || 1, at = l.at || [0, 0], q = inner(b, l, k * s), a = (l.rotate || 0) * Math.PI / 180, c = Math.cos(a), d = Math.sin(a);
  const pts = [[q[0], q[1]], [q[2], q[1]], [q[0], q[3]], [q[2], q[3]]].map(([x, y]) => [at[0] * k + x * c - y * d, at[1] * k + x * d + y * c]);
  return [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))];
}
function inner(b, l, k) { // the box of a group's content, before the group is turned and placed
  if (l.clip) { const [x, y, w, h] = l.clip; return [x * k, y * k, (x + w) * k, (y + h) * k]; }
  const all = (l.layers || []).filter(x => shown(b, x)).map(x => bounds(b, x, k)); if (!all.length) return [0, 0, 1, 1];
  return [0, 1, 2, 3].map(i => Math[i < 2 ? 'min' : 'max'](...all.map(q => q[i])));
}

// ---------- one layer -> one element. k: how much the groups around it enlarge it; ox, oy: corner of the box around it
function element(b, l, key0, k, ox, oy, up) {
  const key = l._k ?? key0;
  if (!shown(b, l)) return '';
  const C = c => colour(b, c), st = { position: 'absolute' }, turn = (x, y) => l.rotate ? { transform: `rotate(${l.rotate}deg)`, 'transform-origin': x === undefined ? '50% 50%' : `${n2(x)}px ${n2(y)}px` } : {};
  const [x0, y0, x1, y1] = l.kind === 'group' ? [0, 0, 0, 0] : bounds(b, l, k), at = { left: x0 - ox, top: y0 - oy, width: x1 - x0, height: y1 - y0 }, op = l.opacity !== undefined && l.opacity < 1 ? { opacity: l.opacity } : {};
  const open = (tag, s, more = '') => `<${tag} data-l="${key}" data-name="${esc(l.name || l.kind)}"${more} style="${css(s)}">`;
  const fill = l.stroke && l.fill === undefined ? null : C(l.fill ?? 'soft'), edge = l.stroke ? `${n2(half(l) * 2 * k)}px solid ${C(l.stroke)}` : null, p = half(l);
  if (l.kind === 'rect' || l.kind === 'ellipse') {
    const round = l.kind === 'ellipse' ? '50%' : l.radius ? n2((Math.min(l.radius, l.w / 2, l.h / 2) + p) * k) + 'px' : null, pv = l.pivot && [l.pivot[0] * k - x0, l.pivot[1] * k - y0];
    return open('div', { ...st, ...at, 'box-sizing': 'border-box', 'background-color': fill, border: edge, 'border-radius': round, ...op, ...turn(...(pv || [])) }) + '</div>';
  }
  if (l.kind === 'text') {
    const f = font(b, l.font), fills = [].concat(l.fill ?? 'ink'), T = lines(l), many = fills.length > 1; if (T.some(t => t.includes('{{'))) fail(`"{{" cannot stand in a text on the canvas: ${T.join(' ')}`);
    const s = { ...st, left: at.left, top: at.top, width: (l.align || 'left') === 'left' ? 'max-content' : at.width, margin: 0, 'font-family': `'${f.family}', sans-serif`, 'font-size': l.size * k, 'font-weight': l.weight || f.weight || 600, 'line-height': lead(l), 'letter-spacing': l.tracking ? `${n2(l.tracking)}em` : null, 'text-align': l.align || 'left', 'white-space': 'pre', color: C(fills[0]), ...op, ...turn(l.x * k - x0, l.y * k - y0) };
    return open('p', s) + T.map((t, i) => many ? `<span style="color: ${C(fills[i] ?? fills[0])}">${esc(t)}</span>` : esc(t)).join('<br>') + '</p>';
  }
  if (l.kind === 'path') {
    const q = span(parsePath(l.d)), vb = [q.x - p, q.y - p, q.w + 2 * p, q.h + 2 * p].map(n2).join(' ');
    return open('svg', { ...st, ...at, overflow: 'visible', ...op, ...turn((l.x || 0) * k - x0, (l.y || 0) * k - y0) }, ` viewBox="${vb}" preserveAspectRatio="none" aria-hidden="true"`) + `<path d="${pathD(parsePath(l.d))}" fill="${fill || 'none'}"${l.rule === 'evenodd' ? ' fill-rule="evenodd"' : ''}${l.stroke ? ` stroke="${C(l.stroke)}" stroke-width="${p * 2}" stroke-linecap="round" stroke-linejoin="round"` : ''}></path></svg>`;
  }
  if (l.kind === 'svg') {
    const g = readSvg(asset(b, l.src), b.theme?.ink || '#000000'), paint = c => c == null ? 'none' : b.stage === 'grey' ? colour({ theme: {} }, c, 'grey') : l.fill ? C(l.fill) : c;
    return open('svg', { ...st, ...at, ...op, ...turn() }, ` viewBox="0 0 ${n2(g.w)} ${n2(g.h)}" role="img" aria-label="${esc(l.name || 'logo')}"`) + g.shapes.map(s => `<path d="${pathD(s.subs)}" fill="${paint(s.fill)}"${s.rule === 'evenodd' ? ' fill-rule="evenodd"' : ''}${s.stroke ? ` stroke="${paint(s.stroke)}" stroke-width="${n2(s.sw)}"` : ''}></path>`).join('') + '</svg>';
  }
  if (l.kind === 'image') {
    const round = l.radius ? n2(l.radius * k) + 'px' : null, url = b.stage === 'brand' && l.src && up[l.src];
    if (url) return `<img data-l="${key}" data-name="${esc(l.name || 'image')}" src="${esc(url)}" alt="${esc(l.alt || l.name || '')}" style="${css({ ...st, ...at, 'object-fit': l.fit || 'cover', 'border-radius': round, ...op, ...turn() })}">`;
    return open('div', { ...st, ...at, 'box-sizing': 'border-box', 'background-color': '#E2E2E2', color: '#4A4A4A', display: 'flex', 'align-items': 'center', 'justify-content': 'center', 'text-align': 'center', 'font-size': Math.max(30, Math.min(56, l.w * .06)) * k, 'border-radius': round, ...op, ...turn() }, l.fit === 'contain' ? ' data-picture-slot="contain"' : ' data-picture-slot') + esc(l.alt || l.name || 'image') + '</div>';
  }
  const K = k * (l.scale || 1), q = inner(b, l, K), a = l.at || [0, 0];
  return open('div', { ...st, left: a[0] * k + q[0] - ox, top: a[1] * k + q[1] - oy, width: q[2] - q[0], height: q[3] - q[1], ...(l.clip ? { overflow: 'hidden', 'border-radius': l.clip[4] ? n2(l.clip[4] * K) + 'px' : null } : {}), ...op, ...turn(-q[0], -q[1]) }) + (l.layers || []).map((c, i) => element(b, c, `${key0}.${i}`, K, q[0], q[1], up)).join('') + '</div>';
}
function artboard(b, s, up) {
  const [w, h] = b.size, faces = Object.entries(b.fonts || {}).filter(([, f]) => f.file && up[f.file]).map(([k, f]) => `@font-face{font-family:'${f.family}';src:url('${up[f.file]}');font-weight:${faceWeight(b, k)}}`).join('');
  const arrow = (d, i) => { const id = `${s.no}-${i}`; return `<svg data-arrow="1" viewBox="0 0 ${w} ${h}" aria-hidden="true" style="position: absolute; left: 0px; top: 0px; width: ${w}px; height: ${h}px; pointer-events: none"><defs><marker id="m${id}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4.6" markerHeight="4.6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#1F6BFF"></path></marker></defs><path d="${esc(d)}" fill="none" stroke="#1F6BFF" stroke-width="${n2(w * .006)}" stroke-linecap="round" marker-end="url(#m${id})"></path></svg>`; };
  return `<!doctype html>
<html lang="${b.language || 'en'}">
<head>
<meta charset="utf-8">
<title>${esc(`${s.no} ${s.name || s.id}`)}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>
body{margin:0}${faces}
</style>
</helmet>
<div data-scene="${s.id}" data-stage="${leaf(b)}" style="position: relative; width: ${w}px; height: ${h}px; box-sizing: border-box; overflow: hidden; background-color: ${colour(b, 'bg')}">
${(s.layers || []).map((l, i) => element(b, l, String(i), 1, 0, 0, up)).filter(Boolean).join('\n')}
${b.stage === 'grey' ? (s.arrows || []).map(arrow).join('\n') : ''}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${w},"height":${h}}}'>
class Component extends DCLogic {
renderVals() { return {}; }
}
</script>
</body>
</html>
`;
}

// ---------- reading a canvas file
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const plain = s => s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e] ?? m);
function tree(html) {
  const root = { tag: '#', a: {}, kids: [] }, stack = [root], src = (html.match(/<x-dc[^>]*>([\s\S]*)<\/x-dc>/) || [, html])[1].replace(/<helmet[\s\S]*?<\/helmet>/, '');
  for (const m of src.matchAll(/<!--[\s\S]*?-->|<(\/?)([a-z][\w-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|[^<]+/gi)) {
    const top = stack[stack.length - 1]; if (m[0].startsWith('<!--')) continue;
    if (!m[2]) { top.kids.push(plain(m[0])); continue; }
    const tag = m[2].toLowerCase();
    if (m[1]) { const i = stack.map(n => n.tag).lastIndexOf(tag); if (i > 0) stack.length = i; continue; }
    const a = {}; for (const x of (m[3] || '').matchAll(/([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) a[x[1].toLowerCase()] = plain(x[2] ?? x[3] ?? x[4] ?? '');
    const n = { tag, a, kids: [] }; top.kids.push(n); if (!m[4] && !['br', 'img', 'input', 'hr'].includes(tag)) stack.push(n);
  }
  return root;
}
const each = (n, f, up) => n.kids.forEach(c => { if (typeof c !== 'string') { f(c, n); each(c, f, n); } });
const hex = v => { const m = String(v).match(/^rgba?\(([^)]+)\)$/i); if (m) { const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat); if (p.length === 4 && p[3] < 1) return v; return '#' + p.slice(0, 3).map(x => Math.round(x).toString(16).padStart(2, '0')).join('').toUpperCase(); } return /^#[0-9a-f]{3}$/i.test(v) ? ('#' + [...v.slice(1)].map(x => x + x).join('')).toUpperCase() : isHex(v) ? v.toUpperCase() : v; };
const style = t => { const o = {}; for (const d of (t || '').split(/;(?![^(]*\))/)) { const i = d.indexOf(':'); if (i < 0) continue; let k = d.slice(0, i).trim().toLowerCase(), v = d.slice(i + 1).trim(); if (k === 'background') k = 'background-color'; v = v.replace(/rgba?\([^)]+\)|#[0-9a-f]{3,6}\b/gi, hex).replace(/-?\d*\.\d+/g, x => String(n2(+x))).replace(/\s+/g, ' ').replace(/"/g, "'"); o[k] = v; } return o; };
const written = n => { const out = ['']; const go = (x, first) => x.kids.forEach((c, i) => { if (typeof c === 'string') out[out.length - 1] += c; else if (c.tag === 'br') out.push(''); else { if (['div', 'p'].includes(c.tag) && (out.length > 1 || out[0])) out.push(''); go(c); } }); go(n); while (out.length > 1 && !out[out.length - 1].trim()) out.pop(); return out.map(t => t.replace(/ /g, ' ').replace(/\s*\n\s*/g, ' ').trim()); };
// Layers keep the number they were sent with ("_k", only in the copy under out/claude/), also after others were removed.
const stamp = (list, from, pre = '') => (list || []).forEach((l, i) => { l._k = from ? from[i]._k : pre + i; stamp(l.layers, from?.[i].layers, l._k + '.'); });
const bare = o => JSON.parse(JSON.stringify(o, (k, v) => k === '_k' ? undefined : v));
const find = (layers, key) => { const p = key.split('.').map(Number); let list = layers, l; for (const i of p) { l = list?.[i]; list = l?.layers; } return l; };

// ---------- the new style of one element -> the fields of its layer
function take(b, l, node, was, now, k, ox, oy, say) {
  const px = v => /^-?[\d.]+px$/.test(v || '') ? parseFloat(v) : null, ch = new Set([...Object.keys(was), ...Object.keys(now)].filter(x => was[x] !== now[x] && !(near(px(was[x]) ?? 1e9, px(now[x]) ?? -1e9)))), done = (...x) => x.forEach(y => ch.delete(y)), did = [];
  const set = (f, v, o = l) => { if (JSON.stringify(o[f]) !== JSON.stringify(v)) { did.push(`${f} ${JSON.stringify(o[f]) ?? '-'} -> ${JSON.stringify(v)}`); o[f] = v; } };
  const name = c => { const h = hex(c), t = b.stage === 'grey' ? GREY : b.theme || {}; return !isHex(h) ? null : Object.keys(t).find(x => hex(t[x]) === h) || h; };
  const paint = (prop, f) => { if (!ch.has(prop)) return; const c = now[prop] && name(now[prop]); if (c) { set(f, c); done(prop); } };
  const L = px(now.left), T = px(now.top), w = px(now.width), h = px(now.height), moved = ['left', 'top', 'width', 'height'].some(x => ch.has(x)), r1 = n => Math.round(n * 10) / 10;
  if (ch.has('opacity')) { set('opacity', now.opacity === undefined ? 1 : +now.opacity); done('opacity'); }
  if (ch.has('transform')) { const m = (now.transform || 'none').match(/^(?:none|rotate\((-?[\d.]+)deg\))$/); if (m && l.kind !== 'group') { set('rotate', +(m[1] || 0)); done('transform', 'transform-origin'); } }
  if (['rect', 'image', 'ellipse', 'svg', 'html'].includes(l.kind)) {
    const p = l.kind === 'svg' ? 0 : half(l);
    if (ch.has('border')) { const m = (now.border || '').match(/^([\d.]+)px solid (#\w{6})$/); if (m) { set('stroke', name(m[2])); set('strokeWidth', r1(m[1] / k)); } else if (!now.border || /none|^0/.test(now.border)) { delete l.stroke; delete l.strokeWidth; did.push('outline removed'); if (l.fill === undefined) l.fill = 'soft'; } if (m || !now.border || /none|^0/.test(now.border)) done('border'); }
    if (moved && [L, T, w, h].every(v => v !== null)) {
      const x = (L + ox) / k + p, y = (T + oy) / k + p, W = w / k - 2 * p, H = h / k - 2 * p;
      if (l.kind === 'ellipse') { set('x', r1(x + W / 2)); set('y', r1(y + H / 2)); set('rx', r1(W / 2)); if (l.ry || !near(W, H)) set('ry', r1(H / 2)); }
      else { set('x', r1(x)); set('y', r1(y)); if (ch.has('width') || ch.has('height')) { if (l.w || l.kind === 'html') set('w', r1(W)); if (l.h || l.kind === 'html') set('h', r1(H)); } }
      done('left', 'top', 'width', 'height');
    }
    if (l.kind === 'rect' && ch.has('border-radius')) { const r = px(now['border-radius'] || '0px'); if (r !== null) { set('radius', r1(Math.max(0, r / k - p))); done('border-radius'); } }
    if (l.kind === 'rect' || l.kind === 'ellipse') paint('background-color', 'fill');
  } else if (l.kind === 'text') {
    const t = written(node), old = lines(l); if (t.join('\n') !== old.map(x => x.trim()).join('\n')) { did.push(`words "${old.join(' / ')}" -> "${t.join(' / ')}"`); l.text = t.length > 1 ? t : t[0]; }
    const geo = moved || ch.has('font-size') || ch.has('line-height') || ch.has('text-align');
    const z = px(now['font-size']); if (ch.has('font-size') && z) { set('size', r1(z / k)); done('font-size'); }
    if (ch.has('line-height')) { const v = now['line-height'], u = /px$/.test(v) ? parseFloat(v) / z : /%$/.test(v) ? parseFloat(v) / 100 : +v; if (u) { set('leading', n2(u)); done('line-height'); } }
    if (ch.has('letter-spacing')) { const v = now['letter-spacing'] || '0', u = /em$/.test(v) ? parseFloat(v) : /px$/.test(v) ? parseFloat(v) / z : v === '0' || v === 'normal' ? 0 : null; if (u !== null) { set('tracking', n2(u)); done('letter-spacing'); } }
    if (ch.has('font-weight') && +now['font-weight']) { set('weight', +now['font-weight']); done('font-weight'); }
    const al = now['text-align'] || 'left', wide = w ?? null;
    if (geo && L !== null && T !== null) { if (ch.has('text-align') && ['left', 'center', 'right'].includes(al)) { set('align', al); done('text-align'); } if (al === 'left' || wide !== null) { set('x', r1((L + ox + (al === 'center' ? wide / 2 : al === 'right' ? wide : 0)) / k)); done('left', 'width'); } set('y', r1((T + oy) / k + rise(b, l))); done('top', 'height'); }
    if (!Array.isArray(l.fill)) paint('color', 'fill'); done('white-space', 'height', 'width');
  } else if (l.kind === 'path') {
    const q = span(parsePath(l.d)), p = half(l), s0 = l.scale || 1;
    if (moved && [L, T, w, h].every(v => v !== null)) { const a = w / k / (q.w + 2 * p), c = h / k / (q.h + 2 * p); if (Math.abs(a / c - 1) < .02) { const s = Math.abs(a / s0 - 1) < .003 ? s0 : n2(a); if (s !== s0) set('scale', s); set('x', r1((L + ox) / k - (q.x - p) * s)); set('y', r1((T + oy) / k - (q.y - p) * s)); done('left', 'top', 'width', 'height'); } }
    const el = node.kids.find(c => c.tag === 'path'); for (const f of ['fill', 'stroke']) { const v = el?.a[f], o = f === 'fill' && l.stroke && l.fill === undefined ? null : l[f] ?? (f === 'fill' ? 'soft' : null); if (v && v !== 'none' && isHex(hex(v)) && (!o || hex(v) !== hex(colour(b, o)))) set(f, name(v)); }
  } else if (l.kind === 'group' && moved && L !== null && T !== null) {
    if (!ch.has('width') && !ch.has('height')) { const a = l.at || [0, 0]; set('at', [r1(a[0] + (L - px(was.left)) / k), r1(a[1] + (T - px(was.top)) / k)]); done('left', 'top'); }
  }
  if (did.length) say('OK', `${l.name || l.kind}: ${did.join(', ')}`);
  if (ch.size) say('LOOK', `${l.name || l.kind}: ${[...ch].map(x => `${x} ${was[x] ?? '-'} -> ${now[x] ?? '-'}`).join('; ')}`);
}

// ---------- commands
const place = b => { const dir = path.join(b.dir, 'out', 'claude'); return { dir, index: path.join(dir, 'project', 'canvas.json'), files: path.join(dir, 'files.json'), up: path.join(dir, 'assets.json'), base: path.join(dir, `sent-${leaf(b)}.json`) }; };
const json = (f, d) => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : d, keep = (f, o) => fs.writeFileSync(f, JSON.stringify(o, null, 1));
const rel = p => path.relative(process.cwd(), p) || p;

// styles.json or looks.json as one long board, so that sending and bringing home work as for board.json
function flat(b) {
  const from = b.board ? load(path.resolve(b.dir, b.board)) : null, page = b.sketch ? 'ways' : 'looks', base = from || b, ids = new Set(), heads = [];
  const scenes = b.options.flatMap((o, i) => { heads.push({ id: `${page}-option-${i + 1}`, text: `${i + 1}. ${o.name}\n${o.why || ''}`.trim() }); const look = { theme: { ...base.theme, ...b.theme, ...o.theme }, fonts: { ...base.fonts, ...b.fonts, ...o.fonts } };
    return o.frames.map((f, j) => { const c = typeof f === 'string' ? from?.scenes.find(x => x.id === f) : f; if (!c) fail(`Option "${o.name}": no scene "${f}"${from ? ` in ${b.board}` : '; give "board": "board.json"'}`); const { no, start, end, ...q } = structuredClone(c); let id = `o${i + 1}-${String(q.id || `s${j + 1}`).toLowerCase().replace(/[^a-z0-9-]+/g, '-')}`; while (ids.has(id)) id += '-b'; ids.add(id); return { ...q, id, look, at: [i, j], label: `${i + 1}.${j + 1}` }; }); });
  const dir = path.join(b.dir, 'out', 'claude'), file = path.join(dir, `flat-${page}.json`), stage = b.sketch ? 'grey' : 'brand'; fs.mkdirSync(dir, { recursive: true }); keep(file, { brand: b.brand, ui: b.ui, language: b.language, ratio: b.ratio, size: b.size, voice: b.voice, options: b.options.length, page, stage, scenes });
  return Object.assign(load(file), { dir: b.dir, source: b.file, heads });
}
// what was changed on the canvas goes into the option it belongs to; a look that borrowed a scene of the board gets its own copy
function unflat(b, f, before) {
  const raw = JSON.parse(fs.readFileSync(b.file, 'utf8')), now = JSON.parse(fs.readFileSync(f.file, 'utf8')), told = []; let n = 0;
  now.scenes.forEach((s, k) => { if (JSON.stringify(s) === JSON.stringify(before.scenes[k])) return; n++; const { look, at: [i, j], label, id, ...q } = s, was = raw.options[i].frames[j]; if (typeof was === 'string') told.push(`INFO   ${label}: this look now has its own drawing of "${was}"; ${b.board} keeps the old one`); raw.options[i].frames[j] = typeof was === 'string' ? { id: was, ...q } : { ...was, ...q }; });
  (now.heads || []).forEach(([i, name, why]) => { n++; raw.options[i].name = name; raw.options[i].why = why; });
  if (n) keep(b.file, raw); return told;
}

export default async function (b, rest) {
  const at = rest.indexOf('--back');
  if (b.options) { const f = flat(b), before = JSON.parse(fs.readFileSync(f.file, 'utf8')); if (at < 0) { await bakeAll(f); return send(f, place(f)); } const l = await back(f, place(f), rest.slice(at + 1)); return [...unflat(b, f, before), ...l]; }
  return at >= 0 ? back(b, place(b), rest.slice(at + 1)) : send(b, place(b));
}
const bakeAll = b => bake(b.scenes.map(s => [own(b, s), [s]]));
function send(b, P) {
  fs.mkdirSync(path.join(P.dir, 'project'), { recursive: true });
  const U = words(b), up = json(P.up, {}), names = json(P.files, {}), page = leaf(b), [w, h] = b.size, out = [];
  const old = json(P.index, null), ix = old || { v: 3, createdOnFiles: { v: 1, at: new Date().toISOString().replace(/\.\d+/, '') }, title: b.page ? b.brand : b.title || b.brand, launch: { view: 'canvas' }, pages: [], boards: {}, order: [], notes: {}, designSystems: [] };
  ix.pages ||= []; ix.notes ||= {}; if (!ix.pages.some(p => p.id === page)) ix.pages.push({ id: page, name: U[page] }); ix.launch = { view: 'canvas', page }; ix.pages.sort((x, y) => (y.id === page) - (x.id === page)); // a canvas opens on its first page
  const cols = h > w ? 5 : b.scenes.length > 9 ? 4 : 3, tallNote = s => 120 + 92 * noteText(b, s).split('\n').reduce((n, t) => n + Math.ceil(t.length * 38 / (w - 60)), 0), send = ['project/canvas.json'], mine = new Set();
  const rows = [0]; for (let i = 0; i < b.scenes.length; i += cols) rows.push(rows[rows.length - 1] + h + 60 + Math.max(...b.scenes.slice(i, i + cols).map(tallNote)) + 200);
  // options: every option is a row of its own, its name and reason on a note at the left
  const spots = b.scenes.map((s, i) => ({ x: (i % cols) * (w + 120), y: rows[Math.floor(i / cols)] }));
  if (b.page) { const per = h > w ? 10 : 8; let y = 0; b.heads.forEach((hd, i) => { hd.y = y; const mineToo = b.scenes.map((s, k) => [s, k]).filter(([s]) => s.at[0] === i); for (let r = 0; r < mineToo.length; r += per) { const row = mineToo.slice(r, r + per); row.forEach(([, k], c) => { spots[k] = { x: c * (w + 120), y }; }); y += h + 60 + Math.max(...row.map(([s]) => noteText(b, s) ? tallNote(s) : 0)) + 200; } y += 200;
    ix.notes[hd.id] = { w: 1300, size: 'xl', fill: 'orange', page, x: -1500, y: hd.y, ...ix.notes[hd.id], text: hd.text }; });
    for (const id of Object.keys(ix.notes)) if (id.startsWith(`${page}-option-`) && !b.heads.some(q => q.id === id)) delete ix.notes[id]; }
  b.scenes.forEach((s, i) => {
    const key = `${page}/${s.id}`, f = names[key] ||= Object.values(names).includes('Main.dc.html') || ix.boards['Main.dc.html'] ? `${page}-${s.id}.dc.html` : 'Main.dc.html';
    const { x, y } = spots[i]; mine.add(f);
    const spot = ix.boards[f] || { x, y }; ix.boards[f] = { ...spot, w, h, page, title: `${s.label || s.no + '.'} ${s.name || s.see || s.id}` }; if (!ix.order.includes(f)) ix.order.push(f);
    const id = `${page}-${s.id}`, words = noteText(b, s); if (!words) delete ix.notes[id]; else ix.notes[id] = { w, size: 'xl', fill: 'gray', page, ...ix.notes[id], x: ix.boards[f].x, y: ix.boards[f].y + h + 60, text: words };
    fs.writeFileSync(path.join(P.dir, 'project', f), artboard(own(b, s), s, up)); send.push('project/' + f);
  });
  for (const [k, f] of Object.entries(names)) if (k.startsWith(page + '/') && !mine.has(f)) { delete ix.boards[f]; delete ix.notes[k.replace('/', '-')]; ix.order = ix.order.filter(x => x !== f); delete names[k]; out.push(`remove   project/${f}`); }
  const sentNow = JSON.parse(fs.readFileSync(b.file, 'utf8')); sentNow.scenes.forEach(s => stamp(s.layers)); keep(P.index, ix); keep(P.files, names); keep(P.base, sentNow);
  const need = [...[b, ...b.scenes.map(s => own(b, s))].flatMap(x => Object.values(x.fonts || {}).map(f => f.file)), ...(b.stage === 'brand' ? b.scenes.flatMap(s => { const r = [], go = l => l.forEach(x => { if (x.kind === 'image' && x.src) r.push(x.src); if (x.layers) go(x.layers); }); go(s.layers || []); return r; }) : [])].filter((f, i, a) => f && !up[f] && a.indexOf(f) === i);
  return [`folder   ${P.dir}`, ...send.map(f => 'send     ' + f), ...out, ...need.map(f => `upload   ${f}  ${asset(b, f)}`), ...(need.length ? [`Upload these first, write {"file": "/_blob/..."} to ${rel(P.up)}, and run this again.`] : [])];
}

async function back(b, P, files) {
  if (!files.length) fail('Name the files that were read from the canvas: --back canvas.json a.dc.html b.dc.html');
  if (!fs.existsSync(P.base)) fail(`${rel(P.base)} is missing: this was never sent to a canvas in this stage.`);
  const raw = JSON.parse(fs.readFileSync(b.file, 'utf8')), sent = Object.assign(load(P.base), { dir: b.dir }), up = json(P.up, {}), names = json(P.files, {}), log = [], U = words(b), home = path.basename(b.source || b.file); let ix = null, got = 0; await bakeAll(sent);
  const same = (x, y) => JSON.stringify(x) === JSON.stringify(bare(y)), rawSent = JSON.parse(fs.readFileSync(P.base, 'utf8')), stale = {};
  for (const r of raw.scenes) { const r0 = rawSent.scenes.find(x => x.id === r.id); if (r0 && same(r.layers || [], r0.layers || [])) stamp(r.layers, r0.layers); else stale[r.id] = r0?.layers; }
  for (const f of files) {
    const t = fs.readFileSync(f, 'utf8'); if (/^\s*\{/.test(t)) { const o = JSON.parse(t); if (o.boards) ix = o; continue; }
    const nodes = {}, extra = []; let scene, stage; const doc = tree(t); each(doc, n => { if (n.a['data-scene']) { scene = n.a['data-scene']; stage = n.a['data-stage']; } });
    if (!scene) { log.push(['LOOK', '-', `${path.basename(f)}: an artboard that is not from this board`]); continue; }
    if (stage !== leaf(b)) continue; got++;
    const s = sent.scenes.find(x => x.id === scene), mine = s && own(sent, s), r = raw.scenes.find(x => x.id === scene), r0 = rawSent.scenes.find(x => x.id === scene), say = (k, m) => log.push([k, s?.label ?? s?.no ?? scene, m]);
    if (!s || !r) { say('LOOK', `this scene is no longer in ${home}`); continue; }
    const base = {}; each(tree(artboard(mine, s, up)), n => { if (n.a['data-l'] !== undefined) base[n.a['data-l']] = n; });
    each(doc, (n, p) => { const k = n.a['data-l']; if (k !== undefined && base[k] && !nodes[k]) nodes[k] = n; else if (!n.a['data-scene'] && !n.a['data-arrow'] && !inside(doc, n)) extra.push(n); });
    if (scene in stale) { say('LOOK', `${home} changed after it was sent: this scene was not read back`); continue; }
    const gone = Object.keys(base).filter(k => !nodes[k]);
    const visit = (list, pre, k, ox, oy) => list.forEach((l0, i) => { const path0 = pre + i, key = l0._k, now = nodes[key]; if (!now) return; const l = find(r.layers, path0); take({ ...mine }, l, now, style(base[key].a.style), style(now.a.style), k, ox, oy, say); if (l0.layers) { const K = k * (l0.scale || 1), q = inner(mine, l0, K); visit(l0.layers, path0 + '.', K, q[0], q[1]); } if (l0.kind === 'image' && now.a.src !== base[key].a.src) say('LOOK', `${l0.name || 'image'}: a picture was put in: ${now.a.src || '(in the page)'}`); });
    visit(s.layers || [], '', 1, 0, 0);
    const prune = list => { for (let i = (list || []).length - 1; i >= 0; i--) if (gone.includes(list[i]._k)) { say('OK', `${list[i].name || list[i].kind}: removed`); list.splice(i, 1); } else prune(list[i].layers); }; prune(r.layers);
    const seq = n => n.kids.filter(c => c.a?.['data-l'] !== undefined).map(c => +c.a['data-l'].split('.').pop()); each(doc, n => { const q = seq(n); if (q.some((v, i) => i && v < q[i - 1])) say('LOOK', `other order of layers in front of each other: ${n.kids.filter(c => c.a?.['data-l']).map(c => c.a['data-name']).join(', ')}`); });
    for (const n of extra) say('LOOK', `new: <${n.tag}> ${written(n).join(' / ').slice(0, 120)} [${(n.a.style || '').slice(0, 240)}]`);
  }
  if (ix) {
    const page = leaf(b), of = k => ix.boards[names[`${page}/${k}`]];
    for (const s of raw.scenes) {
      if (!of(s.id)) { log.push(['LOOK', s.id, 'its artboard was deleted on the canvas']); continue; }
      const n = ix.notes?.[`${page}-${s.id}`], s0 = sent.scenes.find(x => x.id === s.id), no = s0?.label ?? s0?.no ?? s.id; if (s0 && !n && !noteText(sent, s0)) continue; if (!n) { log.push(['LOOK', no, 'its note was deleted']); continue; } if (!s0 || n.text === noteText(sent, s0)) continue;
      const v = {}; for (const line of n.text.split('\n')) { const f = FIELDS.find(x => line.toLowerCase().startsWith(U[x].toLowerCase() + ':')); if (f) { v[f] = line.slice(U[f].length + 1).trim(); } else if (line.trim()) log.push(['LOOK', no, `written in the note: ${line.trim()}`]); }
      for (const f of FIELDS) { const now = v[f] ?? '', o = f === 'cut' ? s.cut?.how || '' : f === 'duration' ? s.duration : s[f] || ''; if (f === 'duration') { const d = parseFloat(now.replace(',', '.')); if (d && d !== o) { s.duration = r3(d); log.push(['OK', no, `${f} ${o} -> ${d}`]); } } else if (now !== o) { if (f === 'cut') { if (s.cut) s.cut.how = now; else if (now) s.cut = { type: 'cut', how: now }; } else s[f] = now; log.push(['OK', no, `${f}: "${o}" -> "${now}"`]); } }
    }
    const order = raw.scenes.filter(s => of(s.id)).map(s => ({ id: s.id, ...of(s.id) })).sort((p, q) => Math.abs(p.y - q.y) > b.size[1] / 2 ? p.y - q.y : p.x - q.x).map(s => s.id), here = raw.scenes.filter(s => of(s.id)).map(s => s.id);
    if (order.join() !== here.join()) log.push(['LOOK', '-', `the artboards now stand in this order: ${order.join(', ')}`]);
    for (const [i, hd] of (b.heads || []).entries()) { const n = ix.notes?.[hd.id]; if (!n || n.text.trim() === hd.text) continue; const [a, ...rest] = n.text.trim().split('\n'), name = a.replace(/^\d+\.\s*/, '').trim(); (raw.heads ||= []).push([i, name, rest.join('\n').trim()]); log.push(['OK', '-', `option ${i + 1}: name and reason "${hd.text.replace(/\n/g, ' / ')}" -> "${n.text.trim().replace(/\n/g, ' / ')}"`]); }
    const known = new Set([...raw.scenes.map(s => `${page}-${s.id}`), ...(b.heads || []).map(q => q.id)]); for (const [id, n] of Object.entries(ix.notes || {})) if (!known.has(id) && (n.page || ix.pages?.[0]?.id) === page && n.text) log.push(['LOOK', '-', `a new note: ${n.text}`]);
    keep(P.index, ix);
  } else log.push(['LOOK', '-', 'canvas.json was not among the files: notes, order and new stickies were not read']);
  const changed = log.some(x => x[0] === 'OK'); if (changed) { const old = path.join(P.dir, `${home.replace(/\.json$/, '')}-before-${Date.now()}.json`); fs.copyFileSync(b.source || b.file, old); keep(b.file, bare(raw)); for (const [id, l] of Object.entries(stale)) { const x = raw.scenes.find(s => s.id === id); if (x && l) x.layers = l; } keep(P.base, raw); log.push(['INFO', '-', `as it was before:  ${rel(old)}`]); }
  return [...log.map(([k, s, m]) => `${k.padEnd(5)}  ${s === '-' ? '' : `scene ${s}: `}${m}`), `${got} scenes read, ${log.filter(x => x[0] === 'OK').length} changes taken into ${home}, ${log.filter(x => x[0] === 'LOOK').length} to look at`];
}
// is this element part of something that belongs to a layer (a path in a drawing, a coloured line of a text)?
function inside(doc, n) { let r = false; const go = (x, own) => x.kids.forEach(c => { if (typeof c === 'string') return; const o = own || (c.a['data-l'] !== undefined && !['div'].includes(c.tag)) || c.a['data-arrow'] !== undefined || c.a['data-picture-slot'] !== undefined; if (c === n && (own || c.tag === 'br')) r = true; go(c, o); }); go(doc, false); return r; }
