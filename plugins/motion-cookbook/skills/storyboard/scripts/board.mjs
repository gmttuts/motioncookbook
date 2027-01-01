// Draws the board page (board.html), one SVG per scene, and the style choice page.
import fs from 'node:fs';
import path from 'node:path';
import { bake, sha } from './bake.mjs';
import { fail, faceWeight, shapes, toSvg, voiceTime, clock as clock0, sweep, pad, font, asset, colour, load } from './core.mjs';
import { have } from './machine.mjs';
const UI = {
  en: { grey: 'Round {r}, grey', brand: 'Round {r}, real look', s: 's', none: 'No spoken line', read: 'say {a} of {b} s', see: 'On screen', move: 'What moves', sound: 'Sound', cut: 'To the next scene', end: 'End', key: 'spoken line, as long as it takes to say', play: 'Play in real time', stop: 'Close', grid: 'Grid', rows: 'One per row', changed: 'Changed', nov: 'No voice', lang: { en: 'English', vi: 'Vietnamese' }, need: 'Still needed', pick: 'Choose a style', dec: '.' },
  vi: { grey: 'Vòng {r}, bản xám', brand: 'Vòng {r}, màu thật', s: 'giây', none: 'Không có lời đọc', read: 'đọc {a} / {b} giây', see: 'Trên hình', move: 'Chuyển động', sound: 'Âm thanh', cut: 'Sang cảnh sau', end: 'Hết phim', key: 'lời đọc, dài đúng theo thời gian đọc', play: 'Chạy thử đúng nhịp', stop: 'Đóng', grid: 'Lưới', rows: 'Mỗi cảnh một hàng', changed: 'Đã sửa', nov: 'Không có giọng đọc', lang: { en: 'Tiếng Anh', vi: 'Tiếng Việt' }, need: 'Còn thiếu', pick: 'Chọn phong cách', dec: ',' }
};
// 2D, 3D or mixed, and what an option needs that this computer may not have
const MEANS = { en: { '2d': '2D', '3d': '3D', mix: '2D and 3D', now: 'this computer can do it now', three: 'needs three.js (small, free)', blender: 'needs Blender (free program)', photos: 'needs photographs', footage: 'needs footage' }, vi: { '2d': '2D', '3d': '3D', mix: 'Kết hợp 2D và 3D', now: 'máy này làm được ngay', three: 'cần three.js (nhẹ, miễn phí)', blender: 'cần cài Blender (miễn phí)', photos: 'cần ảnh chụp', footage: 'cần cảnh quay' } };
const E = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
let comma = false; const clock = t => comma ? clock0(t).replace('.', ',') : clock0(t);
const CSS = `*{box-sizing:border-box;margin:0}body{font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1b1b1b;background:#f1f0ed;padding:40px 32px 90px}main{max-width:1520px;margin:auto}
header{display:flex;justify-content:space-between;align-items:end;gap:20px 40px;flex-wrap:wrap;margin-bottom:22px}h1{font-size:34px;line-height:1.15;letter-spacing:-.02em;font-weight:650}header p{color:#5c5954;margin-top:4px}
nav{display:flex;gap:8px;flex-wrap:wrap}button{font:inherit;font-weight:550;padding:9px 16px;border:1px solid #cfccc5;border-radius:9px;background:#fff;color:#1b1b1b;cursor:pointer}button:hover{border-color:#8a867f}button.go{background:#1F6BFF;border-color:#1F6BFF;color:#fff}button[aria-pressed=true]{background:#1b1b1b;border-color:#1b1b1b;color:#fff}button:focus-visible{outline:3px solid #1F6BFF66;outline-offset:2px}
.board{background:#fff;border-radius:18px;padding:32px}.strip{display:flex;gap:4px}.strip a{position:relative;min-width:0;height:54px;background:#ecebe8;border-radius:6px;padding:6px 10px;overflow:hidden;font-size:15px;color:inherit;text-decoration:none;white-space:nowrap}.strip b{margin-right:7px}.strip span{color:#6d6962}.strip i{position:absolute;left:0;bottom:0;height:9px;background:#1F6BFF}.key{font-size:14px;color:#5c5954;margin:8px 0 26px}.key i{display:inline-block;width:22px;height:8px;background:#1F6BFF;margin-right:7px}
.grid{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:34px 24px}.fr{border-radius:8px;overflow:hidden;box-shadow:0 0 0 1px #0000001f;background:#fff;line-height:0}.fr svg{width:100%;height:auto;display:block}
h2{font-size:17px;line-height:1.3;font-weight:650;margin:14px 0 4px}h2 b{display:inline-block;min-width:16px;margin-right:8px;color:#1F6BFF}h2 small{display:block;font-weight:450;font-size:15px;color:#5c5954;padding-left:24px}.tag{display:inline-block;margin-left:8px;padding:1px 8px;border-radius:20px;background:#ffe9b8;color:#6a4a00;font-size:13px;font-weight:550;vertical-align:1px}.tag.m{background:#e6e3fb;color:#3a2f8f}.tag.ok{background:#dff3e2;color:#1d5a2b}
.vo{line-height:1.4;margin:8px 0 10px;padding:9px 12px;background:#eef3ff;border-radius:8px}.vo small{display:block;font-size:14px;color:#46598a}.vo.none{background:#f5f4f2;color:#77736c}
dl{display:grid;gap:7px;font-size:15px;line-height:1.4}dt{color:#6d6962;font-size:13.5px;margin-bottom:-6px}.note{font-size:15px;background:#fff6df;border-radius:8px;padding:8px 12px;margin:0 0 10px}
.rows .grid{display:block}.rows article{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:30px;padding:24px 0;border-top:1px solid #e4e2dd}.rows article h2{margin-top:0}.rows.tall article{grid-template-columns:260px 1fr}
#pl{position:fixed;inset:0;background:#111;color:#fff;display:none;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;z-index:9}#pl.on{display:flex}#pl .scr{height:min(74vh,calc(92vw*var(--r)));aspect-ratio:var(--a);background:#000}#pl .scr svg{width:100%;height:100%;display:none}#pl .scr svg.on{display:block}#pl p{min-height:1.5em;font-size:20px;text-align:center}#pl .bar{display:flex;gap:4px;width:min(92vw,1100px)}#pl .bar div{height:8px;background:#444;border-radius:4px;overflow:hidden}#pl .bar i{display:block;height:100%;width:0;background:#1F6BFF}#pl button{background:#222;color:#fff;border-color:#555}
.styles{display:grid;gap:26px}.styles article{background:#fff;border-radius:18px;padding:24px}.styles h2{margin:0;font-size:22px}.styles p{color:#5c5954;margin:2px 0 16px}.tri{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.tri.all{gap:16px 12px}.tri figure{margin:0;min-width:0}.tri figcaption{font-size:15px;line-height:1.35;margin-top:7px;color:#3d3a36}.tri figcaption b{color:#1F6BFF;margin-right:6px}.tri figcaption i{font-style:normal;color:#77736c;margin-left:6px}
@media(max-width:1000px){body{padding:20px 14px}.board{padding:18px}.grid{grid-template-columns:1fr 1fr}.rows article{grid-template-columns:1fr}}@media(max-width:620px){.grid{grid-template-columns:1fr}}
html.look body{padding:0;background:#777}html.look main{max-width:none}html.look header,html.look .strip,html.look .key,html.look article>div:last-child{display:none}html.look .board{padding:12px;border-radius:0;background:#777}html.look .grid{display:grid;grid-template-columns:repeat(var(--look),1fr);gap:12px}html.look .fr{border-radius:0}@media print{body{background:#fff;padding:0}nav,#pl{display:none!important}article{break-inside:avoid}}`;
// Everything goes into the page, each picture once: it can be sent, moved or opened in any viewer.
const data = (b, s) => `data:${{ png: 'image/png', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf' }[s.split('.').pop().toLowerCase()] || 'image/jpeg'};base64,` + fs.readFileSync(asset(b, s)).toString('base64');
const faces = b => Object.entries(b.fonts || {}).filter(([, f]) => f.file && fs.existsSync(asset(b, f.file))).map(([k, f]) => `@font-face{font-family:"${f.family}";src:url("${data(b, f.file)}");font-weight:${faceWeight(b, k)}}`).join('');
function packer(b) { const all = []; return { href: s => { if (!all.includes(s)) all.push(s); return '#pic-' + all.indexOf(s); }, script: () => all.length ? `<script>{const I=${JSON.stringify(all.map(s => data(b, s)))};document.querySelectorAll('image[href^="#pic-"]').forEach(i=>i.setAttribute('href',I[i.getAttribute('href').slice(5)]))}</script>` : '' }; }
const page = (b, title, css, body) => `<!doctype html><html lang="${b.ui}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${E(title)}</title><style>${css}${CSS}</style><main>${body}</main></html>`;

export function draw(b) {
  const out = path.join(b.dir, 'out'), U = UI[b.ui] || UI.en; fs.mkdirSync(path.join(out, 'frames'), { recursive: true });
  const pack = packer(b), inside = s => data(b, s);
  const n1 = x => String(Math.round(x * 100) / 100).replace('.', U.dec), T = b.scenes, tall = b.size[1] > b.size[0], fill = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k]);
  // what changed since the last saved round
  const old = path.join(b.dir, 'rounds', `round-${b.round - 1}.json`), was = fs.existsSync(old) ? load(old) : null;
  const strip = ({ no, start, end, note, ...s }) => JSON.stringify(s, (k, v) => v && typeof v === 'object' && (v.html || v.kind === 'html') ? { html: v.sha || sha(asset(b, v.html || v.src)) } : v), same = s => { const o = was?.scenes.find(x => x.id === s.id); return !was || was.stage !== b.stage || (o && strip(o) === strip(s)); };
  const pics = T.map(s => toSvg(b, shapes(b, s), { href: pack.href, arrows: b.stage === 'grey' ? s.arrows || [] : [] }));
  sweep(b, 'frames'); T.forEach((s, i) => fs.writeFileSync(path.join(out, 'frames', `${pad(s.no)}-${s.id}.svg`), toSvg(b, shapes(b, s), { href: inside, ids: true })));
  const voice = b.voice.mode === 'none' ? U.nov : b.voice.label || '', row = (k, v) => v ? `<dt>${k}</dt><dd>${E(v)}</dd>` : '';
  comma = b.ui === 'vi'; const cols = (tall ? [5, 6, 4] : [4, 3]).sort((a, c) => Math.ceil(T.length / a) * a - Math.ceil(T.length / c) * c)[0]; const cards = T.map((s, i) => { const t = voiceTime(b, s); return `<article id="c${s.no}"><div class="fr">${pics[i]}</div><div><h2><b>${s.no}</b>${E(s.name)}${same(s) ? '' : `<span class="tag">${U.changed}</span>`}${b.means === 'mix' && s.means === '3d' ? '<span class="tag m">3D</span>' : ''}<small>${clock(s.start)} – ${clock(s.end)} · ${n1(s.duration)} ${U.s}</small></h2>${s.note && !same(s) ? `<p class="note">${E(s.note)}</p>` : ''}${b.voice.mode === 'none' ? '' : s.voice ? `<p class="vo">“${E(s.voice)}”<small>${fill(U.read, { a: n1(t), b: n1(s.duration) })}</small></p>` : `<p class="vo none">${U.none}</p>`}<dl>${row(U.see, s.see)}${row(U.move, s.move)}${row(U.sound, s.sound)}${row(U.cut, s.cut?.how || (i === T.length - 1 ? U.end : ''))}</dl></div></article>`; }).join('');
  const meta = [fill(U[b.stage], { r: b.round }), b.typeName, b.style, b.means && (MEANS[b.ui] || MEANS.en)[b.means], `${n1(b.duration)} ${U.s}`, b.ratio || b.size.join('×'), U.lang[b.language], voice].filter(Boolean).map(E).join(' · ');
  const body = `<header><div><h1>${E(b.title || b.brand)}</h1><p>${meta}</p></div><nav><button class="go" id="go">${U.play}</button><button id="g" aria-pressed="true">${U.grid}</button><button id="w" aria-pressed="false">${U.rows}</button></nav></header>
<section class="board${tall ? ' tall' : ''}" id="b" style="--n:${cols};--look:${tall ? 5 : 3}"><div class="strip">${T.map(s => `<a href="#c${s.no}" style="flex:${s.duration} 1 0"><b>${s.no}</b><span>${n1(s.duration)}</span><i style="width:${Math.min(100, voiceTime(b, s) / s.duration * 100)}%"></i></a>`).join('')}</div>${b.voice.mode === 'none' ? '<p class="key"></p>' : `<p class="key"><i></i>${U.key}</p>`}<div class="grid">${cards}</div></section>
<div id="pl" role="dialog" aria-label="${U.play}" style="--a:${b.size.join('/')};--r:${b.size[1] / b.size[0]}"><div class="scr"></div><p></p><div class="bar">${T.map(s => `<div style="flex:${s.duration}"><i></i></div>`).join('')}</div><button id="x">${U.stop}</button></div>
${pack.script()}<script>if(location.hash==='#look')document.documentElement.classList.add('look');(()=>{const T=${JSON.stringify(T.map(s => [s.start, s.end, s.voice || '']))},$=q=>document.querySelector(q),P=$('#pl'),S=$('#pl .scr');document.querySelectorAll('.fr svg').forEach(s=>S.append(s.cloneNode(true)));const V=[...S.children],B=[...document.querySelectorAll('#pl .bar i')];let t0=0,on=0;
const f=n=>{if(!on)return;const t=(n-t0)/1000,k=T.findIndex(x=>t<x[1]);T.forEach((x,i)=>B[i].style.width=Math.max(0,Math.min(1,(t-x[0])/(x[1]-x[0])))*100+'%');if(k>=0){V.forEach((v,i)=>v.classList.toggle('on',i===k));$('#pl p').textContent=T[k][2];requestAnimationFrame(f)}else on=0};
const go=()=>{P.classList.add('on');$('#x').focus();on=1;requestAnimationFrame(n=>{t0=n;f(n)})},off=()=>{on=0;P.classList.remove('on');$('#go').focus()};$('#go').onclick=go;$('#x').onclick=off;addEventListener('keydown',e=>{if(!P.classList.contains('on'))return;if(e.key==='Escape')off();if(e.key===' '&&!on){e.preventDefault();go()}});
const v=r=>{$('#b').classList.toggle('rows',r);$('#g').ariaPressed=!r;$('#w').ariaPressed=r};$('#g').onclick=()=>v(false);$('#w').onclick=()=>v(true)})()</script>`;
  const file = path.join(out, `board-${b.stage}-round-${b.round}.html`); fs.writeFileSync(file, page(b, `${b.brand}: storyboard`, faces(b), body)); return file;
}
// styles.json: { brand, ratio, language, ui, sketch, board, theme, fonts, options: [{ name, why, theme, fonts, frames: [scene id of the board | { layers }] }] }
// An option may change theme and fonts: that shows the same scenes in several looks, side by side.
export async function styles(b) {
  const out = path.join(b.dir, 'out'), U = UI[b.ui] || UI.en, grey = !!b.sketch, own = JSON.parse(fs.readFileSync(b.file, 'utf8')).fonts; fs.mkdirSync(out, { recursive: true });
  const from = b.board ? load(path.resolve(b.dir, b.board)) : null;
  const pack = packer(b), css = new Set();
  const frame = (o, f, no) => {
    const s = typeof f === 'string' ? from?.scenes.find(x => x.id === f) : f;
    if (!s) fail(`Option "${o.name}": no scene "${f}"${from ? ` in ${b.board}` : '; give "board": "board.json"'}`);
    return { ...structuredClone(s), no };
  };
  const opts = b.options.map((o, i) => { const base = from || b, x = { ...o, b: { ...b, stage: grey ? 'grey' : 'brand', theme: { ...base.theme, ...b.theme, ...o.theme }, fonts: { ...base.fonts, ...b.fonts, ...o.fonts } } }; x.o_all = grey; x.set = o.frames.map((f, j) => frame(x, f, `${i + 1}.${j + 1}`)); return x; });
  const { report } = await import('./check.mjs'), seen = await bake(opts.map(x => [x.b, x.set])); if (seen.length) report(seen);
  const M = MEANS[b.ui] || MEANS.en, label = o => { if (!o.means) return ''; const miss = (o.needs || []).filter(n => have(n) !== true); return `<span class="tag m">${M[o.means]}</span><span class="tag${miss.length ? '' : ' ok'}">${miss.length ? miss.map(n => M[n]).join(', ') : M.now}</span>`; };
  for (const o of b.options) { if (o.means && !['2d', '3d', 'mix'].includes(o.means)) fail(`Option "${o.name}": "means" is "2d", "3d" or "mix".`); for (const n of o.needs || []) if (!['three', 'blender', 'photos', 'footage'].includes(n)) fail(`Option "${o.name}": "needs" knows three, blender, photos, footage.`); if (o.means && o.means !== '2d' && !(o.needs || []).some(n => n === 'three' || n === 'blender')) console.log(`WARN   option "${o.name}" is ${M[o.means]} but names neither "three" nor "blender" in "needs".`); if (from?.means && o.means && o.means !== from.means) console.log(`WARN   option "${o.name}" is ${M[o.means]}, the person chose ${M[from.means]} at the sketch: ask before you show it.`); }
  if (b.options.some(o => !o.means)) console.log('WARN   say for every option whether it is 2D, 3D or mixed: "means": "2d" | "3d" | "mix", and "needs". A grey drawing cannot show it.');
  const n1 = x => String(Math.round(x * 100) / 100).replace('.', U.dec || '.');
  // with names or times under them the frames are the whole film: every scene of it, in rows
  const strip = x => { const told = x.set.some(f => f.name || f.see || f.duration) && x.o_all, n = x.set.length, tall = b.size[1] > b.size[0], per = tall ? Math.min(8, Math.max(n, 3)) : n <= 4 ? n : 4; let t = 0; const one = (f, k) => { const from = t; t += +f.duration || 0; const pic = `<div class="fr">${toSvg(x.b, shapes(x.b, f), { href: pack.href })}</div>`; return told ? `<figure>${pic}<figcaption><b>${k + 1}</b>${E(f.see || f.name)}${f.duration ? `<i>${n1(+f.duration)} ${U.s}</i>` : ''}</figcaption></figure>` : pic; }; return `<div class="tri${told ? ' all' : ''}" style="grid-template-columns:repeat(${per},1fr)">${x.set.map(one).join('')}</div>`; };
  if (grey) for (const o of b.options) { const f = o.frames.filter(q => typeof q === 'object'), sum = f.reduce((s, q) => s + (+q.duration || 0), 0), want = b.duration || 0; if (f.some(q => !q.duration || !q.see)) console.log(`WARN   "${o.name}": a sketch shows every scene of the film. Give each frame "id", "name", "duration" and "see", from the first to the last.`); else if (want && Math.abs(sum - want) > .05) console.log(`WARN   "${o.name}": its scenes last ${n1(sum)} s, the film ${n1(want)} s.`); else if (f.length < 4) console.log(`WARN   "${o.name}": only ${f.length} scenes. Is that really the whole film?`); }
  const cards = opts.map((x, i) => {
    const o = x;
    if (!grey || own || o.fonts) faces(x.b).split('@font-face').filter(Boolean).forEach(c => css.add('@font-face' + c));
    return `<article><h2><b>${i + 1}</b>${E(o.name)}${label(o)}</h2><p>${E(o.why)}</p>${strip(x)}</article>`;
  }).join('');
  const body = `<header><div><h1>${E(b.title || U.pick)}</h1></div></header><div class="styles">${cards}</div>${pack.script()}`;
  const file = path.join(out, path.basename(b.file, '.json') + '.html'); fs.writeFileSync(file, page(b, `${b.brand}: ${b.title || U.pick}`, [...css].join(''), body)); return file;
}

// One option of styles.json or looks.json as a small board of its own, to be copied into a design app.
export function pick(b, no) {
  const o = b.options[no - 1]; if (!o) fail(`There is no option ${no} in ${path.basename(b.file)}: it has ${b.options.length}.`);
  const from = b.board ? load(path.resolve(b.dir, b.board)) : null, base = from || b; let t = 0;
  const scenes = o.frames.map((f, i) => {
    const s = structuredClone(typeof f === 'string' ? from?.scenes.find(x => x.id === f) : f); if (!s) fail(`Option "${o.name}": no scene "${f}"${from ? ` in ${b.board}` : ''}`);
    const d = +s.duration || 3, x = { ...s, no: i + 1, id: String(s.id || `s${i + 1}`).toLowerCase().replace(/[^a-z0-9-]+/g, '-'), name: s.name || s.see || `${i + 1}`, duration: d, start: Math.round(t * 1000) / 1000 }; t += d; x.end = Math.round(t * 1000) / 1000; return x;
  });
  const { options, ...film } = b;
  return { ...film, style: o.name, stage: b.sketch ? 'grey' : 'brand', theme: { ...base.theme, ...b.theme, ...o.theme }, fonts: { ...base.fonts, ...b.fonts, ...o.fonts }, scenes, duration: Math.round(t * 1000) / 1000, total: Math.round(t * 1000) / 1000, tag: `${b.sketch ? 'sketch' : 'look'}-${no}` };
}

// The chosen sketch becomes the board: the same scenes, lengths and drawings, to be refined, then finished in the chosen look.
export function take(b, no, to = 'board.json') {
  const o = b.options?.[no - 1], out = path.join(b.dir, to); if (!o) fail(`There is no option ${no} in ${path.basename(b.file)}: it has ${b.options?.length || 0}.`); if (fs.existsSync(out)) fail(`${to} is there already. Keep it with "round", or give another name.`);
  const raw = JSON.parse(fs.readFileSync(b.file, 'utf8')), { options, sketch, title, board, ...film } = raw, used = new Set(), scenes = o.frames.map((f, i) => { if (typeof f === 'string') fail('This option uses scenes of a board: there is nothing to take over.'); let id = f.id || `s${i + 1}`; while (used.has(id)) id += '-b'; used.add(id); return { ...f, id, name: f.name || f.see || `${i + 1}` }; }), bare = scenes.filter(s => !s.duration).length;
  fs.writeFileSync(out, JSON.stringify({ ...film, title: film.brand, style: o.name, ...(o.means ? { means: o.means } : {}), ...(o.theme ? { theme: { ...film.theme, ...o.theme } } : {}), stage: 'grey', round: 1, duration: film.duration || scenes.reduce((s, x) => s + (+x.duration || 0), 0), voice: film.voice || { mode: 'none' }, scenes }, null, 1));
  return [`${to}: ${scenes.length} scenes of "${o.name}", grey`, ...(bare ? [`${bare} of them have no length yet`] : []), 'Next: the lines, "move", "sound" and "cut" of every scene, then draw it.'];
}
