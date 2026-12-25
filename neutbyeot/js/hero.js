/* 첫 화면: 스크롤 위치(0~1)에 맞춰 뚜껑이 열리고, 향이 퍼지고, 낮이 저녁으로 바뀌는 장면. 값은 motion.js 의 hero */
(() => {
  const H = M.hero, hero = $('#hero'), pin = $('#pin'), world = $('#world'), stage = $('#stage'), cv = $('#light'), mv = $('#mist');
  // 배경 사진(2540×1530)을 무대 좌표로 씀. 병 그림은 원본 사진의 픽셀 자리를 K 배로 줄여 돌 받침 위(BASE)에 세움
  const PW = 2540, PH = 1530, CX = 1356, BASE = 1118, K = .43, SHUT = 321, NOZ = [CX, BASE + (676 - 2165) * K];
  const at = (x, y) => [CX + (x - 875.5) * K, BASE + (y - 2165) * K];
  pin.insertAdjacentHTML('beforeend', SCENES.map(s => { const p = PRODUCTS.find(x => x.id === s.buy); return `<div class="say ${s.side}">${s.h ? `<h1>${s.t}</h1>` : `<h2>${s.t}</h2>`}<p>${s.d}</p>${p ? `<div class="go"><button class="btn cream" type="button" data-add="${p.id}">${won(p.price)} 담기</button><a class="more" href="products.html#${p.id}">자세히 보기</a></div>` : ''}</div>`; }).join('') + '<time id="clock" aria-hidden="true"></time>');
  const says = $$('.say', pin), clock = $('#clock'), $i = n => $('#' + n), cap = $i('cap'), capD = $i('capd'), bodyD = $i('bodyd'), sb = $i('sb'), sc = $i('sc'), day = $i('set'), eve = $i('eve');
  const place = (el, x, y, w) => { const [l, t] = at(x, y); el.style.cssText += `;left:${l}px;top:${t}px;width:${w * K}px`; };
  place($i('body'), 390, 592, 972); place(bodyD, 390, 592, 972); place(cap, 520, 130 + SHUT, 710); place(capD, 520, 130 + SHUT, 710); place($i('tag'), 403, 1330, 945);
  for (const e of [sb, sc]) { place(e, 380 - 240, 215 - 240, 1472); }
  $i('tag').innerHTML = `<b>${SITE.name}</b><i>${item('amber').t}</i><i>${item('amber').size}</i>`;

  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}', NOISE = 'float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}';
  const make = (c, fs, opt, names, imgs, ready) => { // 그래픽 준비. 안 되는 기기에서는 null 을 돌려주고 사진 그대로 보임
    const gl = calm ? null : c.getContext('webgl', { antialias: false, powerPreference: 'low-power', ...opt }); if (!gl) return null;
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
    const U = {}, o = { gl, U, ok: false }; for (const n of names) U[n] = gl.getUniformLocation(pr, n);
    Promise.all(imgs.map(i => i.decode())).then(() => { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!opt.alpha); imgs.forEach((im, k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); const f = opt.alpha ? gl.RGBA : gl.RGB; gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, im); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.uniform1i(U['i' + k], k); }); o.ok = true; ready?.(); }).catch(() => {});
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); o.ok = false; c.style.visibility = 'hidden'; });
    return o;
  };
  /* 창가의 빛: 낮 사진에서 저녁 사진으로, 볕이 먼저 닿는 쪽부터 물듦. 바람에 커튼이 흔들리듯 빛이 일렁임 */
  const L = make(cv, `precision highp float;uniform sampler2D i0,i1;uniform vec2 res;uniform vec3 cam;uniform float t,dusk,amp;${NOISE}
vec2 fold(vec2 u){float x=u.x<0.?-u.x*.85:u.x>1.?1.-(u.x-1.)*.7:u.x;float y=u.y<0.?-u.y*.6:u.y>1.?1.-(u.y-1.)*.2:u.y;return vec2(x,y);}
void main(){vec2 p=cam.xy+vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/cam.z,u=p/vec2(2540.,1530.);
float wall=1.-smoothstep(1040.,1130.,p.y);vec2 o=vec2(sin(t*.5+p.y*.0024)+.6*sin(t*.83+p.y*.005),.5*sin(t*.41+p.x*.002))*6.*wall*amp;
vec2 f=fold(u+o/vec2(2540.,1530.));vec3 a=texture2D(i0,f).rgb,b=texture2D(i1,f).rgb;
float lit=smoothstep(.72,.90,dot(a,vec3(.33)));float n=ns(p*.0042+vec2(t*.16,t*.07))*.65+ns(p*.011-vec2(t*.1,0.))*.35;
float k=smoothstep(0.,1.,clamp(dusk*1.9-(u.x*.55+.35-lit*.35),0.,1.));vec3 c=mix(a,b,k);
c*=1.+(n-.5)*mix(.05,.20,lit)*amp;                                  // 나뭇잎 그림자가 어른거림
c+=vec3(1.,.55,.2)*.10*k*(1.-k)*4.*lit;                             // 바뀌는 순간 붉게 달아오름
c*=1.-dusk*.42*smoothstep(1450.,2700.,p.x);                         // 저녁에는 오른쪽이 어두워져 글이 잘 보임
gl_FragColor=vec4(c,1.);}`, { alpha: false }, ['i0', 'i1', 'res', 'cam', 't', 'dusk', 'amp'], [day, eve], () => cv.style.visibility = 'visible');
  /* 향: 분사구에서 뿜어져 나와 흐르다가 옅어짐. 빛 속의 먼지도 함께 */
  const puff = new Image(); puff.src = 'images/mist.webp';
  const V = make(mv, `precision highp float;uniform sampler2D i0;uniform vec2 res,noz;uniform vec3 cam;uniform float t,go,fade,dusk;${NOISE}
vec4 layer(vec2 r,float g,float w){vec2 u=r/vec2(1750.,1046.)/g;float x=clamp(u.x,0.,1.);
u+=(vec2(ns(r*.0035+vec2(-t*.22,w)),ns(r*.0035+vec2(w,-t*.18)))-.5)*(.05+.10*go)*x;u.y+=.5;
float front=smoothstep(go*1.5,go*1.5-.45,u.x),rear=smoothstep(fade*1.3-.35,fade*1.3+.25,u.x+.02);
vec2 e=step(0.,u)*step(u,vec2(1.));return texture2D(i0,u)*e.x*e.y*front*rear;}
void main(){vec2 p=cam.xy+vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/cam.z,r=p-noz;vec4 c=vec4(0.);
if(go>0.&&fade<1.){float g=.34+.66*go*(2.-go)+fade*.25;r.y+=fade*70.;c=layer(r,g,3.);vec4 d=layer(vec2(r.x,-r.y*1.15),g*.82,9.);c+=d*(1.-c.a)*.7;c*=(1.-fade);}
c.rgb=c.rgb*mix(vec3(1.),vec3(1.,.83,.56),dusk);
vec2 q=(p+vec2(t*7.,-t*11.))/150.,id=floor(q);float h=hs(id);vec2 m=fract(q)-.5-(vec2(hs(id+3.),hs(id+7.))-.5)*.6;
float s=smoothstep(.05*h+.012,0.,length(m))*step(.62,h)*(.35+.35*sin(t*.7+h*40.))*(.35+.65*dusk);s*=smoothstep(2100.,1500.,p.x)*(1.-smoothstep(1000.,1150.,p.y));
c+=vec4(1.,.9,.72,1.)*s*(1.-c.a);gl_FragColor=c;}`, { alpha: true, premultipliedAlpha: true }, ['i0', 'res', 'noz', 'cam', 't', 'go', 'fade', 'dusk'], [puff], () => mv.style.visibility = 'visible');
  if (!L) for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1]]) for (const e of [day, eve]) { const i = e.cloneNode(); i.removeAttribute('id'); i.dataset.eve = e === eve ? 1 : ''; i.alt = ''; i.style.transform = `translate(${x * PW}px,${y * PH}px) scale(${x ? -1 : 1},${y ? -1 : 1})`; world.append(i); } // 좌우와 위로 이어지는 벽

  let vw, vh, s, d1, d2, cur = 0, cam = [0, 0, 1];
  const size = () => { vw = pin.clientWidth; vh = pin.clientHeight; s = Math.max(vw / PW, vh / PH); if (vw > 820) s = Math.min(s, vh / 1400); /* 옆으로 넓은 화면에서도 병이 잘리지 않게 */ const r = devicePixelRatio || 1; d1 = Math.min(r, 1.5, 2000 / vw); d2 = Math.min(r, 1, 1300 / vw); cv.width = vw * d1; cv.height = vh * d1; mv.width = vw * d2; mv.height = vh * d2; };
  const span = (p, o) => clamp((p - o.from) / (o.to - o.from)), soft = k => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;
  const memo = new WeakMap(), set = (el, t, o) => { const k = t + '|' + o; if (memo.get(el) === k) return; memo.set(el, k); if (t !== null) el.style.transform = t; if (o !== null) { el.style.opacity = o; el.style.visibility = +o ? 'visible' : 'hidden'; } };
  const [c0, c1] = H.clock.map(v => v.split(':').reduce((a, b) => a * 60 + +b, 0)); let shown = '';

  function draw(p, time = performance.now() / 1000) {
    if (!vw) return; const wide = vw > 820, W = vw / s; // 화면 폭(무대 단위)
    // 카메라: 전체, 분사구 가까이, 다시 전체. x 는 병이 화면에서 놓이는 가로 자리로 정함
    const X = (r, z) => CX + (.5 - r) * W / z, my = wide ? 730 : 505, KEY = [[0, wide ? .66 : .5, my, 1], [H.lift.from - .02, wide ? .66 : .5, my, 1], [H.spray.from, wide ? .5 : .3, wide ? 520 : 335, wide ? H.zoom : 1.25], [H.spray.from + .12, wide ? .47 : .22, wide ? 520 : 335, wide ? H.zoom : 1.25], [.80, wide ? .34 : .5, wide ? 715 : 450, wide ? 1.04 : .92], [1, wide ? .33 : .5, wide ? 705 : 450, wide ? 1.08 : .94]];
    let i = 0; while (i < KEY.length - 2 && p > KEY[i + 1][0]) i++; const A = KEY[i], B = KEY[i + 1], k = soft(clamp((p - A[0]) / (B[0] - A[0])));
    const zm = mix(A[3], B[3], k), z = s * zm, x = X(mix(A[1], B[1], k), zm), y = mix(A[2], B[2], k); cam = [x - vw / 2 / z, y - vh / 2 / z, z];
    world.style.transform = stage.style.transform = `translate3d(${(-cam[0] * z).toFixed(2)}px,${(-cam[1] * z).toFixed(2)}px,0) scale(${z.toFixed(5)})`;
    // 뚜껑: 살짝 기울며 떠오르고, 그림자도 벽을 타고 함께 올라감
    const up = soft(span(p, H.lift)) * (1 - soft(span(p, H.close))), ly = -up * (SHUT + 250) * K, rot = Math.sin(up * Math.PI) * 7 + up * 9, tr = `translate3d(${(up * 26).toFixed(2)}px,${(ly + (calm ? 0 : Math.sin(time * .9) * 5 * up)).toFixed(2)}px,0) rotate(${rot.toFixed(2)}deg)`;
    const dk = soft(span(p, H.dusk)), o = dk.toFixed(3); set(cap, tr, null); set(capD, tr, o); set(bodyD, null, o); if (!L?.ok) for (const e of $$('#eve,[data-eve="1"]', world)) set(e, null, o);
    set(sb, 'translate3d(-172px,34px,0)', 1); set(sc, `translate3d(${(-172 - up * 26).toFixed(2)}px,${(34 + ly * 1.02).toFixed(2)}px,0)`, 1);
    says.forEach((el, j) => { const q = SCENES[j], a = j ? soft(clamp((p - q.at) / .06)) : 1, b = soft(clamp((p - q.end) / .05)); set(el, `translate3d(0,${((1 - a) * 40 - b * 40).toFixed(1)}px,0)`, (a * (1 - b)).toFixed(3)); });
    const m = Math.round(mix(c0, c1, clamp(p / .84)) / 5) * 5, tx = `오후 ${(m / 60 | 0) - 12}:${String(m % 60).padStart(2, '0')}`; if (tx !== shown) clock.textContent = shown = tx;
    pin.classList.toggle('eve', dk > .55); top_.classList.toggle('light', dk > .55);
    if (L?.ok) { const { gl, U } = L; gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.res, cv.width, cv.height); gl.uniform3f(U.cam, cam[0], cam[1], z * d1); gl.uniform1f(U.t, time); gl.uniform1f(U.dusk, span(p, H.dusk)); gl.uniform1f(U.amp, H.breeze); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    if (V?.ok) { const { gl, U } = V; gl.viewport(0, 0, mv.width, mv.height); gl.uniform2f(U.res, mv.width, mv.height); gl.uniform2f(U.noz, NOZ[0] + 8, NOZ[1]); gl.uniform3f(U.cam, cam[0], cam[1], z * d2); gl.uniform1f(U.t, time); gl.uniform1f(U.go, span(p, H.spray)); gl.uniform1f(U.fade, span(p, H.linger)); gl.uniform1f(U.dusk, dk); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  }
  if (calm) { size(); draw(1); addEventListener('resize', () => { size(); draw(1); }); return; }
  let last = 0, on = false; const goal = () => clamp((scrollY - hero.offsetTop) / (hero.offsetHeight - innerHeight));
  const tick = t => { if (!on) return; const dt = Math.min((t - last) / 1000 || .016, .05), g = goal(); last = t; cur += (g - cur) * (1 - Math.exp(-H.smooth * dt)); if (Math.abs(g - cur) < .0002) cur = g; draw(cur); requestAnimationFrame(tick); };
  new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v && !on) { on = true; requestAnimationFrame(tick); } else if (!v) on = false; }).observe(pin); // 화면 밖에서는 멈춤
  addEventListener('resize', () => { size(); draw(cur); });
  size(); cur = goal(); draw(cur);
  window.ROOM = { draw, stop: () => on = false }; // 미리보기 촬영용
})();
