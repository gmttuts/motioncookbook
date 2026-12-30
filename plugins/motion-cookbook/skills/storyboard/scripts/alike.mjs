// Do two looks look the same? Compares the pictures of the options on a sheet, frame by frame: where things stand, which colours, how much edge and surface.
// It cannot judge taste. It catches one thing: the same drawing with another ground or grain, offered as a second look.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
async function measure(src, sets) {
  const im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'), W = 64, H = 36; const g = c.getContext('2d', { willReadFrequently: true });
  const read = ([x, y, w, h]) => { c.width = W * 4; c.height = H * 4; g.imageSmoothingQuality = 'high'; g.drawImage(im, x + 2, y + 2, w - 4, h - 4, 0, 0, W * 4, H * 4); const d = g.getImageData(0, 0, W * 4, H * 4).data, n = W * H * 16, L = new Float32Array(n), hist = new Float32Array(64), small = new Float32Array(W * H * 3); let edge = 0;
    for (let i = 0; i < n; i++) { const r = d[i * 4], q = d[i * 4 + 1], b = d[i * 4 + 2]; L[i] = .3 * r + .6 * q + .1 * b; hist[(r >> 6) * 16 + (q >> 6) * 4 + (b >> 6)] += 1 / n; const k = ((i / (W * 4) | 0) >> 2) * W + ((i % (W * 4)) >> 2); small[k * 3] += r / 16; small[k * 3 + 1] += q / 16; small[k * 3 + 2] += b / 16; }
    const E = new Uint8Array(n); for (let y = 1; y < H * 4 - 1; y++) for (let x = 1; x < W * 4 - 1; x++) { const i = y * W * 4 + x, m = Math.hypot(L[i + 1] - L[i - 1], L[i + W * 4] - L[i - W * 4]); if (m > 28) { E[i] = 1; edge++; } }
    return { small, hist, E, edge }; };
  const F = sets.map(s => s.map(read)), near = (a, b, w) => { let hit = 0, n = 0; for (let y = 3; y < H * 4 - 3; y++) for (let x = 3; x < W * 4 - 3; x++) { const i = y * w + x; if (!a[i]) continue; n++; let f = 0; for (let v = -2; v <= 2 && !f; v++) for (let u = -2; u <= 2; u++) if (b[i + v * w + u]) { f = 1; break; } hit += f; } return n ? hit / n : 1; };
  const out = []; for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { const n = Math.min(F[i].length, F[j].length); let place = 0, colour = 0, lines = 0; for (let k = 0; k < n; k++) { const a = F[i][k], b = F[j][k]; let s = 0; for (let q = 0; q < a.small.length; q++) s += Math.abs(a.small[q] - b.small[q]); place += s / a.small.length / 255; let h = 0; for (let q = 0; q < 64; q++) h += Math.abs(a.hist[q] - b.hist[q]); colour += h / 2; lines += (near(a.E, b.E, W * 4) + near(b.E, a.E, W * 4)) / 2; } out.push({ a: i, b: j, place: place / n, colour: colour / n, lines: lines / n }); }
  return out;
}
export async function alike(html, png) {
  const { sheet } = await import('./shoot.mjs'); const sets = await sheet(html, '', `JSON.stringify([...document.querySelectorAll('.styles article')].map(a=>[...a.querySelectorAll('.fr')].map(f=>{const r=f.getBoundingClientRect();return [r.x+scrollX,r.y+scrollY,r.width,r.height]})))`);
  if (sets.length < 2) return []; const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alike-')), page = path.join(dir, 'a.html');
  fs.writeFileSync(page, `<!doctype html><meta charset="utf-8"><body></body><script>window.read=(${measure})(${JSON.stringify('data:image/png;base64,' + fs.readFileSync(png).toString('base64'))},${JSON.stringify(sets)})</script>`);
  try { return await sheet(page, '', 'window.read.then(r=>JSON.stringify(r))'); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
