/* 첫 화면: 서류 한 장이 떠 있다가 분석되고, 아래로 내려가 쌓이는 장면 (WebGL) */
(() => {
  const root = $('#hero'); if (!root) return;
  const cv = $('#desk'), pin = $('.pin', root), H = M.hero, says = $$('.say', root), rows = $$('.found li', root), found = $('.found', root), tags = $('.tags', root);
  if (calm) root.classList.add('still');
  const N = PAPERS.length, mobile = () => innerWidth <= 820;
  const part = (v, r) => clamp((v - r.from) / (r.to - r.from)), soft = k => k * k * (3 - 2 * k), out = k => 1 - (1 - k) ** 3, mix = (a, b, k) => a + (b - a) * k;
  tags.innerHTML = PAPERS.map((d, i) => d.marks.map((m, j) => `<p data-k="${i}-${j}"><b>${m[4]}</b>${m[5]}</p>`).join('')).join('');
  const tagEl = PAPERS.map((d, i) => d.marks.map((m, j) => $(`[data-k="${i}-${j}"]`, tags)));

  const gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) { root.classList.remove('still'); root.classList.add('plain'); return; }

  /* ── 셰이더 ── */
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  const sheet = prog(`in vec2 a;uniform mat4 V,O;uniform vec4 B;out vec2 q;out vec3 n,w;
    // B: x 세로로 휘는 정도, y 가로로 휘는 정도, z 모서리 들림, w 물결
    float bend(vec2 p){float y=p.y/.707,x=p.x/.5,c=max(0.,x*.5+-y*.5-.35);return B.x*(y*y-.33)+B.y*(x*x-.33)+B.z*c*c+B.w*sin(y*3.1+x*1.3+B.x*9.);}
    void main(){vec2 p=vec2(a.x-.5,(.5-a.y)*1.4145);float e=.004,z=bend(p);vec3 t=vec3(e,0.,bend(p+vec2(e,0.))-z),b=vec3(0.,e,bend(p+vec2(0.,e))-z);
    q=a;n=mat3(O)*normalize(cross(t,b));vec4 g=O*vec4(p,z,1.);w=g.xyz;gl_Position=V*g;}`,
    `in vec2 q;in vec3 n,w;out vec4 o;uniform sampler2D T;uniform float blank,scan,fade;uniform vec4 K[4];uniform float Kt[4];uniform vec3 E;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){vec3 N=normalize(n),L=normalize(vec3(-.45,.95,.62));bool face=dot(N,E-w)>0.;if(!face)N=-N;
    vec3 c=(blank>.5||!face)?vec3(.985,.98,.965):texture(T,q).rgb;
    if(face&&blank<.5)for(int i=0;i<4;i++){vec4 k=K[i];if(Kt[i]<=0.)continue;float x=mix(k.x,k.z,Kt[i]),r=.0016*sin(q.y*900.)+.0012*sin(q.y*2100.);
      float m=smoothstep(k.x-.002,k.x+.002,q.x+r)*(1.-smoothstep(x-.003,x+.002,q.x+r))*smoothstep(k.y-.0012,k.y+.0012,q.y)*(1.-smoothstep(k.w-.0012,k.w+.0012,q.y));
      c*=mix(vec3(1.),vec3(.975,.865,.56),m*(.93+.07*sin(q.x*60.)));}
    float d=dot(N,L),s=smoothstep(-.3,.82,d);
    vec3 lit=mix(vec3(.70,.745,.80),vec3(1.012,1.008,1.),s);
    vec3 R=reflect(-normalize(E-w),N);lit+=.05*pow(max(dot(R,L),0.),18.);
    c*=lit;c*=1.+(h(floor(q*vec2(900.,1270.)))-.5)*.014;
    if(face&&scan>0.&&scan<1.){float y=scan*1.16-.08,g=q.y-y;c=mix(c,c*vec3(.80,.90,.97),.75*exp(-g*g*900.)*1.);c=mix(c,c*vec3(.93,.965,.99),step(g,0.)*exp(g*5.)*.75);}
    vec2 e=min(q,1.-q)/max(fwidth(q),vec2(1e-5));float ed=min(e.x,e.y);c*=mix(.86,1.,smoothstep(0.,1.8,ed));
    o=vec4(c*fade,fade);}`);
  // 네모난 그림자를 부드럽게: 가우스 흐림을 식으로 바로 계산
  const shade = prog(`in vec2 a;uniform mat4 V;uniform vec4 C;uniform vec4 S;out vec2 l;void main(){vec2 r=S.xy+S.z*3.2;l=(a*2.-1.)*r;float s=sin(C.w),c=cos(C.w);vec2 g=vec2(l.x*c-l.y*s,l.x*s+l.y*c);gl_Position=V*vec4(C.x+g.x,C.y,C.z+g.y,1.);}`,
    `in vec2 l;out vec4 o;uniform vec4 S;vec2 f(vec2 x){vec2 s=sign(x),a=abs(x);x=1.+(.278393+(.230389+.078108*a*a)*a)*a;x*=x;return s-s/(x*x);}
    void main(){vec2 k=vec2(1./(S.z*1.41421));vec2 v=(f((l+S.xy)*k)-f((l-S.xy)*k))*.5;float a=v.x*v.y*S.w;o=vec4(vec3(.16,.22,.29)*a,a);}`);

  /* ── 종이 격자 ── */
  const GX = 18, GY = 40, pts = [], idx = [];
  for (let y = 0; y <= GY; y++) for (let x = 0; x <= GX; x++) pts.push(x / GX, y / GY);
  for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { const i = y * (GX + 1) + x; idx.push(i, i + 1, i + GX + 1, i + 1, i + GX + 2, i + GX + 1); }
  const vao = (d, ix) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); return v; };
  const grid = vao(pts, idx), quad = vao([0, 0, 1, 0, 0, 1, 1, 1], [0, 1, 2, 1, 3, 2]);

  /* ── 서류 그림: 글꼴을 받은 뒤 한 장씩 그림 ── */
  const ani = gl.getExtension('EXT_texture_filter_anisotropic'), tex = PAPERS.map(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([251, 250, 246, 255])); return t; });
  const paint = i => {
    const c = document.createElement('canvas'), k = Math.min(1.3, gl.getParameter(gl.MAX_TEXTURE_SIZE) / PAPER.h); c.width = Math.round(PAPER.w * k); c.height = Math.round(PAPER.h * k); const x = c.getContext('2d'); x.scale(k, k); x.fillStyle = '#fcfbf8'; x.fillRect(0, 0, PAPER.w, PAPER.h); PAPERS[i].draw(x);
    gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (ani) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  };
  // 서류에 쓰인 글자를 모두 모아 글꼴을 먼저 받아 둠
  const letters = (() => { const s = new Set(), c = document.createElement('canvas').getContext('2d'), f = c.fillText; c.fillText = t => [...t].forEach(l => s.add(l)); PAPERS.forEach(d => d.draw(c)); c.fillText = f; return [...s].join(''); })();
  const ready = (async () => { try { await Promise.race([Promise.all([400, 500, 600, 700].map(w => document.fonts.load(`${w} 24px "Pretendard Variable"`, letters))), new Promise(r => setTimeout(r, 4000))]); } catch { } for (let i = 0; i < N; i++) { paint(i); kick(); if (i) await new Promise(r => setTimeout(r, 30)); else { root.classList.add('ready'); born = performance.now(); } } })();

  /* ── 카메라 ── */
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  let W = 0, h = 0, V, eye;
  const size = () => {
    W = cv.clientWidth; h = cv.clientHeight; const d = Math.min(devicePixelRatio || 1, 2); cv.width = W * d; cv.height = h * d; gl.viewport(0, 0, cv.width, cv.height);
    const m = mobile(); drop = m ? .5 : 1.5; const dist = m ? Math.max(7.4, 4.5 * h / W) : Math.max(6.8, 10.9 * h / W), pitch = .4, at = m ? .8 : .86; // 거리, 내려다보는 각도, 바라보는 높이
    eye = [0, at + dist * Math.sin(pitch), dist * Math.cos(pitch)];
    const f = 1 / Math.tan(.21), n = .5, F = 40, sx = m ? 0 : .27, sy = m ? -.47 : 0; // sx, sy: 화면에서 오른쪽, 아래로 옮기는 정도
    const P = new Float32Array([f * h / W, 0, 0, 0, 0, f, 0, 0, -sx, -sy, (F + n) / (n - F), -1, 0, 0, 2 * F * n / (n - F), 0]);
    const s = Math.sin(pitch), c = Math.cos(pitch), view = new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, -(c * eye[1] - s * eye[2]), -(s * eye[1] + c * eye[2]), 1]); V = mul(P, view);
  };
  const pose = (x, y, z, rx, ry, rz) => { const [a, b, c, d, e, f] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)]; // 순서: 도는 방향(z), 기울기(x), 좌우(y)
    return new Float32Array([c * e + d * b * f, a * f, -d * e + c * b * f, 0, -c * f + d * b * e, a * e, d * f + c * b * e, 0, d * a, -b, c * a, 0, x, y, z, 1]); };

  /* ── 한 장의 자세: u 는 이 서류 차례를 기준으로 한 시각 ── */
  const STEP = .03, LIE = [[-.05, .02, .05], [.045, -.03, -.075], [-.02, .035, .03], [.05, .01, .1]];
  let drop = 1.5, mx = 0, my = 0, tx = 0, ty = 0;
  const place = (i, u, t, k) => {
    const a = i ? out(part(u, H.enter)) : 1, f = i < N - 1 ? part(u, H.fall) : 0, g = soft(f), sway = H.float * (1 - g);
    const fl = { x: 0, y: 1.25 + (1 - a) * drop + Math.sin(t * .8 + i) * .016 * sway, z: .12 + (1 - a) * .5, rx: -.27 - (1 - a) * .5 + my * H.mouse * .5, ry: mix(i ? 0 : -.36, -.13, i ? 1 : soft(clamp((u + 1) / .95))) + mx * H.mouse + Math.sin(t * .55 + i * 2) * .014 * sway, rz: (i ? .02 : mix(-.045, .012, soft(clamp((u + 1) / .95)))) + (1 - a) * .22 };
    const L = LIE[i] || [0, 0, 0], tidy = 1 - .72 * k, yk = i * STEP + .012, arc = Math.sin(Math.PI * f);
    const y = mix(fl.y, yk, f * f * (2.2 - 1.2 * f)), z = mix(fl.z, .1 + L[1] * tidy, g) + arc * .3, rx = mix(fl.rx, -Math.PI / 2, soft(clamp(f * 1.12))), ry = fl.ry * (1 - g), rz = mix(fl.rz, L[2] * tidy, g), x = L[0] * tidy * g;
    const c = arc * H.curl + (1 - a) * .1;
    return { x, y, z, rx, ry, rz, f, a, B: [-c + .012 * (1 - g), .014 * (1 - g) + arc * .02, .05 * (1 - g * .55), .006 * sway * Math.sin(t * .9 + i) + arc * .012] };
  };

  let born = 0;
  const draw = (p, t) => {
    // p: 0 첫 문구, 1~4 서류 분석, 5 의견서. 서류 i 의 차례는 i+1 에서 시작
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const tidy = soft(clamp(p - 4.6)), intro = calm ? 1 : out(clamp((performance.now() - born) / 1600)); let level = 0;
    PAPERS.forEach((d, i) => {
      const u = p - i - 1, last = i === N - 1; if (i && u < H.enter.from) return;
      const o = place(i, u, t, tidy); if (!i) o.y += (1 - intro) * .22; const show = i ? clamp(o.a * 1.8 - .1) : (born ? intro : 0);
      // 그림자: 바닥이나 바로 아래 서류 위에 떨어짐
      const high = Math.max(o.y - level, 0), flat = Math.abs(Math.sin(o.rx)), far = clamp(high / 1.3), dep = .707 * flat + .05 * (1 - flat);
      gl.disable(gl.DEPTH_TEST); gl.useProgram(shade.p); gl.bindVertexArray(quad); gl.uniformMatrix4fv(shade.u.V, false, V);
      const cast = (k, sig, al) => { gl.uniform4f(shade.u.C, o.x + high * .1, level + .002, o.z - high * .06 + (1 - flat) * .02, -o.rz * flat); gl.uniform4f(shade.u.S, .5 * k, dep * k + far * .1, sig, al * show); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0); };
      cast(1, .02 + far * .24, mix(.42, .3, far)); if (o.f > .9 || !far) cast(1.0, .075, .16);
      // 종이: 한 부는 여러 장. 뒷장부터 그림
      gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(sheet.p); gl.bindVertexArray(grid); gl.uniformMatrix4fv(sheet.u.V, false, V); gl.uniform3fv(sheet.u.E, eye); gl.uniform1f(sheet.u.fade, show);
      const mk = new Float32Array(16), mt = new Float32Array(4); d.marks.forEach((m, j) => { mk.set([m[0] / PAPER.w, m[1] / PAPER.h, m[2] / PAPER.w, m[3] / PAPER.h], j * 4); mt[j] = soft(clamp((u - H.mark.from - j * H.mark.step) / H.mark.seconds)); });
      gl.uniform4fv(sheet.u.K, mk); gl.uniform1fv(sheet.u.Kt, mt); gl.uniform1f(sheet.u.scan, calm ? 0 : part(u, H.scan)); gl.bindTexture(gl.TEXTURE_2D, tex[i]);
      const O = pose(o.x, o.y, o.z, o.rx, o.ry, o.rz);
      for (let s = d.pages - 1; s >= 0; s--) {
        const S = O.slice(), k = s * .0055, j = s * (i % 2 ? -.004 : .005); for (let r = 0; r < 3; r++) S[12 + r] += -O[8 + r] * k + O[r] * j * (1 - o.f * .3) - O[4 + r] * Math.abs(j) * .8;
        gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(sheet.u.O, false, S); gl.uniform4f(sheet.u.B, o.B[0], o.B[1], o.B[2] * (1 - s * .4), o.B[3]); gl.uniform1f(sheet.u.blank, s ? 1 : 0); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      }
      if (o.f > .6) level = Math.max(level, i * STEP + .016);
      // 형광펜 옆 설명: 종이 오른쪽 가장자리를 따라다님
      let under = -1e4;
      d.marks.forEach((m, j) => {
        const el = tagEl[i][j], on = soft(clamp((u - H.mark.from - j * H.mark.step - .08) / .12)) * (last ? 1 : 1 - clamp((u - H.fall.from + .06) / .1)); el.style.visibility = on > .01 && !mobile() ? 'visible' : 'hidden'; if (on <= .01 || mobile()) return;
        const X = .5, Y = (.5 - (m[1] + m[3]) / 2 / PAPER.h) * 1.4145, g = [0, 1, 2].map(r => O[r] * X + O[4 + r] * Y + O[12 + r]), q = [0, 1, 3].map(r => V[r] * g[0] + V[4 + r] * g[1] + V[8 + r] * g[2] + V[12 + r]);
        const Y1 = Math.max((.5 - q[1] / q[2] * .5) * h, under); under = Y1 + 58; // 설명끼리 겹치지 않게
        el.style.opacity = on.toFixed(3); el.style.transform = `translate3d(${((q[0] / q[2] * .5 + .5) * W + (1 - on) * -14).toFixed(1)}px,${Y1.toFixed(1)}px,0) translateY(-50%)`;
      });
    });
    // 왼쪽 글과 확인한 사실
    says.forEach((s, i) => { const d = p - i, on = i === 0 ? 1 - clamp((d - .52) / .2) : clamp((d + .22) / .2) * (i === says.length - 1 ? 1 : 1 - clamp((d - .62) / .16)); s.style.opacity = soft(on).toFixed(3); s.style.visibility = on > .01 ? 'visible' : 'hidden'; s.style.transform = `translate3d(0,${((i && d < .2 ? 1 - soft(on) : -(1 - soft(on))) * 26).toFixed(1)}px,0)`; });
    const pan = clamp((p - .78) / .2) * (1 - clamp((p - 4.6) / .16)); found.style.opacity = pan.toFixed(3); found.style.visibility = pan > .01 ? 'visible' : 'hidden';
    rows.forEach((r, i) => r.classList.toggle('on', p > +r.dataset.at));
  };

  /* ── 돌리기 ── */
  let cur = 0, id = 0, last = 0, seen = true, held = false;
  const goal = () => { const r = root.getBoundingClientRect(); return clamp(-r.top / Math.max(r.height - innerHeight, 1)) * 5.55; };
  const tick = t => { const dt = Math.min((t - last) / 1000, .05); last = t; const g = goal(); cur += (g - cur) * (1 - Math.exp(-H.smooth * dt)); if (Math.abs(g - cur) < .0004) cur = g; mx += (tx - mx) * .05; my += (ty - my) * .05; draw(cur, t / 1000); id = seen && !held ? requestAnimationFrame(tick) : 0; };
  function kick() { if (calm || held) { if (!held && V) draw(0, 0); return; } if (!id && seen) { last = performance.now(); id = requestAnimationFrame(tick); } }
  size(); addEventListener('resize', () => { size(); if (calm) draw(0, 0); });
  if (matchMedia('(pointer:fine)').matches) pin.addEventListener('pointermove', e => { tx = e.clientX / W * 2 - 1; ty = e.clientY / h * 2 - 1; }, { passive: true });
  new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; if (seen) kick(); }).observe(root);
  addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(id); id = 0; } else kick(); });
  cur = goal(); kick();
  // 소개 영상을 찍을 때 쓰는 손잡이
  window.ROOM = { draw, ready, stop() { held = true; cancelAnimationFrame(id); id = 0; born = 1; } };
})();
