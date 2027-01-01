// After Effects: one script that builds a folder with one comp per scene (own layers, exact length)
// and a main comp with every scene at its cut, plus markers. It adds to the open project and removes nothing.
import { font, psName, put, asset, colour, voiceTime, pad, box, shift, toPath, rotateSubs, r3 } from '../core.mjs';
import { live } from '../layers.mjs';
const r2 = n => Math.round(n * 100) / 100, col = h => [1, 3, 5].map(i => r3(parseInt(h.slice(i, i + 2), 16) / 255));
// ExtendScript reads a ? b : c ? d : e from the left: always put the inner one in brackets.
const JSX = `
function run(){
var P=app.project||app.newProject(),bad=[],F=P.items.addFolder(D.name),FS=P.items.addFolder("Scenes"),FP=P.items.addFolder("Pictures");FS.parentFolder=F;FP.parentFolder=F;var pics={},total=0;
function has(ps){try{return app.fonts.getFontsByPostScriptName(ps).length>0}catch(e){return null}}
function pic(f){if(pics[f])return pics[f];var o=new File(f);if(!o.exists){bad.push("missing picture "+f);return null}var i=P.importFile(new ImportOptions(o));i.parentFolder=FP;return pics[f]=i}
function shp(s){var v=[],a=[],b=[],i,p;for(i=0;i<s.p.length;i++){p=s.p[i];v.push([p[0],p[1]]);a.push([p[2]-p[0],p[3]-p[1]]);b.push([p[4]-p[0],p[5]-p[1]])}var o=new Shape();o.vertices=v;o.inTangents=a;o.outTangents=b;o.closed=s.c;return o}
function mask(L,subs,mode){for(var i=0;i<subs.length;i++){var m=L.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");m.property("ADBE Mask Shape").setValue(shp(subs[i]));m.maskMode=mode}}
function vec(root,s){var g=root.addProperty("ADBE Vector Group");g.name=s.n;var n=g.propertyIndex,V=function(){return root.property(n).property("ADBE Vectors Group")},q,i;
 if(s.k=="r"){q=V().addProperty("ADBE Vector Shape - Rect");q.property("ADBE Vector Rect Size").setValue([s.w,s.h]);q.property("ADBE Vector Rect Position").setValue([s.x,s.y]);q.property("ADBE Vector Rect Roundness").setValue(s.r||0)}
 else if(s.k=="e"){q=V().addProperty("ADBE Vector Shape - Ellipse");q.property("ADBE Vector Ellipse Size").setValue([s.w,s.h]);q.property("ADBE Vector Ellipse Position").setValue([s.x,s.y])}
 else for(i=0;i<s.s.length;i++){q=V().addProperty("ADBE Vector Shape - Group");q.property("ADBE Vector Shape").setValue(shp(s.s[i]))}
 if(s.sc){q=V().addProperty("ADBE Vector Graphic - Stroke");q.property("ADBE Vector Stroke Color").setValue(s.sc);q.property("ADBE Vector Stroke Width").setValue(s.sw);q.property("ADBE Vector Stroke Line Cap").setValue(s.ca||2);q.property("ADBE Vector Stroke Line Join").setValue(s.jo||2);if(s.da)try{var z=q.property("ADBE Vector Stroke Dashes");for(i=0;i<s.da.length&&i<6;i++)z.addProperty((i%2?"ADBE Vector Stroke Gap ":"ADBE Vector Stroke Dash ")+(Math.floor(i/2)+1)).setValue(s.da[i])}catch(e){bad.push("dashes of \\""+s.n+"\\"")}}
 if(s.f){q=V().addProperty("ADBE Vector Graphic - Fill");q.property("ADBE Vector Fill Color").setValue(s.f);if(s.e)q.property("ADBE Vector Fill Rule").setValue(2)}
 if(s.o<1)root.property(n).property("ADBE Vector Transform Group").property("ADBE Vector Group Opacity").setValue(s.o*100)}
function layer(C,l,par){var L,i,T;
 if(l.k=="null"){L=C.layers.addNull(C.duration);L.name=l.n;L.label=l.c||11;L.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([50,50]);L.property("ADBE Transform Group").property("ADBE Position").setValue([l.x,l.y]);if(par)L.parent=par;for(i=0;i<l.l.length;i++)layer(C,l.l[i],L);L.moveToBeginning();return}
 if(l.k=="shape"){L=C.layers.addShape();T=L.property("ADBE Transform Group");T.property("ADBE Anchor Point").setValue([0,0]);T.property("ADBE Position").setValue([l.x,l.y]);var R=L.property("ADBE Root Vectors Group");for(i=0;i<l.s.length;i++)vec(R,l.s[i])}
 else if(l.k=="text"){L=C.layers.addText(l.l.join("\\r"));T=L.property("ADBE Transform Group");var X=L.property("ADBE Text Properties").property("ADBE Text Document"),d=X.value;d.resetCharStyle();d.resetParagraphStyle();d.text=l.l.join("\\r");if(has(l.ps)===false){bad.push("font "+l.ps+" is not installed");}else d.font=l.ps;d.fontSize=l.z;d.applyFill=true;d.fillColor=l.fc[0];d.applyStroke=false;d.autoLeading=false;d.leading=l.h;d.tracking=Math.round(l.t*1000);d.justification=l.a=="center"?ParagraphJustification.CENTER_JUSTIFY:(l.a=="right"?ParagraphJustification.RIGHT_JUSTIFY:ParagraphJustification.LEFT_JUSTIFY);X.setValue(d);
  if(l.many){try{d=X.value;for(i=0;i<l.rg.length;i++)d.characterRange(l.rg[i][0],l.rg[i][1]).fillColor=l.rg[i][2];X.setValue(d)}catch(e){bad.push("lines of \\""+l.n+"\\" share one colour in this version")}}
  var got=X.value.font;if(has(l.ps)!==false&&got!=l.ps)bad.push("font "+l.ps+" became "+got);T.property("ADBE Position").setValue([l.x,l.y]);if(l.d)T.property("ADBE Rotate Z").setValue(l.d)}
 else{var f=pic(l.f);if(!f)return;L=C.layers.add(f);T=L.property("ADBE Transform Group");T.property("ADBE Scale").setValue([l.z,l.z]);T.property("ADBE Position").setValue([l.x,l.y]);if(l.d)T.property("ADBE Rotate Z").setValue(l.d);if(l.m)mask(L,l.m,MaskMode.ADD)}
 L.name=l.n;if(l.o<1)L.property("ADBE Transform Group").property("ADBE Opacity").setValue(l.o*100);if(l.clip)for(i=0;i<l.clip.length;i++)mask(L,l.clip[i],(l.m||i)?MaskMode.INTERSECT:MaskMode.ADD);if(l.bl&&BlendingMode[l.bl])L.blendingMode=BlendingMode[l.bl];if(par)L.parent=par;L.inPoint=0;L.outPoint=C.duration;if(l.hd){L.enabled=false;if(l.hd>1)L.locked=true}total++}
var M=P.items.addComp(D.name,D.w,D.h,1,D.t,D.fps);M.parentFolder=F;M.bgColor=D.bg;var log=[];
for(var i=0;i<D.s.length;i++){var s=D.s[i],C=P.items.addComp(s.n,D.w,D.h,1,s.t,D.fps);C.parentFolder=FS;C.bgColor=s.bg;for(var j=0;j<s.l.length;j++)layer(C,s.l[j],null);
 var a=M.layers.add(C);a.startTime=s.a;a.inPoint=s.a;a.outPoint=s.a+s.t;a.label=1+i%15;var k=new MarkerValue(s.m);k.duration=s.t;M.markerProperty.setValueAtTime(s.a,k);log.push(C.name+"|"+C.duration+"|"+a.inPoint+"|"+a.outPoint+"|"+C.numLayers)}
M.openInViewer();var seen={},u=[];for(i=0;i<bad.length;i++)if(!seen[bad[i]]){seen[bad[i]]=1;u.push(bad[i])}
return "scenes "+D.s.length+", layers "+total+"\\n"+log.join("\\n")+(u.length?"\\nPROBLEMS\\n"+u.join("\\n"):"\\nno problems")}
var RESULT;app.beginUndoGroup("Storyboard");try{RESULT=run()}catch(e){RESULT="ERROR "+e.toString()+" line "+e.line}app.endUndoGroup();
try{var rf=new File(new File($.fileName).parent.fsName+"/report.txt");rf.encoding="UTF-8";rf.lineFeed="Unix";if(!rf.open("w"))throw 1;rf.write(RESULT);rf.close()}catch(e){alert(RESULT)}`;
const js = o => JSON.stringify(o).replace(/[\u007f-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
export default async function (b, rest = []) {
  const S = await live(b, rest, 'ae'), CAP = { butt: 1, round: 2, square: 3 }, JOIN = { miter: 1, round: 2, bevel: 3 };
  const subsOf = (subs, x = 0, y = 0, k = 1) => shift(subs, -x, -y, k).map(s => ({ c: s.closed, p: s.pts }));
  const isShape = p => ['rect', 'ellipse', 'path'].includes(p.kind), pure = p => p.kind === 'group' && !p.clip && p.children.length && p.children.every(q => isShape(q) && !q.blend && !q.hidden);
  const vec = (p, cx, cy) => { const o = { n: p.name, o: p.opacity, f: p.fill && col(p.fill), ...(p.stroke ? { sc: col(p.stroke), sw: r2(p.sw), ...(p.cap ? { ca: CAP[p.cap], jo: JOIN[p.join] || 1 } : {}), ...(p.dash ? { da: p.dash } : {}) } : {}) }; if (p.kind === 'rect') return { k: 'r', ...o, w: p.w, h: p.h, r: p.r, x: r2(p.x + p.w / 2 - cx), y: r2(p.y + p.h / 2 - cy) }; if (p.kind === 'ellipse') return { k: 'e', ...o, w: r2(p.rx * 2), h: r2(p.ry * 2), x: r2(p.x - cx), y: r2(p.y - cy) }; return { k: 'p', ...o, s: subsOf(p.subs, cx, cy), ...(p.rule === 'evenodd' ? { e: 1 } : {}) }; };
  const mid = list => { const g = box(list.flatMap(toPath)); return [r2(g.x + g.w / 2), r2(g.y + g.h / 2)]; };
  const middle = p => p.kind === 'text' ? [p.x, p.y] : p.kind === 'image' ? [p.x + p.w / 2, p.y + p.h / 2] : p.kind === 'group' ? (p.children.length ? mean(p.children.map(middle)) : [0, 0]) : mid([p]);
  const mean = a => [0, 1].map(i => r2(a.reduce((s, v) => s + v[i], 0) / a.length));
  // clips = paths in frame pixels, one inside the other; a mask lives in the layer's own space
  const local = (clips, x, y, rot, k, ax = 0, ay = 0) => clips && clips.map(clip => shift(rotateSubs(clip, -(rot || 0), x, y), -x, -y, 1 / k).map(s => ({ c: s.closed, p: s.pts.map(q => q.map((v, i) => r2(v + (i % 2 ? ay : ax)))) })));
  const ranges = lines => { let n = 0; const rg = lines.flatMap(l => { const o = []; for (const [t, c] of l.parts || [[l.t, l.fill]]) { if (t.length) o.push([n, n + t.length, col(c)]); n += t.length; } n++; return o; }); return new Set(rg.map(r => r[2].join())).size > 1 ? { many: true, rg } : { many: false }; };
  const conv = (p, clip) => ({ ...turn(p, clip), ...(p.blend ? { bl: p.blend === 'plus-lighter' ? 'ADD' : p.blend.toUpperCase().replace(/-/g, '_') } : {}), ...(p.hidden ? { hd: p.locked ? 2 : 1 } : {}) });
  const turn = (p, clip) => {
    if (isShape(p) || pure(p)) { const list = p.kind === 'group' ? p.children : [p], [x, y] = mid(list); return { k: 'shape', n: p.name, o: p.kind === 'group' ? p.opacity : 1, x, y, s: list.slice().reverse().map(c => vec(c, x, y)), clip: local(clip, x, y, 0, 1) }; }
    if (p.kind === 'text') return { k: 'text', n: p.name, o: p.opacity, x: p.x, y: p.y, d: p.rot, ps: psName(font(b, p.font), p.weight), z: p.size, h: p.leading, t: p.track, a: p.align, l: p.lines.map(l => l.t), fc: p.lines.map(l => col(l.fill)), ...ranges(p.lines), clip: local(clip, p.x, p.y, p.rot, 1) };
    if (p.kind === 'image') { const k = (p.fit === 'contain' ? Math.min : Math.max)(p.w / p.iw, p.h / p.ih), w = p.w / k, h = p.h / k, x = p.x + p.w / 2, y = p.y + p.h / 2, crop = p.fit !== 'contain' && (p.r || w < p.iw - 1 || h < p.ih - 1); return { k: 'pic', n: p.name, o: p.opacity, x: r2(x), y: r2(y), d: p.rot, z: Math.round(k * 1e5) / 1e3, f: asset(b, p.src), m: crop ? subsOf(toPath({ kind: 'rect', x: (p.iw - w) / 2, y: (p.ih - h) / 2, w, h, r: p.r / k })) : null, clip: local(clip, x, y, p.rot, k, p.iw / 2, p.ih / 2) }; }
    const [x, y] = middle(p), c = p.clip ? [...(clip || []), p.clip] : clip; return { k: 'null', n: p.name, x, y, l: p.children.map(q => conv(p.opacity < 1 || p.blend ? { ...q, opacity: q.opacity * p.opacity, blend: q.blend || p.blend } : q, c)) };
  };
  const D = { name: `${b.brand} ${b.tag || 'storyboard'} ${b.duration} s`, w: b.size[0], h: b.size[1], fps: b.fps, t: b.duration, bg: col(colour(b, 'bg')), s: b.scenes.map(s => ({ n: `${pad(s.no)} ${s.name}`, a: s.start, t: s.duration, bg: col(colour(b, 'bg')), m: [`${s.no}. ${s.name}`, s.voice && `“${s.voice}” (${voiceTime(b, s)} s)`, s.move, s.sound, s.cut?.how && `→ ${s.cut.how}`].filter(Boolean).join('\n'), l: [{ k: 'shape', n: 'Background', o: 1, x: b.size[0] / 2, y: b.size[1] / 2, s: [{ k: 'r', n: 'Background', o: 1, f: col(colour(b, 'bg')), w: b.size[0], h: b.size[1], r: 0, x: 0, y: 0 }] }, ...S.of(s).map(p => conv(p))] })) };
  const f = put(b, 'after-effects', 'storyboard-ae.jsx', `// ${b.brand}: storyboard, round ${b.round}. In After Effects: File > Scripts > Run Script File. Adds one folder to the open project.\nvar D=${js(D)};${JSX}`);
  return [...S.log, `AE       ${f}`, 'Next     ask before touching After Effects, unless they chose it just now, then references/handoff.md, part 2'];
}
