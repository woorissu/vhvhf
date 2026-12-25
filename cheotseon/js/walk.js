/* 첫 화면: 스크롤 위치(0~1)에 맞춰 모델이 런웨이를 걸어 나오는 장면. 값은 motion.js 의 walk */
(() => {
  const W = M.walk, hero = $('#hero'), pin = $('#pin'), place = $('#place'), night = $('#night'), shadow = $('#shadow'), girl = $('#girl'), ctx = girl.getContext('2d');
  const crowdL = $('.crowd.l'), crowdR = $('.crowd.r'), top_ = $('#top');
  // 배경 사진(2400×1520) 속 원근: 소실점 위치와, 거리 1m 일 때 발이 소실점보다 내려오는 길이
  const PW = 2400, PH = 1520, VX = 1201, VY = 753, DROP = 2655, TALL = 1.37;
  const CW = 316, CH = 960, COLS = 6, FRAMES = 24, STEP = 6; // 걷는 그림 한 칸 크기, 한 걸음 = 6칸
  const FOOT = .982;                                          // 칸 안에서 발이 닿는 높이

  // 글: 큰 제목은 모델 뒤, 설명과 버튼은 모델 앞
  $('#words').outerHTML = SCENES.map(s => `<div class="say${s.night ? ' night' : ''}${s.cta ? ' bye' : ''}">${s.h ? `<h1><span><b>${s.l}</b></span> <span><b>${s.r}</b></span></h1>` : `<h2><span>${s.l}</span> <span>${s.r}</span></h2>`}</div>`).join('');
  pin.insertAdjacentHTML('beforeend', SCENES.map(s => `<div class="tell${s.night ? ' night' : ''}${s.h ? ' first' : ''}">${s.d ? `<p>${s.d}</p>` : ''}${s.cta ? `<a class="btn" href="#contact">${s.cta}</a>` : ''}</div>`).join('')
    + [[9, 58, 0], [17, 72, 1.3], [84, 62, 2.1], [92, 74, 2.9]].map(([x, y, n]) => `<i class="pop" style="left:${x}%;top:${y}%;--n:${n}"></i>`).join(''));
  const says = $$('.say', pin), tells = $$('.tell', pin);

  let vw, vh, s, ox, oy;
  const size = () => { vw = pin.clientWidth; vh = pin.clientHeight; s = Math.max(vw / PW, vh / PH); ox = vw / 2 - VX * s; oy = (vh - PH * s) * .5; pin.style.setProperty('--w', PW * s + 'px'); pin.style.setProperty('--h', PH * s + 'px'); };

  const load = src => { const i = new Image(); i.src = `images/${src}.webp`; i.decode?.().then(() => { i.ok = 1; last_ = ''; draw(cur); }, () => {}); return i; };
  let last_ = '', cur = 0;
  const day = calm ? null : load('walk'), show = calm ? null : load('show'), end = load('last');

  // 한 칸 그리기: k 는 위에서부터 쇼 의상으로 바뀐 비율
  const cell = (img, f, y0, y1) => { if (!img?.ok || y1 <= y0) return; ctx.drawImage(img, f % COLS * CW, (f / COLS | 0) * CH + y0 * CH, CW, (y1 - y0) * CH, 0, y0 * 1410, 464, (y1 - y0) * 1410); };
  function figure(f, k, still) {
    const key = still && end.ok ? 'end' : `${f}|${k.toFixed(3)}`; if (key === last_) return; last_ = key;
    ctx.clearRect(0, 0, 464, 1410);
    if (key === 'end') return ctx.drawImage(end, 0, 0);
    cell(day, f, k, 1); cell(show, f, 0, k);
    if (k > 0 && k < 1) { // 옷이 바뀌는 경계의 빛. 몸 위에만 묻어남
      ctx.globalCompositeOperation = 'source-atop'; const y = k * 1410, g = ctx.createLinearGradient(0, y - 90, 0, y + 60);
      g.addColorStop(0, '#fff0'); g.addColorStop(.6, '#ffffffeb'); g.addColorStop(1, '#fff0'); ctx.fillStyle = g; ctx.fillRect(0, y - 90, 464, 150); ctx.globalCompositeOperation = 'source-over';
    }
  }
  const span = (p, o) => clamp((p - o.from) / (o.to - o.from)), soft = k => k * k * (3 - 2 * k), ease = k => 1 - (1 - k) ** 3;
  const memo = new WeakMap(), set = (el, t, o) => { const k = t + '|' + o; if (memo.get(el) === k) return; memo.set(el, k); if (t !== null) el.style.transform = t; if (o !== null) { el.style.opacity = o; el.style.visibility = +o ? 'visible' : 'hidden'; } };

  function draw(p) {
    if (!vw) return;
    const t = clamp(p / .97), near = vw < vh ? W.nearPhone : W.near, geo = W.far * (near / W.far) ** t, D = geo * .62 + (W.far + (near - W.far) * t) * .38; // 멀 때 빠르게, 가까울수록 천천히 커짐
    const walked = (W.far - D) / (W.far - near) * W.steps * STEP, f = Math.round(walked) % FRAMES;
    const zoom = 1 + W.sway * p * 3, foot = DROP / D, tall = foot * TALL * s * zoom, bob = Math.abs(Math.sin(walked / STEP * Math.PI)) * W.bob * tall;
    const x = ox + VX * s, y = oy + (VY + (PH / 2 - VY) * (1 - zoom)) * s + foot * s * zoom - bob, h = tall / .974, w = h * 464 / 1410;
    place.style.transform = `translate3d(${ox.toFixed(1)}px,${oy.toFixed(1)}px,0) scale(${zoom.toFixed(4)})`;
    girl.style.transform = `translate3d(${(x - w * .5).toFixed(2)}px,${(y - h * FOOT).toFixed(2)}px,0) scale(${(h / 1410).toFixed(4)})`;
    shadow.style.transform = `translate3d(${x.toFixed(1)}px,${(y + bob - h * .013).toFixed(1)}px,0) scale(${(w / 190).toFixed(3)},${(w / 260).toFixed(3)})`;
    figure(f, soft(span(p, W.dress)), calm || walked > W.steps * STEP - .3);
    set(night, null, soft(span(p, W.lights)).toFixed(3));
    const c = ease(span(p, W.crowd)), far = clamp((p - W.crowd.to) / (1 - W.crowd.to));
    set(crowdL, `translate3d(${(-60 * (1 - c) - 5 * far).toFixed(2)}%,${(12 * (1 - c)).toFixed(2)}%,0)`, c.toFixed(3)); set(crowdR, `translate3d(${(60 * (1 - c) + 5 * far).toFixed(2)}%,${(12 * (1 - c)).toFixed(2)}%,0)`, c.toFixed(3));
    pin.classList.toggle('flash', !calm && p > W.flash.from);
    says.forEach((el, i) => {
      const q = SCENES[i], a = i ? soft(clamp((p - q.at) / .045)) : 1, b = soft(clamp((p - q.end) / .04)), o = (a * (1 - b)).toFixed(3);
      set(el, null, o); set(tells[i], null, o);
      if (+o) { const [L, R] = $$('span', el), m = ((1 - a) * -7 - b * 7).toFixed(2); L.style.transform = `translate3d(${m}vw,0,0)`; R.style.transform = `translate3d(${-m}vw,0,0)`; } // 양쪽에서 들어오고 양쪽으로 나감
    });
    top_.classList.toggle('lit', p > (W.lights.from + W.lights.to) / 2);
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
  window.ROOM = { draw }; // 미리보기 촬영용
})();
