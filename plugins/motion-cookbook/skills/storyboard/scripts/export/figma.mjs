// Figma, through its connector: one SVG per scene is sent straight from the disk, then one short
// script (finish.js) turns it into real Figma layers: rectangles with corners, pictures, live text.
// What finish.js needs travels in the layer names, after "~~", and is removed there.
import fs from 'node:fs';
import { metrics, font, put, asset, colour, voiceTime, clock, pad, styleName, pathD, sweep } from '../core.mjs'; import { live } from '../layers.mjs';
const code = o => Buffer.from(encodeURIComponent(JSON.stringify(o))).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const FINISH = `const rgb=h=>({r:parseInt(h.slice(1,3),16)/255,g:parseInt(h.slice(3,5),16)/255,b:parseInt(h.slice(5,7),16)/255}),ink=h=>h?[{type:'SOLID',color:rgb(h)}]:[];
const read=n=>{const i=n.name.indexOf('~~');if(i<0)return null;const s=n.name.slice(i+2).replace(/[^A-Za-z0-9_-].*$/,'').replace(/-/g,'+').replace(/_/g,'/'),b=figma.base64Decode(s+'='.repeat((4-s.length%4)%4));let t='';for(const c of b)t+=String.fromCharCode(c);return JSON.parse(decodeURIComponent(t))};
const all=await figma.listAvailableFontsAsync(),miss=new Set(),fonts={},q=s=>s.replace(/\\s+/g,'').toLowerCase();
const pick=async(f,s)=>{const k=f+' '+s;if(fonts[k])return fonts[k];const g=[f,f+' Flex',f.replace(/ (Tight|Display|Text)$/,''),'Inter'].find(g=>all.some(x=>x.fontName.family===g)),m=all.filter(x=>x.fontName.family===g),y=m.find(x=>q(x.fontName.style)===q(s))||m.find(x=>q(x.fontName.style)==='regular')||m[0],r=y.fontName;if(g!==f||q(r.style)!==q(s))miss.add(k+' stands in '+r.family+' '+r.style);await figma.loadFontAsync(r);return fonts[k]=r};
const N=await pick('Inter','Regular'),B=await pick('Inter','Semi Bold');
const mix=(x,m)=>{if(m.bl)x.blendMode=m.bl;if(m.hd){x.visible=false;x.locked=m.hd>1}};
// a gradient in the units of its box: x, y from 0 to 1, as Figma wants it
const light=m=>{const [a,b,c,d]=m.gr.p,s=m.gr.st.map(q=>({position:q[0],color:{...rgb(q[1]),a:q[2]}}));if(m.gr.t==='r')return{type:'GRADIENT_RADIAL',gradientStops:s,gradientTransform:[[m.w/(2*c),0,.5-a/(2*c)],[0,m.h/(2*d),.5-b/(2*d)]]};const x=c-a,y=d-b,l=x*x+y*y||1;return{type:'GRADIENT_LINEAR',gradientStops:s,gradientTransform:[[x*m.w/l,y*m.h/l,-(a*x+b*y)/l],[-y*m.w/l,x*m.h/l,.5+(a*y-b*x)/l]]}};
const make=async(m,n)=>{const p=n.parent,at=p.children.indexOf(n);let x;
 if(m.k==='t'){x=figma.createText();x.fontName=await pick(m.f,m.s);x.characters=m.l.map(l=>l[0]).join('\\n');x.fontSize=m.z;x.lineHeight={unit:'PIXELS',value:m.h};x.letterSpacing={unit:'PERCENT',value:m.t*100-(/ Tight$/.test(m.f)&&x.fontName.family!==m.f?2.5:0)};x.textAlignHorizontal=m.a;x.textAutoResize='WIDTH_AND_HEIGHT';let i=0;for(const [t,c,p] of m.l){let j=i;for(const [u,k] of p||[[t,c]]){if(u)x.setRangeFills(j,j+u.length,ink(k));j+=u.length}i+=t.length+1}}
 else{x=m.k==='e'?figma.createEllipse():figma.createRectangle();x.resize(Math.max(m.w,.01),Math.max(m.h,.01));if(m.r)x.cornerRadius=m.r;
  if(m.k==='i'){const s=pics[m.pic];x.fills=s?[{type:'IMAGE',scaleMode:m.c?'FIT':'FILL',imageHash:s}]:ink('#DDDDDD');if(!s)miss.add('picture '+m.n)}
  else{x.fills=m.gr?[light(m)]:ink(m.f);if(m.sc){x.strokes=ink(m.sc);x.strokeWeight=m.sw;x.strokeAlign='CENTER';if(m.da){x.dashPattern=m.da;if(m.ca==='round')x.strokeCap='ROUND'}}if(m.sh)x.effects=m.sh.map(s=>({type:'DROP_SHADOW',color:{...rgb(s.c),a:s.a},offset:{x:s.x,y:s.y},radius:s.b,spread:s.s,visible:true,blendMode:'NORMAL'}))}}
 p.insertChild(at,x);const c=Math.cos(m.d*Math.PI/180),s=Math.sin(m.d*Math.PI/180);
 if(m.k==='t'){const dx=m.a==='CENTER'?-x.width/2:m.a==='RIGHT'?-x.width:0;x.relativeTransform=[[c,-s,m.x+c*dx+s*m.u],[s,c,m.y+s*dx-c*m.u]]}
 else{const X=m.x+m.w/2,Y=m.y+m.h/2;x.relativeTransform=[[c,-s,X-c*m.w/2+s*m.h/2],[s,c,Y-s*m.w/2-c*m.h/2]]}
 x.name=m.n;mix(x,m);if(m.o<1)x.opacity=m.o;n.remove()};
const done=[],fresh=n=>n.type==='FRAME'&&n.children[0]&&n.children[0].name.includes('~~'),old=figma.currentPage.children.filter(n=>!fresh(n)),X0=old.length?Math.max(...old.map(n=>n.x+n.width))+400:0;
const pics={},hash=n=>{const s=[n,...(n.findAll?n.findAll(()=>true):[])].find(c=>Array.isArray(c.fills)&&c.fills.some(f=>f.type==='IMAGE'));return s&&s.fills.find(f=>f.type==='IMAGE').imageHash};
for(const f of figma.currentPage.children.filter(fresh))for(const n of f.findAll(n=>n.name.includes('~~'))){const d=read(n);if(d.k==='i'&&!pics[d.pic]){const h=hash(n);if(h)pics[d.pic]=h}}
for(const f of figma.currentPage.children.filter(fresh)){
 const m=read(f.children[0]);m.x+=X0;
 f.children[0].remove();f.name=m.n;f.fills=ink(m.f);f.clipsContent=true;f.x=m.x;f.y=m.y;
 for(const n of f.findAll(n=>n.name.includes('~~'))){if(n.removed)continue;const d=read(n);if(d.k==='g'||d.k==='p'){n.name=d.n;mix(n,d);if(d.o<1&&d.k==='p')n.opacity=d.o}else await make(d,n)}
 const t=figma.createText();t.fontName=N;t.characters=m.t;t.fontSize=Math.max(f.width,f.height)/60;t.lineHeight={unit:'PERCENT',value:140};t.setRangeFontName(0,m.t.indexOf('\\n')+1||m.t.length,B);t.textAutoResize='HEIGHT';t.resize(f.width,50);t.x=m.x;t.y=m.y+f.height+f.width/60;t.name=m.n+' (notes)';
 done.push({scene:m.n,frame:f.id,notes:t.id,layers:f.findAll(()=>true).length,texts:f.findAllWithCriteria({types:['TEXT']}).map(x=>x.fontName.family+' '+x.fontName.style).filter((v,i,a)=>a.indexOf(v)===i)})}
return {createdNodeIds:done,problems:[...miss]};`;
export default async function (b, rest = []) {
  const [W, H] = b.size, home = {}, cols = Math.max(2, Math.ceil(Math.sqrt(b.scenes.length * H / W * 1.9))), vi = b.ui === 'vi', out = [], S = await live(b, rest, 'figma');
  let gid = 0; const gradient = g => { const [x, y, c, d] = g.p, st = g.st.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] < 1 ? ` stop-opacity="${s[2]}"` : ''}/>`).join(''), at = `id="g${++gid}" gradientUnits="userSpaceOnUse"`; return g.t === 'l' ? `<linearGradient ${at} x1="${x}" y1="${y}" x2="${c}" y2="${d}">${st}</linearGradient>` : `<radialGradient ${at} cx="0" cy="0" r="1" gradientTransform="translate(${x} ${y}) scale(${c} ${d})">${st}</radialGradient>`; };
  const one = p => {
    const o = { n: p.name, o: p.opacity, d: p.rot || 0, ...(p.blend ? { bl: p.blend === 'plus-lighter' ? 'LINEAR_DODGE' : p.blend.toUpperCase().replace(/-/g, '_') } : {}), ...(p.hidden ? { hd: p.locked ? 2 : 1 } : {}) }, more = { ...(p.grad ? { gr: p.grad } : {}), ...(p.shadow ? { sh: p.shadow } : {}), ...(p.dash ? { da: p.dash, ca: p.cap } : {}) }, id = m => ` id="${esc(p.name)}~~${code(m)}"`, dot = `x="0" y="0" width="2" height="2" fill="#000000"`;
    if (p.kind === 'rect') return `<rect${id({ k: 'r', ...o, x: p.x, y: p.y, w: p.w, h: p.h, r: p.r, f: p.fill, sc: p.stroke, sw: p.sw, ...more })} ${dot}/>`;
    if (p.kind === 'ellipse') return `<rect${id({ k: 'e', ...o, x: p.x - p.rx, y: p.y - p.ry, w: 2 * p.rx, h: 2 * p.ry, f: p.fill, sc: p.stroke, sw: p.sw, ...more })} ${dot}/>`;
    if (p.kind === 'text') { const F = font(b, p.font), m = F.asc ? F : metrics(b, p.font); return `<rect${id({ k: 't', ...o, x: p.x, y: p.y, u: (p.leading - (m.asc + m.desc) * p.size) / 2 + m.asc * p.size, z: p.size, h: p.leading, t: p.track, a: p.align.toUpperCase(), f: F.family, s: F.style?.[p.weight] || styleName(p.weight), l: p.lines.map(l => l.parts ? [l.t, l.fill, l.parts] : [l.t, l.fill]) })} ${dot}/>`; }
    // a picture travels once, in the scene that has room for it; every other use only names it
    if (p.kind === 'image' && home[p.src] !== at) return `<rect${id({ k: 'i', ...o, x: p.x, y: p.y, w: p.w, h: p.h, r: p.r, c: p.fit === 'contain', pic: p.src })} ${dot}/>`;
    if (p.kind === 'image') { home[p.src] = -1; return `<g${id({ k: 'i', ...o, x: p.x, y: p.y, w: p.w, h: p.h, r: p.r, c: p.fit === 'contain', pic: p.src })}><image width="${p.iw}" height="${p.ih}" href="data:image/${p.type === 'jpg' ? 'jpeg' : p.type};base64,${fs.readFileSync(asset(b, p.src)).toString('base64')}"/></g>`; }
    if (p.kind === 'path') return `${p.grad ? gradient(p.grad) : ''}<path${id({ k: 'p', ...o })} d="${pathD(p.subs)}" fill="${p.grad ? `url(#g${gid})` : p.fill || 'none'}"${p.rule === 'evenodd' ? ' fill-rule="evenodd"' : ''}${p.stroke ? ` stroke="${p.stroke}" stroke-width="${p.sw}" stroke-linecap="${p.cap || 'round'}" stroke-linejoin="${p.join || 'round'}"${p.dash ? ` stroke-dasharray="${p.dash.join(' ')}"` : ''}` : ''}/>`;
    const c = p.clip ? 'k' + Math.random().toString(36).slice(2) : '';
    return `<g${id({ k: 'g', ...o })}${p.opacity < 1 ? ` opacity="${p.opacity}"` : ''}${c ? ` clip-path="url(#${c})"` : ''}>${c ? `<clipPath id="${c}"><path d="${pathD(p.clip)}"/></clipPath>` : ''}${p.children.map(one).join('')}</g>`;
  };
  sweep(b, 'figma');
  const LIMIT = 9.5e6, load = b.scenes.map(() => 0), uses = {}, walk = (l, i) => l.forEach(p => { if (p.kind === 'image') (uses[p.src] ??= new Set()).add(i); if (p.children) walk(p.children, i); });
  b.scenes.forEach((s, i) => walk(S.of(s), i));
  const size = f => fs.statSync(asset(b, f)).size * 4 / 3;
  for (const f of Object.keys(uses).sort((x, y) => size(y) - size(x))) { const i = [...uses[f]].sort((x, y) => load[x] - load[y])[0]; home[f] = i; load[i] += size(f); }
  let at = 0;
  b.scenes.forEach((s, i) => {
    at = i; const note = [`${s.no}. ${clock(s.start)} – ${clock(s.end)}, ${s.duration} ${vi ? 'giây' : 's'}`, s.voice && `“${s.voice}” (${voiceTime(b, s)} ${vi ? 'giây' : 's'})`, s.move, s.sound, s.cut?.how && `→ ${s.cut.how}`].filter(Boolean).join('\n');
    const m = { n: `${pad(s.no)} ${s.name}`, f: colour(b, 'bg'), x: (i % cols) * (W + 160), y: Math.floor(i / cols) * (H + Math.max(W, H) * .24), t: note };
    out.push(put(b, 'figma', `${pad(s.no)}-${s.id}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect id="scene~~${code(m)}" width="${W}" height="${H}" fill="${m.f}"/>${S.of(s).map(one).join('')}</svg>`));
  });
  const fin = put(b, 'figma', 'finish.js', FINISH), send = rest.indexOf('--send');
  const heavy = out.filter(f => fs.statSync(f).size > LIMIT).map(f => `WARN     ${f} is ${Math.round(fs.statSync(f).size / 1e6)} MB; Figma takes 10 MB. Make its pictures smaller (JPEG, or fewer pixels) and run this again.`);
  if (send < 0) return [...S.log, ...heavy, `Figma    ${out.length} scenes in out/${b.tag ? `figma-${b.tag}` : 'figma'}, then ${fin}`, `Next     1. a file: create_new_file (ask where), create_session  2. upload_assets with count ${out.length}, save every submitUrl on its own line in a text file  3. run this command again with --send <that file>  4. use_figma with the text of finish.js`];
  const urls = fs.readFileSync(rest[send + 1], 'utf8').match(/https:\/\/[^\s"',]+/g) || []; if (urls.length < out.length) throw Error(`${out.length} addresses needed, ${urls.length} found`);
  if (urls.some(u => !/^https:\/\/([\w-]+\.)*figma\.com\//.test(u))) throw Error('An address is not on figma.com: nothing was sent.');
  const res = []; for (const [i, f] of out.entries()) { const form = new FormData(); form.append('file', new Blob([fs.readFileSync(f)], { type: 'image/svg+xml' }), f.split('/').pop()); const r = await fetch(urls[i], { method: 'POST', body: form }), t = await r.text(); res.push(`${r.ok ? 'sent    ' : 'FAILED  '} ${f} ${r.ok ? JSON.parse(t).placedOnNodeId || '' : t.slice(0, 200)}`); }
  return [...res, 'Next     run finish.js once with use_figma'];
}
