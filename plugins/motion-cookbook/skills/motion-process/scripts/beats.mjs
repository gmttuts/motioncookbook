#!/usr/bin/env node
// Finds tempo, bars and the loud and quiet parts of a track, and the stretches of it that fit a film. Needs ffmpeg.
//   node beats.mjs track.mp3 [--film 30] [--turn 18] [--fps 30]     --turn: the second of the film where the big moment is
import { spawnSync } from 'node:child_process';
const die = m => { console.error('ERROR  ' + m); process.exit(1); }, [file, ...a] = process.argv.slice(2), opt = {}; if (!file) die('Usage: beats.mjs track.mp3 [--film 30] [--turn 18] [--fps 30]');
for (let i = 0; i < a.length; i += 2) { const k = a[i].replace(/^--/, ''); if (!['film', 'turn', 'fps'].includes(k) || !(+a[i + 1] > 0)) die(`Cannot use ${a[i]} ${a[i + 1] ?? ''}`); opt[k] = +a[i + 1]; }
const SR = 11025, HOP = 128, FR = SR / HOP, pcm = f => { const r = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(SR), ...(f ? ['-af', f] : []), '-f', 'f32le', '-'], { maxBuffer: 1 << 29 }); if (r.error) die('ffmpeg is not installed.'); if (r.status) die(String(r.stderr).trim()); return new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length >> 2); };
const env = x => { const n = Math.floor(x.length / HOP), e = new Float64Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < HOP; j++) s += x[i * HOP + j] ** 2; e[i] = Math.log10(s / HOP + 1e-7); } return e; };
const flux = e => { const o = new Float64Array(e.length); for (let i = 2; i < e.length; i++) o[i] = Math.max(0, e[i] - e[i - 2]); const w = Math.round(FR * .5); let s = 0; const r = new Float64Array(o.length); for (let i = 0; i < o.length; i++) { s += o[i] - (i >= 2 * w ? o[i - 2 * w] : 0); const m = s / Math.min(i + 1, 2 * w); r[Math.max(0, i - w)] = Math.max(0, o[Math.max(0, i - w)] - m); } return r; };
const all = pcm(''), low = pcm('lowpass=f=150'), high = pcm('highpass=f=1500'), F = flux(env(all)), Lo = flux(env(low)), Hi = flux(env(high)), on = F.map((v, i) => v + Lo[i] + .6 * Hi[i]), dur = all.length / SR;
// tempo: how well a comb of beats of one length sits on the onsets, best place for its first beat included
const at = (v, t) => { const i = t * FR, k = Math.floor(i); return k < 0 || k + 1 >= v.length ? 0 : v[k] * (1 - i + k) + v[k + 1] * (i - k); }, near = (v, t) => Math.max(at(v, t - .012), at(v, t), at(v, t + .012));
const comb = (bpm, v = on, steps = 24) => { const p = 60 / bpm; let best = [0, 0]; for (let s = 0; s < steps; s++) { const o = p * s / steps; let m = 0, n = 0; for (let t = o; t < dur; t += p) { m += near(v, t); n++; } if (m / n > best[0]) best = [m / n, o]; } return best; };
const mean = on.reduce((s, v) => s + v, 0) / on.length; let list = []; for (let b = 60; b < 180; b += .5) list.push([b, ...comb(b)]);
const pref = b => Math.exp(-.5 * (Math.log2(b / 112) / .75) ** 2); list = list.map(([b, m, o]) => [b, m / mean * pref(b), o]).sort((x, y) => y[1] - x[1]);
let [bpm] = list[0]; for (const st of [.1, .02]) { let best = [0, bpm]; for (let b = bpm - 5 * st; b <= bpm + 5 * st + 1e-9; b += st) { const c = comb(b, on, 48); if (c[0] > best[0]) best = [c[0], b]; } bpm = best[1]; }
if (Math.abs(bpm - Math.round(bpm)) < .12) bpm = Math.round(bpm); const beat = 60 / bpm, [score, first] = comb(bpm, on, 96), sure = score / mean;
// the first beat of the bar: where the bass comes in most often, in fours
const bass = env(low), one = [0, 1, 2, 3].map(k => { let m = 0, n = 0; for (let t = first + k * beat; t < dur; t += 4 * beat) { m += near(Lo, t) + .15 * (at(bass, t + .04) + 7); n++; } return m / n; }), k1 = one.indexOf(Math.max(...one)), bar = 4 * beat, start = first + k1 * beat, bars = []; for (let t = start; t < dur; t += bar) bars.push(t);
const E = env(all), lev = (x, y) => { let s = 0, n = 0; for (let i = Math.max(0, Math.floor(x * FR)); i < Math.min(E.length, y * FR); i++) { s += 10 ** E[i]; n++; } return n ? 10 * Math.log10(s / n) : -70; }, top = Math.max(...bars.map(t => lev(t, t + bar)));
const f2 = t => t.toFixed(2), clock = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
console.log(`tempo    ${bpm.toFixed(bpm % 1 ? 2 : 0)} beats a minute, a beat is ${beat.toFixed(3)} s, a bar of four ${bar.toFixed(3)} s${sure < 2 ? '   NOT SURE: little beat to hold on to, check by ear' : ''}`);
console.log(`maybe    half or double: ${(bpm / 2).toFixed(1)} or ${(bpm * 2).toFixed(1)}. First bar at ${f2(start)} s, ${bars.length} bars, ${clock(dur)} long`);
const lv = bars.map(t => lev(t, t + bar) - top), jump = lv.map((v, i) => i > 1 ? v - Math.min(lv[i - 1], lv[i - 2]) : 0); let row = ''; for (let i = 0; i < bars.length; i += 4) { const m = Math.max(...lv.slice(i, i + 4)); row += '▁▂▃▄▅▆▇█'[Math.max(0, Math.min(7, Math.round((m + 21) / 3)))]; }
console.log(`loud     ${row}   one sign = four bars, ${f2(4 * bar)} s`);
const ups = jump.map((j, i) => [i, j]).filter(([i, j]) => j > 2.5 && lv[i] > -7).sort((x, y) => y[1] - x[1]).slice(0, 6).sort((x, y) => x[0] - y[0]); if (ups.length) console.log(`rises    ${ups.map(([i, j]) => `${clock(bars[i])} (+${j.toFixed(0)} dB)`).join(', ')}`);
if (opt.film) {
  const n = opt.film / bar, turn = opt.turn || opt.film * .6, c = []; for (let i = 0; i < bars.length; i++) { const s = bars[i]; if (s + opt.film > dur) break; const w = Math.round(turn / bar), j = Math.max(jump[i + w] || 0, 0), near = Math.abs(w * bar - turn), calm = lv[i] - (lv[i + w] ?? lv[i]); c.push([j * 1.5 - calm - near * 2 + Math.min(0, lv[i] + 24) * .3 + Math.min(0, (lv[i + w] ?? -30) + 6), s, w * bar, j]); }
  c.sort((x, y) => y[0] - x[0]); const pick = []; for (const x of c) if (pick.length < 3 && pick.every(p => Math.abs(p[1] - x[1]) > 3 * bar)) pick.push(x);
  console.log(`film     ${opt.film} s is ${n.toFixed(2)} bars${Math.abs(n - Math.round(n)) > .06 ? `: ${f2(Math.round(n) * bar)} s would end on a bar` : ''}`); for (const [, s, t, j] of pick) console.log(`take     from ${f2(s)} s: bar line nearest the turn at ${f2(t)} s of the film, the track rises ${j.toFixed(0)} dB there`);
  const fps = opt.fps || 30, fr = beat * fps; console.log(`cuts     a beat is ${fr.toFixed(2)} frames at ${fps}${Math.abs(fr - Math.round(fr)) > .02 ? ': count every cut from the start, start + n × beat, and round each one to its frame; never add up rounded lengths' : ''}`);
}
