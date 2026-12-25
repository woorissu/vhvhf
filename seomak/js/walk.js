/* 첫 화면: 스크롤 위치(0~1)에 맞춰 드레스 세 벌로 무대 앞까지 다가오는 장면. 값은 motion.js 의 walk */
(() => {
  const W = M.walk, hero = $('#hero'), pin = $('#pin'), world = $('#world'), light = $('#light'), wash = $('#wash');
  const girl = $('#girl'), mirror = $('#mirror'), mtx = mirror.getContext('2d'), silk = $('#silk'), shadow = $('#shadow');
  const crowdL = $('.crowd.l'), crowdR = $('.crowd.r');
  // 무대 사진(2416×1530) 속 원근: 소실점, 무대 앞 끝의 높이, 키와 거리의 비율
  const PW = 2416, PH = 1530, VX = 1211, VY = 791, EDGE = 1350, TALL = 1.345;
  const HX = .508, SW = 1230, SH = 1452; // 모델 사진의 크기와 몸의 중심
  const LOOKS = ['black', 'red', 'gold'];

  pin.insertAdjacentHTML('beforeend', SCENES.map(s => `<div class="say ${s.h ? 'first' : s.side}">${s.h ? `<h1>${[...s.t].map((c, i) => c === ' ' ? ' ' : `<span><b style="--k:${i}">${c}</b></span>`).join('')}</h1>` : `<h2>${s.t}</h2>`}${s.d ? `<p>${s.d}</p>` : ''}${s.cta ? `<div class="go"><a class="btn" href="#contact">${s.cta}</a><a class="more" href="classes.html">커리큘럼 보기</a></div>` : ''}</div>`).join('')
    + [[8, 64, 0], [18, 78, 1.2], [83, 68, 2], [93, 80, 2.8]].map(([x, y, n]) => `<i class="pop" style="left:${x}%;top:${y}%;--n:${n}"></i>`).join(''));
  const says = $$('.say', pin);

  let vw, vh, s, cur = 0, wind = 0;
  const size = () => { vw = pin.clientWidth; vh = pin.clientHeight; s = Math.max(vw / PW, vh / PH); };

  // 모델: 사진 한 장의 치맛자락만 바람에 천천히 흔들림. 얼굴, 팔, 다리는 그대로 둠
  const gl = girl.getContext('webgl', { premultipliedAlpha: true, antialias: false }), ctx = gl ? null : girl.getContext('2d'), tex = [], imgs = []; let U = null;
  if (gl) {
    const vs = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}', fs = `precision highp float;
varying vec2 v;uniform sampler2D im;uniform float t,amp,red;
void main(){
  vec2 p=v*vec2(1230.,1452.);float d=p.x-625.,side=sign(d);
  float w=smoothstep(95.,430.,abs(d))*smoothstep(770.,1390.,p.y);
  w=max(w,red*smoothstep(240.,450.,d)*smoothstep(430.,1000.,p.y));
  float f=p.y*.0062+abs(d)*.0075;
  float a=sin(f-t*1.5)+.55*sin(f*1.9-t*2.3+1.7)+.3*sin(f*3.1-t*3.1+side);
  float b=cos(f*1.2-t*1.7+.6*side)+.4*sin(f*2.3-t*2.6);
  vec2 q=p-w*amp*vec2(a*side,b*.62);
  gl_FragColor=texture2D(im,q/vec2(1230.,1452.));
}`;
    const pr = gl.createProgram(); for (const [k, c] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(k); gl.shaderSource(h, c); gl.compileShader(h); gl.attachShader(pr, h); }
    gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); U = {}; for (const n of ['t', 'amp', 'red']) U[n] = gl.getUniformLocation(pr, n);
  }
  LOOKS.forEach((n, i) => { if (calm && i < 2) return; const im = new Image(); im.src = `images/pose-${n}.webp`; im.decode().then(() => {
    imgs[i] = im; if (gl) { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); tex[i] = x; }
    draw(cur); }).catch(() => {}); });
  function figure(look, time) {
    if (gl ? !tex[look] : !imgs[look]) return;
    if (gl) { gl.bindTexture(gl.TEXTURE_2D, tex[look]); gl.uniform1f(U.t, time); gl.uniform1f(U.amp, calm ? 0 : W.sway * (1 + Math.min(wind, 1) * .9)); gl.uniform1f(U.red, look === 1 ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    else { ctx.clearRect(0, 0, SW, SH); ctx.drawImage(imgs[look], 0, 0); }
    mtx.clearRect(0, 0, 380, 449); mtx.drawImage(girl, 0, 0, 380, 449);
  }
  const span = (p, o) => clamp((p - o.from) / (o.to - o.from)), soft = k => k * k * (3 - 2 * k), ease = k => 1 - (1 - k) ** 3, mix = (a, b, k) => a + (b - a) * k;
  const memo = new WeakMap(), set = (el, t, o) => { const k = t + '|' + o; if (memo.get(el) === k) return; memo.set(el, k); if (t !== null) el.style.transform = t; if (o !== null) { el.style.opacity = o; el.style.visibility = +o ? 'visible' : 'hidden'; } };

  function draw(p, time = performance.now() / 1000) {
    if (!vw) return;
    // 실크가 화면을 다 덮은 순간에만 옷과 자리가 바뀌고, 그 사이에는 카메라가 천천히 다가감
    const look = calm || p >= W.change[1] ? 2 : p >= W.change[0] ? 1 : 0, L = W.looks[look], a0 = look ? W.change[look - 1] : 0, b0 = look < 2 ? W.change[look] : W.stop, zt = clamp((p - a0) / (b0 - a0));
    const foot = VY + (EDGE - VY) / L.far, tall = (foot - VY) * TALL, Z = vw < vh ? L.zoomPhone : L.zoom, z = s * mix(Z[0], Z[1], look === 2 ? 1 - (1 - zt) ** 1.7 : zt);
    const in_ = clamp((z / s - 1) / .5), fy = mix(PH / 2, foot - tall * .56, in_), ty = mix(vh / 2, vh * .53, in_);
    const x = clamp(vw / 2 - VX * z, vw - PW * z, 0), y = clamp(ty - fy * z, vh - PH * z, 0);
    world.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${z.toFixed(5)})`;
    const h = tall / .985, k = h / SH, w = SW * k, gx = VX - w * HX;
    girl.style.transform = `translate3d(${gx.toFixed(2)}px,${(foot - h * .992).toFixed(2)}px,0) scale(${k.toFixed(5)})`;
    mirror.style.transform = `translate3d(${gx.toFixed(2)}px,${(foot + h * .985).toFixed(2)}px,0) scale(${(w / 380).toFixed(5)},${(-h / 449).toFixed(5)})`;
    shadow.style.transform = `translate3d(${VX}px,${(foot - h * .012).toFixed(1)}px,0) scale(${(w / 420).toFixed(3)},${(w / 700).toFixed(3)})`;
    const my = vh * .06; // 실크는 화면 한가운데를 덮음
    figure(look, time);
    // 실크: 바뀌는 순간 커튼처럼 아래에서 위로 덮고 지나감
    let on = 0; W.change.forEach((c, i) => { const q = (p - c) / W.silk; if (Math.abs(q) < 1) { on = 1; const d = i ? -1 : 1, big = 1 + W.cover * soft(clamp(1 - Math.abs(q) / .55)); set(silk, `translate3d(${(-d * q * 22).toFixed(2)}vw,${(my - q * (vh * .5 + Math.max(vw * 1.9, vh * 2.4) * .32)).toFixed(1)}px,0) rotate(${(d * (-12 + q * 7)).toFixed(2)}deg) scale(${(d * big).toFixed(4)},${big.toFixed(4)})`, 1); } });
    if (!on) set(silk, null, 0);
    set(wash, null, (soft(clamp((p - W.change[0] + .01) / .02)) * (1 - soft(clamp((p - W.change[1] + .01) / .02)))).toFixed(3));
    set(light, null, soft(clamp((p - W.change[1] + .03) / .05)).toFixed(3));
    const c = ease(span(p, W.crowd));
    set(crowdL, `translate3d(${(-60 * (1 - c)).toFixed(2)}%,${(10 * (1 - c)).toFixed(2)}%,0)`, c.toFixed(3)); set(crowdR, `translate3d(${(60 * (1 - c)).toFixed(2)}%,${(10 * (1 - c)).toFixed(2)}%,0)`, c.toFixed(3));
    pin.classList.toggle('flash', !calm && p > W.flash.from);
    says.forEach((el, i) => { const q = SCENES[i], a = i ? soft(clamp((p - q.at) / .05)) : 1, b = soft(clamp((p - q.end) / .04)); set(el, `translate3d(0,${((1 - a) * 46 - b * 46).toFixed(1)}px,0)`, (a * (1 - b)).toFixed(3)); });
  }

  if (calm) { size(); cur = 1; draw(1); addEventListener('resize', () => { size(); draw(1); }); return; }
  let on = false, last = 0;
  const goal = () => clamp((scrollY - hero.offsetTop) / (hero.offsetHeight - innerHeight));
  const tick = t => { if (!on) return; const dt = Math.min((t - last) / 1000 || .016, .05), g = goal(), old = cur; last = t; cur += (g - cur) * (1 - Math.exp(-W.smooth * dt)); if (Math.abs(g - cur) < .0002) cur = g; wind += (Math.abs(cur - old) / dt * 9 - wind) * (1 - Math.exp(-2 * dt)); draw(cur); requestAnimationFrame(tick); };
  addEventListener('resize', () => { size(); draw(cur); });
  new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v && !on) { on = true; requestAnimationFrame(tick); } else if (!v) { on = false; pin.classList.remove('flash'); } }).observe(pin); // 화면 밖에서는 멈춤
  size(); cur = goal(); draw(cur);
  if (cur < .05) $('#veil').classList.add('go'); // 처음 열릴 때 실크가 걷힘
  window.ROOM = { draw, stop: () => on = false }; // 미리보기 촬영용
})();
