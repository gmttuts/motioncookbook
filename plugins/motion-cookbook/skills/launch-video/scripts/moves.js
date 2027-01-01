// Movement as plain functions of time: no library, no clock, the same picture for the same t.
// Works in HyperFrames, Remotion, canvas, three.js or an SVG loop. Copy what you use, or load the file: globalThis.MOVES / module.exports.
// Times are in frames or seconds, as long as you do not mix them. Every p is 0..1 and is clamped.
(() => {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, p) => a + (b - a) * p, span = (t, from, len) => clamp((t - from) / len);
  // The three curves that carry almost every move of the films that were measured.
  const burst = (p) => (p = clamp(p), p < .5 ? 16 * p ** 5 : 1 - 16 * (1 - p) ** 5);          // creep, spike in the middle, long tail (quint in-out): a big move
  const arrive = (p) => (p = clamp(p), p >= 1 ? 1 : (1 - 2 ** (-10 * p)) / (1 - 2 ** -10));   // there at once, then settles (expo out): what follows a cut or a hit
  const leave = (p) => 1 - arrive(1 - p);                                                    // pushes slowly, then is gone (expo in): into a cut
  // Creep, spike and tail with the spike where you want it: hit = 0.25 gives 8 frames up and 24 down out of 32.
  const throwTo = (p, hit = .3, hard = 4) => { p = clamp(p); return p < hit ? hit * (p / hit) ** hard : 1 - (1 - hit) * ((1 - p) / (1 - hit)) ** hard; };
  // One overshoot, then still: over = 0.06 passes the mark by 6 % half way through. For playful brands only.
  const land = (p, over = .06) => { p = clamp(p); const r = -2 * Math.log(Math.max(1e-4, over)), w = 2 * Math.PI; return p >= 1 ? 1 : 1 - Math.exp(-r * p) * (Math.cos(w * p) + (r / w) * Math.sin(w * p)) * (1 - p ** 6); };
  // Something with weight that hangs on a leader: give it the leader as a function of time. It lags, swings past and comes to rest.
  // heavy = seconds (or frames) of one swing, damp 0.2 loose liquid … 0.6 stiff straw … 1 no swing. step must stay the same in every render.
  const follow = (leader, t, heavy, damp = .35, step = heavy / 60) => { const w = (2 * Math.PI) / heavy; let x = leader(0), v = 0; for (let s = 0; s < t; s += step) { const d = Math.min(step, t - s), a = w * w * (leader(s) - x) - 2 * damp * w * v; v += a * d; x += v * d; } return x; };
  // One wave that runs through finished letters and dies: i of n, returns a scale around 1.
  const ripple = (t, i, n, { start = 0, travel = 8, len = 7, size = .1 } = {}) => { const p = (t - start - (i / Math.max(1, n - 1)) * travel) / len; return p <= 0 || p >= 1 ? 1 : 1 + size * Math.sin(Math.PI * p) * (1 - .35 * (i / n)); };
  // A clock: which beat, and how far into it. beat(47, 20) → { i: 2, p: 0.35 }
  const beat = (t, every, start = 0) => { const x = (t - start) / every, i = Math.floor(x); return { i, p: x - i }; };
  // Drawings that are swapped, not tweened: which of n to show, `hold` frames each.
  const drawing = (f, n, hold = 2.5) => Math.floor(f / hold) % n;
  // Fixed chance: the same number for the same i in every render.
  const chance = (i, seed = 1) => { let x = Math.imul((i + 1) ^ (seed * 0x9e3779b1), 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  // Motion blur by hand: the moments inside one frame to draw and average. shutter 0.5 is film.
  const moments = (t, frame, n = 8, shutter = .5) => Array.from({ length: n }, (_, i) => t + frame * shutter * ((i + .5) / n - .5));
  // ---- weight, camera and interface: references/movement.md says when ----
  // Nothing holds it: it gains speed until it hits, then it is still. p is 0..1 of the fall.
  const fall = (p) => { p = clamp(p); return p * p; };
  // Scale that seems to move evenly: by ratio, not by sum. zoom(1, 4, burst(p))
  const zoom = (a, b, p) => a * (b / a) ** p;
  // How far a layer goes when the camera goes by cam: near 1.4, the subject 1, far 0.7, sky 0.2.
  const depth = (cam, layer = 1) => -cam * layer;
  // Delay of a part by its distance from the cause: the nearest first, all within `within` frames.
  const wave = (distance, farthest, within = 13) => within * Math.sqrt(clamp(distance / Math.max(1e-6, farthest)));
  // A button: 3 frames down, 8 back. f = frames since the press began; returns a scale.
  const press = (f, { down = 3, up = 8, by = .035 } = {}) => 1 - by * (f <= 0 ? 0 : f < down ? arrive(f / down) : 1 - arrive((f - down) / up));
  // How many letters stand there after f frames of typing by a person: irregular, a breath after each word, quick from the fourth word on.
  const typed = (text, f, { letter = 2.5, breath = 6, quick = 3, slowWords = 3, seed = 7 } = {}) => { let t = 0, w = 0, n = 0; for (const c of text) { const k = w >= slowWords ? 1 / quick : 1; t += letter * (.6 + .8 * chance(n, seed)) * k; if (c === " ") { t += breath * (.7 + .6 * chance(n, seed + 1)) * k; w++; } if (t > f) break; n++; } return n; };
  const MOVES = { clamp, mix, span, burst, arrive, leave, throwTo, land, follow, ripple, beat, drawing, chance, moments, fall, zoom, depth, wave, press, typed };
  if (typeof module !== "undefined" && module.exports) module.exports = MOVES; else globalThis.MOVES = MOVES;
})();
