// Takes pictures of a page with Chrome (already on most computers) and measures the words as really set.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { pathToFileURL } from 'node:url';
const PLACES = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'];
const MEASURE = `(async()=>{await document.fonts.ready;const o=[];document.querySelectorAll('.board article,.styles .fr').forEach((a,n)=>{const s=a.querySelector('svg'),v=s.viewBox.baseVal;s.querySelectorAll('text').forEach(t=>{if(t.closest('[opacity],[data-decor]'))return;const r=t.getBBox(),m=s.getCTM().inverse().multiply(t.getCTM()),c=[[r.x,r.y],[r.x+r.width,r.y+r.height]].map(p=>new DOMPoint(p[0],p[1]).matrixTransform(m)),x0=Math.min(c[0].x,c[1].x),x1=Math.max(c[0].x,c[1].x);o.push({n:n+1,t:t.textContent.slice(0,40),x0:Math.round(x0),x1:Math.round(x1),w:v.width});const B=e=>{const g=e.getBBox(),q=s.getCTM().inverse().multiply(e.getCTM()),d=[[g.x,g.y],[g.x+g.width,g.y+g.height]].map(p=>new DOMPoint(p[0],p[1]).matrixTransform(q));return[Math.min(d[0].x,d[1].x),Math.min(d[0].y,d[1].y),Math.max(d[0].x,d[1].x),Math.max(d[0].y,d[1].y)]};if(t.closest('[transform],[clip-path]'))return;const z=+t.getAttribute('font-size'),k=t.children.length,ty=+t.getAttribute('y'),h=k?+t.lastElementChild.getAttribute('y'):ty,A=[x0,ty-z*.7,x1,h];for(const e of s.querySelectorAll('rect,image,ellipse')){if(e.closest('defs'))continue;const b=B(e),iw=Math.min(A[2],b[2])-Math.max(A[0],b[0]),ih=Math.min(A[3],b[3])-Math.max(A[1],b[1]),within=b[0]<=A[0]+2&&b[1]<=A[1]+2&&b[2]>=A[2]-2&&b[3]>=A[3]-2;if(iw>6&&ih>6&&!within){o.push({n:n+1,t:t.textContent.slice(0,40),x0:Math.round(x0),x1:Math.round(x1),w:v.width,hit:1});break}}})});const H=document.documentElement.scrollHeight,f=[...document.fonts].map(x=>x.family+':'+x.status);return JSON.stringify({H,o,f})})()`;
// Opens Chrome, gives `work` a way to talk to one page, and always closes it again.
export const browser = () => PLACES.find(p => p && fs.existsSync(p)) || '';
// One question to an empty page, with the computer's real graphics chip.
export const ask = expression => chrome(async ({ run }) => run(expression), []);
async function chrome(work, gpu = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']) {
  const exe = browser(); if (!exe) throw Error('No Chrome, Chromium or Edge found. Set CHROME_PATH, or open the page yourself.');
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'board-')), c = spawn(exe, ['--headless=new', ...gpu, '--hide-scrollbars', '--allow-file-access-from-files', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${home}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let ws;
  try {
    const url = await new Promise((ok, no) => { let s = ''; const t = setTimeout(() => no(Error('Chrome did not start')), 20000); c.stderr.on('data', d => { s += d; const m = /DevTools listening on (ws:\S+)/.exec(s); if (m) { clearTimeout(t); ok(m[1]); } }); c.on('error', no); });
    ws = new WebSocket(url); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
    let id = 0; const wait = {}, on = {}; ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { m.error ? wait[m.id][1](Error(m.error.message)) : wait[m.id][0](m.result); } else on[m.method]?.(m.params); };
    const raw = (method, params = {}, sessionId) => new Promise((ok, no) => { wait[++id] = [ok, no]; ws.send(JSON.stringify({ id, method, params, sessionId })); });
    const { targetId } = await raw('Target.createTarget', { url: 'about:blank' }), { sessionId: S } = await raw('Target.attachToTarget', { targetId, flatten: true }), send = (m, p) => raw(m, p, S);
    await send('Page.enable');
    const open = async url => { const loaded = new Promise(ok => { on['Page.loadEventFired'] = ok; }); await send('Page.navigate', { url }); await loaded; };
    const run = async expression => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || 'measuring failed'); return JSON.parse(r.result.value); };
    const out = await work({ send, open, run }); await raw('Browser.close').catch(() => { }); return out;
  } finally { try { ws?.close(); } catch { } c.kill(); await new Promise(r => setTimeout(r, 300)); fs.rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}
export const shoot = (file, png, { width = 1600, hash = '' } = {}) => chrome(async ({ send, open, run }) => {
  await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false }); await open(pathToFileURL(path.resolve(file)).href + hash);
  const m = await run(MEASURE), p = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: m.H, scale: 1 } });
  fs.writeFileSync(png, Buffer.from(p.data, 'base64')); return m;
});
// A page that measures something itself: its answer (with a height H) and its picture.
export const sheet = (file, png, ask) => chrome(async ({ send, open, run }) => {
  await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1000, deviceScaleFactor: 1, mobile: false }); await open(pathToFileURL(path.resolve(file)).href); const m = await run(ask);
  if (m.H) { const p = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: 1600, height: m.H, scale: 1 } }); fs.writeFileSync(png, Buffer.from(p.data, 'base64')); } return m;
});
// Frames written as HTML: { page, out, w, h, clear } each -> a picture, and what can be measured in it.
const MARKS = fs.readFileSync(new URL('./marks.js', import.meta.url), 'utf8').replace(/^\/\/.*$/gm, '');
const LOOK = `(async()=>{${MARKS};await document.fonts.ready;if(window.ready)await window.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>0)));const gone=()=>{const B=['monospace','serif','sans-serif'],g=document.createElement('canvas').getContext('2d'),out={},W=(f,c)=>{g.font='100px '+f;return g.measureText(c).width},w=document.createTreeWalker(document.body,4),gen=/^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-.*|-apple-system)$/;for(let n;n=w.nextNode();){const p=n.parentElement;if(!p||/^(SCRIPT|STYLE)$/.test(p.tagName)||!n.data.trim())continue;const f=getComputedStyle(p).fontFamily.split(',')[0].trim();if(gen.test(f.replace(/["']/g,'')))continue;for(const c of new Set(n.data.normalize('NFC')))if(c>'\\u00bf'&&/\\p{L}/u.test(c)&&B.every(b=>Math.abs(W(f+','+b,c)-W(b,c))<.01)&&new Set(B.map(b=>W(b,c).toFixed(1))).size>1)(out[f]=out[f]||new Set).add(c)}return Object.entries(out).map(([f,s])=>f.replace(/["']/g,'')+': '+[...s].join(' '))};const o={missing:gone(),marks:marks(),quiet:!!document.querySelector('[data-quiet]'),text:[],bars:0,broken:[...document.images].filter(i=>!i.naturalWidth).map(i=>i.getAttribute('src')),fonts:[...document.fonts].filter(f=>f.status==='error').map(f=>f.family),over:document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+1};
const w=document.createTreeWalker(document.body,4);while(w.nextNode()){const n=w.currentNode,t=n.textContent.trim(),e=n.parentElement;if(!t||e.closest('style,script,[data-decor]'))continue;const c=getComputedStyle(e);if(c.visibility==='hidden'||+c.opacity===0)continue;const r=document.createRange();r.selectNodeContents(n);const b=r.getBoundingClientRect();if(b.right<0||b.bottom<0||b.left>innerWidth||b.top>innerHeight)continue;let k=1;const m=new DOMMatrix(c.transform);for(let p=e;p;p=p.parentElement){const s=getComputedStyle(p),q=new DOMMatrix(s.transform);k*=Math.hypot(q.a,q.b)*(+s.zoom||1)*(s.scale==='none'?1:parseFloat(s.scale))}o.text.push([t.slice(0,60),Math.round(parseFloat(c.fontSize)*k),!!e.closest('[data-main]')])}
document.querySelectorAll('body *').forEach(e=>{if(e.children.length||e.textContent.trim()||e.closest('svg,[data-decor],[data-quiet],.bar,.key,.head')||/IMG|CANVAS|VIDEO/.test(e.tagName))return;const r=e.getBoundingClientRect(),c=getComputedStyle(e);if(r.height>=6&&r.height<=34&&r.width>=r.height*3&&c.backgroundColor!=='rgba(0, 0, 0, 0)'&&c.backgroundImage==='none')o.bars++});return JSON.stringify(o)})()`;
export const bakeAll = jobs => chrome(async ({ send, open, run }) => {
  const res = [];
  for (const j of jobs) {
    await send('Emulation.setDeviceMetricsOverride', { width: j.w, height: j.h, deviceScaleFactor: j.scale || 1, mobile: false });
    await send('Emulation.setDefaultBackgroundColorOverride', j.clear ? { color: { r: 0, g: 0, b: 0, a: 0 } } : {});
    await open(pathToFileURL(j.page).href); const m = await run(LOOK);
    const p = await send('Page.captureScreenshot', j.clear ? { format: 'png' } : { format: 'jpeg', quality: 92 }); fs.writeFileSync(j.out, Buffer.from(p.data, 'base64')); res.push(m);
  }
  return res;
});
