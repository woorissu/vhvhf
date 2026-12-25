/* 첫 화면: 스크롤 위치(0~1)에 맞춰 방을 완성해 가는 장면. 값은 motion.js 의 room */
(() => {
  const R = M.room, hero = $('#hero'), pin = $('.pin'), room = $('#room'), shade = $('#shade'), tally = $('#tally'), sw = $('#switch');
  // 글
  pin.insertAdjacentHTML('beforeend', SCENES.map(s => `<div class="say ${s.tone}${s.side ? ' side' : ''}">${s.h ? `<h1>${s.t.split('<br>').map(l => `<span><b>${l}</b></span>`).join('')}</h1>` : `<h2>${s.t}</h2>`}<p>${s.d}</p></div>`).join(''));
  const says = $$('.say', pin), RATIO = 2400 / 1430;
  let vw, vh, w, h;
  const size = () => { vw = pin.clientWidth; vh = pin.clientHeight; w = Math.max(vw, vh * RATIO); h = w / RATIO; pin.style.setProperty('--w', w + 'px'); pin.style.setProperty('--h', h + 'px'); const pan = w > vw * 1.5; pin.classList.toggle('pan', pan); pin.style.setProperty('--x', pan ? '' : (vw - w) * .9 + 'px'); };
  if (calm) { size(); room.style.transform = `translate(${(vw - w) * .5}px,${(vh - h) * .5}px)`; addEventListener('resize', size); return; }

  const top_ = $('#top'), span = (p, o) => clamp((p - o.from) / (o.to - o.from));
  const ease = k => 1 - (1 - k) ** 3, soft = k => k * k * (3 - 2 * k);
  const pick = n => $(`[data-n="${n}"]`), wall = $('#wall'), floor = $('#floor'), day = $('.day'), dusk = $('.dusk'), night = $('.night');
  const parts = R.pieces.map(o => ({ ...o, el: pick(o.name), sh: pick('s-' + o.name) }));
  const memo = new WeakMap(), set = (el, t, o) => { const k = t + '|' + o; if (memo.get(el) === k) return; memo.set(el, k); if (t !== null) el.style.transform = t; if (o !== null) { el.style.opacity = o; el.style.visibility = +o ? 'visible' : 'hidden'; } }; // 안 보이는 층은 그리지 않음
  // 창은 오른쪽으로, 안의 사진은 같은 만큼 왼쪽으로
  const wipe = (el, k) => { const x = -118 * (1 - k); set(el, `translate3d(${(x / 1.18).toFixed(3)}%,0,0)`, null); set(el.firstChild, `translate3d(${(-x).toFixed(3)}%,0,0)`, null); };
  let lampOn = true;
  const look = p => { const a = R.phone; let i = 1; while (i < a.length - 1 && p > a[i][0]) i++; const k = soft(clamp((p - a[i - 1][0]) / (a[i][0] - a[i - 1][0]))); return a[i - 1][1] + (a[i][1] - a[i - 1][1]) * k; };

  function draw(p) {
    const z = 1 + R.zoom * p, W = w * z, H = h * z, fx = W > vw * 1.5 ? look(p) : .9;
    room.style.transform = `translate3d(${clamp(vw / 2 - W * fx, vw - W, 0).toFixed(2)}px,${((vh - H) * .58).toFixed(2)}px,0) scale(${z.toFixed(4)})`;
    wipe(wall, soft(span(p, R.wall))); wipe(floor, soft(span(p, R.floor)));
    for (const o of parts) {
      const k = span(p, o), e = ease(k);
      set(o.el, `translate3d(${(o.x * (1 - e) / 100 * w).toFixed(2)}px,${(o.y * (1 - e) / 100 * h).toFixed(2)}px,0)`, clamp(k * 2.4).toFixed(3));
      o.sh && set(o.sh, null, soft(clamp((k - .55) / .45)).toFixed(3)); // 바닥에 닿을 때쯤 그림자가 생김
    }
    const end = R.pieces.at(-1).to;
    set(day, null, clamp((p - end) / .02).toFixed(3));
    const full = p >= end + .02; [wall, floor, ...parts.flatMap(o => [o.el, o.sh])].forEach(e => e && (e.style.display = full ? 'none' : '')); // 완성 사진이 덮으면 아래층은 쉼
    set(dusk, null, soft(span(p, R.dusk)).toFixed(3));
    const lit = p > R.light.from;
    set(night, null, lampOn ? soft(span(p, R.light)).toFixed(3) : 0);
    set(shade, null, Math.max(1 - span(p, { from: .08, to: .2 }), .55 * span(p, R.dusk)).toFixed(3));
    says.forEach((s, i) => {
      const c = SCENES[i], a = i ? clamp((p - c.at) / .035) : 1, b = clamp((p - c.end) / .035), o = a * (1 - b);
      set(s, `translate3d(0,${((1 - soft(a)) * 40 - soft(b) * 40).toFixed(1)}px,0)`, o.toFixed(3)); s.style.visibility = o > .01 ? 'visible' : 'hidden';
    });
    const n = Math.round(1 + (R.days - 1) * clamp((p - .06) / (end - .06))), done = p > R.dusk.from + .02;
    const text = done ? '|저녁 7시|입주 첫날' : `공사|${n}|일째`;
    if (tally.dataset.t !== text) { tally.dataset.t = text; const [x, y, q] = text.split('|'); tally.innerHTML = done ? `<span>${q}</span><b>${y}</b>` : `<span>${x}</span><b>${y}</b><span>${q}</span>`; }
    sw.classList.toggle('on', p > R.light.to);
    top_.classList.toggle('lit', p < .19 || p > R.dusk.from + .03);
  }
  sw.onclick = () => { lampOn = !lampOn; sw.setAttribute('aria-pressed', lampOn); sw.lastChild.textContent = lampOn ? '불 끄기' : '불 켜기'; night.style.transition = 'opacity .35s'; draw(cur); setTimeout(() => night.style.transition = '', 400); };

  let cur = 0, id = 0, last = 0;
  const goal = () => clamp((scrollY - hero.offsetTop) / (hero.offsetHeight - innerHeight));
  const tick = t => { const dt = Math.min((t - last) / 1000 || .016, .05), g = goal(); last = t; cur += (g - cur) * (1 - Math.exp(-R.smooth * dt)); if (Math.abs(g - cur) < .0002) cur = g; draw(cur); id = cur === g ? 0 : requestAnimationFrame(tick); };
  const wake = () => { if (!id && scrollY < hero.offsetHeight + innerHeight) { last = 0; id = requestAnimationFrame(tick); } };
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', () => { size(); draw(cur); });
  size(); cur = goal(); draw(cur);
  window.ROOM = { draw }; // 미리보기 촬영용
})();
