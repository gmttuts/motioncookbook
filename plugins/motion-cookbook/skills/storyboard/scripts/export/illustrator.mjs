// Illustrator: one script that makes a NEW document with one artboard and one named layer per scene.
import fs from 'node:fs'; import path from 'node:path';
import { font, psName, put, outDir, asset, colour, pad, box, toPath, walk } from '../core.mjs'; import { live } from '../layers.mjs';
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const JSX = `
function run(){
var keep=app.userInteractionLevel;app.userInteractionLevel=UserInteractionLevel.DONTDISPLAYALERTS;var bad=[],count=0;
var doc=app.documents.add(DocumentColorSpace.RGB,D.w,D.h,D.s.length,DocumentArtboardLayout.GridByRow,D.gap,D.cols),X,Y,fonts={};
function ink(c){if(!c)return new NoColor();var k=new RGBColor();k.red=c[0];k.green=c[1];k.blue=c[2];return k}
function face(n){if(fonts[n]!==undefined)return fonts[n];var f=null;try{f=app.textFonts.getByName(n)}catch(e){bad.push("font "+n+" is not installed")}return fonts[n]=f}
function look(o,p){o.filled=!!p.f;if(p.f)o.fillColor=ink(p.f);o.stroked=!!p.sc;if(p.sc){o.strokeColor=ink(p.sc);o.strokeWidth=p.sw;o.strokeCap=p.ca=="butt"?StrokeCap.BUTTENDCAP:(p.ca=="square"?StrokeCap.PROJECTINGENDCAP:StrokeCap.ROUNDENDCAP);o.strokeJoin=p.jo=="miter"?StrokeJoin.MITERENDJOIN:(p.jo=="bevel"?StrokeJoin.BEVELENDJOIN:StrokeJoin.ROUNDENDJOIN);if(p.da)o.strokeDashes=p.da}}
function pts(o,s){for(var i=0;i<s.p.length;i++){var q=s.p[i],z=o.pathPoints.add();z.anchor=[X+q[0],Y-q[1]];z.leftDirection=[X+q[2],Y-q[3]];z.rightDirection=[X+q[4],Y-q[5]];z.pointType=PointType.CORNER}o.closed=s.c}
function draw(into,p){var o,i;
 if(p.k=="r"){o=p.r?into.pathItems.roundedRectangle(Y-p.y,X+p.x,p.w,p.h,p.r,p.r):into.pathItems.rectangle(Y-p.y,X+p.x,p.w,p.h);look(o,p)}
 else if(p.k=="e"){o=into.pathItems.ellipse(Y-p.y+p.b,X+p.x-p.a,p.a*2,p.b*2);look(o,p)}
 else if(p.k=="p"){if(p.s.length==1){o=into.pathItems.add();pts(o,p.s[0]);look(o,p)}else{o=into.compoundPathItems.add();for(i=0;i<p.s.length;i++)pts(o.pathItems.add(),p.s[i]);for(i=0;i<o.pathItems.length;i++){look(o.pathItems[i],p);o.pathItems[i].evenodd=!!p.e}}}
 else if(p.k=="t"){o=into.textFrames.pointText([X+p.x,Y-p.y]);o.contents=p.l.join("\\r");var a=o.textRange.characterAttributes,f=face(p.ps);if(f)a.textFont=f;a.size=p.z;a.autoLeading=false;a.leading=p.h;a.tracking=Math.round(p.t*1000);a.strokeColor=new NoColor();for(i=0;i<o.paragraphs.length;i++){o.paragraphs[i].paragraphAttributes.justification=p.a=="center"?Justification.CENTER:(p.a=="right"?Justification.RIGHT:Justification.LEFT);o.paragraphs[i].characterAttributes.fillColor=ink(p.fc[i]);if(p.pt&&p.pt[i])for(var u=0;u<p.pt[i].length;u++)for(var v=p.pt[i][u][0];v<p.pt[i][u][1];v++)o.paragraphs[i].characters[v].characterAttributes.fillColor=ink(p.pt[i][u][2])}if(p.d){o.rotate(-p.d);var h=o.anchor;o.translate(X+p.x-h[0],Y-p.y-h[1])}}
 else if(p.k=="i"){var file=new File(p.f);if(!file.exists){bad.push("missing picture "+p.f);return null}o=into.groupItems.add();var m=o.placedItems.add();m.file=file;m.width=p.iw;m.height=p.ih;m.position=[X+p.x+p.w/2-p.iw/2,Y-p.y-p.h/2+p.ih/2];if(p.d)m.rotate(-p.d);m.embed();var c=p.r?o.pathItems.roundedRectangle(Y-p.y,X+p.x,p.w,p.h,p.r,p.r):o.pathItems.rectangle(Y-p.y,X+p.x,p.w,p.h);c.filled=false;c.stroked=false;if(p.d)c.rotate(-p.d);c.clipping=true;o.clipped=true}
 else{o=into.groupItems.add();for(i=0;i<p.l.length;i++)draw(o,p.l[i]);if(p.clip){var g=o.pathItems.add();pts(g,p.clip[0]);g.filled=false;g.stroked=false;g.clipping=true;o.clipped=true}}
 if(!o)return null;o.name=p.n;if(p.o<1)o.opacity=p.o*100;if(p.bl&&BlendModes[p.bl])o.blendingMode=BlendModes[p.bl];if(p.hd){if(p.hd>1)o.locked=true;o.hidden=true}count++;return o}
for(var n=0;n<D.s.length;n++){var s=D.s[n],A=doc.artboards[n],R=A.artboardRect;A.name=s.n;X=R[0];Y=R[1];var L=n==0?doc.layers[0]:doc.layers.add();L.name=s.n;for(var j=0;j<s.l.length;j++)draw(L,s.l[j])}
doc.artboards.setActiveArtboardIndex(0);var out=new File(D.out),o=new IllustratorSaveOptions();o.pdfCompatible=true;o.embedICCProfile=true;doc.saveAs(out,o);app.userInteractionLevel=keep;
var log=[];for(n=0;n<doc.artboards.length;n++)log.push(doc.artboards[n].name+"|"+doc.artboards[n].artboardRect.join(","));return "artboards "+doc.artboards.length+", objects "+count+", saved "+out.fsName+"\\n"+log.join("\\n")+(bad.length?"\\nPROBLEMS\\n"+bad.join("\\n"):"\\nno problems")}
var RESULT;try{RESULT=run()}catch(e){RESULT="ERROR "+e+" line "+e.line}RESULT;`;
const js = o => JSON.stringify(o).replace(/[\u007f-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
export default async function (b, rest = []) {
  const S = await live(b, rest, 'ai'), [W, H] = b.size, n = b.scenes.length; let out = 0; // what sticks out of a frame must not reach the next artboard
  const seen = p => { if (p.kind === 'group') { if (p.clip) p = { kind: 'path', subs: p.clip }; else return p.children.forEach(seen); } if (p.kind === 'text') return; const g = box(toPath(p)); out = Math.max(out, -g.x, -g.y, g.x + g.w - W, g.y + g.h - H); };
  b.scenes.forEach(s => S.of(s).forEach(seen)); let gap = Math.round(Math.max(W * .06, out + 60)); if (gap > 1200) gap = 1200; if (n > 100) throw Error('Illustrator allows 100 artboards: hand over in two parts.');
  let cols = Math.ceil(Math.sqrt(n * H / W * 1.6)); while (cols > 1 && cols * (W + gap) > 15800) cols--; if (Math.ceil(n / cols) * (H + gap) > 15800) throw Error('Too many large artboards for one Illustrator document: hand over in two parts.');
  const MIX = { hue: 'HUE', saturation: 'SATURATIONBLEND', color: 'COLORBLEND', 'plus-lighter': 'SCREEN' };
  const conv = p => { const o = { n: p.name, o: p.opacity, ...(p.blend ? { bl: MIX[p.blend] || p.blend.toUpperCase().replace(/-/g, '') } : {}), ...(p.hidden ? { hd: p.locked ? 2 : 1 } : {}) }, i = { f: p.fill && rgb(p.fill), ...(p.stroke ? { sc: rgb(p.stroke), sw: p.sw, ...(p.cap ? { ca: p.cap, jo: p.join } : {}), ...(p.dash ? { da: p.dash } : {}) } : {}) };
    if (p.kind === 'rect') return { k: 'r', ...o, ...i, x: p.x, y: p.y, w: p.w, h: p.h, r: p.r };
    if (p.kind === 'ellipse') return { k: 'e', ...o, ...i, x: p.x, y: p.y, a: p.rx, b: p.ry };
    if (p.kind === 'path') return { k: 'p', ...o, ...i, s: p.subs.map(s => ({ c: s.closed, p: s.pts })), e: p.rule === 'evenodd' ? 1 : 0 };
    if (p.kind === 'text') return { k: 't', ...o, x: p.x, y: p.y, d: p.rot, ps: psName(font(b, p.font), p.weight), z: p.size, h: p.leading, t: p.track, a: p.align, l: p.lines.map(l => l.t), fc: p.lines.map(l => rgb(l.fill)), ...(p.lines.some(l => l.parts) ? { pt: p.lines.map(l => { let n = 0; return l.parts ? l.parts.map(q => [n, n += q[0].length, rgb(q[1])]) : 0; }) } : {}) };
    if (p.kind === 'image') { const k = (p.fit === 'contain' ? Math.min : Math.max)(p.w / p.iw, p.h / p.ih); return { k: 'i', ...o, x: p.x, y: p.y, w: p.w, h: p.h, r: p.r, d: p.rot, iw: p.iw * k, ih: p.ih * k, f: asset(b, p.src) }; }
    return { k: 'g', ...o, l: p.children.map(conv), ...(p.clip ? { clip: p.clip.map(s => ({ c: s.closed, p: s.pts })) } : {}) }; };
  const dir = outDir(b, 'illustrator'); fs.mkdirSync(dir, { recursive: true }); let v = 1; const name = () => path.join(dir, `${b.brand.replace(/[^\p{L}\p{N}]+/gu, '-')}-${b.tag || `storyboard-round-${b.round}`}${v > 1 ? '-' + v : ''}.ai`); while (fs.existsSync(name())) v++;
  const D = { w: W, h: H, gap, cols, out: name(), s: b.scenes.map(s => ({ n: `${pad(s.no)} ${s.name}`, l: [{ k: 'r', n: 'Background', o: 1, f: rgb(colour(b, 'bg')), x: 0, y: 0, w: W, h: H, r: 0 }, ...S.of(s).map(conv)] })) };
  const f = put(b, 'illustrator', 'storyboard-ai.jsx', `// ${b.brand}: storyboard, round ${b.round}. In Illustrator: File > Scripts > Other Script. Makes a new document and saves it.\nvar D=${js(D)};${JSX}`);
  return [...S.log, `AI       ${f}`, 'Next     ask before touching Illustrator, unless they chose it just now, then references/handoff.md, part 3'];
}
