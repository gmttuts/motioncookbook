// A small 2D character kit for a canvas. Everything is a function of time: the same t always gives the same picture.
//   ik()      two bones reach a point: hands hold things, feet stay on the ground
//   walk()    feet that never slide, for a walk or a run, on any ground
//   act()     poses at times; parts follow one another instead of moving together
//   limb()    a tapered arm or leg; body, head and hands are yours to draw
//   squash(), spring(), blink(), hop(), mouth(), twos()
// Plain script: window.CHAR. Units are pixels, x to the right, y down.
(() => {
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, p) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], p)) : a + (b - a) * p), span = (t, a, d) => cl((t - a) / d), rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, rot = (a, x, y) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const EASE = { linear: (p) => p, inout: (p) => (p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2), out: (p) => 1 - (1 - p) ** 3, in: (p) => p ** 3, snap: (p) => (p < .5 ? 16 * p ** 5 : 1 - (2 - 2 * p) ** 5 / 2), over: (p) => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2, wind: (p) => p * p * (2.6 * p - 1.6) };
/** Drawings per second: 12 looks drawn by hand, 24 like film. Quantise the time of the character, not of the camera. */
const twos = (t, n = 12) => Math.floor(t * n + 1e-6) / n;
/** 0 -> 1 with a swing past the end. f swings a second, d how fast they die. */
const spring = (t, f = 3, d = 7) => (t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(2 * Math.PI * f * t));
/** Scale along and across a movement; the area stays the same. v > 0 stretches, v < 0 squashes. */
const squash = (v) => { const s = Math.exp(cl(v, -.7, .7)); return [s, 1 / s]; };
/** 1 open, 0 shut. A blink takes 4 drawings and comes every 2 to 5 s; heads that turn blink too: pass the times. */
const blink = (t, seed = 1, at = []) => { const one = (d) => (d < 0 || d > .17 ? 1 : d < .05 ? 1 - d / .05 : d < .09 ? 0 : (d - .09) / .08); let o = 1, a = .8 + 2 * rnd(seed); while (a < t + .2) { o = Math.min(o, one(t - a)); a += 2 + 3 * rnd(seed + a); } for (const x of at) o = Math.min(o, one(t - x)); return o; };
/** Where the knee or elbow is, and the end that can really be reached. side: 1 or -1, which way it bends. */
function ik(a, b, l1, l2, side = 1) { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6; const m = l1 + l2 - .5; if (d > m) { dx *= m / d; dy *= m / d; d = m; } const g = Math.atan2(dy, dx), k = Math.acos(cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * side; return { joint: [a[0] + l1 * Math.cos(g - k), a[1] + l1 * Math.sin(g - k)], end: [a[0] + dx, a[1] + dy], full: d >= m - .6 }; }
/** Outline of a limb from a over joint j to b. w: widths at a, j, b. soft 0 = sharp joint, .9 = rubber hose. */
function limbPath(a, j, b, w, soft = .45) {
  const L = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]), P = [], r = cl(soft, .02, .98), s0 = mix(a, j, 1 - r), s1 = mix(j, b, r); for (let i = 0; i <= 6; i++) P.push(mix(a, s0, i / 6)); for (let i = 1; i <= 12; i++) { const t = i / 12; P.push(mix(mix(s0, j, t), mix(j, s1, t), t)); } for (let i = 1; i <= 6; i++) P.push(mix(s1, b, i / 6));
  const D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + L(P[i], P[i - 1])); const T = D.at(-1) || 1, mid = L(a, j) / (L(a, j) + L(j, b) || 1), A = [], B = []; P.forEach((p, i) => { const q = P[Math.min(P.length - 1, i + 1)], o = P[Math.max(0, i - 1)], n = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, u = D[i] / T, h = (u < mid ? mix(w[0], w[1], u / mid) : mix(w[1], w[2], (u - mid) / (1 - mid || 1))) / 2, nx = -(q[1] - o[1]) / n * h, ny = (q[0] - o[0]) / n * h; A.push([p[0] + nx, p[1] + ny]); B.push([p[0] - nx, p[1] - ny]); }); return { left: A, right: B.reverse(), a, b, r0: w[0] / 2, r1: w[2] / 2 };
}
function limb(c, a, j, b, w, fill, { soft = .45, line, lw = 4 } = {}) { const p = limbPath(a, j, b, w, soft), g = new Path2D(); p.left.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); const e = Math.atan2(p.left.at(-1)[1] - b[1], p.left.at(-1)[0] - b[0]); g.arc(b[0], b[1], p.r1, e, e - Math.PI, true); p.right.forEach(([x, y]) => g.lineTo(x, y)); const s = Math.atan2(p.right.at(-1)[1] - a[1], p.right.at(-1)[0] - a[0]); g.arc(a[0], a[1], p.r0, s, s - Math.PI, true); g.closePath(); if (line) { c.strokeStyle = line; c.lineWidth = lw * 2; c.lineJoin = "round"; c.stroke(g); } c.fillStyle = fill; c.fill(g); return g; }
/** A step from the way travelled, so that a foot on the ground stays where it is.
 *  s: how far the body has come; o.step length of one step; o.duty part of the time a foot stands (.6 walk, .35 run); o.lift; o.toe, o.heel from the ankle; o.ground(x) height.
 *  Returns the ankles with their angle, the bob of the hips (+ is lower), and the swing of both arms (-1 to 1). */
function walk(s, o = {}) {
  const S = o.step || 120, duty = o.duty ?? .6, lift = o.lift ?? S * .28, h = o.ankle ?? 16, toe = o.toe ?? 36, heel = o.heel ?? 14, G = o.ground || (() => 0), a = duty * S, feet = [0, 1].map((k) => {
    const q = (s + a - k * S) / (2 * S), n = Math.floor(q), u = q - n, c = 2 * S * n + k * S, up = .85, st = -.35; const planted = (x, ang) => { const slope = Math.atan2(G(x + 10) - G(x - 10), 20), A = ang + slope, px = ang > 0 ? toe : -heel, [vx, vy] = rot(A, px, h), gx = x + px; return { x: gx - vx, y: G(gx) - vy, a: A, down: true }; };
    if (u < duty) { const v = u / duty; return planted(c, v < .14 ? st * (1 - v / .14) : v > .62 ? up * ((v - .62) / .38) ** 1.4 : 0); }
    const v = (u - duty) / (1 - duty), e = v * v * (3 - 2 * v), f = planted(c, up), t = planted(c + 2 * S, st); return { x: mix(f.x, t.x, e), y: mix(f.y, t.y, e) - lift * Math.sin(Math.PI * v) ** 1.2, a: mix(up, st, EASE.inout(v)), down: false }; });
  const w = ((s + a) / S) % 1, b = (o.bob ?? S * .07) * Math.cos(2 * Math.PI * (w - .13)), f = Math.cos(Math.PI * (s + a - a) / S); return { feet, bob: b, arms: [-f, f] };
}
/** Poses at times. keys: [{t, ease?, ...numbers or [x, y]}]; late: seconds each part comes behind, e.g. {head: .08, hand: .05}. A key says when the pose is reached; "in" how long the way to it takes. */
function act(keys, t, late = {}) { const out = {}, names = new Set(keys.flatMap((k) => Object.keys(k))); for (const n of names) { if (["t", "ease", "in"].includes(n)) continue; const K = keys.filter((k) => n in k), u = t - (late[n] || 0); let v = K[0][n]; for (let i = 1; i < K.length; i++) { const d = K[i].in ?? K[i].t - K[i - 1].t; if (u <= K[i].t - d) break; v = mix(K[i - 1][n], K[i][n], (EASE[K[i].ease] || EASE.inout)(span(u, K[i].t - d, d))); } out[n] = v; } return out; }
/** Leaps from point to point. stops [{x, y, t}]: when it lands there; rest: seconds on the ground before the next leap. Returns place, stretch (for squash) and angle. */
function hop(stops, t, { rest = .16, high = 90, deep = .32 } = {}) { let i = stops.findIndex((p) => t < p.t); if (i < 0) { const p = stops.at(-1), d = t - p.t; return { x: p.x, y: p.y, v: -deep * Math.exp(-7 * d) * Math.cos(16 * d), a: 0, i: stops.length - 1, land: d }; } if (i === 0) return { ...stops[0], v: 0, a: 0, i: 0, land: 9 }; const A = stops[i - 1], B = stops[i], g = A.t + rest, d = t - A.t; if (t < g) { const p = d / rest; return { x: A.x, y: A.y, v: -deep * Math.sin(Math.PI * Math.min(1, p * .86 + .14)) , a: 0, i: i - 1, land: d }; } const p = (t - g) / (B.t - g), top = high + Math.max(0, A.y - B.y), y = mix(A.y, B.y, p) - 4 * top * p * (1 - p), vy = B.y - A.y - 4 * top * (1 - 2 * p), vx = B.x - A.x, sp = Math.hypot(vx, vy) / (4 * high); return { x: mix(A.x, B.x, p), y, v: cl(.34 * sp * Math.abs(2 * p - 1) ** .7, 0, .34), a: Math.atan2(vy, vx), i: i - 1, land: d }; }
/** Mouth from the loudness of a voice: list of [time, 0..1]; opens fast, shuts slower, holds each shape for two drawings. Gives {open, wide}. Vietnamese and English both read well with five shapes: shut, small, open, wide, round. */
function mouth(env, t, round = () => false) { const T = twos(t, 12); let v = 0; for (const [a, x] of env) if (a <= T) v = Math.max(x * Math.exp(-(T - a) * 9), v * .0 + x * Math.exp(-(T - a) * 9)); const k = v < .08 ? 0 : v < .3 ? 1 : v < .62 ? 2 : 3; return { open: [0, .28, .62, 1][k], wide: round(T) ? .55 : [1, .95, .9, 1.1][k] }; }
const api = { cl, mix, span, rnd, rot, EASE, twos, spring, squash, blink, ik, limb, limbPath, walk, act, hop, mouth }; if (typeof window !== "undefined") window.CHAR = api; if (typeof module !== "undefined") module.exports = api;
})();
