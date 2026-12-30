#!/usr/bin/env node
// Draws the speed of a logo film, frame by frame, and says where it is flat.
//   node pace.mjs logo.mp4 [more.mp4 …] [--from 0 --to 4]
// Needs Node 18+ and ffmpeg/ffprobe. Reads the film only and writes nothing.
// It sees how much the picture changes, not whether the idea is good: a calm film may be flat on purpose.
import { spawnSync } from "node:child_process";

const argv = process.argv.slice(2), opt = (k) => { const i = argv.indexOf(k); return i < 0 ? null : Number(argv[i + 1]); };
const files = argv.filter((a, i) => !a.startsWith("--") && !(argv[i - 1] ?? "").startsWith("--"));
if (!files.length) { console.error("usage: node pace.mjs logo.mp4 [more.mp4 …] [--from seconds --to seconds]"); process.exit(2); }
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
  const top = Math.max(...e), live = 0.04 * top, moving = e.filter((v) => v > live), peak = e.indexOf(top);
  if (top < 0.05) { console.log(`${file}: nothing moves`); continue; }
  const sorted = [...moving].sort((x, y) => y - x), sum = moving.reduce((x, y) => x + y, 0), burst = sorted.slice(0, Math.max(1, Math.round(sorted.length / 10))).reduce((x, y) => x + y, 0) / sum;
  let up = 0, down = 0; while (peak - up > 0 && e[peak - up - 1] > 0.1 * top && up < 90) up++; while (peak + down < e.length - 1 && e[peak + down + 1] > 0.1 * top && down < 120) down++;
  const near = Math.max(4, Math.round(fps / 10)), hits = e.flatMap((v, i) => (v > 0.2 * top && v === Math.max(...e.slice(Math.max(0, i - near), i + near + 1)) ? [i + 1] : [])), gaps = hits.slice(1).map((v, i) => v - hits[i]);
  let end = 0; while (end < e.length && e[e.length - 1 - end] <= Math.max(0.02 * top, 0.02)) end++;
  const contrast = top / med(moving), same = e.filter((v) => v < 0.004).length;
  const cols = Math.min(72, e.length), bar = " ▁▂▃▄▅▆▇█", chart = Array.from({ length: cols }, (_, c) => { const s = e.slice(Math.floor((c * e.length) / cols), Math.max(Math.floor((c * e.length) / cols) + 1, Math.floor(((c + 1) * e.length) / cols))); return bar[Math.min(8, Math.ceil((8 * Math.max(...s)) / top - 0.02))]; }).join("");
  console.log(`\n${file}  ${n} frames, ${+fps.toFixed(2)} fps, ${(n / fps).toFixed(1)} s\n|${chart}|`);
  console.log(`peak at frame ${peak + 1} (${Math.round((100 * (peak + 1)) / n)} % of the film); it takes ${up} frames to get there and ${down} to calm down`);
  console.log(`peak is ${contrast.toFixed(1)} times the usual speed; the busiest tenth of the moving frames carries ${Math.round(100 * burst)} % of all movement`);
  console.log(`strong moments at frames ${hits.join(", ")}${gaps.length ? `; gaps ${gaps.join(", ")}` : ""}`);
  console.log(`last picture: ${end} frames (${(end / fps).toFixed(1)} s) with no visible change; ${Math.round((100 * same) / e.length)} % of all frames repeat the one before`);
  if (turns.length) console.log(`the ground changes between frames ${turns[0]} and ${turns.at(-1) + 1}: ${turns.some((f) => Math.abs(f - peak) <= near * 1.5) ? "near the peak, where it hides best" : "away from the peak, where everybody sees it"}`);
  const say = [];
  if (contrast < 3) say.push("FLAT: the fastest moment is hardly faster than the rest. Give the main move a slow start, a burst of 2 to 5 frames and a long landing.");
  if (hits.length === 1 && n / fps > 2.5) say.push("ONE EVENT: nothing answers the main move. Let it cause a second and a third thing.");
  if (gaps.length > 2 && Math.max(...gaps) - Math.min(...gaps) <= 2) say.push("EVEN BEAT: fine when it is a rhythm on purpose, dull when it is a list of delays.");
  if (up > down * 1.5 && down < 8) say.push("STOPS HARD: it calms down faster than it speeds up. Right for a stamp or a snap, else lengthen the landing.");
  console.log(say.length ? say.map((s) => `- ${s}`).join("\n") : "- The speed has a shape.");
}
