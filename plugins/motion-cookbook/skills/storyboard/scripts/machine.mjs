// What this computer can draw: browser, graphics, three.js, Blender, ffmpeg. Looks only; installs, downloads and changes nothing.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const run = (exe, args, ms = 20000) => { const r = spawnSync(exe, args, { encoding: 'utf8', timeout: ms, windowsHide: true }); return r.error || r.status ? '' : String(r.stdout || r.stderr).trim(); };
const newest = dir => { try { return fs.readdirSync(dir).filter(n => /^blender/i.test(n)).sort().reverse().map(n => path.join(dir, n, 'blender.exe')); } catch { return []; } };
export function blender() {
  const places = [process.env.BLENDER_PATH, '/Applications/Blender.app/Contents/MacOS/Blender', path.join(os.homedir(), 'Applications/Blender.app/Contents/MacOS/Blender'), '/usr/bin/blender', '/usr/local/bin/blender', '/snap/bin/blender', '/opt/homebrew/bin/blender', ...newest('C:\\Program Files\\Blender Foundation')];
  const on = (process.env.PATH || '').split(path.delimiter).map(d => path.join(d, process.platform === 'win32' ? 'blender.exe' : 'blender')); return [...places, ...on].find(p => p && fs.existsSync(p)) || '';
}
export function three(root = process.cwd()) { // in the project or a folder above it, three folders deep
  const hit = (d, deep) => { try { const p = path.join(d, 'node_modules/three/package.json'); if (fs.existsSync(p)) return `${JSON.parse(fs.readFileSync(p, 'utf8')).version} in ${path.relative(root, path.dirname(p)) || '.'}`; for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.isFile() && /^three(\.module)?(\.min)?\.js$/.test(e.name)) return path.relative(root, path.join(d, e.name)); if (deep && e.isDirectory() && !/^(node_modules|out|rounds|approvals|\..*)$/.test(e.name)) { const f = hit(path.join(d, e.name), deep - 1); if (f) return f; } } } catch { } return ''; };
  const own = hit(root, 3); if (own) return own; for (let d = path.dirname(root), i = 0; i < 3 && d !== path.dirname(d); d = path.dirname(d), i++) { const p = path.join(d, 'node_modules/three/package.json'); if (fs.existsSync(p)) return `${JSON.parse(fs.readFileSync(p, 'utf8')).version} in ${path.relative(root, path.dirname(p))}`; } return '';
}
export const have = need => need === 'blender' ? !!blender() : need === 'three' ? !!three() : null; // null: a computer cannot know (photos, footage)
// a wide frame of slow arithmetic, drawn a few times: how long the graphics chip needs
const TEST = `(()=>{const c=document.createElement('canvas');c.width=1920;c.height=1080;const g=c.getContext('webgl2');if(!g)return JSON.stringify({});const i=g.getExtension('WEBGL_debug_renderer_info'),name=i?g.getParameter(i.UNMASKED_RENDERER_WEBGL):'';
const s=(t,x)=>{const o=g.createShader(t);g.shaderSource(o,x);g.compileShader(o);return o},p=g.createProgram();g.attachShader(p,s(g.VERTEX_SHADER,'#version 300 es\\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}'));g.attachShader(p,s(g.FRAGMENT_SHADER,'#version 300 es\\nprecision highp float;out vec4 o;uniform float k;void main(){vec2 q=gl_FragCoord.xy*.01;float v=k;for(int i=0;i<160;i++){v+=sin(q.x+v)*cos(q.y-v);}o=vec4(v);}'));g.linkProgram(p);g.useProgram(p);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);const u=g.getUniformLocation(p,'k'),px=new Uint8Array(4),d=n=>{for(let j=0;j<n;j++){g.uniform1f(u,j);g.drawArrays(g.TRIANGLES,0,3);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px)}};
d(1);const t=performance.now();d(4);return JSON.stringify({name,ms:(performance.now()-t)/4})})()`;
export async function machine() {
  let gl = {}, chrome = ''; try { const s = await import('./shoot.mjs'); chrome = s.browser(); if (chrome) gl = await s.ask(TEST); } catch (e) { gl = { error: e.message }; }
  const b = blender(), t = three(), soft = /swiftshader|llvmpipe|software|basic render/i.test(gl.name || ''), speed = !gl.ms ? 'none' : soft || gl.ms > 60 ? 'slow' : gl.ms > 15 ? 'middle' : 'fast';
  const py = run(process.platform === 'win32' ? 'python' : 'python3', ['-c', 'import numpy;print(numpy.__version__)'], 15000); let free = 0; try { const f = fs.statfsSync(process.cwd()); free = f.bavail * f.bsize / 1e9; } catch { }
  const m = { chrome: !!chrome, graphics: gl.name || '', ms: gl.ms || 0, speed, three: t, blender: b ? (run(b, ['--version']).split('\n')[0] || 'found, but it did not answer') : '', ffmpeg: !!run('ffmpeg', ['-version']), cutout: !!py, freeGB: Math.round(free) };
  const L = (ok, k, v) => console.log(`${ok ? 'yes' : 'no '}  ${k.padEnd(12)} ${v}`);
  L(m.chrome, 'browser', m.chrome ? 'Chrome, Chromium or Edge' : 'none found: set CHROME_PATH, or no frames can be photographed'); L(speed !== 'none' && speed !== 'slow', 'graphics', m.graphics ? `${speed} (${m.ms.toFixed(1)} ms a test frame), ${m.graphics.slice(0, 90)}` : gl.error || 'no WebGL 2');
  L(t, 'three.js', t || 'not in this project: a small free library (MIT)'); L(b, 'Blender', m.blender || 'not found: a free program, some hundred MB'); L(m.ffmpeg, 'ffmpeg', m.ffmpeg ? 'found' : 'not found: no video file and no sound work without it'); L(m.cutout, 'cut photos', m.cutout ? 'Python with numpy' : 'Python with numpy missing: cutout.py cannot run'); console.log(`     disk         ${m.freeGB} GB free${m.freeGB < 8 ? ': too little for long 3D renders' : ''}`);
  const gpu = m.chrome && ['fast', 'middle'].includes(speed);
  console.log(`\n2D      ${m.chrome ? 'now' : 'needs a browser'}: type, shapes, screens, photographs, tilted cards${m.cutout ? ', photographs cut into layers' : ''}${m.chrome && speed !== 'none' ? ', photographs lit again' : ''}`);
  console.log(`3D      ${!m.chrome || speed === 'none' ? 'not in the browser here' : `${t ? 'now' : 'after adding three.js'}: paper, cards, solid letters, glass, simple things${gpu ? speed === 'middle' ? '; keep these scenes few' : '' : '; very slow here: one short scene at most, or stay in 2D'}`}`);
  console.log(`3D+     ${b ? 'now' : 'only with Blender'}: cloth, liquids, complicated models, scenes like a photograph${b && !gpu ? '; try one frame first, this graphics chip is weak or unknown' : ''}`);
  return m;
}
