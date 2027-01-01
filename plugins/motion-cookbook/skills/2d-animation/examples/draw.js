// Second half of the kit: what makes a drawn figure look drawn, and stop like a body. Load it after scripts/character.js.
// Plain script: window.DRAW. Every function depends only on what it is given; units are pixels, x to the right, y down.
//   stroke()   a line as a filled shape: its width follows the pressure of the hand
//   settle()   what hangs swings on after a stop, and comes to an exact rest
//   stand()    a walk ends on two feet, the one in the air first
//   spine()    one line of action from hip to neck; shoulders turn against the hips
//   arc()      the way of a hand: a curve, never a straight line
//   hold()     an arm that must reach what it holds; it says so when it cannot
//   clearBrow()  a face of lines in which brow and lid never cross
//   curve(), rough(), path()   smooth outlines from a few points, with the small faults of a hand
//   paint(), edge(), tile()    a flat shape with light and shadow masses and a dry brush at their border
(() => {
const { cl, mix, span, rnd, rot, EASE, ik } = CHAR, TAU = Math.PI * 2, dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** Soft noise along a line, -1 to 1. */
const noise = (x, seed = 0) => { const i = Math.floor(x), f = x - i, e = f * f * (3 - 2 * f); return mix(rnd(i + seed * 57.3), rnd(i + 1 + seed * 57.3), e) * 2 - 1; };

/** A smooth line through points. A third number of 1 makes a point a corner: [x, y, 1]. */
function curve(pts, closed = false, n = 8) {
  const N = pts.length, at = (i) => (closed ? pts[(i + N) % N] : pts[cl(i, 0, N - 1)]), out = [];
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const a = at(i - 1), p = at(i), q = at(i + 1), b = at(i + 2), d = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(...d) || 1, tan = (u, v, w) => { const k = L / ((dist(u, v) + dist(v, w)) || 1); return [(w[0] - u[0]) * k, (w[1] - u[1]) * k]; }, m = p[2] ? d : tan(a, p, q), k = q[2] ? d : tan(p, q, b);
    for (let s = 0; s < n; s++) { const t = s / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((j) => (2 * t3 - 3 * t2 + 1) * p[j] + (t3 - 2 * t2 + t) * m[j] + (3 * t2 - 2 * t3) * q[j] + (t3 - t2) * k[j])); }
  }
  if (!closed) out.push(pts[N - 1].slice(0, 2)); return out;
}
/** Moves an outline in and out a little, like paint at the edge of a brush. Give another seed every two pictures and the line boils. */
function rough(P, amp = 1, seed = 1, len = 14) { let d = 0; return P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = dist(a, b) || 1, h = amp * noise((d += dist(a, p)) / len, seed); return [p[0] - (b[1] - a[1]) / l * h, p[1] + (b[0] - a[0]) / l * h]; }); }
function path(P, closed = true) { const g = new Path2D(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (closed) g.closePath(); return g; }

/** A line with the pressure of a hand. press: widths along the way as parts of w, e.g. [.2, 1, .7, .05]. bend: how much wider where it turns. dry: last part of the line in which the brush runs out of ink. */
function stroke(c, pts, { w = 10, press = [.25, 1, .8, .1], colour = "#1b1916", bend = .35, seed = 1, grit = .5, dry = 0, smooth = true } = {}) {
  let P = smooth && pts.length > 2 ? curve(pts) : pts; const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + dist(P[i], P[i - 1])); const T = S.at(-1); if (T < .5) return;
  const n = Math.max(6, Math.min(240, Math.ceil(T / 4))); let k = 0; P = Array.from({ length: n + 1 }, (_, i) => { const d = T * i / n; while (k < S.length - 2 && S[k + 1] < d) k++; return mix(P[k], P[k + 1], cl((d - S[k]) / ((S[k + 1] - S[k]) || 1))); });
  const W = (u) => { const x = u * (press.length - 1), i = Math.min(press.length - 2, Math.floor(x)), f = x - i; return mix(press[i], press[i + 1], f * f * (3 - 2 * f)); }, turn = P.map((p, i) => { const a = P[Math.max(0, i - 3)], b = P[Math.min(n, i + 3)], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], l = Math.hypot(...u) * Math.hypot(...v); return l ? Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) : 0; });
  const nrm = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = dist(a, b) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), half = P.map((_, i) => .5 * w * W(i / n) * (1 + bend * Math.min(1, turn[i] * 1.6)));
  const side = (s, to = 1) => P.slice(0, Math.round(n * to) + 1).map((p, i) => { const h = half[i] * s + grit * noise(i * .3, seed + s * 3); return [p[0] + nrm[i][0] * h, p[1] + nrm[i][1] * h]; });
  c.fillStyle = colour; const end = 1 - dry; c.fill(path([...side(1, end), ...side(-1, end).reverse()])); c.beginPath(); c.arc(P[0][0], P[0][1], Math.max(.2, half[0] * .96), 0, TAU); c.fill();
  if (!dry) { c.beginPath(); c.arc(P[n][0], P[n][1], Math.max(.2, half[n] * .96), 0, TAU); c.fill(); }
  else { const m = Math.max(4, Math.round(w / 2.2)), i0 = Math.round(n * end) - 1; c.strokeStyle = colour; c.lineCap = "round"; for (let j = 0; j < m; j++) { const v = (j + .5) / m * 2 - 1, to = Math.round(mix(i0, n, .25 + .75 * rnd(j * 3.1 + seed))); c.lineWidth = w / m * (.5 + .8 * rnd(j + seed * 7)); c.beginPath(); for (let i = Math.max(0, i0 - 2); i <= to; i++) { const h = half[Math.min(i, n)] * v; c.lineTo(P[i][0] + nrm[i][0] * h, P[i][1] + nrm[i][1] * h); } c.stroke(); } }
}

/** What is added to a part after the body has stopped at t0: hair, strap, belly, sleeve. Starts at 0, swings past, and is exactly 0 after "rest" seconds. late: seconds behind the body. */
const settle = (t, t0, { amp = 1, swings = 2.4, rest = .8, late = 0 } = {}) => { const d = t - t0 - late; return d <= 0 || d >= rest ? 0 : amp * Math.sin(TAU * swings * d) * (1 - d / rest) ** 2; };
/** The end of a walk: both feet down. W from CHAR.walk, held still since t0. The foot in the air lands first, then the other closes up. X: where the two feet shall stand. */
function stand(W, t, t0, X, { ground = () => 0, ankle = 16, dur = .24, lift = 14 } = {}) {
  const order = !W.feet[1].down && W.feet[0].down ? [1, 0] : [0, 1];
  return W.feet.map((f, k) => { const p = EASE.inout(span(t, t0 + order.indexOf(k) * dur * 1.05, dur)), far = Math.min(1, Math.abs(f.x - X[k]) / 30); return { x: mix(f.x, X[k], p), y: mix(f.y, ground(X[k]) - ankle, p) - lift * far * Math.sin(Math.PI * p), a: f.a * (1 - p), down: p === 0 ? f.down : p === 1 }; });
}
/** One curve from hip to neck. lean: angle at the hip, bend: how much more it turns on the way up (- arches the back), turn: -1 to 1, the chest turns against the hips. at(u) gives [x, y, angle] for u 0 to 1. */
function spine(hip, L, lean = 0, bend = 0, turn = 0, wide = 24) {
  const P = [[...hip, lean]], n = 12; for (let i = 1; i <= n; i++) { const a = lean + bend * (i - .5) / n, [x, y] = P[i - 1]; P.push([x + L / n * Math.sin(a), y - L / n * Math.cos(a), lean + bend * i / n]); }
  const at = (u) => { if (u <= 0 || u >= 1) { const [x, y, a] = u <= 0 ? P[0] : P[n], d = (u <= 0 ? u : u - 1) * L; return [x + d * Math.sin(a), y - d * Math.cos(a), a]; } const i = Math.min(n - 1, Math.floor(u * n)); return mix(P[i], P[i + 1], u * n - i); }, off = (u, d) => { const [x, y, a] = at(u); return [x + d * Math.cos(a), y + d * Math.sin(a)]; };
  return { at, off, neck: at(1), shoulders: [off(.86, -wide * turn), off(.86, wide * turn)], hips: [off(0, wide * .6 * turn), off(0, -wide * .6 * turn)] };
}
/** A point on the way from a to b, on a curve. k: how far it swings out, as a part of the way; the sign says to which side. */
const arc = (a, b, p, k = .18) => { const h = 4 * p * (1 - p) * k; return [mix(a[0], b[0], p) - (b[1] - a[1]) * h, mix(a[1], b[1], p) + (b[0] - a[0]) * h]; };
/** An arm that holds something. If the thing is too far, the shoulder gives way by up to "give" pixels; if that is not enough, DRAW.misses gets a line: lower the hips, lean, or step closer. */
const misses = []; function hold(a, target, l1, l2, side = 1, give = 14, who = "hand") { const d = dist(a, target), over = d - (l1 + l2 - 1); let s = a; if (over > 0) s = mix(a, target, Math.min(give, over) / d); const k = ik(s, target, l1, l2, side), gap = dist(k.end, target); if (gap > 1.5) misses.push(`${who}: ${gap.toFixed(0)} px short`); return { ...k, shoulder: s, gap }; }

/** For faces made of lines: a low or slanted brow already is the upper lid. Gives back a face in which the two never cross. Use it before FACE.ink(). */
const clearBrow = (f) => { const o = { ...f }; for (const k of ["L", "R"]) if (Math.abs(f["tilt" + k]) > .3 || f["brow" + k] < -.1) { o["lid" + k] = 0; o["open" + k] = f["open" + k] > .3 ? Math.max(.72, f["open" + k]) : f["open" + k]; o["brow" + k] = Math.max(-.12 + .3 * Math.abs(f["tilt" + k]), f["brow" + k]); } return o; };

// Paint. The tiles are made once from fixed numbers, so the same picture comes out each time.
const TILES = new Map(), GRID = new Map(); let zoom = 1;
const field = (kind) => { if (GRID.has(kind)) return GRID.get(kind); const N = 384, lay = (gx, gy, s) => { const g = Array.from({ length: gx * gy }, (_, i) => rnd(i * 1.37 + s)); return (x, y) => { const u = x / N * gx, v = y / N * gy, i = Math.floor(u), j = Math.floor(v), e = (q) => q * q * (3 - 2 * q), a = e(u - i), b = e(v - j), q = (m, n) => g[((n + gy) % gy) * gx + (m + gx) % gx]; return mix(mix(q(i, j), q(i + 1, j), a), mix(q(i, j + 1), q(i + 1, j + 1), a), b); }; };
  const L = kind === "brush" ? [[lay(9, 110, 3), .5], [lay(26, 190, 9), .32], [lay(6, 12, 5), .3]] : kind === "speck" ? [[lay(190, 190, 2), .7], [lay(92, 92, 8), .3], [lay(9, 9, 4), .1]] : [[lay(180, 180, 1), .5], [lay(60, 190, 7), .25], [lay(190, 60, 6), .25]];
  const A = new Float32Array(N * N); let lo = 9, hi = -9; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0; for (const [f, k] of L) v += f(x, y) * k; A[y * N + x] = v; lo = Math.min(lo, v); hi = Math.max(hi, v); } const S = Float32Array.from(A).sort(), rank = (v) => { let a = 0, b = S.length; while (a < b) { const m = (a + b) >> 1; S[m] < v ? (a = m + 1) : (b = m); } return a / S.length; }; for (let i = 0; i < A.length; i++) A[i] = rank(A[i]); GRID.set(kind, { N, A }); return GRID.get(kind); };
/** A pattern of one colour that covers only a part (0 to 1) of the ground, in streaks ("brush"), grains ("speck") or fibres ("paper"). */
function tile(c, colour, cover, kind = "brush", angle = -.5) { const key = [colour, cover.toFixed(2), kind].join(); let t = TILES.get(key); if (!t) { const { N, A } = field(kind); t = document.createElement("canvas"); t.width = t.height = N; const x = t.getContext("2d", { willReadFrequently: true }); x.fillStyle = colour; x.fillRect(0, 0, N, N); const I = x.getImageData(0, 0, N, N); for (let i = 0; i < A.length; i++) I.data[i * 4 + 3] *= cl((cover - A[i]) * 14 + .5); x.putImageData(I, 0, 0); TILES.set(key, t); } const p = c.createPattern(t, "repeat"); p.setTransform(new DOMMatrix().rotate(angle * 57.3).scale(.8 / zoom)); return p; }
/** Call inside a clip: a mass of shadow or light whose border is a dry brush. P: outline, w: width of the torn border. */
function edge(c, P, colour, w = 22, { angle = -.5, kind = "brush" } = {}) { const g = P instanceof Path2D ? P : path(P); c.fillStyle = colour; c.fill(g); c.lineJoin = "round"; for (const [k, v] of [[.35, .8], [.65, .55], [1, .3], [1.5, .12]]) { c.strokeStyle = tile(c, colour, v, kind, angle); c.lineWidth = w * k * 2; c.stroke(g); } }
/** A painted shape: ground colour, brush marks, then masses inside its outline: [[points, colour, border], ...]. Returns the path. */
function paint(c, pts, colour, masses = [], { closed = true, seed = 1, amp = .9, marks = .1, markColour = "#fff", angle = -.5, flat = false, kind = "brush" } = {}) {
  const P = rough(flat ? pts : curve(pts, closed), amp, seed), g = path(P); c.fillStyle = colour; c.fill(g); c.save(); c.clip(g); if (marks) { c.save(); c.globalAlpha *= marks; c.fillStyle = tile(c, markColour, .42, kind, angle); c.fill(g); c.restore(); } for (const [m, col, w = 18, a = angle] of masses) edge(c, Array.isArray(m) ? curve(m, true) : m, col, w, { angle: a, kind }); c.restore(); return g;
}
window.DRAW = { noise, curve, rough, path, stroke, settle, stand, spine, arc, hold, misses, clearBrow, tile, edge, paint, dist, set zoom(z) { zoom = z; }, get zoom() { return zoom; } };
})();
