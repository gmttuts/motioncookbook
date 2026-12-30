#!/usr/bin/env node
// Measures the layers of a film's sound: peaks, loudness, and how far the voice stands above music and effects while somebody speaks. Needs ffmpeg.
//   node levels.mjs --mix master.wav [--voice voice.wav] [--music music.wav] [--effects effects.wav]
import { spawnSync } from 'node:child_process'; import fs from 'node:fs';
const die = m => { console.error('ERROR  ' + m); process.exit(1); }, opt = {}, KEYS = ['voice', 'music', 'effects', 'mix'];
for (let i = 2; i < process.argv.length; i += 2) { const k = process.argv[i].replace(/^--/, ''), v = process.argv[i + 1]; if (!KEYS.includes(k) || !v) die('Usage: levels.mjs --mix master.wav [--voice voice.wav] [--music music.wav] [--effects effects.wav]'); if (!fs.existsSync(v)) die(`No file ${v}`); opt[k] = v; }
if (!Object.keys(opt).length) die('Name at least one file.');
function read(file) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-vn', '-af', 'ebur128=peak=sample+true:metadata=1,ametadata=mode=print:key=lavfi.r128.M:file=-', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.error) die('ffmpeg is not installed.'); if (r.status) die(`${file}: ${r.stderr.trim().split('\n').pop()}`);
  const sum = r.stderr.slice(r.stderr.lastIndexOf('Summary:')), num = re => { const m = re.exec(sum); return m ? +m[1] : -Infinity; };
  return { M: [...r.stdout.matchAll(/r128\.M=(-?[\d.]+|-?inf|nan)/g)].map(m => { const v = parseFloat(m[1]); return v > -100 ? v : -100; }), I: num(/I:\s+(-?[\d.]+) LUFS/), peak: num(/Sample peak:\s+Peak:\s+(-?[\d.]+)/), tp: num(/True peak:\s+Peak:\s+(-?[\d.]+)/) };
}
const L = Object.fromEntries(Object.entries(opt).map(([k, f]) => [k, read(f)])), out = [], f1 = v => Number.isFinite(v) ? v.toFixed(1) : 'silent';
const mean = a => a.length ? 10 * Math.log10(a.reduce((s, v) => s + 10 ** (v / 10), 0) / a.length) : -100;
const RANGE = { voice: [-3, -1], effects: [-13, -6], music: L.voice ? [-20, -11] : [-12, -8] }; // without a voice the music leads
for (const k of KEYS) if (L[k]) { const x = L[k], r = RANGE[k], bad = r && (x.peak < r[0] - .3 || x.peak > r[1] + .3); console.log(`${bad ? 'LOOK' : 'ok  '}  ${k.padEnd(8)} peak ${f1(x.peak)} dB${r ? ` (${r[1]} to ${r[0]})` : ''}, loudness ${f1(x.I)} LUFS`); if (bad) out.push(k); }
if (L.mix) { const t = L.mix.tp > -.95; console.log(`${t ? 'LOOK' : 'ok  '}  mix      true peak ${f1(L.mix.tp)} dBTP (-1 or lower)`); if (t) out.push('true peak'); const q = L.mix.I < -16.5 || L.mix.I > -13.5; console.log(`${q ? 'LOOK' : 'ok  '}  mix      ${f1(L.mix.I)} LUFS (about -14 to -16 online; a platform may ask for something else)`); if (q) out.push('loudness'); }
if (!L.voice && L.music && L.effects) { const g = L.music.I - L.effects.I, bad = g < 1.5; console.log(`${bad ? 'LOOK' : 'ok  '}  no voice, so the music leads: it stands ${g.toFixed(1)} LU above the effects (2 to 5)${g > 6 ? ', the effects may be lost' : ''}`); if (bad) out.push('music and effects'); }
if (L.voice) {
  // a momentary value covers the 400 ms before it; speech counts where it is within 10 LU of the voice's own loudness
  const on = L.voice.M.map(v => v > L.voice.I - 10);
  for (const [k, min, good] of [['music', 7, '10'], ['effects', 4, '7']]) if (L[k]) {
    const at = on.map((v, i) => v && L[k].M[i] > -70 ? i : -1).filter(i => i >= 0); if (!at.length) { console.log(`ok    ${k} is silent while the voice speaks`); continue; }
    const gap = mean(at.map(i => L.voice.M[i])) - mean(at.map(i => L[k].M[i])), low = gap < min, far = k === 'music' && gap > 16;
    console.log(`${low || far ? 'LOOK' : 'ok  '}  voice stands ${gap.toFixed(1)} LU above ${k} while it speaks (${min} at least, ${good} is comfortable${k === 'music' ? ', over 16 nobody hears the music' : ''})`); if (low || far) out.push(`voice and ${k}`);
    const tight = []; for (let i = 0; i + 10 <= on.length; i += 5) { const w = [...Array(10).keys()].map(j => i + j).filter(j => on[j]); if (w.length < 6) continue; const g = mean(w.map(j => L.voice.M[j])) - mean(w.map(j => L[k].M[j])); if (g < 4) tight.push(`${(i / 10).toFixed(1)} s (${g.toFixed(1)} LU)`); }
    if (tight.length) console.log(`LOOK  tight against ${k}: ${tight.slice(0, 8).join(', ')}`);
  }
}
console.log(out.length ? `look at: ${out.join(', ')}. Numbers find mistakes, ears decide.` : 'levels are in range. Nobody has listened yet.');
