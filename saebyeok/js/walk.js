/* 법률서비스 과정: 스크롤하면 변호사가 걸어가며 여섯 단계를 지남 */
(() => {
  const box = $('#steps'), stage = $('.stage'), list = $('.plain'), S = M.steps;
  list.innerHTML = STEPS.map((s, i) => `<li class="step"><b>${i + 1}단계</b><h3>${s.t}</h3><p>${s.d}</p></li>`).join('');
  const cards = $$('.step', list), far = $('.far'), fog = $('.fog'), near = $('.near'), man = $('.man'), cells = $('.man img'), meter = $('.meter'), label = $('.meter span');
  const STRIDE = .2128;                       // 두 걸음에 나아가는 거리 (무대 높이 비율, 그림에서 잰 값)
  let vw, vh, H, W, gap, cw, first, total, pos = null, step = 0, face = 1, seen = false, raf = 0, last = 0, now = -1, film = false;
  function fit() {
    const live = !calm && innerHeight > 520; box.classList.toggle('live', live);
    if (!live) { box.style.height = ''; return; }
    vw = stage.clientWidth; box.style.height = (100 + S.scrollPerStep * 100 * STEPS.length) + 'vh'; vh = stage.clientHeight;
    const tall = vw < vh * .9; H = tall ? vh * .8 : Math.min(vh * .98, vw * 9 / 16 * 1.05); W = H * 16 / 9;
    cw = Math.min(vw * .8, 400); gap = tall ? vw * .9 : Math.max(cw + 60, vw * .42);
    const mh = H * .392, mw = mh * 5 / 9, base = vh - H, mx = tall ? vw * .5 : vw * .36;
    man.style.cssText = `width:${mw}px;height:${mh}px;top:${base + H * .5195}px;left:${mx - mw * .475}px`;
    near.style.cssText = `top:${base + H * .7052}px;height:${W * 460 / 2720}px;width:${vw + W}px;--tw:${W}px`;
    const room = S.citySpeed * gap * STEPS.length + 40; far.style.cssText = `width:${Math.max(W, vw + room)}px;top:auto;bottom:${H * .285}px`;
    fog.style.top = base + H * (tall ? .6 : .57) + 'px';
    const headH = $('.steps-head').offsetHeight, face_ = base + H * .53, h = Math.max(...cards.map(c => c.offsetHeight));
    list.style.setProperty('--cw', cw + 'px');
    const hh = Math.max(...cards.map(c => c.offsetHeight));
    list.style.setProperty('--ct', Math.max(headH + 16, Math.min(face_ - hh - 26, headH + (face_ - headH - hh) * .55)) + 'px');
    first = mx - cw * .5; total = gap * (STEPS.length - 1); cards.forEach((c, i) => c.style.left = first + i * gap + 'px');
  }
  function draw(dt, t) {
    if (!box.classList.contains('live')) return;
    const r = box.getBoundingClientRect(), p = clamp(-r.top / (box.offsetHeight - vh)), aim = (p * 1.16 - .08) * total;
    if (pos === null) pos = aim;
    const old = pos; pos += (aim - pos) * (1 - Math.exp(-dt * S.smooth)); const d = pos - old;
    if (Math.abs(d) > .25) face = d > 0 ? 1 : -1;               // 거꾸로 올리면 돌아서서 걸음
    step += Math.abs(d) / (STRIDE * H);
    const c = Math.floor(step * 24) % 24;
    cells.style.transform = `translate(${-(c % 6) * 100 / 6}%,${-Math.floor(c / 6) * 25}%)`; man.style.transform = `scaleX(${face})`;
    list.style.transform = `translate3d(${-pos}px,0,0)`;
    near.style.transform = `translate3d(${-(((pos % W) + W) % W)}px,0,0)`;
    far.style.transform = `translate3d(${-(pos + total * .08) * S.citySpeed}px,0,0)`;
    fog.style.transform = `translate3d(${Math.sin(t * 6.283 / M.mist[1].seconds) * vw * M.mist[1].drift}px,0,0)`;
    const n = clamp(Math.round(pos / gap), 0, STEPS.length - 1);
    if (n !== now) { now = n; cards.forEach((e, i) => e.classList.toggle('now', i === n)); label.textContent = `${n + 1} / ${STEPS.length}`; }
    meter.style.setProperty('--p', clamp(pos / total).toFixed(3));
  }
  const loop = t => { raf = 0; if (!seen || document.hidden || film) return; draw(Math.min(.05, (t - last) / 1000), t / 1000); last = t; raf = requestAnimationFrame(loop); };
  const go = () => { if (!raf && seen && !document.hidden && !film) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  fit(); draw(0, 0); document.fonts?.ready.then(() => { fit(); draw(0, 0); });
  addEventListener('resize', () => { fit(); pos = null; draw(0, 0); }); document.addEventListener('visibilitychange', go);
  new IntersectionObserver(e => { seen = e[0].isIntersecting; go(); }).observe(box);
})();
