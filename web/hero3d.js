/* The home page hero, drawn live: a floor of cells carrying a wave, and the library's four doors made of the same cells.
   Every 2 s one door melts into the floor and climbs out again cell by cell, sending a ring through the field.
   Everything is a function of t mod 8 s. WebGL2, no library. Units: one cell = 0.5; x right, y away, z up.
   MC_HERO3D(root, canvas, { words, faces, film }) -> { play, pause, draw, size } or null without WebGL2. */
window.MC_HERO3D = (root, cv, opt) => {
  const gl = cv.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: !opt.anyway }); if (!gl) return null;
  const T = 8, G = .5, BASE = 2.2, TAU = Math.PI * 2, { sin, cos, exp, hypot, max, min, round, floor, ceil, PI } = Math;
  const sm = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), mod = (a, n) => ((a % n) + n) % n;
  const lin = (h) => [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
  const SIZE = [[9, 6], [6, 6], [9, 6], [6, 5]], START = [0, 4, 2, 6]; // templates, skills, inspiration, how to use
  // Two stagings: wide (title on the left) and tall (title on top). at = centre of each door's first cell; z = its height.
  const WIDE = { at: [[.75, -3.25], [7.75, -4.25], [7.75, 1.75], [2.75, 1.75]], z: [2, 2.6, 1.8, 2.9], light: [19, 13, 17], aspect: 1440 / 844, tan: [.3, .3 * 844 / 1440], pos: [.78, .32],
    calm: (x) => sm((x + 5.2) / 5.2), dark: (x) => sm((x + 7.2) / 11.5), cam: (w) => [[1.75, .25, 2.2], 46.5 + .8 * cos(w), -9 + 3.5 * sin(w), 61 + 1.5 * cos(w)] };
  const TALL = { at: [[-2.25, -4.25], [3.75, -5.25], [1.75, -.25], [-2.25, -.25]], z: [2, 2.5, 1.8, 2.7], light: [15, 9, 17], aspect: 780 / 1576, tan: [.3 * 780 / 1576, .3], pos: [.5, 1],
    calm: (x, y) => 1 - sm((y - 4) / 5), dark: (x, y) => 1 - sm((y - .4) / 7.2), cam: (w) => [[2.75, 6.75, 2.2], 46.8 + .6 * cos(w), -7 + 1.6 * sin(w), 60 + 1.2 * cos(w)] };

  /* ---------- shaders ---------- */
  const COMMON = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;precision highp sampler2DArray;
uniform sampler2D H;uniform vec2 O;uniform ivec2 N;uniform mat4 M;
const vec2 C[4]=vec2[4](vec2(-1,-1),vec2(1,-1),vec2(1,1),vec2(-1,1));const int Q[6]=int[6](0,1,2,0,2,3);
const vec2 D[5]=vec2[5](vec2(0),vec2(0,-1),vec2(1,0),vec2(0,1),vec2(-1,0));
vec4 cell(ivec2 c){return texelFetch(H,clamp(c,ivec2(0),N-1),0);}
// one box = five faces; a side reaches just below the top of its neighbour
void face(out vec3 p,out vec3 n,out vec4 d,out float lo){int f=gl_VertexID/6;vec2 k=C[Q[gl_VertexID%6]];ivec2 c=ivec2(gl_InstanceID%N.x,gl_InstanceID/N.x);d=cell(c);
float q=${G / 2}*(d.w>=0.?.965:.94);vec2 u=O+vec2(c)*${G};lo=d.x;
if(f==0){p=vec3(u+k*q,d.x);n=vec3(0,0,1);}else{vec2 g=D[f];n=vec3(g,0);lo=min(d.x,cell(c+ivec2(g)).x);p=vec3(u+g*q+vec2(-g.y,g.x)*k.x*q,k.y>0.?d.x:(d.w>=0.&&cell(c+ivec2(g)).w==d.w?min(lo,2.):lo)-.45);}}
`;
  const VS = COMMON + `uniform sampler2D S;uniform vec4 B[4];uniform vec2 K;uniform int A;out vec3 P;out vec3 W;out vec2 U;out vec2 E;flat out vec3 Nn;flat out vec4 I;flat out vec2 R;
uniform vec3 R7[7];uniform float X7[7];uniform vec3 DEEP;uniform sampler2D F;
float hg(vec2 p){return textureLod(S,((p-O)/${G}+.5)/vec2(N),0.).x;}
// share of the sky a point sees, from the heights around it: x = cosine-weighted for a flat top, or for a wall facing n
float sky(vec3 p,vec3 n){float s=0.,w=0.;bool top=n.z>.5;int m=top?10:7;for(int i=0;i<m;i++){float a=top?6.2832*float(i)/10.:(float(i)-3.)*.43;vec2 d=top?vec2(cos(a),sin(a)):n.xy*cos(a)+vec2(-n.y,n.x)*sin(a);float t=0.;
for(int j=0;j<5;j++){float r=.45*pow(1.75,float(j));t=max(t,(hg(p.xy+d*r)-p.z)/r);}
if(top){s+=1./(1.+t*t);w+=1.;}else{float h=atan(t),c=cos(a);s+=c*((1.5708-h)*.5-sin(2.*h)*.25);w+=c*1.5708;}}return s/w;}
void main(){vec3 n;vec4 d;float lo;face(P,n,d,lo);Nn=n;gl_Position=M*vec4(P,1.);R=vec2(lo,d.x);
vec2 o=P.xy+(n.z>.5?vec2(0):n.xy*.06);E=n.z>.5?vec2(sky(vec3(o,d.x+.01),n)):vec2(sky(vec3(o,lo+.03),n),sky(vec3(o,d.x),n));
float k=d.z;vec3 c=R7[6];for(int i=5;i>=0;i--)if(k<X7[i+1])c=mix(R7[i],R7[i+1],clamp((k-X7[i])/(X7[i+1]-X7[i]),0.,1.));
ivec2 ce=ivec2(gl_InstanceID%N.x,gl_InstanceID/N.x);W=mix(DEEP,c,texelFetch(F,ce,0).y);I=vec4(d.y,d.w,n.z,0.);
if(d.w>=0.){vec4 b=B[int(d.w)];U=(P.xy-b.xy)/b.zw;}else U=vec2(0);}`;
  const FS = COMMON.replace(/vec4 cell[\s\S]*/, "") + `in vec3 P;in vec3 W;in vec2 U;in vec2 E;flat in vec3 Nn;flat in vec4 I;flat in vec2 R;out vec4 o;
uniform sampler2D Z;uniform sampler2DShadow Y;uniform sampler2DArray T;uniform sampler2D V;uniform float vid;uniform mat4 LM;uniform vec3 L,LD,HOT,LOW,GAP;uniform vec4 LP;uniform vec4 G4;
vec3 toLin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
float dz(float z){return LP.x*LP.y/(LP.y-z*(LP.y-LP.x));}
// soft shadow of a square lamp: find what is in the way, then widen the edge with its distance
float shade(vec3 p){vec4 q=LM*vec4(p,1.);vec3 s=q.xyz/q.w*.5+.5;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.)return 1.;float w=q.w,g=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.2832,b=0.,m=0.,r0=LP.z*.32/w;
for(int i=0;i<8;i++){float a=g+float(i)*2.39996,r=sqrt((float(i)+.5)/8.)*r0;float z=dz(textureLod(Z,s.xy+vec2(cos(a),sin(a))*r,0.).x);if(z<w-.12){b+=z;m+=1.;}}
if(m<.5)return textureLod(Y,s,0.);b/=m;float R0=max(LP.w*1.2,LP.z*(w-b)/b/w),v=0.;
for(int i=0;i<16;i++){float a=g+float(i)*2.39996,r=sqrt((float(i)+.5)/16.)*R0;v+=textureLod(Y,vec3(s.xy+vec2(cos(a),sin(a))*r,s.z),0.);}return v/16.;}
void main(){float K=I.x;bool top=I.z>.5;vec3 al=W,em=vec3(0);float vis=E.x,foot=1.;
if(top){if(I.y>=0.){vec2 u=vec2(U.x,1.-U.y);vec3 t=texture(T,vec3(u,I.y)).rgb;if(I.y==2.&&vid>.5&&u.y>1./3.)t=toLin(texture(V,vec2(u.x,(u.y-1./3.)*1.5)).rgb);al=mix(W,t,K);em=t*G4.w*K;}}
else{float h=clamp((P.z-R.x)/max(.001,R.y-R.x),0.,1.);vis=mix(E.x,E.y,h)*smoothstep(-.16,.05,P.z-R.x+.03);if(I.y>=0.)foot=mix(1.,mix(.4,1.,smoothstep(-.1,1.05,P.z-R.x)),K);if(I.y>=0.)al=mix(W,mix(LOW,HOT,clamp((P.z-.3)/max(.01,R.y-.3),0.,1.)),K);}
vec3 l=L-P;float d2=dot(l,l);l/=sqrt(d2);float nl=max(0.,dot(Nn,l)),dir=G4.x*nl*max(0.,dot(-l,LD))/d2;
if(dir>0.)dir*=shade(P+Nn*.045+l*.03);
float full=top?1.:.5;vec3 c=al*(dir+G4.y*vis+GAP*G4.z*(top?.35+.65*(1.-vis):1.+2.6*K*step(0.,I.y))*smoothstep(-.05,.35,vis/full))*foot+em;
if(!top)c=mix(I.y>=0.?mix(W*.12,LOW*.62,K):W*.1+GAP*.012,c,smoothstep(-.12,.02,P.z-R.x));
c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
o=vec4(c+(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)/255.,1.);}`;
  const make = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null; const u = {}; return { p, u: (n) => (u[n] ??= gl.getUniformLocation(p, n)) }; };
  const main = make(VS, FS), dep = make(COMMON + "void main(){vec3 p,n;vec4 d;float l;face(p,n,d,l);gl_Position=M*vec4(p,1.);}", "#version 300 es\nprecision lowp float;void main(){}"); if (!main || !dep) return null;
  gl.bindVertexArray(gl.createVertexArray());

  /* ---------- textures: 0 heights, 1 the same smooth, 2 floor tone, 3 lamp depth, 4 lamp depth compared, 5 faces, 6 film ---------- */
  const tex = (unit, target = gl.TEXTURE_2D, f = gl.NEAREST) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(target, t); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(target, k, f); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(target, k, gl.CLAMP_TO_EDGE); return t; };
  const tH = tex(0), tS = tex(1, gl.TEXTURE_2D, gl.LINEAR), tF = tex(2), tZ = tex(3), SH = opt.shadow || (innerWidth < 761 ? 1024 : 2048);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SH, SH, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, tZ);
  const cmp = gl.createSampler(); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.samplerParameteri(cmp, k, v); gl.bindSampler(4, cmp);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tZ, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const FW = 1350, FH = 900, AR = gl.TEXTURE_2D_ARRAY; tex(5, AR, gl.LINEAR); gl.texParameteri(AR, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texStorage3D(AR, 11, gl.SRGB8_ALPHA8, FW, FH, 4);
  const an = gl.getExtension("EXT_texture_filter_anisotropic"); if (an) gl.texParameterf(AR, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  tex(6, gl.TEXTURE_2D, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));

  /* ---------- the four faces, written with the page's own font: sharp at any size, in any language ---------- */
  function faces(img) {
    const c = document.createElement("canvas"), x = c.getContext("2d"), w = opt.words; c.width = FW; c.height = FH;
    const FONT = '"Be Vietnam Pro",sans-serif', INK = "#3a0f03", CREAM = "#fff0de";
    const text = (s, px, py, size, sp, col) => { x.font = `800 ${size}px ${FONT}`; x.letterSpacing = `${sp * size}px`; x.fillStyle = col; x.textBaseline = "alphabetic"; x.fillText(s, px, py + size * .36); };
    [[CREAM, INK, w[0]], ["#4a1405", CREAM, w[1]], [CREAM, INK, w[2]], ["#ffb26b", INK, w[3]]].forEach(([bg, ink, name], k) => {
      const [nc, nr] = SIZE[k], CW = nc * 150, CH = nr * 150; x.setTransform(FW / CW, 0, 0, FH / CH, 0, 0); x.fillStyle = bg; x.fillRect(0, 0, CW, CH);
      x.font = `800 200px ${FONT}`; x.letterSpacing = "-9px"; text(name, 44, 150, min(200, 200 * (CW - 88) / x.measureText(name).width), -.045, ink);
      if (k === 0 && img) x.drawImage(img, 0, 0, 1350, 600, 0, 300, 1350, 600);
      if (k === 2 && img) x.drawImage(img, 0, 600, 1350, 600, 0, 300, 1350, 600);
      if (k === 1) ["launch-video", "saas-explainer", "showreel", "logo-animation"].forEach((s, i) => { const y = 375 + i * 150; x.save(); x.translate(66, y); x.rotate(PI / 4); x.fillStyle = i ? "#b8532a" : "#ffb26b"; x.beginPath(); x.roundRect(-22, -22, 44, 44, 7); x.fill(); x.restore(); text(s, 120, y, 86, -.035, CREAM); });
      if (k === 3) w[4].forEach((s, i) => { const y = 375 + i * 150; text(String(i + 1), 44, y, 136, -.035, "#a83208"); text(s, 160, y, 94, -.035, INK); });
      gl.activeTexture(gl.TEXTURE5); gl.texSubImage3D(AR, 0, 0, 0, k, FW, FH, 1, gl.RGBA, gl.UNSIGNED_BYTE, c);
    });
    gl.generateMipmap(AR);
  }

  /* ---------- camera, lamp and the part of the floor on screen ---------- */
  let S, W = 1, H = 1, nx = 0, ny = 0, ox = 0, oy = 0, D, dist, near, calm, pic, film, blocks, LM, LU, sharp = opt.dpr || 2;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => { const l = hypot(...a); return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const frame = (eye, to) => { const f = nrm(sub(to, eye)), r = nrm(cross(f, [0, 0, 1])); return { eye, f, r, u: cross(r, f) }; };
  // projection with half-width/height tangents, scaled and shifted on the screen; n, f = depth range
  const proj = (c, tx, ty, kx, ky, sx, sy, n, f) => { const m = new Float32Array(16), A = (f + n) / (f - n), Bz = -2 * f * n / (f - n); for (let i = 0; i < 3; i++) { m[i * 4] = c.r[i] / tx * kx + c.f[i] * sx; m[i * 4 + 1] = c.u[i] / ty * ky + c.f[i] * sy; m[i * 4 + 2] = c.f[i] * A; m[i * 4 + 3] = c.f[i]; } m[12] = -dot(c.r, c.eye) / tx * kx - dot(c.f, c.eye) * sx; m[13] = -dot(c.u, c.eye) / ty * ky - dot(c.f, c.eye) * sy; m[14] = -dot(c.f, c.eye) * A + Bz; m[15] = -dot(c.f, c.eye); return m; };
  const camera = (t) => { const w = TAU * t / T, [l, d, az, el] = S.cam(w), a = az * PI / 180, e = el * PI / 180; return frame([l[0] + d * sin(a) * cos(e), l[1] - d * cos(a) * cos(e), l[2] + d * sin(e)], l); };
  let kx, ky, sx, sy;
  function size() {
    const dpr = min(sharp, devicePixelRatio || 1); W = root.clientWidth; H = root.clientHeight; const w = round(W * dpr), h = round(H * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    S = opt.tall?.() ? TALL : WIDE; const s = max(W / S.aspect, H), fw = S.aspect * s, fh = s, x0 = (W - fw) * S.pos[0], y0 = (H - fh) * S.pos[1];
    kx = fw / W; ky = fh / H; sx = (2 * x0 + fw) / W - 1; sy = 1 - (2 * y0 + fh) / H;
    // the still, dark side of the floor reaches as far as the title does (opt.edge = its right end in px)
    const away = S === WIDE && opt.edge ? min(5, max(0, ((opt.edge() - x0) / fw - .27) * 27.9)) : 0;
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9; // corners of the screen on the floor, over the whole camera sway
    for (let i = 0; i < 8; i++) { const m = camera(i); for (const X of [-1, 1]) for (const Y of [-1, 1]) for (const z of [.8, 5]) { const px = (X - sx) / kx * S.tan[0], py = (Y - sy) / ky * S.tan[1], v = [0, 1, 2].map((q) => m.f[q] + m.r[q] * px + m.u[q] * py), k = (z - m.eye[2]) / v[2]; a = min(a, m.eye[0] + v[0] * k); b = max(b, m.eye[0] + v[0] * k); c = min(c, m.eye[1] + v[1] * k); d = max(d, m.eye[1] + v[1] * k); } }
    ox = floor(a / G - 1) * G + .25; oy = floor(c / G - 1) * G + .25; nx = min(260, ceil((b + 3 - ox) / G)); ny = min(260, ceil((d + 3 - oy) / G));
    const n = nx * ny; D = new Float32Array(n * 4); pic = new Float32Array(n); film = new Float32Array(n * 2); dist = SIZE.map(() => new Float32Array(n)); near = SIZE.map(() => new Float32Array(n)); calm = new Float32Array(n);
    blocks = SIZE.map(([nc, nr], k) => { const [u, v] = S.at[k], x0 = u - .25, y0 = v - .25, w = nc * G, h = nr * G, cells = []; const i0 = round((u - ox) / G), j0 = round((v - oy) / G); for (let i = 0; i < nc; i++) for (let j = 0; j < nr; j++) { const I = i0 + i, J = j0 + j; if (I >= 0 && J >= 0 && I < nx && J < ny) cells.push([J * nx + I, (i * G + .25 + j * G + .25) / (w + h)]); } return { x0, y0, w, h, cells, lv: new Float32Array(cells.length) }; });
    for (let j = 0, q = 0; j < ny; j++) for (let i = 0; i < nx; i++, q++) { const x = ox + i * G, y = oy + j * G; calm[q] = S.calm(x - away, y); film[q * 2 + 1] = S.dark(x - away, y); D[q * 4 + 3] = -1; blocks.forEach((b, k) => { dist[k][q] = hypot(x - b.x0 - b.w / 2, y - b.y0 - b.h / 2); const dx = max(b.x0 - x, x - b.x0 - b.w, 0), dy = max(b.y0 - y, y - b.y0 - b.h, 0); near[k][q] = .4 * exp(-(((hypot(dx, dy) / .5) / 5) ** 2)); }); }
    blocks.forEach((b, k) => b.cells.forEach(([q]) => (D[q * 4 + 3] = k)));
    gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, nx, ny, 0, gl.RGBA, gl.FLOAT, null); gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, nx, ny, 0, gl.RED, gl.FLOAT, null); gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, nx, ny, 0, gl.RG, gl.FLOAT, film);
    // the lamp sees exactly the drawn floor
    const l = frame(S.light, [ox + nx * G / 2, oy + ny * G / 2, 2]); let tx = 0, ty = 0, zn = 1e9, zf = 0; for (const X of [ox, ox + nx * G]) for (const Y of [oy, oy + ny * G]) for (const z of [0, 7]) { const v = sub([X, Y, z], l.eye), k = max(.5, dot(v, l.f)); tx = max(tx, Math.abs(dot(v, l.r)) / k); ty = max(ty, Math.abs(dot(v, l.u)) / k); zn = min(zn, k); zf = max(zf, k); }
    tx = min(tx, 2.2); ty = min(ty, 2.2); zn = max(2, zn * .9); LM = proj(l, tx, ty, 1, 1, 0, 0, zn, zf * 1.05); LU = [zn, zf * 1.05, 1.1 / 2 / max(tx, ty) * 1, 1 / SH];
  }

  /* ---------- the floor and the doors at time t ---------- */
  const LUT = Float32Array.from({ length: 1600 }), tone = [0, .16, .3, .48, .66, .86, 1], ORANGE = ["#6d1705", "#a93008", "#cf4310", "#f0702a", "#ffb26b", "#fff0de", "#ffffff"].map(lin).flat();
  const level = (tau, lag) => { const q = tau - .55 * lag; return (q > 0 ? 1 - exp(-5 * q) * cos(6.2 * q) : 0) * (1 - sm((tau - (T - 1.35) - .5 * lag) / .55)); };
  function field(t, still) {
    const n = nx * ny; pic.fill(0);
    blocks.forEach((b, k) => {
      const tau = mod(t - START[k], T), L = dist[k]; let m = 0; b.cells.forEach(([, lag], i) => (m += b.lv[i] = still ? 1 : level(tau, lag))); b.mean = min(1, max(0, m / (b.cells.length || 1)));
      LUT.fill(0);
      for (const q of [tau - .3, tau + T - .3]) if (q > -.5 && q < 9) { const c = 4.3 * q, a = q > 0 ? 1.9 * sm(q / .4) * exp(-q / 2.2) * (1 - sm((q - 4.5) / 4)) : 0, p = -.9 * exp(-((q / .15) ** 2)); for (let i = 0; i < 1600; i++) { const d = i * .04; LUT[i] += .98 * (p * exp(-((d / 1.5) ** 2)) + (a ? a * exp(-(((d - c + .6) / 2.3) ** 2)) * cos(1.35 * (d - c)) / (1 + .03 * d) : 0)); } }
      for (let q = 0; q < n; q++) { const f = L[q] * 25, i = f | 0; if (i < 1599) pic[q] += LUT[i] + (LUT[i + 1] - LUT[i]) * (f - i); }
    });
    for (let q = 0; q < n; q++) { let h = pic[q] * calm[q]; for (let k = 0; k < 4; k++) h *= 1 - near[k][q] * blocks[k].mean; pic[q] = h; const o = q * 4; D[o] = max(.05, BASE + h); D[o + 1] = 0; D[o + 2] = min(1, max(0, (h + 1.7) / 4.3 * .96)); }
    blocks.forEach((b, k) => { let m = 0; for (const [q] of b.cells) m += pic[q]; m /= b.cells.length || 1; b.cells.forEach(([q], i) => { const l = b.lv[i], c = min(1, max(0, l)), w = pic[q]; D[q * 4] = BASE + S.z[k] * l + w * (1 - c) + (m * .55 + .12 * (w - m)) * c; D[q * 4 + 1] = sm((l - .08) / .4); }); });
    for (let q = 0; q < n; q++) pic[q] = D[q * 4];
    gl.activeTexture(gl.TEXTURE0); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, nx, ny, gl.RGBA, gl.FLOAT, D); gl.activeTexture(gl.TEXTURE1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, nx, ny, gl.RED, gl.FLOAT, pic);
  }
  const TUNE = opt.tune || { lamp: 911.9, sky: .4, bounce: .14, glow: .13 };
  function draw(t, still) {
    if (gl.isContextLost()) return; field(t, still); const n = nx * ny;
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SH, SH); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(dep.p); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); common(dep, LM);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, null); gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, n); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, tZ); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, tZ);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(.2, .055, .02, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(main.p);
    common(main, proj(camera(t), S.tan[0], S.tan[1], kx, ky, sx, sy, 20, 120)); const u = main.u;
    gl.uniform1i(u("S"), 1); gl.uniform1i(u("F"), 2); gl.uniform1i(u("Z"), 3); gl.uniform1i(u("Y"), 4); gl.uniform1i(u("T"), 5); gl.uniform1i(u("V"), 6); gl.uniform1f(u("vid"), hasFilm ? 1 : 0);
    gl.uniform3fv(u("R7"), ORANGE); gl.uniform1fv(u("X7"), tone); gl.uniform3fv(u("DEEP"), lin("#741f04")); gl.uniform3fv(u("HOT"), lin("#f0702a")); gl.uniform3fv(u("LOW"), lin("#8f2506")); gl.uniform3fv(u("GAP"), TUNE.tint || [1, .3, .08]);
    gl.uniform4fv(u("B"), blocks.flatMap((b) => [b.x0, b.y0, b.w, b.h])); gl.uniformMatrix4fv(u("LM"), false, LM); gl.uniform3fv(u("L"), S.light); gl.uniform3fv(u("LD"), nrm(sub(S === TALL ? [2, 0, 0] : [5, 2, 0], S.light))); gl.uniform4fv(u("LP"), LU); gl.uniform4f(u("G4"), TUNE.lamp, TUNE.sky, TUNE.bounce, TUNE.glow);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, n);
  }
  const common = (p, m) => { gl.uniform1i(p.u("H"), 0); gl.uniform2f(p.u("O"), ox, oy); gl.uniform2i(p.u("N"), nx, ny); gl.uniformMatrix4fv(p.u("M"), false, m); };

  /* ---------- the film on the Inspiration door, kept in step with the loop (its cut happens while the door is down) ---------- */
  const vid = opt.video, RATE = 6 / 7.3; let hasFilm = false, vt = -1;
  const pull = () => { if (!vid || vid.readyState < 2 || vid.currentTime === vt) return; vt = vid.currentTime; gl.activeTexture(gl.TEXTURE6); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, vid); hasFilm = true; };
  const step = (t) => { if (!vid || vid.readyState < 1) return; const q = mod(t - START[2], T); if (q < 7.2 && Math.abs(vid.currentTime - q * RATE) > .3 && !vid.seeking) vid.currentTime = q * RATE; };

  /* ---------- clock ---------- */
  let raf = 0, last = 0, clock = opt.from ?? .667, gaps = [], drawn = 0;
  function tick(now) {
    raf = requestAnimationFrame(tick); if (now - drawn < 14) return; // 60 pictures a second are enough, also on a 120 Hz screen
    const gap = last ? now - last : 16.7; last = drawn = now; clock = (clock + min(.1, gap / 1000)) % T; step(clock); pull(); draw(clock);
    // A slow machine gets fewer pixels before it gets a stutter; one that is slow even then gets the still.
    if (gap < 250 && gaps.push(gap) === 60) { const g = gaps.sort((a, b) => a - b)[30]; gaps = []; if (g > 24 && min(sharp, devicePixelRatio) > 1) { sharp = max(1, min(sharp, devicePixelRatio) - .5); size(); } else if (g > 45) { api.pause(); opt.slow?.(); } }
  }
  const api = { gl, size, draw: (t = clock, still) => { clock = t; draw(t, still); }, pull, step, get clock() { return clock; }, get info() { return { cells: nx * ny, px: [cv.width, cv.height], sharp, film: hasFilm }; },
    play() { if (!raf) { last = 0; if (vid) { vid.playbackRate = RATE; vid.play().catch(() => {}); } raf = requestAnimationFrame(tick); } }, pause() { cancelAnimationFrame(raf); raf = 0; vid?.pause(); }, get running() { return !!raf; } };
  api.ready = (async () => { const img = new Image(); img.src = opt.faces; const all = opt.words.flat().join("") + "launch-saepizv"; await Promise.all([img.decode().catch(() => {}), document.fonts.load('800 100px "Be Vietnam Pro"', all).catch(() => {})]); faces(img.naturalWidth ? img : null); size(); return api; })();
  return api;
};
