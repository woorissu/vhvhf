/* 첫 화면: 스크롤 위치(0~1)에 맞춰 뚜껑이 열리고, 방울이 떨어지고, 물이 솟는 장면. 값은 motion.js 의 hero */
(() => {
  const H = M.hero, hero = $('#hero'), pin = $('#pin'), world = $('#world'), stage = $('#stage'), cv = $('#water'), fly = $('#fly'), fx = fly.getContext('2d');
  // 배경 사진(2360×1530)을 무대 좌표로 씀. 병 그림은 원본 사진의 픽셀 자리를 K 배로 줄여 받침 위(BASE)에 세움
  const PW = 2360, PH = 1530, CX = 1180, BASE = 985, K = .62, SHUT = 729, LIFT = 800, CK = .72 * 1880 / 1500, CW = 1500, CH = 774;
  const at = (x, y) => [CX + (x - 875.5) * K, BASE + (y - 2200) * K];
  const DROPS = [[1185,48,16],[391,67,21],[1666,78,18],[1533,116,35],[134,122,17],[1512,135,19],[1065,137,35],[874,139,14],[441,147,26],[352,163,17],[172,167,15],[1552,167,16],[1792,169,37],[271,171,15],[1713,174,16],[1114,176,28],[530,188,47],[1492,197,32],[204,210,33],[1439,211,16],[989,226,21],[397,231,16],[12,233,27],[102,234,65],[1455,246,26],[1556,247,25],[1012,253,18],[212,269,17],[655,280,25],[57,320,20],[1276,321,17]].map(a => a.map(v => v * 1500 / 1880));
  pin.insertAdjacentHTML('beforeend', SCENES.map(s => { const p = PRODUCTS.find(x => x.id === s.buy); return `<div class="say ${s.side}${s.h ? ' first' : ''}">${s.h ? `<h1>${s.t}</h1>` : `<h2>${s.t}</h2>`}<p>${s.d}</p>${p ? `<div class="go"><button class="btn" type="button" data-add="${p.id}">${won(p.price)} 담기</button><a class="more" href="products.html#${p.id}">자세히 보기</a></div>` : ''}</div>`; }).join(''));
  const says = $$('.say', pin), cap = $('#cap'), inn = $('#inn'), out = $('#out'), pend = $('#pend'), ball = $('#ball'), back = $('#cb'), front = $('#cf'), dropImg = new Image(); dropImg.src = 'images/drops.webp';
  const place = (el, x, y, w) => { const [l, t] = at(x, y); el.style.cssText += `;left:${l}px;top:${t}px;width:${w * K}px`; };
  place($('#bottle'), 663, 1173, 425); place(cap, 747, 124 + SHUT, 258); place($('#tag'), 663, 1500, 425);
  const nb = at(690, 1176), nt = at(790, -1200), neck = at(0, 1180)[1];
  $('#in').style.cssText = `left:${nb[0]}px;top:${nb[1]}px;width:${371 * K}px;height:${960 * K}px`; $('#up').style.cssText = `left:${nt[0]}px;top:${nt[1]}px;width:${175 * K}px;height:${neck - nt[1]}px`;
  inn.style.cssText = `left:${100 * K}px;top:${(496 + SHUT - 1176) * K}px;width:${175 * K}px;height:${800 * K}px`; out.style.cssText = `left:${40 * K}px;top:${(536 + SHUT + 1200) * K}px;width:${95 * K}px`;
  pend.style.cssText = `left:${64 * K}px;top:${(1069 + SHUT + 1200) * K}px;width:${42 * K}px`;

  /* 물과 빛: 배경 사진 위에 물결과 일렁임을 그리는 WebGL. 안 되는 기기에서는 사진 그대로 보임 */
  const gl = calm ? null : cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  $('#tag').innerHTML = `<b>${SITE.name}</b><i>${item('serum').t}</i><i>${item('serum').size}</i>`;
  if (!gl) for (const x of [-1, 1]) { const i = $('#set').cloneNode(); i.removeAttribute('id'); i.alt = ''; i.style.transform = `translateX(${x * 2360}px) scaleX(-1)`; world.append(i); } // 좌우로 이어지는 벽
  let U = null; const pads = []; // 마우스가 만든 물결
  if (gl) {
    const vs = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}', fs = `precision highp float;
uniform sampler2D im;uniform vec2 res;uniform vec3 cam;uniform float t,amp;uniform vec4 rip[8];
vec2 fold(vec2 u){float x=u.x<0.?-u.x*.22:u.x>1.?1.-(u.x-1.)*.22:u.x;return vec2(x,1.-abs(1.-mod(abs(u.y),2.)));} // 사진 밖으로 이어지는 벽과 물: 가장자리를 부드럽게 늘림
float el(vec2 p,vec2 c,vec2 r){return length((p-c)/r);}
void main(){
  vec2 w=cam.xy+vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/cam.z; vec2 p=vec2(w.x,w.y);
  float top=el(p,vec2(1180.,955.),vec2(776.,104.)),bot=el(p,vec2(1180.,1135.),vec2(782.,106.));
  float col=step(abs(p.x-1180.),776.)*step(955.,p.y)*step(p.y,1135.);
  float stone=clamp(max(max(1.-smoothstep(.985,1.005,top),1.-smoothstep(.985,1.005,bot)),col),0.,1.);
  float water=smoothstep(900.,935.,p.y)*(1.-stone),wall=1.-smoothstep(840.,900.,p.y);
  float d=1./max(p.y-830.,24.); vec2 q=vec2((p.x-1180.)*d,1150.*d); // 물 위의 원근 좌표
  vec2 off=vec2(0.);float hi=0.;
  float a1=sin(q.x*7.+q.y*3.+t*.9),a2=sin(q.x*-4.+q.y*6.+t*.7),a3=sin(q.y*11.-t*1.1+a1);
  off+=vec2(a1+a3*.6,a2*.5)*2.2*water;hi+=(a1*a2)*.008*water;
  for(int i=0;i<8;i++){vec4 r=rip[i];if(r.w<=0.)continue;float rd=1./max(r.y-830.,24.);vec2 c=vec2((r.x-1180.)*rd,1150.*rd),v=q-c;v.y*=1.15;float l=length(v),f=r.z*1.05;
    float e=exp(-pow((l-f)/(.16+f*.16),2.))*exp(-r.z*.75)*r.w;float s=sin((l-f)*26.);off+=normalize(v+1e-4)*s*e*vec2(26.,13.)*water;hi+=s*e*.085*water;}
  vec2 n=vec2(sin(p.y*.0062+t*.42)+sin(p.x*.0044-t*.33),sin(p.x*.0051+t*.37)+sin(p.y*.0071+t*.29));
  off+=n*9.*wall;
  vec3 c=texture2D(im,fold((p+off*amp)/vec2(2360.,1530.))).rgb;
  float g=smoothstep(.80,.98,c.r)*wall;c+=g*.035*sin(t*.8+p.x*.004+p.y*.003);
  gl_FragColor=vec4(c+hi*amp,1.);}`;
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
      const im = $('#set'), tex = () => { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); U = {}; for (const n of ['res', 'cam', 't', 'amp', 'rip']) U[n] = gl.getUniformLocation(pr, n); cv.style.visibility = 'visible'; };
      im.decode().then(tex).catch(() => {}); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); U = null; cv.style.visibility = 'hidden'; });
    }
  }

  let vw, vh, s, dpr, cur = 0, cam = [0, 0, 1];
  const size = () => { vw = pin.clientWidth; vh = pin.clientHeight; s = Math.max(vw / PW, vh / PH); if (vw > 820) s = Math.min(s, vh / 1400); /* 옆으로 넓은 화면에서도 병이 잘리지 않게 */ dpr = Math.min(devicePixelRatio || 1, 1.5, 2200 / vw); cv.width = vw * dpr; cv.height = vh * dpr; const f = Math.min(devicePixelRatio || 1, 2); fly.width = vw * f; fly.height = vh * f; };
  const span = (p, o) => clamp((p - o.from) / (o.to - o.from)), soft = k => k * k * (3 - 2 * k), ease = k => 1 - (1 - k) ** 3, mix = (a, b, k) => a + (b - a) * k;
  const memo = new WeakMap(), set = (el, t, o) => { const k = t + '|' + o; if (memo.get(el) === k) return; memo.set(el, k); if (t !== null) el.style.transform = t; if (o !== null) { el.style.opacity = o; el.style.visibility = +o ? 'visible' : 'hidden'; } };

  function draw(p, time = performance.now() / 1000) {
    if (!vw) return; const wide = vw > 820;
    // 카메라: 무대 전체, 스포이드 끝, 방울을 따라 아래로, 다시 전체
    const mid = wide ? 775 : 700, side = wide ? 130 : 0, KEY = [[0, CX - side, mid, 1], [H.lift.from + .02, CX - side, mid, 1], [H.lift.to, CX + (wide ? 90 : 0), 235, H.zoom], [H.fall.from, CX + (wide ? 90 : 0), 235, H.zoom], [H.fall.to, CX, 830, H.zoom], [H.fall.to + .05, CX, 830, H.zoom], [.82, CX + (wide ? 290 : 0), wide ? 790 : 830, wide ? .98 : .92], [1, CX + (wide ? 290 : 0), wide ? 785 : 830, wide ? 1.02 : .94]];
    let i = 0; while (i < KEY.length - 2 && p > KEY[i + 1][0]) i++; const A = KEY[i], B = KEY[i + 1], k = soft(clamp((p - A[0]) / (B[0] - A[0])));
    const z = s * mix(A[3], B[3], k), x = mix(A[1], B[1], k), y = mix(A[2], B[2], k); cam = [x - vw / 2 / z, y - vh / 2 / z, z];
    world.style.transform = stage.style.transform = `translate3d(${(-cam[0] * z).toFixed(2)}px,${(-cam[1] * z).toFixed(2)}px,0) scale(${z.toFixed(5)})`;
    // 뚜껑과 스포이드
    const up = soft(span(p, H.lift)) * (1 - soft(span(p, H.close))) * LIFT, ty = `translate3d(0,${(-up * K).toFixed(2)}px,0)`;
    set(cap, ty, null); set(out, ty, null); set(inn, ty, null);
    const sw = soft(span(p, H.swell)), fall = span(p, H.fall), drop = fall > 0 ? 0 : 1; set(pend, `${ty} scale(${mix(.35, 1.25, sw).toFixed(3)})`, up > 20 && drop ? 1 : 0);
    const y0 = at(0, 1105 + SHUT - LIFT)[1], y1 = BASE + 22, by = mix(y0, y1, fall * fall), bs = mix(.075, .17, soft(fall)); set(ball, `translate3d(${CX}px,${by.toFixed(1)}px,0) scale(${bs.toFixed(4)},${(bs * (1 + .14 * Math.sin(fall * 9))).toFixed(4)})`, fall > 0 && fall < 1 ? 1 : 0);
    // 물 왕관
    const c = span(p, H.crown), g = ease(c), sx = mix(.42, 1, g), sy = mix(.02, 1, ease(clamp(c * 1.25))), co = clamp(c * 14).toFixed(3), tr = `scale(${sx.toFixed(4)},${sy.toFixed(4)})`; set(back, tr, co); set(front, tr, co);
    fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(0, 0, fly.width, fly.height);
    if (c > 0 && dropImg.complete) { const f = fly.width / vw, px = CX - CW * CK * .4945, py = BASE + 52 - CH * CK * .977; for (const [dx, dy, r] of DROPS) { const cx = px + (dx + r / 2) * CK, cy = py + (dy + r / 2) * CK, e = ease(clamp(c * 1.12 - r * .001)), X = mix(CX + (cx - CX) * .25, cx, e), Y = mix(BASE, cy, e) - Math.sin(e * Math.PI) * 46 + (calm ? 0 : Math.sin(time * .8 + dx) * 3 * c), R = r * CK * mix(.5, 1, e); fx.drawImage(dropImg, dx, dy, r, r, ((X - R / 2 - cam[0]) * z) * f, ((Y - R / 2 - cam[1]) * z) * f, R * z * f, R * z * f); } }
    says.forEach((el, j) => { const q = SCENES[j], a = j ? soft(clamp((p - q.at) / .06)) : 1, b = soft(clamp((p - q.end) / .05)); set(el, `translate3d(0,${((1 - a) * 40 - b * 40).toFixed(1)}px,0)`, (a * (1 - b)).toFixed(3)); });
    if (U) {
      gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.res, cv.width, cv.height); gl.uniform3f(U.cam, cam[0], cam[1], z * dpr); gl.uniform1f(U.t, time); gl.uniform1f(U.amp, H.ripple);
      const r = new Float32Array(32), age = (p - H.fall.to - .02) * 9; for (let j = 0; j < 3; j++) { const a = age - j * .42; if (a > 0) r.set([CX, 1130, a + .55, 1.5 - j * .3], j * 4); }
      while (pads.length && time - pads[0][2] > 4) pads.shift(); pads.slice(-5).forEach((o, j) => r.set([o[0], o[1], time - o[2], .5], 12 + j * 4)); gl.uniform4fv(U.rip, r); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
  if (calm) { size(); draw(1); addEventListener('resize', () => { size(); draw(1); }); return; }
  let last = 0, on = false; const goal = () => clamp((scrollY - hero.offsetTop) / (hero.offsetHeight - innerHeight));
  const tick = t => { if (!on) return; const dt = Math.min((t - last) / 1000 || .016, .05), g = goal(); last = t; cur += (g - cur) * (1 - Math.exp(-H.smooth * dt)); if (Math.abs(g - cur) < .0002) cur = g; draw(cur); requestAnimationFrame(tick); };
  new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v && !on) { on = true; requestAnimationFrame(tick); } else if (!v) on = false; }).observe(pin); // 화면 밖에서는 멈춤
  let lx = 0, ly = 0, lt = 0; pin.addEventListener('pointermove', e => { const n = performance.now(), x = cam[0] + e.clientX / cam[2], y = cam[1] + (e.clientY - pin.getBoundingClientRect().top) / cam[2]; if (y > 925 && n - lt > 170 && Math.hypot(e.clientX - lx, e.clientY - ly) > 34) { lt = n; lx = e.clientX; ly = e.clientY; pads.push([x, y, n / 1000]); if (pads.length > 5) pads.shift(); } }); // 물 위로 마우스를 움직이면 물결이 생김
  addEventListener('resize', () => { size(); draw(cur); });
  size(); cur = goal(); draw(cur);
  window.ROOM = { draw, stop: () => on = false }; // 미리보기 촬영용
})();
