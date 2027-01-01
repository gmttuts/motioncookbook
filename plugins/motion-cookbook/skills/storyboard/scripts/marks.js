// Runs inside the page of an HTML frame. Finds what a reader of Vietnamese sees at once and a machine does not:
// marks (dấu) cut off or touched by another line, words lying on words, and large words cut by an edge.
// On purpose? data-crop on the element (or data-decor on decoration) keeps it quiet.
function marks(min = 36) {
  const g = document.createElement('canvas').getContext('2d'), bare = c => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC'), out = { lost: [], touch: [], over: [], edge: [] }, L = [];
  const w = document.createTreeWalker(document.body, 4); let line = 0;
  for (let n; (n = w.nextNode()) && L.length < 900;) {
    const p = n.parentElement; if (!p || /^(SCRIPT|STYLE|TITLE)$/i.test(p.tagName) || !n.data.trim() || p.closest('[data-crop],[data-decor],defs')) continue;
    const s = getComputedStyle(p), fs = parseFloat(s.fontSize); if (s.visibility === 'hidden' || +s.opacity < .15) continue;
    let m = new DOMMatrix(), clip = [0, 0, innerWidth, innerHeight], skip = false;
    for (let e = p; e && e !== document.documentElement; e = e.parentElement) { const c = getComputedStyle(e); if (c.transform !== 'none') m = new DOMMatrix(c.transform).multiply(m); if (+c.opacity < .15) skip = true; const t = e.getAttribute('transform') || ''; if (/rotate\((?!0[ ,)])/.test(t)) skip = true; if ((c.overflow !== 'visible' || c.clipPath !== 'none') && e !== document.body && !/^(svg|text|tspan|g)$/i.test(e.tagName)) { const r = e.getBoundingClientRect(); clip = [Math.max(clip[0], r.left), Math.max(clip[1], r.top), Math.min(clip[2], r.right), Math.min(clip[3], r.bottom)]; } }
    const turn = Math.abs(Math.atan2(m.b, m.a)) * 57.3; if (skip || !m.is2D || turn > 9 || p.closest('textPath')) continue;
    g.font = `${s.fontStyle} ${s.fontWeight} ${fs}px ${s.fontFamily}`; if ('letterSpacing' in g) g.letterSpacing = '0px';
    const up = s.textTransform === 'uppercase', r = document.createRange(); let i = 0, lastY = null, gap = true; line++;
    for (const c0 of n.data) { const at = i; i += c0.length; if (!c0.trim()) { gap = true; continue; } r.setStart(n, at); r.setEnd(n, i); const b = r.getBoundingClientRect(); if (!b.width || !b.height) continue;
      const c = (up ? c0.toUpperCase() : c0).normalize('NFC'), q = g.measureText(c), o = g.measureText(bare(c)), H = q.fontBoundingBoxAscent + q.fontBoundingBoxDescent, k = b.height / H, size = fs * k; if (size < min) continue;
      const y = b.top + q.fontBoundingBoxAscent * k; if (lastY !== null && Math.abs(y - lastY) > size * .5) line++; lastY = y;
      L.push({ c, gap, size, line, el: p, clip, x0: b.left - q.actualBoundingBoxLeft * k, x1: b.left + q.actualBoundingBoxRight * k, y0: y - q.actualBoundingBoxAscent * k, y1: y + q.actualBoundingBoxDescent * k, b0: y - o.actualBoundingBoxAscent * k, b1: y + o.actualBoundingBoxDescent * k, mark: bare(c) !== c && c !== 'đ' && c !== 'Đ' }); gap = false; }
  }
  const word = a => { const l = L.filter(x => x.line === a.line), i = l.indexOf(a); let s = ''; let j = i; while (j > 0 && !l[j].gap) j--; do s += l[j++].c; while (j < l.length && !l[j].gap); return s; }, add = (k, t) => { if (!out[k].includes(t) && out[k].length < 6) out[k].push(t); }, hit = (a, x0, y0, x1, y1) => Math.max(0, Math.min(a.x1, x1) - Math.max(a.x0, x0)) * Math.max(0, Math.min(a.y1, y1) - Math.max(a.y0, y0));
  for (const a of L) {
    const [cx, cy, cX, cY] = a.clip, t = a.size * .02, seen = a.x1 > cx && a.x0 < cX && a.y1 > cy && a.y0 < cY; if (!seen) continue;
    if (a.mark && a.b0 > cy - a.size * .2 && a.b1 < cY + a.size * .2 && (a.b0 - a.y0 > t && a.y0 < cy - t || a.y1 - a.b1 > t && a.y1 > cY + t) && a.x0 > cx - a.size * .3 && a.x1 < cX + a.size * .3) add('lost', word(a));
    const inside = hit(a, cx, cy, cX, cY) / ((a.x1 - a.x0) * (a.y1 - a.y0) || 1); if (inside < .8 && a.size >= 56) add('edge', word(a));
    if (a.mark) for (const o of L) { if (o.line === a.line || o === a || Math.abs(o.y1 - a.y1) < a.size * .1) continue; const g3 = a.size * .015, top = a.b0 - a.y0 > t && hit(o, a.x0 - g3, a.y0 - g3, a.x1 + g3, a.b0) > 0, low = a.y1 - a.b1 > t && hit(o, a.x0 - g3, a.b1, a.x1 + g3, a.y1 + g3) > 0; if (top || low) { add('touch', word(a) + ' / ' + word(o)); break; } }
    for (const o of L) if (o.line > a.line && o.el !== a.el && !(a.el.contains(o.el) || o.el.contains(a.el)) && a.c !== o.c) { const v = hit(o, a.x0, a.y0, a.x1, a.y1) / (Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (o.x1 - o.x0) * (o.y1 - o.y0)) || 1); if (v > .12) { add('over', word(a) + ' / ' + word(o)); break; } }
  }
  return out;
}
