/* 위아래 화살표 버튼: 모든 샘플이 함께 씀. 한 번 누르면 다음(이전) 구역으로 바로 이동함.
   긴 첫 화면은 장면이 빨리 감기처럼 지나감. 샘플을 따로 옮길 때는 이 파일도 같이 복사 */
(() => {
  const SPEED = { min: 0.8, max: 1.9 };   // 이동에 걸리는 시간(초). 가까우면 min, 멀면 max
  const PICK = document.currentScript.dataset.stops || 'section, footer, .goods > article'; // 멈추는 자리
  const css = document.createElement('style');
  css.textContent = `#updown{position:fixed;z-index:19;right:calc(16px + env(safe-area-inset-right));bottom:calc(var(--updown,18px) + env(safe-area-inset-bottom));display:grid;width:48px;border-radius:3px;overflow:hidden;background:#fffffff0;color:#1d1a18;box-shadow:0 0 0 1px #0000001a,0 8px 24px #00000026}
#updown button{display:grid;place-items:center;width:48px;height:48px;margin:0;padding:0;border:0;border-radius:0;background:none;color:inherit;cursor:pointer;transition:background .3s,color .3s}#updown button+button{border-top:1px solid #0000001a}
#updown svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;transition:opacity .3s}#updown [aria-disabled=true]{cursor:default}#updown [aria-disabled=true] svg{opacity:.25}
#updown button:focus-visible{outline:2px solid currentColor;outline-offset:-5px}@media(hover:hover){#updown button:not([aria-disabled=true]):hover{background:#1d1a18;color:#fff}}
@media(max-width:820px){#updown{right:calc(10px + env(safe-area-inset-right));bottom:calc(var(--updown,12px) + env(safe-area-inset-bottom));width:44px}#updown button{width:44px;height:44px}footer small,#come small{padding-right:46px}}@media print{#updown{display:none}}`;
  document.head.append(css);
  const box = document.createElement('div'); box.id = 'updown'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', '화면 이동');
  box.innerHTML = '<button type="button" aria-label="이전 화면으로"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 17V3.5M4 9.5l6-6 6 6"/></svg></button><button type="button" aria-label="다음 화면으로"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v13.5M4 10.5l6 6 6-6"/></svg></button>';
  document.body.append(box);
  const [up, down] = box.children, end = () => document.documentElement.scrollHeight - innerHeight;
  // 화면이 고정된 채 장면이 바뀌는 구역은 통째로 건너뛰고, 그냥 긴 구역은 한 화면씩 끊어서 멈춤
  const pinned = el => [el, ...el.querySelectorAll('*')].some(e => e.offsetHeight > innerHeight * .8 && getComputedStyle(e).position === 'sticky');
  const stops = () => {
    const H = innerHeight, max = end(), out = [0], els = [...document.querySelectorAll(PICK)].filter(e => !e.parentElement.closest('section:not(.goods),footer,dialog') && !(e.matches('.goods') && e.querySelector('article')) && e.offsetHeight > H * .3);
    for (const e of els) { const r = e.getBoundingClientRect(), t = r.top + scrollY; out.push(t); if (r.height > H * 1.4 && !pinned(e)) for (let y = H * .85; r.height - y > H * .45; y += H * .85) out.push(t + y); }
    return [...out, max].map(y => Math.round(Math.min(Math.max(y, 0), max))).sort((a, b) => a - b).filter((y, i, a) => !i || y - a[i - 1] > 4).filter((y, i, a) => !i || y === max || max - y > H * .12);
  };
  let to = null, id = 0;
  const show = () => { up.setAttribute('aria-disabled', scrollY < 4); down.setAttribute('aria-disabled', scrollY > end() - 4); };
  const stop = () => { cancelAnimationFrame(id); to = null; };
  const go = dir => {
    const y0 = scrollY, base = to ?? y0, list = stops(), next = dir > 0 ? list.find(y => y > base + 12) : list.reverse().find(y => y < base - 12);
    if (next === undefined) return; stop(); to = next;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { scrollTo({ top: next, behavior: 'instant' }); to = null; return; }
    const far = Math.abs(next - y0) / innerHeight, ms = Math.min(SPEED.max, SPEED.min + (far > 1 ? (far - 1) * .28 : 0)) * 1000, t0 = performance.now();
    const step = t => { const k = Math.min(Math.max((t - t0) / ms, 0), 1), e = k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; scrollTo({ top: y0 + (next - y0) * e, behavior: 'instant' }); if (k < 1) id = requestAnimationFrame(step); else to = null; };
    id = requestAnimationFrame(step);
  };
  up.onclick = () => go(-1); down.onclick = () => go(1);
  for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, ev => (e !== 'wheel' && box.contains(ev.target)) || stop(), { passive: true }); // 직접 움직이면 바로 멈춤
  addEventListener('scroll', show, { passive: true }); addEventListener('resize', show); addEventListener('load', show); show();
})();
