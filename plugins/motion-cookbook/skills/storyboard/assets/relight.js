// Lights a photograph again. The picture gives the material, the light is worked out here, and only then are two tones laid on.
// A colour laid over a photograph only tints it; this lets light fall, move and leave the rest dark.
//   const r = relight(canvas, { night: '#16304a', lamp: '#ffb45e' });  await r.load('../assets/stairs.png');
//   r.draw({ lights: [{ x: .3, y: .2, size: .35, power: 1.6 }], cam: [.5, .5, 1.1], ambient: .5, grain: .12, seed: 7 });
// x, y, size are shares of the frame (0 to 1). A light may have a shape: { shape: canvasOrImage, w: .5, angle: -4, blur: 6 }
// (white on black: words, a window, a pointer). Everything follows from the values given: the same call gives the same frame.
function relight(canvas, { night = '#16304a', lamp = '#ffb45e', max = 8 } = {}) {
  const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false }); if (!gl) throw Error('WebGL 2 is not available');
  const VS = `#version 300 es
in vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}`;
  const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D P,S;uniform vec2 PS,FS_;uniform vec3 cam,night,lamp;uniform float amb,grain,seed,relief,vig,soft;uniform vec4 L[${max}];uniform vec4 M[${max}];uniform int n;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float lum(vec3 c){return dot(c,vec3(.3,.55,.15));}
vec3 px(vec2 u,float l){return pow(textureLod(P,clamp(u,.001,.999),l).rgb,vec3(2.2));}
void main(){float ra=FS_.x/FS_.y,rp=PS.x/PS.y;vec2 s=(ra>rp?vec2(1.,rp/ra):vec2(ra/rp,1.))/cam.z;vec2 u=cam.xy+(v-.5)*s;vec3 c=px(u,soft);
 vec2 e=1.4/PS;float gx=lum(px(u+vec2(e.x,0),.5))-lum(px(u-vec2(e.x,0),.5)),gy=lum(px(u+vec2(0,e.y),.5))-lum(px(u-vec2(0,e.y),.5)),base=lum(c)+.05;
 float W=0.;for(int i=0;i<n;i++){vec2 d=(v-L[i].xy)*vec2(ra,1.);float k;
  if(M[i].x>.5){float a=M[i].y,ca=cos(a),sa=sin(a);vec2 q=vec2(d.x*ca+d.y*sa,-d.x*sa+d.y*ca)/vec2(L[i].z*ra,L[i].z*ra*M[i].w)+.5;k=(q.x<0.||q.y<0.||q.x>1.||q.y>1.)?0.:0.;float sum=0.;for(int j=0;j<32;j++){float t=float(j)*2.4,r=sqrt(float(j)/32.)*M[i].z;vec2 z=q+vec2(cos(t),sin(t)/M[i].w)*r;if(z.x>0.&&z.y>0.&&z.x<1.&&z.y<1.)sum+=textureLod(S,z,0.).r;}k=sum/32.;k*=.85+.3*h(floor(v*90.));}
  else{float r=length(d)/L[i].z;k=1./(1.+r*r*3.2);k*=k;}
  vec2 dir=normalize(d+1e-4);float re=1.+clamp(-(gx*dir.x+gy*dir.y)/base*relief,-.6,.9);W+=k*L[i].w*re;}
 float al=dot(c,vec3(.55,.36,.09)),an=dot(c,vec3(.10,.32,.58));float vg=1.-vig*smoothstep(.25,.95,length((v-.5)*vec2(1.25,1.)));
 float g=(h(floor(v*FS_)+seed*vec2(37.7,91.3))+h(floor(v*FS_)+seed*vec2(11.1,71.7)+9.)-1.)*grain;
 float w=al*W*vg*(1.+g*1.5),nn=an*amb*vg*(1.+g*1.5);vec3 x=night*nn*2.2+lamp*w*2.4+vec3(1.,.93,.78)*pow(max(w-.42,0.),1.25)*1.2;x+=night*.012;x=1.-exp(-x*1.25);o=vec4(pow(x,vec3(1./2.2))+g*.035,1);}`;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const U = k => gl.getUniformLocation(p, k), hex = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
  const tex = (unit, src, mip) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); };
  let size = [1, 1], shape = null; tex(1, new ImageData(1, 1));
  return {
    async load(url) { const i = new Image(); i.src = url; await i.decode(); size = [i.naturalWidth, i.naturalHeight]; tex(0, i, true); return this; },
    draw({ lights = [], cam = [.5, .5, 1], ambient = .5, grain = .1, seed = 0, relief = 2, vignette = .7, soft = 0 } = {}) {
      const S = lights.find(l => l.shape); if (S && S.shape !== shape) { shape = S.shape; tex(1, shape); } // one shape per frame
      const L = [], M = []; for (const l of lights.slice(0, max)) { const q = l.shape ? (l.shape.naturalHeight || l.shape.height) / (l.shape.naturalWidth || l.shape.width) : 1; L.push(l.x, l.y, l.shape ? l.w : l.size, l.power ?? 1); M.push(l.shape ? 1 : 0, (l.angle || 0) * Math.PI / 180, l.shape ? (l.blur || 0) / (l.w * canvas.width) : 0, q); }
      while (L.length < max * 4) { L.push(0); M.push(0); }
      gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform1i(U('P'), 0); gl.uniform1i(U('S'), 1); gl.uniform2f(U('PS'), ...size); gl.uniform2f(U('FS_'), canvas.width, canvas.height); gl.uniform3f(U('cam'), ...cam); gl.uniform3f(U('night'), ...hex(night)); gl.uniform3f(U('lamp'), ...hex(lamp));
      for (const [k, x] of Object.entries({ amb: ambient, grain, seed, relief, vig: vignette, soft })) gl.uniform1f(U(k), x); gl.uniform4fv(U('L'), L); gl.uniform4fv(U('M'), M); gl.uniform1i(U('n'), Math.min(lights.length, max)); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
}
