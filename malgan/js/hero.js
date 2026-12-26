/* 첫 화면: 폴라로이드 네 장이 겹쳐 있고, 몇 초마다 플래시와 함께 맨 위 사진이 바뀜 (눈, 코, 윤곽, 피부).
   스크롤과 상관없이 혼자 움직이고, 아래 버튼을 누르면 그 사진으로 바로 바뀜. 화면 밖에서는 멈춤 */
(() => {
  const H = MOTION.hero, box = $('#hero'), pin = $('.pin', box), cv = $('#stage'), c = cv.getContext('2d', { alpha: false }), tabs = $$('.cuts [data-cut]', box), info = $('.cutinfo', box), stop = $('.stop', box);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), step = (a, b, v) => ease(clamp((v - a) / (b - a))), mix = (a, b, t) => a + (b - a) * t;

  /* 카드: src 사진, tone 배경색, view [크기, 사진의 어느 점을(가로, 세로), 카드의 어디에(가로, 세로)], back 화면 배경색 */
  const CARDS = [
    { src: 'cut-main.webp', tone: ['#8fb0ff', '#cdbdff'], view: [1.6, .44, .40, .46, .475], back: ['#ffe6ee', '#dfe0ff'] },
    { src: 'cut-side.webp', tone: ['#ffad7d', '#ffd9bd'], view: [1.68, .45, .37, .47, .46], back: ['#fff1e4', '#ffdcc9'] },
    { src: 'cut-laugh.webp', tone: ['#ff8fb2', '#ffc6d6'], view: [1.6, .46, .38, .47, .465], back: ['#ffecf2', '#ffd2df'] },
    { src: 'cut-wink.webp', tone: ['#7fd6b4', '#c8f0df'], view: [1.6, .44, .39, .47, .47], back: ['#ebfaf2', '#c9ecdc'] }
  ];
  /* 카드가 놓이는 자리: 순서대로 [치워진 사진, 맨 위, 둘째, 셋째, 넷째]. [가로, 세로(카드 높이 비율), 기울기, 보이는 정도] */
  const PILE = [[.62, -.34, .34, 0], [0, 0, -.045, 1], [.055, .015, .055, 1], [-.03, .03, -.105, 1], [0, .02, 0, 0]];
  /* 소품: [가로, 세로, 크기, 기울기]. 가로세로는 화면 비율, 크기는 화면 높이 비율 */
  const PROPS = {
    wide: { tint: [.486, .25, .24, -.30], cherry: [.925, .72, .21, .16], bow: [.930, .20, .21, .30], camera: [.480, .80, .28, -.14] },
    tall: { bow: [.91, .47, .115, .30], camera: [.12, .855, .145, -.14] }
  };
  /* 사진 위에 흰 펜으로 그리는 낙서: 카드 안의 비율 좌표 */
  const star = (x, y, r) => [[[x, y - r], [x, y + r]], [[x - r * .8, y], [x + r * .8, y]], [[x - r * .42, y - r * .42], [x + r * .42, y + r * .42]], [[x + r * .42, y - r * .42], [x - r * .42, y + r * .42]]];
  const PEN = [
    [...star(.13, .24, .045), ...star(.20, .34, .022)],
    [[[.235, .37], [.215, .44], [.195, .51], [.178, .57]], [[.150, .40], [.128, .47], [.112, .53]]],
    [[[.065, .33], [.05, .27], [.075, .225], [.108, .25], [.112, .275], [.13, .245], [.165, .24], [.172, .295], [.14, .345], [.098, .385], [.065, .33]], [[.905, .56], [.895, .525], [.91, .50], [.93, .515], [.932, .53], [.943, .512], [.965, .51], [.968, .545], [.948, .575], [.922, .60], [.905, .56]]],
    [...star(.13, .22, .05), ...star(.21, .33, .024), ...star(.905, .40, .034)]
  ];

  /* 첫 사진에서 가끔 윙크: wink.webp 를 겹칠 자리 (사진 안의 비율) */
  const EYE = [.445, .368, .600, .462], wink = t => calm || !H.wink.at ? 0 : step(H.wink.at, H.wink.at + .09, t) * (1 - step(H.wink.at + H.wink.hold, H.wink.at + H.wink.hold + .12, t));
  const img = {}, cache = {};
  const load = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => { img[n] = i; ok(); }; i.onerror = no; i.src = 'img/' + n; });
  const canvas = (w, h, f) => { const o = document.createElement('canvas'); o.width = w; o.height = h; f(o.getContext('2d'), w, h); return o; };
  // 그림자는 처음에 한 번만 흐리게 만들어 두고 계속 씀
  const shade = (w, h, blur, a, put) => { const p = blur * 2, o = canvas(w + p * 2, h + p * 2, g => { g.shadowColor = `rgba(38,30,78,${a})`; g.shadowBlur = blur; g.shadowOffsetX = 4000; g.translate(-4000, 0); put(g, p); }); o.pad = p; return o; };
  /* 배경과 빛은 픽셀로 직접 만듦. 브라우저의 어두운 화면 기능이 캔버스 그라데이션 색을 뒤집어 글자가 안 보이는 일이 있어서 createLinearGradient 를 쓰지 않음 */
  const RGB = a => [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16));
  const pixels = (w, h, f) => canvas(w, h, g => { const d = g.createImageData(w, h); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const p = f((x + .5) / w, (y + .5) / h); d.data[i] = p[0]; d.data[i + 1] = p[1]; d.data[i + 2] = p[2]; d.data[i + 3] = p[3] ?? 255; } g.putImageData(d, 0, 0); });
  const slope = (w, h, a, b, dx, dy, from = 0) => { const X = dx * dx, Y = dy * dy; return pixels(w, h, (x, y) => { const t = clamp(((x * X + y * Y) / (X + Y) - from) / (1 - from)); return a.map((v, i) => mix(v, b[i], t)); }); }; // dx, dy: 색이 흐르는 방향
  const GLOW = pixels(128, 128, (x, y) => [255, 255, 255, 255 * (1 - clamp(Math.hypot(x - .5, y - .5) * 2))]);
  const glow = (g, x, y, r, a) => { const k = g.globalAlpha; g.globalAlpha = k * a; g.drawImage(GLOW, x - r, y - r, r * 2, r * 2); g.globalAlpha = k; };

  let W, Hh, dpr, tall, AR, cur = 0, prev = -1, tt = 0, mx = 0, my = 0, tx = 0, ty = 0, on = false, auto = !calm, wait = 0, last = 0, ready = false, clock = 0; const sky = {};
  const fit = () => { W = cv.clientWidth; Hh = cv.clientHeight; tall = W / Hh < .95; AR = tall ? 1.08 : 1.16; dpr = Math.min(devicePixelRatio || 1, tall ? 2.2 : 1.75); cv.width = W * dpr | 0; cv.height = Hh * dpr | 0; for (const k in cache) if (k.startsWith('bg')) delete cache[k]; sky.key = null; if (ready) draw(0); };
  const back = i => cache['bg' + i] ||= canvas(600, Math.round(600 / AR), (g, w, h) => { g.drawImage(slope(120, 104, RGB(CARDS[i].tone[0]), RGB(CARDS[i].tone[1]), .58, 1), 0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .9; g.drawImage(img['curtain.jpg'], 0, 0, w, h); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; glow(g, w * .5, h * .4, w * .6, .4); });

  function card(i, depth) { // depth: 1 이 맨 위, 0 은 치워지는 중
    const n = clamp(Math.floor(depth), 0, 3), p = PILE[n].map((v, k) => mix(v, PILE[n + 1][k], clamp(depth - n))), A = p[3]; if (A < .01) return;
    const h = tall ? Math.min(Hh * .43, W * .82 / AR) : Math.min(Hh * .70, W * .42 / AR), w = h * AR, b = h * .042, lift = tall ? 0 : 1, x = W * (tall ? .5 : .705) + p[0] * h, y = (tall ? Hh - h * .5 - 92 : Hh * .535) + p[1] * h;
    const d = CARDS[i], im = img[d.src], v = d.view, ph = v[0] * (tall ? .95 : 1) * h, pw = ph * .75, pop = clamp(1 - Math.abs(depth - 1) * 1.8);
    c.save(); c.globalAlpha = A; c.translate(x + mx * W * .004 * lift, y + my * Hh * .004 * lift); c.rotate(p[2]);
    { const sh = cache.card, m = (w + b * 2) / 400; c.drawImage(sh, -w / 2 - b - sh.pad * m, -h / 2 - b + h * .05 - sh.pad * m, sh.width * m, h + b * 2 + sh.pad * 2 * m); c.fillStyle = '#fff'; c.fillRect(-w / 2 - b, -h / 2 - b, w + b * 2, h + b * 3); }
    c.drawImage(back(i), -w / 2, -h / 2, w, h);
    c.beginPath(); c.rect(-w / 2, -h / 2 - pop * h * .19, w, h * (1 + pop * .19)); c.clip();
    let px = -w / 2 + v[3] * w - v[1] * pw - mx * h * .012, py = -h / 2 + v[4] * h - v[2] * ph + (1 - pop) * h * .05; if (i !== 1) px = Math.max(px, w / 2 - pw); // 어깨가 잘린 쪽은 액자 끝에 붙임
    { const sh = cache[d.src], m = pw / 220; c.globalAlpha = .5 * A; c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip(); c.drawImage(sh, px - sh.pad * m + h * .035, py - sh.pad * m + h * .03, sh.width * m, sh.height * m); c.restore(); c.globalAlpha = A; }
    c.drawImage(im, px, py, pw, pw * im.height / im.width);
    if (i === cur) {
      if (!i) { const g = wink(tt); if (g > 0) { c.globalAlpha = g; c.drawImage(img['wink.webp'], px + EYE[0] * pw, py + EYE[1] * ph, (EYE[2] - EYE[0]) * pw, (EYE[3] - EYE[1]) * ph); c.globalAlpha = A; } }
      const f = calm ? 0 : H.flash * step(0, .22, tt + (prev < 0 ? 1 : 0)) * (1 - step(H.change * .55, H.change * .55 + H.develop, tt)); // 플래시: 번쩍인 뒤 사진이 서서히 또렷해짐
      if (f > .01) { c.fillStyle = `rgba(255,253,248,${f * .86})`; c.fillRect(-w / 2, -h / 2 - h * .2, w, h * 1.2); glow(c, -w * .1, -h * .05, w * .8, f); }
      const g = calm ? 1 : step(H.change + .5, H.change + 1.3, tt);
      if (g > 0) { c.strokeStyle = '#fff'; c.lineWidth = Math.max(2, h * .0062); c.lineCap = c.lineJoin = 'round'; for (const l of PEN[i]) { const p = l.map(([a, e]) => [-w / 2 + a * w, -h / 2 + e * h]), len = p.reduce((t, e, j) => t + (j ? Math.hypot(e[0] - p[j - 1][0], e[1] - p[j - 1][1]) : 0), 0) * 1.1; c.setLineDash([len * g, len * 2]); c.beginPath(); c.moveTo(...p[0]); if (p.length === 2) c.lineTo(...p[1]); else { for (let j = 1; j < p.length - 1; j++) c.quadraticCurveTo(...p[j], (p[j][0] + p[j + 1][0]) / 2, (p[j][1] + p[j + 1][1]) / 2); c.lineTo(...p.at(-1)); } c.stroke(); } c.setLineDash([]); }
    }
    c.restore();
  }

  function prop(n, k) {
    const a = PROPS[tall ? 'tall' : 'wide'][n]; if (!a) return; const [x, y, z, r] = a, im = img[`p-${n}.webp`], sh = cache[`p-${n}.webp`], m = Hh * z / Math.max(im.width, im.height), t = clock * .8 + k * 1.7, fl = calm ? 0 : H.float, dep = .010 + k * .003, kick = n === 'camera' && !calm ? Math.sin(clamp(tt / .3) * Math.PI) * .035 : 0;
    c.save(); c.translate(x * W + mx * W * dep * H.mouse, y * Hh + Math.sin(t) * Hh * .006 * fl + my * Hh * dep * H.mouse); c.rotate(r + Math.sin(t * .7 + 1) * .03 * fl - kick);
    const q = im.width / sh.base; c.globalAlpha = .5; c.drawImage(sh, (-im.width / 2 - sh.pad * q) * m + Hh * .006, (-im.height / 2 - sh.pad * q) * m + Hh * .022, sh.width * q * m, sh.height * q * m); c.globalAlpha = 1; c.drawImage(im, -im.width / 2 * m, -im.height / 2 * m, im.width * m, im.height * m);
    if (n === 'camera' && !calm && H.flash) { const f = step(0, .08, tt) * (1 - step(.1, .55, tt)); if (f > .01) { const X = -.13 * im.width * m, Y = -.35 * im.height * m, R = Hh * z * (.4 + .6 * f); glow(c, X, Y, R, f * .8); glow(c, X, Y, R * .45, f); } }
    c.restore();
  }

  function draw(dt) {
    clock += dt; tt += dt; mx += (tx - mx) * (1 - Math.exp(-dt * 4)); my += (ty - my) * (1 - Math.exp(-dt * 4));
    const e = calm ? 1 : step(0, H.change, tt), was = CARDS[prev < 0 ? cur : prev].back, now = CARDS[cur].back, key = cur + ':' + prev + ':' + e;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (sky.key !== key) { const col = k => { const a = RGB(was[k]), b = RGB(now[k]); return a.map((v, i) => mix(v, b[i], e)); }; sky.key = key; sky.im = slope(128, 80, col(0), col(1), 1, Hh / W, .05); } // 배경은 색이 바뀔 때만 다시 만듦
    c.drawImage(sky.im, 0, 0, W, Hh); glow(c, W * (tall ? .5 : .7), Hh * .5, Math.max(W, Hh) * .5, .69);
    // 뒤에 깔린 사진부터 그림. 바뀌는 동안 맨 위 사진은 옆으로 치워지고 고른 사진이 올라옴
    const rest = [1, 2, 3].map(k => (cur + k) % 4), slide = prev < 0 ? 1 : e;
    for (const k of [1, 0]) if (rest[k] !== prev || slide >= 1) card(rest[k], k + 2 + (1 - slide) * .95);
    card(cur, 1 + (1 - slide)); if (prev >= 0 && slide < 1) card(prev, 1 - slide);
    ['tint', 'cherry', 'bow', 'camera'].forEach((p, k) => prop(p, k + 2));
  }
  const say = i => { tabs.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); info.innerHTML = LOOK[i].go.map(id => `<a href="treatments.html#${id}">${ITEMS[id].t}<small>${ITEMS[id].cell[0]}</small></a>`).join(''); };
  const go = i => { if (i === cur) return; prev = cur; cur = i; tt = 0; say(i); if (calm && ready) draw(0); };
  const loop = t => { if (!on) return; const dt = Math.min(.2, (t - last) / 1000 || 0); last = t; wait = Math.max(0, wait - dt); draw(dt); if (auto && !wait && tt > H.change + H.hold) go((cur + 1) % 4); requestAnimationFrame(loop); };
  tabs.forEach((b, i) => b.onclick = () => { go(i); wait = 9; }); say(0);
  stop.hidden = calm; stop.onclick = () => { auto = !auto; stop.classList.toggle('off', !auto); stop.setAttribute('aria-label', auto ? '자동 넘김 멈추기' : '자동 넘김 켜기'); };

  const props = Object.keys(PROPS.wide).map(n => `p-${n}.webp`);
  Promise.all(['curtain.jpg', 'wink.webp', ...CARDS.map(d => d.src), ...props].map(load)).then(() => {
    cache.card = shade(400, 345, 26, .30, (g, p) => g.fillRect(p, p, 400, 345));
    for (const d of CARDS) { const i = img[d.src]; cache[d.src] = shade(220, Math.round(220 * i.height / i.width), 12, .5, (g, p) => g.drawImage(i, p, p, 220, Math.round(220 * i.height / i.width))); }
    for (const n of props) { const i = img[n], w = 140; cache[n] = shade(w, Math.round(w * i.height / i.width), 9, .55, (g, p) => g.drawImage(i, p, p, w, Math.round(w * i.height / i.width))); cache[n].base = w; }
    ready = true; fit(); box.classList.add('lit'); new ResizeObserver(fit).observe(pin);
    if (calm) return;
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(loop); } }).observe(pin);
    // 미리보기 촬영용: 처음부터 몇 초가 지났는지로 화면을 정함
    window.heroFrame = sec => { on = false; const L = H.change + H.hold, n = Math.floor(sec / L); cur = n % 4; prev = n ? (n + 3) % 4 : -1; tt = sec - n * L; clock = sec; say(cur); draw(0); };
  }).catch(() => box.classList.add('nogl'));
})();
