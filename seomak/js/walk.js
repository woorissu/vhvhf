/* 첫 화면: 스크롤 위치(0~1)에 맞춰 드레스를 갈아입으며 걸어 나오는 장면. 값은 motion.js 의 walk */
(() => {
  const W = M.walk, hero = $('#hero'), pin = $('#pin'), world = $('#world'), light = $('#light'), wash = $('#wash');
  const girl = $('#girl'), ctx = girl.getContext('2d'), mirror = $('#mirror'), mtx = mirror.getContext('2d'), silk = $('#silk'), shadow = $('#shadow');
  const crowdL = $('.crowd.l'), crowdR = $('.crowd.r');
  // 무대 사진(2416×1530) 속 원근: 소실점, 무대 앞 끝의 높이, 키와 거리의 비율
  const PW = 2416, PH = 1530, VX = 1211, VY = 791, EDGE = 1350, TALL = 1.345, FAR = 4.3;
  const CW = 760, CH = 897, N = 12, HX = .508, SW = 1230, SH = 1452; // 걷는 그림 한 칸, 한 걸음 = 11칸을 오감
  const LOOKS = ['black', 'red', 'gold'];

  pin.insertAdjacentHTML('beforeend', SCENES.map(s => `<div class="say ${s.h ? 'first' : s.side}">${s.h ? `<h1>${[...s.t].map((c, i) => c === ' ' ? ' ' : `<span><b style="--k:${i}">${c}</b></span>`).join('')}</h1>` : `<h2>${s.t}</h2>`}${s.d ? `<p>${s.d}</p>` : ''}${s.cta ? `<div class="go"><a class="oval" href="#contact">${s.cta}</a><a class="more" href="classes.html">커리큘럼 보기</a></div>` : ''}</div>`).join('')
    + [[8, 64, 0], [18, 78, 1.2], [83, 68, 2], [93, 80, 2.8]].map(([x, y, n]) => `<i class="pop" style="left:${x}%;top:${y}%;--n:${n}"></i>`).join(''));
  const says = $$('.say', pin);

  let vw, vh, s, cur = 0, last_ = '';
  const size = () => { vw = pin.clientWidth; vh = pin.clientHeight; s = Math.max(vw / PW, vh / PH); };
  const load = src => { const i = new Image(); i.src = `images/${src}.webp`; i.decode?.().then(() => { i.ok = 1; last_ = ''; draw(cur); }, () => {}); return i; };
  const sheets = calm ? [] : LOOKS.map(n => load('walk-' + n)), end = load('last');

  function figure(look, f, still) {
    const key = still && end.ok ? 'end' : look + '|' + f; if (key === last_) return;
    const img = key === 'end' ? end : sheets[look]; if (!img?.ok) return; last_ = key;
    ctx.clearRect(0, 0, SW, SH);
    key === 'end' ? ctx.drawImage(end, 0, 0) : ctx.drawImage(img, f % 4 * CW, (f / 4 | 0) * CH, CW, CH, 0, 0, SW, SH);
    mtx.clearRect(0, 0, 380, 449); mtx.drawImage(girl, 0, 0, 380, 449);
  }
  const span = (p, o) => clamp((p - o.from) / (o.to - o.from)), soft = k => k * k * (3 - 2 * k), ease = k => 1 - (1 - k) ** 3, mix = (a, b, k) => a + (b - a) * k;
  const memo = new WeakMap(), set = (el, t, o) => { const k = t + '|' + o; if (memo.get(el) === k) return; memo.set(el, k); if (t !== null) el.style.transform = t; if (o !== null) { el.style.opacity = o; el.style.visibility = +o ? 'visible' : 'hidden'; } };

  function draw(p) {
    if (!vw) return;
    const t = clamp((p - W.start) / (W.stop - W.start)), D = mix(FAR * (1 / FAR) ** t, mix(FAR, 1, t), .45); // 멀 때 빠르게, 가까울수록 천천히
    const walked = (FAR - D) / (FAR - 1) * W.steps * (N - 1), beat = Math.round(walked) % (2 * (N - 1)), f = beat < N ? beat : 2 * (N - 1) - beat;
    const foot = VY + (EDGE - VY) / D, tall = (foot - VY) * TALL, bob = Math.abs(Math.sin(walked / (N - 1) * Math.PI)) * tall * .006;
    // 카메라: 처음에는 무대 전체, 갈수록 모델에게 다가감
    const zt = soft(clamp((p - .08) / .86)), Z = vw < vh ? W.zoomPhone : W.zoom, z = s * mix(1, Z, zt);
    const fy = mix(PH / 2, foot - tall * .56, zt), ty = mix(vh / 2, vh * .53, zt);
    const x = clamp(vw / 2 - VX * z, vw - PW * z, 0), y = clamp(ty - fy * z, vh - PH * z, 0);
    world.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${z.toFixed(5)})`;
    const h = tall / .985, k = h / SH, w = SW * k, gx = VX - w * HX;
    girl.style.transform = `translate3d(${gx.toFixed(2)}px,${(foot - bob - h * .992).toFixed(2)}px,0) scale(${k.toFixed(5)})`;
    mirror.style.transform = `translate3d(${gx.toFixed(2)}px,${(foot + h * .985).toFixed(2)}px,0) scale(${(w / 380).toFixed(5)},${(-h / 449).toFixed(5)})`;
    shadow.style.transform = `translate3d(${VX}px,${(foot - h * .012).toFixed(1)}px,0) scale(${(w / 420).toFixed(3)},${(w / 700).toFixed(3)})`;
    const my = y + (foot - tall * .47) * z - vh / 2; // 실크는 모델이 있는 높이를 덮음
    const look = p < W.change[0] ? 0 : p < W.change[1] ? 1 : 2; figure(calm ? 2 : look, f, calm || t >= 1);
    // 실크: 바뀌는 순간 커튼처럼 아래에서 위로 덮고 지나감
    let on = 0; W.change.forEach((c, i) => { const q = (p - c) / W.silk; if (Math.abs(q) < 1) { on = 1; const d = i ? -1 : 1; set(silk, `translate3d(${(-d * q * 22).toFixed(2)}vw,${(my - q * (vh * .5 + Math.max(vw * 1.9, vh * 2.4) * .32)).toFixed(1)}px,0) rotate(${(d * (-12 + q * 7)).toFixed(2)}deg) scale(${d},1)`, 1); } });
    if (!on) set(silk, null, 0);
    set(wash, null, (soft(clamp((p - W.change[0] + .01) / .02)) * (1 - soft(clamp((p - W.change[1] + .01) / .02)))).toFixed(3));
    set(light, null, soft(clamp((p - W.change[1] + .03) / .05)).toFixed(3));
    const c = ease(span(p, W.crowd));
    set(crowdL, `translate3d(${(-60 * (1 - c)).toFixed(2)}%,${(10 * (1 - c)).toFixed(2)}%,0)`, c.toFixed(3)); set(crowdR, `translate3d(${(60 * (1 - c)).toFixed(2)}%,${(10 * (1 - c)).toFixed(2)}%,0)`, c.toFixed(3));
    pin.classList.toggle('flash', !calm && p > W.flash.from);
    says.forEach((el, i) => { const q = SCENES[i], a = i ? soft(clamp((p - q.at) / .05)) : 1, b = soft(clamp((p - q.end) / .04)); set(el, `translate3d(0,${((1 - a) * 46 - b * 46).toFixed(1)}px,0)`, (a * (1 - b)).toFixed(3)); });
  }

  if (calm) { size(); cur = 1; draw(1); addEventListener('resize', () => { size(); draw(1); }); return; }
  let id = 0, last = 0;
  const goal = () => clamp((scrollY - hero.offsetTop) / (hero.offsetHeight - innerHeight));
  const tick = t => { const dt = Math.min((t - last) / 1000 || .016, .05), g = goal(); last = t; cur += (g - cur) * (1 - Math.exp(-W.smooth * dt)); if (Math.abs(g - cur) < .0002) cur = g; draw(cur); id = cur === g ? 0 : requestAnimationFrame(tick); };
  const wake = () => { if (!id && scrollY < hero.offsetHeight + innerHeight) { last = 0; id = requestAnimationFrame(tick); } };
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', () => { size(); draw(cur); });
  new IntersectionObserver(e => !e[0].isIntersecting && pin.classList.remove('flash')).observe(pin); // 화면 밖에서는 플래시를 멈춤
  size(); cur = goal(); draw(cur);
  if (cur < .05) $('#veil').classList.add('go'); // 처음 열릴 때 실크가 걷힘
  window.ROOM = { draw }; // 미리보기 촬영용
})();
