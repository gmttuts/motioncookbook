// A small stage with real light for three.js (three r150 or later, WebGL 2). Each picture is the mean of many quick renders in which the lens, the lamp,
// the sky and the moment move a little: soft shadows that grow with distance, focus and motion blur, without noise. About half a second a frame.
//   import * as THREE from './lib/three.module.min.js'; import { stage } from './real-light.js';
//   const s = stage(THREE, canvas, { fps: 30, ground: '#22302a' });  s.scene.add(mesh);          // mesh.castShadow = mesh.receiveShadow = true
//   s.draw(t, { pose: u => { mesh.position.y = lift(u) }, camera: { from: [0, 40, 30], to: [0, 0, 0], fov: 30, focus: 50, lens: .4 }, lamp: { from: [-.6, 1, .35], size: .1, reach: 40 }, n: 32 });
// pose(u) puts everything where it is at the moment u and must depend on u only. t is in seconds; the same t gives the same picture.
// n: 8 to look, 32 to 40 for the film. cuts: [seconds] keeps motion blur from reaching over a cut. lens: radius of the opening in scene units (0 = all sharp).
export function stage(T, canvas, { fps = 30, ground = '#1c211f', shadow = 4096, grain = .016, vignette = .3, contrast = .16 } = {}) {
  const W = canvas.width, H = canvas.height, R = new T.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  R.setPixelRatio(1); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.NoToneMapping;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, W / H, .5, 2000), V = a => new T.Vector3(...a); scene.background = new T.Color(ground);
  const light = (color, power, size) => { const l = new T.DirectionalLight(color, power); l.castShadow = true; l.shadow.mapSize.set(size, size); l.shadow.bias = -.0006; l.shadow.normalBias = .03; scene.add(l, l.target); return l; };
  const key = light(0xfff0da, 3.3, shadow), sky = light(0xdfe9ff, 2.2, shadow / 2), fill = new T.AmbientLight(0xcfd8e0, .22); scene.add(fill);
  const buf = type => new T.WebGLRenderTarget(W, H, { type, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: type === T.HalfFloatType, samples: type === T.HalfFloatType ? 4 : 0 }), one = buf(T.HalfFloatType), sum = buf(T.FloatType);
  const quad = (frag, more = {}, u = {}) => new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: null }, ...u }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: frag, ...more });
  const add = quad('uniform sampler2D a;uniform float k;varying vec2 v;void main(){gl_FragColor=vec4(min(texture2D(a,v).rgb,vec3(24.))*k,1.);}', { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendEquation: T.AddEquation }, { k: { value: 1 } });
  const out = quad(`uniform sampler2D a;uniform float ex,vg,sd,gr,ct;varying vec2 v;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec3 c=texture2D(a,v).rgb*ex;c*=1.-vg*smoothstep(.12,.62,length((v-.5)*vec2(1.,.62)));vec3 t=vec3(.72);c=mix(c,t+(1.-t)*(1.-exp(-(c-t)/(1.-t))),step(t,c));
c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));c=mix(c,c*c*(3.-2.*c),ct);c+=(h(gl_FragCoord.xy+sd*vec2(37.,17.))+h(gl_FragCoord.xy*.5+sd*vec2(11.,53.))-1.)*gr;gl_FragColor=vec4(c,1.);}`, {}, { ex: { value: 1 }, vg: { value: vignette }, sd: { value: 0 }, gr: { value: grain }, ct: { value: contrast } });
  const flat = new T.Scene(), fc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new T.Mesh(new T.PlaneGeometry(2, 2), add); q.frustumCulled = false; flat.add(q);
  const hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }, disc = (a, b) => { const r = Math.sqrt(a), p = b * 2 * Math.PI; return [r * Math.cos(p), r * Math.sin(p)]; };
  const px = new Float32Array(4), gl = R.getContext(), up = V([0, 1, 0]), frame = d => { const a = new T.Vector3().crossVectors(Math.abs(d.y) > .99 ? V([1, 0, 0]) : up, d).normalize(); return [a, new T.Vector3().crossVectors(d, a)]; };
  const box = (l, at, d, S) => { l.target.position.copy(at); l.position.copy(at).addScaledVector(d, S * 2.5); const c = l.shadow.camera; if (c.right !== S) { c.left = c.bottom = -S; c.right = c.top = S; c.near = S * .05; c.far = S * 6; c.updateProjectionMatrix(); } };
  function draw(t, { pose = () => { }, camera, lamp = {}, n = 32, cuts = [], shutter = .5, exposure = 1 } = {}) {
    const L = { from: [-.6, 1, .35], size: .1, reach: 40, ...lamp }, D = V(L.from).normalize(), [la, lb] = frame(D); R.setRenderTarget(sum); R.setClearColor(0, 1); R.clear();
    for (let i = 0; i < n; i++) {
      let u = Math.max(0, t + (((i * 7) % n + .5) / n - .5) * shutter / fps); for (const c of cuts) if ((t < c) !== (u < c)) u = t; pose(u, i);
      const k = typeof camera === 'function' ? camera(u) : camera, from = V(k.from), to = V(k.to), dir = from.clone().sub(to).normalize(), [cx, cy] = frame(dir), [x, y] = disc(hal(i + 1, 2), hal(i + 1, 3)), r = k.lens || 0, foc = k.focus || from.distanceTo(to), h = Math.tan((k.fov || 30) * Math.PI / 360) * foc;
      cam.fov = k.fov || 30; cam.position.copy(from).addScaledVector(cx, x * r).addScaledVector(cy, y * r); cam.up.set(0, 1, 0); cam.quaternion.setFromRotationMatrix(new T.Matrix4().lookAt(from, to, cam.up)); // the opening moves, the plane in focus stays
      cam.setViewOffset(W, H, x * r / h * H / 2 * -1 + hal(i + 1, 5) - .5, y * r / h * H / 2 + hal(i + 1, 7) - .5, W, H); cam.updateProjectionMatrix();
      const at = V(L.at || k.to), [p, s] = disc(hal(i + 1, 3), hal(i + 1, 5)); box(key, at, D.clone().addScaledVector(la, p * L.size).addScaledVector(lb, s * L.size).normalize(), L.reach);
      const z = .16 + .84 * hal(i + 1, 7), w = Math.sqrt(1 - z * z), f = hal(i + 1, 11) * 2 * Math.PI; box(sky, at, V([w * Math.cos(f), z, w * Math.sin(f)]), L.reach * .9);
      R.setRenderTarget(one); R.autoClear = true; R.render(scene, cam); add.uniforms.a.value = one.texture; add.uniforms.k.value = 1 / n; q.material = add; R.autoClear = false; R.setRenderTarget(sum); R.render(flat, fc);
      if (i % 5 === 4) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, px); // short commands: the graphics driver stops a very long one
    }
    Object.assign(out.uniforms.ex, { value: exposure }); out.uniforms.sd.value = Math.round(t * fps) % 97; out.uniforms.a.value = sum.texture; q.material = out; R.setRenderTarget(null); R.autoClear = true; R.render(flat, fc);
  }
  return { scene, camera: cam, key, sky, fill, renderer: R, draw };
}
// A sheet that can bend. s.bend((x, z) => height) in the sheet's own plane; lies flat on the ground, 1 unit = 1 cm works well.
export function sheet(T, w, h, map, { nx = 24, nz = 16, thick = .03, ...more } = {}) {
  const g = new T.PlaneGeometry(w, h, nx, nz).rotateX(-Math.PI / 2), m = new T.MeshStandardMaterial({ map, roughness: .86, side: T.DoubleSide, shadowSide: T.DoubleSide, ...more }), o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.position.y = thick;
  o.bend = f => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, f(p.getX(i), p.getZ(i))); p.needsUpdate = true; g.computeVertexNormals(); return o; }; return o;
}
