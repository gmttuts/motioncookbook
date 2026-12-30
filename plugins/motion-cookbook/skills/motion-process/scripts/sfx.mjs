#!/usr/bin/env node
// Sound effects straight from SFX Kit by Wyzowl: 320 sounds, CC0, https://github.com/wyzowl/sfx-kit
//   node sfx.mjs find "logo lands" [--length 0.6] [--voice] [--n 8]   which sounds suit this moment (English words)
//   node sfx.mjs get whoosh-fast-soft pop-small-in [--dir sfx]        download only these, each file checked
//   node sfx.mjs mix cues.json effects.wav [--dir sfx]                place them on the film's times, one WAV;
//                                                                   a cue with "file" instead of "id" takes a WAV of your own
// Only the list (0.6 MB) and the sounds you name are fetched, from one fixed commit. Nothing else is sent or read. Node 18+.
import { createHash } from "node:crypto"; import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"; import { dirname, join, resolve } from "node:path";
const COMMIT = "92780e7ab0cdfb557497a988089c47f46e8c7412", LIST = "67f4debfc7077d15391a896bac71a5d12c5c596dc194564e6054a844a98c9726", FROM = `https://raw.githubusercontent.com/wyzowl/sfx-kit/${COMMIT}/`;
const argv = process.argv.slice(2), opt = {}, rest = []; for (let i = 0; i < argv.length; i++) { if (!argv[i].startsWith("--")) rest.push(argv[i]); else { const k = argv[i].slice(2); opt[k] = k === "voice" ? true : argv[++i]; } }
const [cmd, ...a] = rest, DIR = resolve(opt.dir || "sfx"), RATE = 48000, die = (m) => { console.error(m); process.exit(1); }, sha = (b) => createHash("sha256").update(b).digest("hex"), db = (x) => 10 ** (x / 20), clamp = (x, l, h) => Math.min(h, Math.max(l, x));

/** One file of the kit, from the folder when it is there and whole, else from the fixed commit. */
async function file(remote, local, want) {
  if (existsSync(local)) { const b = readFileSync(local); if (sha(b) === want) return [b, false]; }
  let r; try { r = await fetch(FROM + remote, { signal: AbortSignal.timeout(60000) }); } catch (e) { die(`cannot reach GitHub for ${remote}: ${e.message}`); }
  if (!r.ok) die(`${remote}: GitHub answered ${r.status}`);
  const b = Buffer.from(await r.arrayBuffer()); if (sha(b) !== want) die(`${remote}: the file is not the one we know (checksum differs). Nothing was saved.`);
  mkdirSync(dirname(local), { recursive: true }); writeFileSync(local, b); return [b, true];
}
const list = async () => new Map(JSON.parse((await file("sounds.json", join(DIR, "sfx-kit.json"), LIST))[0]).sounds.map((s) => [s.id, s]));
const pick = (L, id) => L.get(id) || die(`no sound called "${id}". Look with: node sfx.mjs find "..."`);
const wav = async (s) => { if (!/^sounds\/[a-z0-9-]+\/[a-z0-9-]+\.wav$/.test(s.file)) die(`odd path: ${s.file}`); return file(s.file, join(DIR, `${s.id}.wav`), s.sha256); };

const SMALL = new Set("a an and at by for from in into is it its of on or out the then to up with that this".split(" ")), stem = (w) => w.replace(/(ing|ed|es|s|e)$/, ""), words = (t) => String(t).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w && !SMALL.has(w)).map(stem);
function find(L, q, len, voice, n) {
  const Q = [...new Set(words(q))], hit = (t) => { const W = new Set(words(t)); return Q.filter((w) => W.has(w)).length; };
  return [...L.values()].map((s) => { let v = 3 * hit(s.id) + 2 * hit(s.name) + 4 * Math.max(0, ...s.use_for.map(hit)) + 2 * hit(s.tags.join(" ")) + hit(s.description) - 3 * Math.max(0, ...s.avoid_for.map(hit)); if (len && s.fits_seconds && v > 0) v += len >= s.fits_seconds[0] && len <= s.fits_seconds[1] ? 3 : -3; if (voice && s.avoid_for.some((x) => /^On top of speech/i.test(x))) v -= 4; return [v, s]; }).filter(([v]) => v > 0).sort((x, y) => y[0] - x[0]).slice(0, n).map(([, s]) => s);
}

/** PCM 16, 24, 32 or float to one array of floats per channel. */
function read(b, name) {
  if (b.toString("latin1", 0, 4) !== "RIFF") die(`${name} is not a WAV file`); let p = 12, f, d;
  while (p + 8 <= b.length) { const id = b.toString("latin1", p, p + 4), n = b.readUInt32LE(p + 4); if (id === "fmt ") f = { tag: b.readUInt16LE(p + 8), ch: b.readUInt16LE(p + 10), rate: b.readUInt32LE(p + 12), bits: b.readUInt16LE(p + 22), sub: n >= 40 ? b.readUInt16LE(p + 32) : 0 }; if (id === "data") d = b.subarray(p + 8, Math.min(b.length, p + 8 + n)); p += 8 + n + (n & 1); }
  if (!f || !d) die(`${name}: no sound inside`); const fl = (f.tag === 65534 ? f.sub : f.tag) === 3, w = f.bits / 8, N = Math.floor(d.length / w / f.ch), C = Array.from({ length: f.ch }, () => new Float32Array(N));
  for (let i = 0; i < N; i++) for (let c = 0; c < f.ch; c++) { const o = (i * f.ch + c) * w; C[c][i] = fl ? d.readFloatLE(o) : w === 3 ? d.readIntLE(o, 3) / 8388608 : w === 2 ? d.readInt16LE(o) / 32768 : d.readInt32LE(o) / 2147483648; } return { rate: f.rate, C };
}
const save = (out, L, R) => { const n = L.length, b = Buffer.alloc(44 + n * 6); b.write("RIFF", 0); b.writeUInt32LE(36 + n * 6, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 6, 28); b.writeUInt16LE(6, 32); b.writeUInt16LE(24, 34); b.write("data", 36); b.writeUInt32LE(n * 6, 40); for (let i = 0; i < n; i++) { b.writeIntLE(Math.round(clamp(L[i], -1, .9999999) * 8388607), 44 + i * 6, 3); b.writeIntLE(Math.round(clamp(R[i], -1, .9999999) * 8388607), 47 + i * 6, 3); } writeFileSync(out, b); };
/** Where somebody speaks: louder than 30 dB under the loudest tenth of a second, gaps under 0.3 s closed. */
function speech(w) { const n = Math.round(w.rate / 10), E = []; for (let i = 0; i + n <= w.C[0].length; i += n) { let e = 0; for (let j = i; j < i + n; j++) e += w.C[0][j] ** 2; E.push(Math.sqrt(e / n)); } const m = Math.max(...E, 0) * db(-30), S = []; E.forEach((e, i) => { if (e <= m) return; const l = S.at(-1); if (l && i / 10 - l[1] < .3) l[1] = (i + 1) / 10; else S.push([i / 10, (i + 1) / 10]); }); return S; }

async function mix(cfile, out) {
  const J = JSON.parse(readFileSync(cfile, "utf8")), here = dirname(resolve(cfile)), L = await list(), talk = J.speech || (J.voice ? speech(read(readFileSync(resolve(here, J.voice)), J.voice)) : []), N = Math.round((+J.length || die("cues.json needs \"length\", the film's length in seconds")) * RATE), A = new Float64Array(N), B = new Float64Array(N), rows = [], warn = [];
  for (const [i, q] of J.cues.entries()) {
    const own = q.file && read(readFileSync(resolve(here, q.file)), q.file), s = own ? { sync: { at: +q.sync || 0, meets: q.sync ? "instant" : "action-start" }, adapt: { rate: [.5, 2] }, timing: { onset: 0, body_end: own.C[0].length / own.rate }, avoid_for: [], under_voiceover_db: -4, level: { lufs: -30 } } : pick(L, q.id); q.id ??= q.file; const at = `cue ${i + 1}, ${q.id}`, span = q.from != null && q.to != null ? q.to - q.from : null, meets = s.sync.meets; let rate = +q.rate || 1, t = q.at, cut = null;
    if (span != null && span <= 0) die(`${at}: "to" must come after "from"`);
    if (span != null && s.span_seconds && !q.rate) rate = clamp(s.span_seconds / span, ...s.adapt.rate);
    if (rate < s.adapt.rate[0] - 1e-6 || rate > s.adapt.rate[1] + 1e-6) warn.push(`${at}: rate ${rate} is outside ${s.adapt.rate.join(" to ")}`);
    if (t == null) { if (span == null) die(`${at}: give "at", or "from" and "to"`); if (meets === "instant") die(`${at}: this sound marks one instant, give "at"`); t = meets === "arrival" ? q.to : meets === "move-peak" ? q.from + span * ({ out: .25, in: .75 }[q.ease] ?? .5) : q.from; }
    if (span != null && s.fits_seconds && (span < s.fits_seconds[0] - .02 || span > s.fits_seconds[1] + .02)) warn.push(`${at}: made for ${s.fits_seconds.join(" to ")} s, this one lasts ${span.toFixed(2)} s; take a sibling`);
    if (span != null && meets === "action-start" && s.span_seconds && s.span_seconds / rate > span + .02) cut = q.to + .04;
    const w = own || read((await wav(s))[0], q.id), start = t - s.sync.at / rate, b0 = start + s.timing.onset / rate, b1 = start + s.timing.body_end / rate, over = talk.some(([x, y]) => b0 < y && b1 > x); let g = +q.gain || 0; if (over) { g += s.under_voiceover_db; if (s.avoid_for.some((x) => /^On top of speech/i.test(x))) warn.push(`${at}: covers a voice even when lowered; move it to a pause or take a softer one`); }
    const pan = clamp(+q.pan || 0, -1, 1), gl = db(g) * Math.min(1, 1 - pan), gr = db(g) * Math.min(1, 1 + pan), X = w.C[0], Y = w.C[1] || X, n0 = Math.max(0, Math.round(start * RATE)), step = rate * w.rate / RATE, trim = start < 0, end = cut ?? (q.end != null ? +q.end : Infinity);
    const h = (Z, p) => { const k = Math.floor(p), f = p - k, y0 = Z[k - 1] || 0, y1 = Z[k] || 0, y2 = Z[k + 1] || 0, y3 = Z[k + 2] || 0; return y1 + .5 * f * (y2 - y0 + f * (2 * y0 - 5 * y1 + 4 * y2 - y3 + f * (3 * (y1 - y2) + y3 - y0))); };
    for (let k = n0; k < N; k++) { const p = (k / RATE - start) * RATE * step; if (p >= X.length) break; let e = 1; if (trim) e = Math.min(1, (k - n0) / (.02 * RATE)); const left = end - k / RATE; if (left <= 0) break; if (left < .04) e *= left / .04; if (p < 0) continue; A[k] += h(X, p) * gl * e; B[k] += h(Y, p) * gr * e; }
    rows.push([t, `${t.toFixed(3)}  ${start.toFixed(3).padStart(7)}  ${rate.toFixed(2)}  ${(g >= 0 ? "+" : "") + g.toFixed(0)}${over ? " voice" : ""}`.padEnd(36) + `${q.id}${q.note ? `  (${q.note})` : ""}`, s.level.lufs + g]);
  }
  rows.sort((x, y) => x[0] - y[0]); for (let i = 1; i < rows.length; i++) if (rows[i][0] - rows[i - 1][0] < .05 && Math.min(rows[i][2], rows[i - 1][2]) > -21) warn.push(`two strong sounds at ${rows[i][0].toFixed(2)} s: let one lead`);
  let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(A[i]), Math.abs(B[i])); if (!peak) die("nothing sounds: look at the times"); const want = J.peak ?? -6, k = db(want) / peak; for (let i = 0; i < N; i++) { A[i] *= k; B[i] *= k; }
  save(out, A, B); console.log(`meets    starts   rate  dB\n${rows.map((r) => r[1]).join("\n")}\n${out}: ${J.length} s, loudest peak ${want} dB (whole layer moved by ${(20 * Math.log10(k)).toFixed(1)} dB)`); for (const w of warn) console.log(`! ${w}`);
}

if (cmd === "find" && a.length) { const r = find(await list(), a.join(" "), +opt.length || 0, opt.voice, +opt.n || 8); if (!r.length) die("nothing found: use plain English words for what happens on screen"); for (const s of r) console.log(`${s.id}  ${s.duration.toFixed(2)} s, meets ${s.sync.meets}${s.fits_seconds ? `, fits ${s.fits_seconds.join("-")} s` : ""}, ${s.level.lufs} LUFS\n    ${s.description}\n    for: ${s.use_for.join("; ")}\n    not: ${s.avoid_for.join("; ")}`); }
else if (cmd === "get" && a.length) { const L = await list(); let n = 0, sum = 0; for (const id of a) { const [b, fresh] = await wav(pick(L, id)); sum += b.length; n += fresh; } console.log(`${a.length} sounds in ${DIR}, ${(sum / 1e6).toFixed(2)} MB, ${n} newly downloaded, all checksums right. SFX Kit by Wyzowl, CC0, no credit needed.`); }
else if (cmd === "mix" && a.length === 2) await mix(a[0], a[1]);
else die(`node sfx.mjs find "what happens" [--length s] [--voice] [--n 8]\nnode sfx.mjs get id id ... [--dir sfx]\nnode sfx.mjs mix cues.json effects.wav [--dir sfx]`);
