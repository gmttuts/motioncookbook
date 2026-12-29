// The stills of the home page hero, drawn by the hero's own scene (web/hero3d.js) at the moment all four doors are up:
//   web/hero/{wide,tall}-{vi,en}.webp
// Run it again after changing the scene, its words or web/hero/faces.webp: node tools/hero-still.mjs
// Needs Google Chrome (CHROME=/path/to/chrome when it is somewhere else). The page draws, then posts the picture back.
import { spawn } from "node:child_process"; import { createServer } from "node:http"; import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs"; import { join, dirname } from "node:path"; import { fileURLToPath } from "node:url"; import { tmpdir } from "node:os";
import { HERO_WORDS } from "./web.mjs";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const font = (n, r) => `@font-face{font-family:"Be Vietnam Pro";font-weight:800;src:url(/shared/fonts/be-vietnam-pro-${n}-800-normal.woff2);unicode-range:${r}}`;
const PAGE = `<!doctype html><meta charset="utf-8"><style>${font("latin", "U+0-FF,U+131,U+2000-206F")}${font("vietnamese", "U+102-103,U+110-111,U+128-129,U+168-169,U+1A0-1A1,U+1AF-1B0,U+300-301,U+303-304,U+308-309,U+323,U+1EA0-1EF9")}</style><body><script src="/web/hero3d.js"></script><script>
(async()=>{const words=${JSON.stringify(HERO_WORDS)};for(const [k,w,h] of [["wide",1440,844],["tall",585,1182]])for(const l of ["vi","en"]){
const r=document.createElement("div"),c=document.createElement("canvas");r.style.cssText="width:"+w+"px;height:"+h+"px";r.append(c);document.body.append(r);
const s=MC_HERO3D(r,c,{words:words[l],faces:"/web/hero/faces.webp",tall:()=>k==="tall",shadow:2048});await s.ready;s.draw(.667,true);
await fetch("/save/"+k+"-"+l,{method:"POST",body:c.toDataURL("image/webp",.78).split(",")[1]});r.remove()}await fetch("/save/end",{method:"POST"})})()</script>`;
const tmp = mkdtempSync(join(tmpdir(), "hero-")), OK = /^\/(web\/hero3d\.js|web\/hero\/faces\.webp|shared\/fonts\/[\w-]+\.woff2)$/; let done;
const end = new Promise((ok, no) => { done = ok; setTimeout(() => no(new Error("hero-still: Chrome did not finish in 60 s")), 60000).unref(); });
const srv = createServer((q, s) => {
  if (q.method === "POST") { let b = ""; q.on("data", (x) => (b += x)).on("end", () => { s.end(); const n = q.url.slice(6); if (n === "end") return done(); if (!/^(wide|tall)-(vi|en)$/.test(n)) return; const f = Buffer.from(b, "base64"); writeFileSync(join(ROOT, `web/hero/${n}.webp`), f); console.log(`${n}.webp ${Math.round(f.length / 1024)} KB`); }); return; }
  if (q.url === "/") return s.setHeader("content-type", "text/html"), s.end(PAGE);
  if (!OK.test(q.url)) return s.writeHead(404), s.end();
  if (q.url.endsWith(".js")) s.setHeader("content-type", "text/javascript"); s.end(readFileSync(join(ROOT, q.url)));
}).listen(0, "127.0.0.1");
await new Promise((r) => srv.once("listening", r));
const ch = spawn(CHROME, ["--headless=new", "--force-device-scale-factor=2", "--no-first-run", `--user-data-dir=${tmp}`, `http://127.0.0.1:${srv.address().port}/`], { stdio: "ignore" }), gone = new Promise((r) => ch.once("exit", r));
try { await end; } finally { ch.kill(); await gone; srv.close(); srv.closeAllConnections(); rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
