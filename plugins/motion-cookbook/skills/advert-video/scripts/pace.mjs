#!/usr/bin/env node
// Draws the speed of a film frame by frame, shot by shot, and says where it is flat. Hard cuts are set aside.
//   node pace.mjs film.mp4 [more.mp4 …] [--from 0 --to 4]
// Needs Node 18+ and ffmpeg/ffprobe. Reads the film only and writes nothing.
// It sees how much the picture changes, not whether the idea is good: a calm film may be flat on purpose.
import { spawnSync } from "node:child_process";

const argv = process.argv.slice(2), opt = (k) => { const i = argv.indexOf(k); return i < 0 ? null : Number(argv[i + 1]); };
const files = argv.filter((a, i) => !a.startsWith("--") && !(argv[i - 1] ?? "").startsWith("--"));
if (!files.length) { console.error("usage: node pace.mjs film.mp4 [more.mp4 …] [--from seconds --to seconds]"); process.exit(2); }
const run = (cmd, args) => { const r = spawnSync(cmd, args, { maxBuffer: 2 ** 31 - 1 }); if (r.error) { console.error(`${cmd} is not installed or not on the PATH`); process.exit(2); } if (r.status) { console.error(String(r.stderr).trim()); process.exit(1); } return r.stdout; };
const W = 160, H = 90, N = W * H, med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };

for (const file of files) {
  const [a, b] = String(run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=avg_frame_rate", "-of", "csv=p=0", file])).trim().split("/").map(Number), fps = a / (b || 1);
  const from = opt("--from") ?? 0, to = opt("--to"), cut = [...(from ? ["-ss", String(from)] : []), ...(to ? ["-to", String(to)] : [])];
  const raw = run("ffmpeg", ["-v", "error", ...cut, "-i", file, "-an", "-vf", `scale=${W}:${H}:flags=area`, "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "gray", "-"]), n = Math.floor(raw.length / N);
  const e = []; const turns = [], h = new Uint32Array(511);
  for (let f = 1; f < n; f++) { // e[f] = change from frame f to f + 1, without what the whole ground does at once
    h.fill(0); for (let i = f * N; i < (f + 1) * N; i++) h[raw[i] - raw[i - N] + 255]++;
    let g = 0, c = 0; while ((c += h[g]) < N / 2) g++; g -= 255; if (Math.abs(g) > 3) turns.push(f);
    let s = 0; for (let k = 0; k < 511; k++) s += h[k] * Math.abs(k - 255 - g); e.push(s / N);
  }
  // A hard cut is one frame that changes a large part of the picture while its neighbours hardly move: it is not movement.
  const big = (f) => { let c = 0; for (let i = f * N; i < (f + 1) * N; i++) if (Math.abs(raw[i] - raw[i - N]) > 14) c++; return c / N; };
  const cuts = e.flatMap((v, i) => { const near = Math.max(0, ...e.slice(Math.max(0, i - 3), i), ...e.slice(i + 1, i + 4)); return v > 3 && v > 2.5 * near && big(i + 1) > .08 ? [i] : []; });
  for (const i of cuts) e[i] = Math.min(e[i - 1] ?? 0, e[i + 1] ?? 0);
  const top = Math.max(...e), at = (f) => `${((f + Math.round(from * fps)) / fps).toFixed(1)} s`, near = Math.max(4, Math.round(fps / 10));
  if (top < 0.05) { console.log(`${file}: nothing moves${cuts.length ? `, only ${cuts.length} cuts` : ""}`); continue; }
  const draw = (x, cols, max) => Array.from({ length: cols }, (_, c) => { const s = x.slice(Math.floor((c * x.length) / cols), Math.max(Math.floor((c * x.length) / cols) + 1, Math.floor(((c + 1) * x.length) / cols))); return " ▁▂▃▄▅▆▇█"[Math.min(8, Math.ceil((8 * Math.max(...s)) / max - 0.02))]; }).join("");
  console.log(`\n${file}  ${n} frames, ${+fps.toFixed(2)} fps, ${(n / fps).toFixed(1)} s, ${cuts.length} hard cut(s)\n|${draw(e, Math.min(72, e.length), top)}|`);
  const filmTop = top;
  // what one shot does; whole = the film has only this one
  const judge = (x, start, whole) => {
    const brief = !whole && x.length <= 1.3 * fps;   // in a run of quick shots the cuts carry the rhythm
    const top = Math.max(...x), peak = x.indexOf(top), moving = x.filter((v) => v > .04 * top), say = []; if (top < .15) return { text: "stands", say };
    const contrast = top / med(moving); let up = 0, down = 0; while (peak - up > 0 && x[peak - up - 1] > .1 * top && up < 90) up++; while (peak + down < x.length - 1 && x[peak + down + 1] > .1 * top && down < 120) down++;
    const hits = x.flatMap((v, i) => (v > .2 * top && v === Math.max(...x.slice(Math.max(0, i - near), i + near + 1)) ? [i] : [])), gaps = hits.slice(1).map((v, i) => v - hits[i]);
    const calm = contrast < 3 && !whole && x.length <= 3 * fps && top < .35 * filmTop;
    if (calm) say.push("CALM: one slow, even move, as a camera makes it. Right between quick shots, dull when all of them are like this.");
    else if (contrast < 3 && !brief) say.push("FLAT: the fastest moment is hardly faster than the rest. Slow start, a burst of 2 to 5 frames, a long landing.");
    else if (!brief && up > 5 && down > 5 && Math.abs(up - down) <= .25 * Math.max(up, down) && contrast < 6) say.push("EVEN BELL: it slows down just as it sped up, the curve every tool gives by default. Let the landing take two to three times as long.");
    if (up > down * 1.5 && down < 8 && peak + down < x.length - 2) say.push("STOPS HARD: right for a heavy thing, a stamp or a snap, else lengthen the landing.");
    if (whole && hits.length === 1 && n / fps > 2.5) say.push("ONE EVENT: nothing answers the main move. Let it cause a second and a third thing.");
    if (gaps.length > 2 && Math.max(...gaps) - Math.min(...gaps) <= 2) say.push("EVEN BEAT: fine when it is a rhythm on purpose, dull when it is a list of delays.");
    return { text: `fastest at ${at(start + peak + 1)}, ${contrast.toFixed(1)}x the usual speed, ${up} frames up, ${down} down; strong moments ${hits.length}${gaps.length ? `, ${gaps.join(" ")} frames apart` : ""}`, say, bell: say.some((s) => s.startsWith("EVEN BELL")), flat: contrast < 3, aside: brief || calm, peak: start + peak };
  };
  const ends = [...cuts, e.length], parts = ends.map((z, k) => { const a = k ? cuts[k - 1] + 1 : 0; return { a, z, j: z - a > 2 ? judge(e.slice(a, z), a, ends.length === 1) : { text: "too short to judge", say: [] } }; });
  let still = 0; const quiet = () => { if (still) console.log(`        ${still} shot(s) in which nothing moves`); still = 0; };
  parts.forEach((q, k) => { if (parts.length > 3 && q.j.peak === undefined) { still++; return; } quiet(); console.log(`${parts.length > 1 ? `shot ${String(k + 1).padStart(2)}  ${at(q.a)} to ${at(q.z)}  ` : ""}${q.j.text}`); q.j.say.forEach((s) => console.log(`  - ${s}`)); }); quiet();
  const judged = parts.filter((q) => q.j.peak !== undefined && !q.j.aside), flat = judged.filter((q) => q.j.flat || q.j.bell).length;
  if (judged.length > 2) console.log(flat > judged.length / 2 ? `${flat} of ${judged.length} shots move without a shape: this is what makes the film look like a template.` : `${judged.length - flat} of ${judged.length} shots have a shape.`);
  else if (judged.length && !flat) console.log("The speed has a shape.");
  let end = 0; while (end < e.length && e[e.length - 1 - end] <= Math.max(0.02 * top, 0.02)) end++;
  console.log(`last picture: ${end} frames (${(end / fps).toFixed(1)} s) with no visible change; ${Math.round((100 * e.filter((v) => v < 0.004).length) / e.length)} % of all frames repeat the one before`);
  const soft = turns.filter((f) => !cuts.some((c) => Math.abs(c + 1 - f) < 2)), best = parts.filter((q) => q.j.peak !== undefined).map((q) => q.j.peak); if (soft.length) { const calm = soft.filter((f) => !best.some((k) => Math.abs(f - k) <= near * 1.5)); if (calm.length) console.log(`the ground changes away from a fast moment, where everybody sees it: around ${[...new Set(calm.map((f) => at(f)))].slice(0, 6).join(", ")}`); }
}
