#!/usr/bin/env node
// A page with moving sketches of how this logo can become complete. Open it in a browser.
//   node endings.mjs logo.svg out.html [--symbol 3] [--hero 3] [--ground "#f0ece2"]
// --symbol  how many shapes, counted from the start of the file, belong to the symbol (the rest is the name); 0 for a name alone
// --hero    which of them leads (default: the smallest; with --symbol 0 the letter that leads)
import { readFileSync, writeFileSync } from "node:fs";
const args = process.argv.slice(2), take = (k) => { const i = args.indexOf(k); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const symbol = take("--symbol"), hero = take("--hero"), ground = take("--ground"), [from, to = "endings.html"] = args;
if (!from) { console.error("node endings.mjs logo.svg out.html [--symbol n] [--hero n] [--ground colour]"); process.exit(1); }
const here = (f) => readFileSync(new URL(f, import.meta.url), "utf8"), js = (v) => JSON.stringify(v).replace(/</g, "\\u003c"), svg = readFileSync(from, "utf8");
if (!/<(path|rect|circle|ellipse|polygon)\b/.test(svg)) { console.error("no shapes found: turn the letters into outlines first"); process.exit(1); }
if (/<text\b/.test(svg)) console.error("note: live text is left out, turn it into outlines");
if (/stroke(="|:\s*)(?!none)[#a-z]/i.test(svg)) console.error("note: lines (strokes) are not drawn, turn them into filled shapes first or parts will be missing");
const opt = { ...(symbol && { symbol: +symbol }), ...(hero && { hero: +hero }), ...(ground && { ground }) };
writeFileSync(to, `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Endings</title><style>*{box-sizing:border-box;margin:0}body{background:#141416;color:#fff;font:16px/1.4 system-ui,sans-serif;padding:24px 24px 100px}ul{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:24px 20px}canvas{display:block;width:100%;aspect-ratio:16/9;border-radius:10px}h2{font-size:17px;margin-top:10px}nav{position:fixed;inset:auto 0 0;padding:16px;text-align:center;background:#141416ee}button{font:600 16px system-ui;min-height:48px;padding:0 24px;border-radius:24px;border:0;cursor:pointer}</style><ul></ul><nav><button aria-pressed="false">Slow 1/4</button></nav><script>${here("moves.js")}\n${here("endings.js")}
const E=endings(${js(svg)},${js(opt)}),A=E.ways.map(w=>{const l=document.createElement("li"),c=document.createElement("canvas"),h=document.createElement("h2");c.width=960;c.height=540;h.textContent=w.no+". "+w.name;l.append(c,h);document.querySelector("ul").append(l);return{w,c,on:true}});window.E=E;
const io=new IntersectionObserver(e=>e.forEach(x=>{A.find(a=>a.c===x.target).on=x.isIntersecting}));A.forEach(a=>io.observe(a.c));const clampT=d=>Math.max(0,Math.min(.05,d));let T=0,k=1,last=performance.now();const go=n=>{T+=clampT((n-last)/1000)*k;last=n;for(const a of A)if(a.on)E.paint(a.c,a.w,T%E.length);requestAnimationFrame(go)};requestAnimationFrame(go);document.querySelector("button").onclick=e=>{k=k===1?.25:1;e.target.setAttribute("aria-pressed",k!==1)}</script></html>`);
console.log(`${to}: open it in a browser. Numbers are those of references/resolves.md`);
