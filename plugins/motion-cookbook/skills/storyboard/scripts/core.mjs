// Shared by every script: reads board.json and turns each scene into plain shapes
// (rect, ellipse, path, text, image, group) in frame pixels. The board and all four
// exports are drawn from these shapes, so they cannot drift apart. No dependencies.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

export const SIZES = { '16:9': [1920, 1080], '9:16': [1080, 1920], '1:1': [1080, 1080], '4:5': [1080, 1350], '21:9': [2560, 1080] };
export const GREY = { bg: '#F2F2F2', ink: '#2A2A2A', mute: '#8C8C8C', accent: '#8A8A8A', on: '#FFFFFF', soft: '#E6E6E6', dark: '#4A4A4A' };
export const KINDS = ['rect', 'ellipse', 'path', 'text', 'image', 'svg', 'html', 'group'];

export function load(file) {
  const f = path.resolve(file);
  let b;
  try { b = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { fail(`Cannot read ${f}: ${e.message}`); }
  b.file = f; b.dir = path.dirname(f);
  b.size = b.size || SIZES[b.ratio];
  if (!b.size) fail(`Unknown ratio "${b.ratio}". Use ${Object.keys(SIZES).join(', ')}, or give "size": [w, h].`);
  b.fps = b.fps || 30; b.stage = b.stage || 'grey'; b.round = b.round || 1; b.ui = b.ui || 'en';
  b.voice = b.voice || { mode: 'none' };
  let t = 0;
  b.scenes = (b.scenes || []).map((s, i) => { const o = { ...s, no: i + 1, id: s.id || `s${i + 1}`, start: r3(t) }; t += +s.duration || 0; o.end = r3(t); return o; });
  b.total = r3(t);
  return b;
}
export const fail = m => { console.error('ERROR  ' + m); process.exit(1); };
export const r3 = n => Math.round(n * 1000) / 1000;
const r2 = n => Math.round(n * 100) / 100;
export const pad = n => String(n).padStart(2, '0');
export const asset = (b, src) => path.isAbsolute(src) ? src : path.join(b.dir, src);

// ---------- colour
export const isHex = c => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c || '');
const full = h => (h.length === 4 ? '#' + [...h.slice(1)].map(x => x + x).join('') : h).toUpperCase();
export const rgb = h => { h = full(h); return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); };
export const lum = h => { const [r, g, b] = rgb(h).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
export function colour(b, c, stage = b.stage) {
  if (c == null || c === 'none') return null;
  if (stage === 'grey') {
    if (GREY[c]) return GREY[c];
    const h = b.theme?.[c] || c;
    if (!isHex(h)) return GREY.soft;
    const v = Math.round(rgb(h).reduce((s, x, i) => s + x * [.299, .587, .114][i], 0) * 255).toString(16).padStart(2, '0');
    return full('#' + v + v + v);
  }
  const h = b.theme?.[c] || (isHex(c) ? c : GREY[c]);
  if (!isHex(h)) fail(`Colour "${c}" is neither in "theme" nor a hex value`);
  return full(h);
}

// ---------- 2D matrix [a b c d e f]
const I = [1, 0, 0, 1, 0, 0];
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const ap = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const move = (x, y) => [1, 0, 0, 1, x, y], zoom = (s, t = s) => [s, 0, 0, t, 0, 0];
const turn = d => { const a = d * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [c, s, -s, c, 0, 0]; };
const around = (d, x, y) => mul(mul(move(x, y), turn(d)), move(-x, -y));
const angle = m => Math.atan2(m[1], m[0]) * 180 / Math.PI, size = m => Math.hypot(m[0], m[1]);
const straight = m => Math.abs(m[1]) < 1e-6 && Math.abs(m[2]) < 1e-6 && Math.abs(m[0] - m[3]) < 1e-6;

// ---------- SVG path -> cubic points [x, y, inX, inY, outX, outY] (absolute handles)
export function parsePath(d) {
  const tk = d.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || [], subs = [];
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, cur = null, lc = null, lq = null;
  const n = () => +tk[i++], P = (px, py) => [px, py, px, py, px, py];
  const flag = () => { const t = tk[i]; if (t.length > 1 && /^[01]/.test(t)) { tk[i] = t.slice(1); return +t[0]; } i++; return +t; };
  const curve = (a, b, c, e, X, Y) => { const l = cur.pts[cur.pts.length - 1]; l[4] = a; l[5] = b; cur.pts.push([X, Y, c, e, X, Y]); x = X; y = Y; };
  const begin = () => { if (!cur) { cur = { closed: false, pts: [P(x, y)] }; subs.push(cur); } };
  while (i < tk.length) {
    if (/[a-zA-Z]/.test(tk[i])) cmd = tk[i++]; else if (!cmd) break;
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase(), ox = rel ? x : 0, oy = rel ? y : 0;
    if (C === 'M') { x = ox + n(); y = oy + n(); sx = x; sy = y; cur = { closed: false, pts: [P(x, y)] }; subs.push(cur); cmd = rel ? 'l' : 'L'; lc = lq = null; continue; }
    if (C === 'Z') { if (cur) { cur.closed = true; const f = cur.pts[0], l = cur.pts[cur.pts.length - 1]; if (cur.pts.length > 1 && Math.hypot(f[0] - l[0], f[1] - l[1]) < 1e-3) { f[2] = l[2]; f[3] = l[3]; cur.pts.pop(); } } x = sx; y = sy; cur = null; cmd = ''; lc = lq = null; continue; }
    begin();
    if (C === 'L') { x = ox + n(); y = oy + n(); cur.pts.push(P(x, y)); lc = lq = null; }
    else if (C === 'H') { x = ox + n(); cur.pts.push(P(x, y)); lc = lq = null; }
    else if (C === 'V') { y = oy + n(); cur.pts.push(P(x, y)); lc = lq = null; }
    else if (C === 'C') { const a = ox + n(), b = oy + n(), c = ox + n(), e = oy + n(); curve(a, b, c, e, ox + n(), oy + n()); lc = [c, e]; lq = null; }
    else if (C === 'S') { const a = lc ? 2 * x - lc[0] : x, b = lc ? 2 * y - lc[1] : y, c = ox + n(), e = oy + n(); curve(a, b, c, e, ox + n(), oy + n()); lc = [c, e]; lq = null; }
    else if (C === 'Q' || C === 'T') {
      const q = C === 'Q' ? [ox + n(), oy + n()] : lq ? [2 * x - lq[0], 2 * y - lq[1]] : [x, y], X = ox + n(), Y = oy + n();
      curve(x + 2 / 3 * (q[0] - x), y + 2 / 3 * (q[1] - y), X + 2 / 3 * (q[0] - X), Y + 2 / 3 * (q[1] - Y), X, Y); lq = q; lc = null;
    } else if (C === 'A') {
      let rx = Math.abs(n()), ry = Math.abs(n()); const ph = n() * Math.PI / 180, fa = flag(), fs_ = flag(), X = ox + n(), Y = oy + n(); lc = lq = null;
      if (!rx || !ry) { x = X; y = Y; cur.pts.push(P(x, y)); continue; }
      const c = Math.cos(ph), s = Math.sin(ph), dx = (x - X) / 2, dy = (y - Y) / 2, x1 = c * dx + s * dy, y1 = -s * dx + c * dy;
      const L = x1 * x1 / (rx * rx) + y1 * y1 / (ry * ry); if (L > 1) { rx *= Math.sqrt(L); ry *= Math.sqrt(L); }
      const k = (fa === fs_ ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1) / (rx * rx * y1 * y1 + ry * ry * x1 * x1)));
      const cx1 = k * rx * y1 / ry, cy1 = -k * ry * x1 / rx, cx = c * cx1 - s * cy1 + (x + X) / 2, cy = s * cx1 + c * cy1 + (y + Y) / 2;
      const t1 = Math.atan2((y1 - cy1) / ry, (x1 - cx1) / rx); let dt = Math.atan2((-y1 - cy1) / ry, (-x1 - cx1) / rx) - t1;
      if (fs_ && dt < 0) dt += 2 * Math.PI; if (!fs_ && dt > 0) dt -= 2 * Math.PI;
      const N = Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-9), st = dt / N, h = 4 / 3 * Math.tan(st / 4);
      const E = (u, v) => [cx + c * rx * u - s * ry * v, cy + s * rx * u + c * ry * v];
      for (let j = 0; j < N; j++) { const a = t1 + j * st, b = a + st, p = E(Math.cos(a) - h * Math.sin(a), Math.sin(a) + h * Math.cos(a)), q = E(Math.cos(b) + h * Math.sin(b), Math.sin(b) - h * Math.cos(b)), e = j === N - 1 ? [X, Y] : E(Math.cos(b), Math.sin(b)); curve(p[0], p[1], q[0], q[1], e[0], e[1]); }
    } else fail(`Path command "${cmd}" is not known in: ${d.slice(0, 60)}`);
  }
  return subs.filter(s => s.pts.length > 1);
}
const K = .5522847498;
export function rectPath(x, y, w, h, r = 0) {
  r = Math.min(r, w / 2, h / 2);
  if (!r) return `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
  const k = r * (1 - K), X = x + w, Y = y + h;
  return `M${x + r} ${y}H${X - r}C${X - k} ${y} ${X} ${y + k} ${X} ${y + r}V${Y - r}C${X} ${Y - k} ${X - k} ${Y} ${X - r} ${Y}H${x + r}C${x + k} ${Y} ${x} ${Y - k} ${x} ${Y - r}V${y + r}C${x} ${y + k} ${x + k} ${y} ${x + r} ${y}Z`;
}
const ellPath = (x, y, a, b) => `M${x - a} ${y}A${a} ${b} 0 1 1 ${x + a} ${y}A${a} ${b} 0 1 1 ${x - a} ${y}Z`;
const bend = (subs, m) => subs.map(s => ({ closed: s.closed, pts: s.pts.map(p => [...ap(m, p[0], p[1]), ...ap(m, p[2], p[3]), ...ap(m, p[4], p[5])].map(r2)) }));
export const pathD = subs => subs.map(s => { const p = s.pts, o = [`M${p[0][0]} ${p[0][1]}`]; const seg = (a, b) => (a[4] === a[0] && a[5] === a[1] && b[2] === b[0] && b[3] === b[1]) ? `L${b[0]} ${b[1]}` : `C${a[4]} ${a[5]} ${b[2]} ${b[3]} ${b[0]} ${b[1]}`; for (let i = 1; i < p.length; i++) o.push(seg(p[i - 1], p[i])); if (s.closed) { const l = p[p.length - 1]; if (seg(l, p[0])[0] === 'C') o.push(seg(l, p[0])); o.push('Z'); } return o.join(''); }).join('');

// ---------- a logo or icon file (.svg) -> layers
export function readSvg(file, ink = '#000000') {
  const src = fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>/g, ''), warn = [];
  const cls = {}, stops = {};
  for (const m of src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) for (const r of m[1].replace(/<!\[CDATA\[|\]\]>/g, '').matchAll(/([^{}]+)\{([^}]*)\}/g)) for (const s of r[1].split(',')) cls[s.trim().replace(/^\./, '')] = { ...cls[s.trim().replace(/^\./, '')], ...css(r[2]) };
  for (const m of src.matchAll(/<(linear|radial)Gradient([^>]*)>([\s\S]*?)<\/\1Gradient>/g)) { const id = /\bid="([^"]+)"/.exec(m[2])?.[1], c = /stop-color[=:]\s*"?(#[0-9a-fA-F]{3,6})/.exec(m[3])?.[1]; if (id && c) stops[id] = c; }
  const root = /<svg\b([^>]*)>/.exec(src); if (!root) fail(`${file} is not an SVG`);
  const ra = attrs(root[1]); let vb = (ra.viewBox || '').split(/[\s,]+/).map(Number); if (vb.length !== 4) vb = [0, 0, parseFloat(ra.width) || 100, parseFloat(ra.height) || 100];
  const out = [], st = [{ m: I, fill: '#000000', stroke: null, sw: 1, o: 1, off: false }];
  const named = { black: '#000000', white: '#FFFFFF', red: '#FF0000' };
  const col = c => { if (c == null) return undefined; c = c.trim(); if (c === 'none' || c === 'transparent') return null; if (c === 'currentColor') return ink; if (isHex(c)) return full(c); const u = /url\(["']?#([^)"']+)/.exec(c); if (u) { warn.push(`gradient "${u[1]}" became one flat colour`); return full(stops[u[1]] || ink); } const r = /rgba?\(([^)]+)\)/.exec(c); if (r) return '#' + r[1].split(/[\s,/]+/).slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join('').toUpperCase(); return named[c] || ink; };
  for (const m of src.matchAll(/<(\/?)([a-zA-Z]+)\b((?:"[^"]*"|'[^']*'|[^>"'])*?)(\/?)>/g)) {
    const [, end, tag, raw, self] = m; if (tag === 'svg' || tag === 'style') continue;
    const skip = ['defs', 'clipPath', 'mask', 'symbol', 'pattern', 'filter', 'linearGradient', 'radialGradient', 'metadata', 'title', 'desc'].includes(tag);
    if (end) { if (tag === 'g' || skip) st.length > 1 && st.pop(); continue; }
    const a = attrs(raw), s = { ...a, ...Object.assign({}, ...(a.class || '').split(/\s+/).map(c => cls[c] || {})), ...css(a.style || '') }, up = st[st.length - 1];
    const now = { m: a.transform ? mul(up.m, tf(a.transform)) : up.m, fill: col(s.fill) === undefined ? up.fill : col(s.fill), stroke: col(s.stroke) === undefined ? up.stroke : col(s.stroke), sw: s['stroke-width'] ? parseFloat(s['stroke-width']) : up.sw, o: up.o * (s.opacity != null ? +s.opacity : 1), off: up.off || skip || s.display === 'none' };
    if ((a['clip-path'] || a.mask) && !now.off) warn.push('a clip or mask inside the file was ignored: compare with the original');
    if (tag === 'g' || skip) { if (!self) st.push(now); continue; }
    if (now.off) continue;
    const v = k => parseFloat(a[k]) || 0; let d = null;
    if (tag === 'path') d = a.d; else if (tag === 'rect') d = rectPath(v('x'), v('y'), v('width'), v('height'), v('rx') || v('ry'));
    else if (tag === 'circle') d = ellPath(v('cx'), v('cy'), v('r'), v('r')); else if (tag === 'ellipse') d = ellPath(v('cx'), v('cy'), v('rx'), v('ry'));
    else if (tag === 'line') d = `M${v('x1')} ${v('y1')}L${v('x2')} ${v('y2')}`;
    else if (tag === 'polygon' || tag === 'polyline') { const p = (a.points || '').trim().split(/[\s,]+/); d = 'M' + p.join(' ') + (tag === 'polygon' ? 'Z' : ''); }
    else if (tag === 'text' || tag === 'image' || tag === 'use') { warn.push(`<${tag}> in the file was left out: ask for outlines`); continue; } else continue;
    if (!d) continue;
    const box = mul(now.m, I), subs = bend(parsePath(d), mul(move(-vb[0], -vb[1]), box));
    out.push({ kind: 'path', name: a.id || `${tag} ${out.length + 1}`, subs, fill: now.fill, stroke: now.stroke, sw: now.stroke ? now.sw * size(now.m) : 0, opacity: now.o, rule: s['fill-rule'] === 'evenodd' ? 'evenodd' : 'nonzero' });
  }
  return { w: vb[2], h: vb[3], shapes: out, warn: [...new Set(warn)] };
}
const attrs = s => Object.fromEntries([...s.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(m => [m[1], m[2] ?? m[3]]));
const css = s => Object.fromEntries(s.split(';').map(x => x.split(':').map(y => y.trim())).filter(x => x[1]));
function tf(s) { let m = I; for (const [, f, a] of s.matchAll(/(\w+)\(([^)]*)\)/g)) { const v = a.trim().split(/[\s,]+/).map(Number); m = mul(m, f === 'matrix' ? v : f === 'translate' ? move(v[0], v[1] || 0) : f === 'scale' ? zoom(v[0], v[1] ?? v[0]) : f === 'rotate' ? (v.length > 1 ? around(v[0], v[1], v[2]) : turn(v[0])) : I); } return m; }

// ---------- picture size without any library
export function pictureSize(file) {
  const b = fs.readFileSync(file);
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20), 'png'];
  if (b[0] === 0xff && b[1] === 0xd8) { let i = 2; while (i < b.length) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5), 'jpg']; i += 2 + (m === 0xff || (m >= 0xd0 && m <= 0xd9) ? 0 : b.readUInt16BE(i + 2)); } }
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') { const t = b.toString('latin1', 12, 16); if (t === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3), 'webp']; if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff, 'webp']; const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1, 'webp']; }
  if (b.toString('latin1', 0, 3) === 'GIF') return [b.readUInt16LE(6), b.readUInt16LE(8), 'gif'];
  return null;
}

// ---------- fonts
export const font = (b, k = 'main') => b.fonts?.[k] || b.fonts?.main || { family: 'Inter' };
const STYLE = { 100: 'Thin', 200: 'ExtraLight', 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold', 900: 'Black' };
export const styleName = w => STYLE[Math.round(w / 100) * 100] || 'Regular';
export const psName = (f, w) => f.ps?.[w] || `${f.family.replace(/\s+/g, '')}-${styleName(w)}`;
const seen = {};
// the weight a font file can show: all of them for a variable font, one for any other
export const faceWeight = (b, k) => { const m = metrics(b, k), f = font(b, k); return !m.read || m.variable ? '100 900' : String(f.weight || 600); };
export function metrics(b, k) { // ascent and descent as shares of the size
  const f = font(b, k), key = f.file || f.family; if (seen[key]) return seen[key];
  let r = { asc: .969, desc: .241, read: false };
  try {
    let d = fs.readFileSync(asset(b, f.file)), tab = {};
    if (d.toString('latin1', 0, 4) === 'wOF2') {
      const n = d.readUInt16BE(12), comp = d.readUInt32BE(20); let p = 48, off = 0; const T = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep'];
      const b128 = () => { let v = 0, c; do { c = d[p++]; v = v * 128 + (c & 127); } while (c & 128); return v; };
      for (let i = 0; i < n; i++) { const fl = d[p++], id = fl & 63, ver = fl >> 6; let t = T[id] || (id === 47 ? 'fvar' : undefined); if (id === 63) { t = d.toString('latin1', p, p + 4); p += 4; } let len = b128(); const orig = len; if ((['glyf', 'loca'].includes(t) || id === 10 || id === 11) ? ver !== 3 : ver !== 0) len = b128(); tab[t] = [off, orig]; off += len; }
      d = zlib.brotliDecompressSync(d.subarray(p, p + comp));
    } else { const n = d.readUInt16BE(4); for (let i = 0; i < n; i++) { const o = 12 + i * 16; tab[d.toString('latin1', o, o + 4)] = [d.readUInt32BE(o + 8)]; } }
    const em = d.readUInt16BE(tab.head[0] + 18), h = tab.hhea[0];
    r = { asc: d.readInt16BE(h + 4) / em, desc: -d.readInt16BE(h + 6) / em, read: true, variable: !!tab.fvar };
  } catch { /* keep the usual values */ }
  return seen[key] = r;
}

// ---------- one scene -> shapes in frame pixels
export function shapes(b, scene, stage = b.stage) {
  const grey = stage === 'grey', C = c => colour(b, c, stage), svgs = {};
  const base = (l, k) => ({ kind: k, name: l.name || l.text?.toString().slice(0, 40) || k, opacity: l.opacity ?? 1, ...(l.decor ? { decor: true } : {}), ...(l.held ? { held: true } : {}) });
  const ink = l => ({ fill: l.fill === null || (l.stroke && l.fill === undefined) ? null : C(l.fill ?? 'soft'), stroke: l.stroke ? C(l.stroke) : null, sw: l.stroke ? (l.strokeWidth || 6) : 0 });
  const P = (l, d, m) => ({ ...base(l, 'path'), subs: bend(parsePath(d), m), ...ink(l), sw: (l.stroke ? (l.strokeWidth || 6) : 0) * size(m), rule: l.rule || 'nonzero' });
  const one = (l, m0) => {
    if (l.stage && l.stage !== stage) return [];
    let m = m0; const mid = l.kind === 'text' || l.kind === 'path' ? [l.x || 0, l.y || 0] : [(l.x || 0) + (l.w || 0) / 2, (l.y || 0) + (l.h || 0) / 2];
    if (l.kind === 'ellipse') { mid[0] = l.x; mid[1] = l.y; }
    if (l.rotate && l.kind !== 'group') m = mul(m, around(l.rotate, ...(l.pivot || mid)));
    if (l.kind === 'rect') {
      if (!straight(m)) return [P(l, rectPath(l.x, l.y, l.w, l.h, l.radius), m)];
      const s = m[0], [x, y] = ap(m, l.x, l.y); return [{ ...base(l, 'rect'), x: r2(x), y: r2(y), w: r2(l.w * s), h: r2(l.h * s), r: r2(Math.min(l.radius || 0, l.w / 2, l.h / 2) * s), ...ink(l), sw: (l.stroke ? l.strokeWidth || 6 : 0) * s }];
    }
    if (l.kind === 'ellipse') {
      const a = l.rx, c = l.ry || l.rx; if (!straight(m)) return [P(l, ellPath(l.x, l.y, a, c), m)];
      const s = m[0], [x, y] = ap(m, l.x, l.y); return [{ ...base(l, 'ellipse'), x: r2(x), y: r2(y), rx: r2(a * s), ry: r2(c * s), ...ink(l), sw: (l.stroke ? l.strokeWidth || 6 : 0) * s }];
    }
    if (l.kind === 'path') return [P(l, l.d, mul(m, mul(move(l.x || 0, l.y || 0), zoom(l.scale || 1))))];
    if (l.kind === 'text') {
      const s = size(m), [x, y] = ap(m, l.x, l.y), f = font(b, l.font), ln = [].concat(l.text), w = l.weight || f.weight || 600;
      return [{ ...base(l, 'text'), name: l.name || ln.join(' ').slice(0, 40), x: r2(x), y: r2(y), size: r2(l.size * s), rot: r2(angle(m)), align: l.align || 'left', leading: r2((l.leading || 1.12) * l.size * s), track: l.tracking ?? 0, font: l.font || 'main', weight: w, lines: ln.map((t, i) => ({ t: String(t).normalize('NFC'), fill: C([].concat(l.fill ?? 'ink')[i] ?? [].concat(l.fill ?? 'ink')[0]) })) }];
    }
    if (l.kind === 'svg') {
      const key = l.src; const g = svgs[key] ||= readSvg(asset(b, l.src), b.theme?.ink || '#000000'), s = l.w ? l.w / g.w : l.h / g.h, M = mul(m, mul(move(l.x, l.y), zoom(s)));
      const paint = c => c == null ? null : grey ? colour({ theme: {} }, c, 'grey') : (l.fill ? C(l.fill) : c);
      return [{ ...base(l, 'group'), file: l.src, children: g.shapes.map(p => ({ ...p, subs: bend(p.subs, M), fill: paint(p.fill), stroke: paint(p.stroke), sw: p.sw * size(M) })) }];
    }
    if (l.kind === 'html') return grey ? [] : fail(`Scene ${scene.no}: ${l.src} was not turned into a picture first (bake.mjs).`);
    if (l.kind === 'image') {
      if (grey || !l.src) {
        const label = l.alt || l.name || 'image', z = Math.max(30, Math.min(56, l.w * .06), Math.min(l.w, l.h) * .06), soft = l.grey === 'plain';
        return one({ kind: 'group', name: l.name || label, opacity: l.opacity, layers: [
          { kind: 'rect', name: 'box', x: l.x, y: l.y, w: l.w, h: l.h, radius: l.radius, fill: '#E2E2E2' },
          ...(soft ? [] : [{ kind: 'path', name: 'cross', d: `M${l.x} ${l.y}L${l.x + l.w} ${l.y + l.h}M${l.x + l.w} ${l.y}L${l.x} ${l.y + l.h}`, stroke: '#CDCDCD', strokeWidth: 4 },
          ...(label && l.w > z * label.length * .55 ? [{ kind: 'text', name: 'label', x: l.x + l.w / 2, y: l.y + l.h / 2 + z * .35, size: z, align: 'center', text: label, fill: '#5E5E5E', halo: 1 }] : [])])] }, m);
      }
      const s = size(m), sz = pictureSize(asset(b, l.src)); if (!sz) fail(`Cannot read the picture ${l.src}`);
      const c = ap(m, l.x + l.w / 2, l.y + l.h / 2), w = l.w * s, h = l.h * s;
      return [{ ...base(l, 'image'), x: r2(c[0] - w / 2), y: r2(c[1] - h / 2), w: r2(w), h: r2(h), r: r2((l.radius || 0) * s), rot: r2(angle(m)), src: l.src, iw: sz[0], ih: sz[1], type: sz[2], fit: l.fit || 'cover', ...(l.html ? { html: l.html } : {}), ...(l.words ? { words: [].concat(l.words).join(' ') } : {}) }];
    }
    if (l.kind === 'group') {
      const g = mul(m, mul(move(...(l.at || [0, 0])), mul(turn(l.rotate || 0), zoom(l.scale || 1))));
      const o = { ...base(l, 'group'), children: (l.layers || []).flatMap(k => one(k, g)) };
      if (l.clip) { const [x, y, w, h, r = 0] = l.clip; o.clip = bend(parsePath(rectPath(x, y, w, h, r)), g); }
      return [o];
    }
    fail(`Scene ${scene.no}: layer kind "${l.kind}" is not known. Use ${KINDS.join(', ')}.`);
  };
  return (scene.layers || []).flatMap(l => one(l, I));
}

// ---------- shapes -> SVG
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
let uid = 0;
export function toSvg(b, list, { href = s => s, arrows = [], outer = '', ids = false } = {}) {
  const [W, H] = b.size, defs = [];
  const at = p => (ids ? ` id="${esc(p.name.replace(/\s+/g, '-'))}"` : '') + (p.opacity < 1 ? ` opacity="${p.opacity}"` : '') + (p.decor && !ids ? ' data-decor="1"' : '');
  const ink = p => ` fill="${p.fill || 'none'}"` + (p.stroke ? ` stroke="${p.stroke}" stroke-width="${r2(p.sw)}" stroke-linecap="round" stroke-linejoin="round"` : '');
  const one = p => {
    if (p.kind === 'rect') return `<rect${at(p)} x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}"${p.r ? ` rx="${p.r}"` : ''}${ink(p)}/>`;
    if (p.kind === 'ellipse') return `<ellipse${at(p)} cx="${p.x}" cy="${p.y}" rx="${p.rx}" ry="${p.ry}"${ink(p)}/>`;
    if (p.kind === 'path') return `<path${at(p)} d="${pathD(p.subs)}"${p.rule === 'evenodd' ? ' fill-rule="evenodd"' : ''}${ink(p)}/>`;
    if (p.kind === 'text') { const f = font(b, p.font); return `<text${at(p)} x="${p.x}" y="${p.y}" font-family="${esc(f.family)}" font-size="${p.size}" font-weight="${p.weight}"${p.track ? ` letter-spacing="${r2(p.track * p.size)}"` : ''} text-anchor="${{ left: 'start', center: 'middle', right: 'end' }[p.align]}"${p.rot ? ` transform="rotate(${p.rot} ${p.x} ${p.y})"` : ''}>${p.lines.map((l, i) => `<tspan x="${p.x}" y="${r2(p.y + i * p.leading)}" fill="${l.fill}">${esc(l.t)}</tspan>`).join('')}</text>`; }
    if (p.kind === 'image') { const id = 'clip-' + (++uid), t = p.rot ? ` transform="rotate(${p.rot} ${r2(p.x + p.w / 2)} ${r2(p.y + p.h / 2)})"` : ''; if (p.r) defs.push(`<clipPath id="${id}"><rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${p.r}"/></clipPath>`); return `<g${at(p)}${t}><image href="${esc(href(p.src))}" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" preserveAspectRatio="xMidYMid ${p.fit === 'contain' ? 'meet' : 'slice'}"${p.r ? ` clip-path="url(#${id})"` : ''}/></g>`; }
    let cl = ''; if (p.clip) { const id = 'clip-' + (++uid); defs.push(`<clipPath id="${id}"><path d="${pathD(p.clip)}"/></clipPath>`); cl = ` clip-path="url(#${id})"`; }
    return `<g${at(p)}${cl}>${p.children.map(one).join('')}</g>`;
  };
  const body = list.map(one).join('');
  const mv = arrows.map(d => `<path d="${esc(d)}" fill="none" stroke="#fff" stroke-width="${W * .0125}" stroke-linecap="round" opacity=".9"/><path d="${esc(d)}" fill="none" stroke="#1F6BFF" stroke-width="${W * .006}" stroke-linecap="round" marker-end="url(#mv)"/>`).join('');
  if (mv) defs.push('<marker id="mv" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4.6" markerHeight="4.6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#1F6BFF"/></marker>');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"${outer}>${defs.length ? `<defs>${defs.join('')}</defs>` : ''}<rect width="${W}" height="${H}" fill="${colour(b, 'bg', b.stage)}"/>${body}${mv}</svg>`;
}
export const walk = (list, f) => list.forEach(p => { f(p); if (p.children) walk(p.children, f); });

// ---------- words and time
export const syllables = (t, lang) => lang === 'vi' ? (t.match(/[\p{L}\p{N}]+/gu) || []).length : (t.match(/[\p{L}\p{N}]+(?:[’'][\p{L}]+)?/gu) || []).length;
export const speed = b => b.voice?.speed || (b.language === 'vi' ? 4 : 2.3); // syllables or words a second
export const spoken = s => (s.say || s.voice || '').trim();
export function voiceTime(b, s) { const t = spoken(s); if (!t) return 0; const n = Math.max(0, (t.match(/[.!?…]+(?=\s)/g) || []).length); return Math.round((syllables(t, b.language) / speed(b) + n * .33) * 10) / 10; }
export const clock = t => `${Math.floor(t / 60)}:${pad(Math.floor(t % 60))}` + (r3(t % 1) ? String(r3(t % 1)).slice(1) : '');
// ---------- helpers for the exports
export function box(subs) { // true bounds of curves
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const add = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
  const at = (a, b, c, d, t) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
  for (const s of subs) { const n = s.pts.length; for (let i = 0; i < n; i++) { const p = s.pts[i]; add(p[0], p[1]); if (i === n - 1 && !s.closed) break; const q = s.pts[(i + 1) % n];
    for (const k of [0, 1]) { const [a, b, c, d] = [p[k], p[4 + k], q[2 + k], q[k]], A = -a + 3 * b - 3 * c + d, B = 2 * (a - 2 * b + c), C = b - a; let r = []; if (Math.abs(A) < 1e-9) { if (B) r = [-C / B]; } else { const D = B * B - 4 * A * C; if (D >= 0) r = [(-B + Math.sqrt(D)) / (2 * A), (-B - Math.sqrt(D)) / (2 * A)]; } for (const t of r) if (t > 0 && t < 1) add(at(p[0], p[4], q[2], q[0], t), at(p[1], p[5], q[3], q[1], t)); } } }
  return { x: r2(x0), y: r2(y0), w: r2(x1 - x0), h: r2(y1 - y0) };
}
export const shift = (subs, dx, dy, k = 1) => subs.map(s => ({ closed: s.closed, pts: s.pts.map(p => p.map((v, i) => r2((v + (i % 2 ? dy : dx)) * k))) }));
export const toPath = p => p.kind === 'path' ? p.subs : parsePath(p.kind === 'ellipse' ? ellPath(p.x, p.y, p.rx, p.ry) : rectPath(p.x, p.y, p.w, p.h, p.r));
export const rotateSubs = (subs, deg, x = 0, y = 0) => bend(subs, around(deg, x, y));
// a sketch or a look that goes to a design app gets its own folder (b.tag), so that it never covers the storyboard's
export const outDir = (b, name) => path.join(b.dir, 'out', b.tag ? `${name}-${b.tag}` : name);
export function put(b, dir, name, text) { const d = outDir(b, dir); fs.mkdirSync(d, { recursive: true }); const f = path.join(d, name); fs.writeFileSync(f, text); return path.relative(process.cwd(), f); }

// a new folder for each hand-over of code, so that work done in an earlier one stays
export function freshDir(b, name) { let n = `${name}-round-${b.round}`, i = 2; while (fs.existsSync(path.join(b.dir, 'out', n))) n = `${name}-round-${b.round}-${i++}`; return n; }
// the numbered drawings of an earlier round, made by these scripts
export function sweep(b, name) { const d = outDir(b, name); if (fs.existsSync(d)) for (const f of fs.readdirSync(d)) if (/^\d\d+-[a-z0-9-]+\.svg$/.test(f)) fs.unlinkSync(path.join(d, f)); }
