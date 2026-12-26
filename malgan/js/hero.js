/* 첫 화면: 포토부스에서 네컷이 인화되는 장면. 사진 네 장(카드)과 소품을 캔버스에 그림.
   스크롤에 따라 카드가 한 장씩 올라오고, 플래시가 터진 뒤 사진이 또렷해짐. 마지막에 네 장이 한 장으로 모임. 화면 밖에서는 멈춤 */
(() => {
  const H = MOTION.hero, box = $('#hero'), pin = $('.pin', box), cv = $('#stage'), says = $$('.say', box), c = cv.getContext('2d', { alpha: false });
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), step = (a, b, v) => ease(clamp((v - a) / (b - a))), mix = (a, b, t) => a + (b - a) * t;
  if (calm) box.classList.add('still');

  /* 카드: src 사진, tone 배경색, view 장면별로 [크기, 사진의 어느 점을, 카드의 어디에, 머리가 액자 밖으로 나오는 정도] */
  const FULL = [1.35, 1, 0, 1, -.02, 0];
  const CARDS = [
    { src: 'cut-main.webp', tone: ['#8fb0ff', '#cdbdff'], view: [[1.6, .44, .40, .46, .475, 1], [2.75, .43, .418, .5, .47, 0], FULL] },
    { src: 'cut-side.webp', tone: ['#ffad7d', '#ffd9bd'], view: [[1.68, .45, .37, .47, .46, 1], [1.68, .45, .37, .47, .46, 1], [1.3, .45, .37, .47, .49, 0]] },
    { src: 'cut-laugh.webp', tone: ['#ff8fb2', '#ffc6d6'], view: [[1.6, .46, .38, .47, .465, 1], [1.6, .46, .38, .47, .465, 1], FULL] },
    { src: 'cut-wink.webp', tone: ['#7fd6b4', '#c8f0df'], view: [[1.6, .44, .39, .47, .47, 1], [1.6, .44, .39, .47, .47, 1], FULL] }
  ];
  const BACK = [['#ffe6ee', '#dfe0ff'], ['#e6efff', '#dcd6ff'], ['#fff1e4', '#ffdcc9'], ['#ffecf2', '#ffd2df'], ['#ebfaf2', '#c9ecdc'], ['#e4eeff', '#f6dfff']];
  /* 소품: 장면 번호마다 [가로, 세로, 크기, 기울기]. 가로세로는 화면 비율, 크기는 화면 높이 비율 */
  const OUT = [1.25, .5, .2, .4], PROPS = {
    wide: {
      camera: [[.482, .80, .27, -.14], [.468, .85, .21, .06], [.468, .84, .21, -.10], [.468, .85, .21, .08], [.468, .84, .21, -.06], [.432, .73, .19, -.16]],
      bow: [[.925, .17, .21, .30], [1.2, .05, .2, .8], [1.2, .05, .2, .8], [.935, .20, .19, .26], [1.2, 0, .2, .6], [.478, .15, .19, -.35]],
      cherry: [[.915, .70, .21, .16], [1.2, .9, .2, .6], [1.2, .9, .2, .6], [1.2, .9, .2, .6], [.945, .66, .19, .12], [.945, .80, .19, .14]],
      mirror: [[1.2, .6, .3, .5], [.945, .62, .33, .16], [1.2, .3, .3, .8], [1.2, .3, .3, .8], [1.2, .3, .3, .8], [1.2, .3, .3, .8]],
      clips: [[1.2, .2, .2, .5], [.94, .17, .16, .2], [.945, .20, .19, -.12], [1.2, .4, .2, .5], [1.2, .4, .2, .5], [1.2, .4, .2, .5]],
      tint: [[.488, .22, .23, -.30], [.40, -.3, .22, -.6], [1.2, .6, .22, .6], [1.2, .6, .22, .6], [.945, .20, .25, .28], [.965, .30, .24, .30]]
    },
    tall: {
      camera: [[.13, .90, .135, -.14], [.12, .93, .11, .06], [.12, .93, .11, -.10], [.12, .93, .11, .08], [.12, .93, .11, -.06], [-.3, .95, .12, -.12]],
      bow: [[.90, .505, .105, .30], [1.3, .4, .1, .8], [1.3, .4, .1, .8], [.91, .50, .1, .26], [1.3, .4, .1, .6], [.10, .53, .1, -.35]],
      cherry: [[1.3, .7, .1, .1], [1.3, .7, .1, .1], [.92, .50, .1, .12], [1.3, .7, .1, .1], [.92, .50, .1, .12], [.92, .52, .1, .14]],
      mirror: [[1.3, .6, .2, .5], [.92, .52, .15, .16], [1.3, .3, .2, .8], [1.3, .3, .2, .8], [1.3, .3, .2, .8], [1.3, .3, .2, .8]],
      clips: [OUT, OUT, OUT, OUT, OUT, OUT], tint: [OUT, OUT, OUT, OUT, OUT, OUT]
    }
  };
  /* 사진 위에 흰 펜으로 그리는 낙서: 카드 안의 비율 좌표. [장면, 점들] */
  const star = (x, y, r) => [[[x, y - r], [x, y + r]], [[x - r * .8, y], [x + r * .8, y]], [[x - r * .42, y - r * .42], [x + r * .42, y + r * .42]], [[x + r * .42, y - r * .42], [x - r * .42, y + r * .42]]];
  const PEN = [
    [1, 0, [...star(.90, .16, .05), ...star(.80, .25, .026)]],
    [2, 1, [[[.235, .37], [.215, .44], [.195, .51], [.178, .57]], [[.150, .40], [.128, .47], [.112, .53]]]],
    [3, 2, [[[.065, .33], [.05, .27], [.075, .225], [.108, .25], [.112, .275], [.13, .245], [.165, .24], [.172, .295], [.14, .345], [.098, .385], [.065, .33]], [[.905, .56], [.895, .525], [.91, .50], [.93, .515], [.932, .53], [.943, .512], [.965, .51], [.968, .545], [.948, .575], [.922, .60], [.905, .56]]]],
    [4, 3, [...star(.13, .22, .05), ...star(.21, .33, .024), ...star(.905, .40, .034)]]
  ];

  /* 첫 장면에서 가끔 윙크: wink.webp 를 겹칠 자리 (사진 안의 비율) */
  const EYE = [.445, .368, .600, .462], wink = at => { const t = (clock + 3.4) % H.wink.every; return at < .5 && H.wink.every ? step(0, .09, t) * (1 - step(H.wink.hold, H.wink.hold + .12, t)) : 0; };
  const img = {}, cache = {};
  const load = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => { img[n] = i; ok(); }; i.onerror = no; i.src = 'img/' + n; });
  const canvas = (w, h, f) => { const o = document.createElement('canvas'); o.width = w; o.height = h; f(o.getContext('2d'), w, h); return o; };
  // 그림자는 처음에 한 번만 흐리게 만들어 두고 계속 씀
  const shade = (w, h, blur, a, put) => { const p = blur * 2, o = canvas(w + p * 2, h + p * 2, g => { g.shadowColor = `rgba(38,30,78,${a})`; g.shadowBlur = blur; g.shadowOffsetX = 4000; g.translate(-4000, 0); put(g, p); }); o.pad = p; return o; };

  /* 배경과 빛은 픽셀로 직접 만듦. 브라우저의 어두운 화면 기능이 캔버스 그라데이션 색을 뒤집어 글자가 안 보이는 일이 있어서 createLinearGradient 를 쓰지 않음 */
  const RGB = a => [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16));
  const pixels = (w, h, f, o = canvas(w, h, () => { })) => { const g = o.getContext('2d'), d = g.createImageData(w, h); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const p = f((x + .5) / w, (y + .5) / h); d.data[i] = p[0]; d.data[i + 1] = p[1]; d.data[i + 2] = p[2]; d.data[i + 3] = p[3] ?? 255; } g.putImageData(d, 0, 0); return o; };
  const slope = (w, h, a, b, dx, dy, from = 0) => { const X = dx * dx, Y = dy * dy; return pixels(w, h, (x, y) => { const t = clamp(((x * X + y * Y) / (X + Y) - from) / (1 - from)); return a.map((v, i) => mix(v, b[i], t)); }); }; // dx, dy: 색이 흐르는 방향
  const GLOW = pixels(128, 128, (x, y) => [255, 255, 255, 255 * (1 - clamp(Math.hypot(x - .5, y - .5) * 2))]);
  const glow = (g, x, y, r, a) => { const k = g.globalAlpha; g.globalAlpha = k * a; g.drawImage(GLOW, x - r, y - r, r * 2, r * 2); g.globalAlpha = k; };

  let W, Hh, dpr, tall, AR, s = -1, goal = 0, mx = 0, my = 0, tx = 0, ty = 0, on = false, last = 0, ready = false, clock = 0, now = -1;
  const fit = () => { W = cv.clientWidth; Hh = cv.clientHeight; tall = W / Hh < .95; AR = tall ? .96 : 1.16; dpr = Math.min(devicePixelRatio || 1, tall ? 2.2 : 1.75); cv.width = W * dpr | 0; cv.height = Hh * dpr | 0; for (const k in cache) if (k.startsWith('bg')) delete cache[k]; sky.key = null; if (ready) draw(0); };
  const scene = v => { const n = Math.floor(v), f = v - n; return n + step(.5 - H.move / 2, .5 + H.move / 2, f); };
  const list = (a, at) => { const n = clamp(Math.floor(at), 0, a.length - 2), t = clamp(at - n); return a[n].map((v, i) => mix(v, a[n + 1][i], t)); };
  const back = i => cache['bg' + i] ||= canvas(600, Math.round(600 / AR), (g, w, h) => { g.drawImage(slope(120, 104, RGB(CARDS[i].tone[0]), RGB(CARDS[i].tone[1]), .58, 1), 0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .9; g.drawImage(img['curtain.jpg'], 0, 0, w, h); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; glow(g, w * .5, h * .4, w * .6, .4); });

  /* 카드 자리: 장면마다 [가운데 x, 가운데 y, 사진 높이, 기울기] */
  const place = (i, at) => {
    const big = tall ? Math.min(Hh * .455, W * .86 / AR) : Math.min(Hh * .665, W * .43 / AR), cx = W * (tall ? .5 : .705), cy = Hh * (tall ? .705 : .51), b = .042, pitch = 1 + b * 1.7;
    const key = n => {
      if (n === 0) return [cx, (i ? Hh * .62 : 0) + cy + Hh * (tall ? .012 : .045) + i * big * pitch, big * (tall ? 1 : 1.04), tall ? -.035 : -.05];
      if (n < 5) return [cx, cy + (i - n + 1) * big * pitch * (i < n - 1 ? 1.4 : 1), big, 0]; // 지나간 컷은 메뉴를 가리지 않게 화면 밖까지
      const h = big * (tall ? .475 : .555), w = h * AR, g = h * b * .9, r = .05, x = (i % 2 ? 1 : -1) * (w + g) / 2, y = (i > 1 ? 1 : -1) * (h + g) / 2 - h * .06; // 두 줄로 모인 네컷
      return [cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r), h, r];
    };
    const n = clamp(Math.floor(at), 0, 4), t = clamp(at - n), a = key(n), z = key(n + 1); return a.map((v, k) => mix(v, z[k], t));
  };

  function paper(at) { // 네 장이 모일 때 뒤에 깔리는 흰 종이와 이름
    const k = step(4.55, 5, at); if (k <= 0) return; const a = place(0, 5), d = place(3, 5), h = a[2], w = h * AR, g = h * .042, x = (a[0] + d[0]) / 2, y = (a[1] + d[1]) / 2, pw = w * 2 + g * 3.2, top = -h - g * 1.6, ph = h * 2 + g * 2.4 + h * .19;
    c.save(); c.translate(x, y); c.rotate(.05); c.globalAlpha = k; const sh = cache.card, m = pw / 400; c.drawImage(sh, -pw / 2 - sh.pad * m, top + h * .05 - sh.pad * m, sh.width * m, ph + sh.pad * 2 * m); c.fillStyle = '#fff'; c.fillRect(-pw / 2, top, pw, ph);
    c.fillStyle = '#171c33'; c.font = `600 ${h * .062}px "Pretendard Variable",Pretendard,sans-serif`; c.textBaseline = 'middle'; const ty = top + ph - h * .10; c.fillText(SITE.name, -w - g / 2, ty); c.textAlign = 'right'; c.font = `400 ${h * .05}px "Pretendard Variable",Pretendard,sans-serif`; c.fillStyle = '#5b6178'; const D = new Date(); c.fillText(`${D.getFullYear()}. ${D.getMonth() + 1}. ${D.getDate()}.`, w + g / 2, ty); c.restore(); c.textAlign = 'left';
  }

  function card(i, at) {
    const [x, y, h, r] = place(i, at), w = h * AR, b = h * .042; if (y - h * .9 > Hh || y + h * .9 < 0) return;
    const d = CARDS[i], im = img[d.src], own = i + 1, lone = 1 - step(4.4, 4.95, at), A = tall && i < 3 ? Math.max(1 - step(.04, .4, at - own), step(4.78, 4.98, at)) : 1; if (A < .01) return; // own: 이 카드가 주인공인 장면, A: 좁은 화면에서는 지나간 컷이 글을 가리지 않게 사라짐
    const v = i ? list(d.view, at < own ? 0 : at <= 4 ? 1 : 1 + (at - 4)) : list(d.view, at <= 1 ? at : at < 4 ? 1 : 1 + (at - 4));
    const k = tall ? .93 : 1, ph = v[0] * k * h, pw = ph * .75, near = i ? 1 - clamp(Math.abs(at - own) * 2.2) : 1 - clamp(at * 1.6), pop = v[5] * near;
    c.save(); c.globalAlpha = A; c.translate(x + mx * W * .004, y + my * Hh * .004); c.rotate(r);
    if (lone > 0) { const sh = cache.card, m = (w + b * 2) / 400; c.globalAlpha = lone * A; c.drawImage(sh, -w / 2 - b - sh.pad * m, -h / 2 - b + h * .05 - sh.pad * m, sh.width * m, h + b * 2.0 + sh.pad * 2 * m); c.fillStyle = '#fff'; c.fillRect(-w / 2 - b, -h / 2 - b, w + b * 2, h + b * 2.1); c.globalAlpha = A; }
    c.drawImage(back(i), -w / 2, -h / 2, w, h);
    c.beginPath(); c.rect(-w / 2, -h / 2 - pop * h * .19, w, h * (1 + pop * .19)); c.clip();
    let px = -w / 2 + v[3] * w - v[1] * pw - mx * h * .012, py = -h / 2 + v[4] * h - v[2] * ph + (pop < 1 && v[5] ? (1 - near) * h * .05 : 0); if (i !== 1) px = Math.max(px, w / 2 - pw); // 어깨가 잘린 쪽은 액자 끝에 붙임
    { const sh = cache[d.src], m = pw / 220; c.globalAlpha = .55 * A; c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip(); c.drawImage(sh, px - sh.pad * m + h * .035, py - sh.pad * m + h * .03, sh.width * m, sh.height * m); c.restore(); c.globalAlpha = A; }
    c.drawImage(im, px, py, pw, pw * im.height / im.width);
    if (!i && !calm) { const g = wink(at); if (g > 0) { c.globalAlpha = g * A; c.drawImage(img['wink.webp'], px + EYE[0] * pw, py + EYE[1] * ph, (EYE[2] - EYE[0]) * pw, (EYE[3] - EYE[1]) * ph); c.globalAlpha = A; } }
    // 플래시: 컷이 자리 잡기 직전에 가장 밝고, 서서히 또렷해짐
    const q = at - own + (i ? 0 : 1) - (i ? 0 : .5), f = calm ? 0 : H.flash * (i || at < 1 ? step(i ? -.62 : -.49, -.22, q) * (1 - step(-.20, .0, q)) : 0) * (at > 4.2 && i < 4 ? 0 : 1);
    if (f > .01) { c.fillStyle = `rgba(255,253,248,${f * .78})`; c.fillRect(-w / 2, -h / 2 - h * .2, w, h * 1.2); glow(c, -w * .1, -h * .05, w * .8, f); }
    // 흰 펜 낙서
    for (const [n, who, lines] of PEN) { if (who !== i) continue; const g = step(n - .22, n + .04, s), o = 1 - step(n + .30, n + .46, s); if (g <= 0 || o <= 0) continue; c.strokeStyle = '#fff'; c.lineWidth = Math.max(2, h * .0062); c.lineCap = c.lineJoin = 'round'; c.globalAlpha = o * A; for (const l of lines) { const p = l.map(([a, e]) => [-w / 2 + a * w, -h / 2 + e * h]), len = p.reduce((t, e, j) => t + (j ? Math.hypot(e[0] - p[j - 1][0], e[1] - p[j - 1][1]) : 0), 0) * 1.1; c.setLineDash([len * g, len * 2]); c.beginPath(); c.moveTo(...p[0]); if (p.length === 2) c.lineTo(...p[1]); else { for (let j = 1; j < p.length - 1; j++) c.quadraticCurveTo(...p[j], (p[j][0] + p[j + 1][0]) / 2, (p[j][1] + p[j + 1][1]) / 2); c.lineTo(...p.at(-1)); } c.stroke(); } c.setLineDash([]); }
    c.restore();
  }

  function prop(n, at, k) {
    const a = PROPS[tall ? 'tall' : 'wide'][n], [x, y, z, r] = list(a, at); if (x > 1.18 || y < -.2) return; const im = img[`p-${n}.webp`], sh = cache[`p-${n}.webp`], m = Hh * z / Math.max(im.width, im.height), t = clock * .8 + k * 1.7, fl = calm ? 0 : H.float, dep = .010 + k * .003;
    c.save(); c.translate(x * W + mx * W * dep * H.mouse, y * Hh + Math.sin(t) * Hh * .006 * fl + my * Hh * dep * H.mouse); c.rotate(r + Math.sin(t * .7 + 1) * .03 * fl);
    const q = im.width / sh.base; c.globalAlpha = .5; c.drawImage(sh, (-im.width / 2 - sh.pad * q) * m + Hh * .006, (-im.height / 2 - sh.pad * q) * m + Hh * .022, sh.width * q * m, sh.height * q * m); c.globalAlpha = 1; c.drawImage(im, -im.width / 2 * m, -im.height / 2 * m, im.width * m, im.height * m);
    if (n === 'camera' && !calm && H.flash) { const e = at % 1, f = at < 4 ? step(.30, .62, e) * (1 - step(.64, .92, e)) : 0; if (f > .01) { const X = (-.18) * im.width * m, Y = -.33 * im.height * m, R = Hh * z * (.35 + .5 * f); glow(c, X, Y, R, f * .75); glow(c, X, Y, R * .45, f); } }
    c.restore();
  }

  const sky = {};
  function draw(dt) {
    const at = scene(clamp(s, 0, 5)), n = clamp(Math.floor(at), 0, 4), t = at - n; clock += dt; mx += (tx - mx) * (1 - Math.exp(-dt * 4)); my += (ty - my) * (1 - Math.exp(-dt * 4));
    c.setTransform(dpr, 0, 0, dpr, 0, 0); const col = k => { const a = RGB(BACK[n][k]), b = RGB(BACK[n + 1][k]); return a.map((v, i) => mix(v, b[i], t)); }, key = n + t; // 배경은 색이 바뀔 때만 다시 만듦
    if (sky.key !== key) { sky.key = key; sky.im = slope(128, 80, col(0), col(1), 1, Hh / W, .05); } c.drawImage(sky.im, 0, 0, W, Hh); glow(c, W * (tall ? .5 : .7), Hh * .5, Math.max(W, Hh) * .5, .69);
    ['mirror', 'clips'].forEach((p, k) => prop(p, at, k));
    paper(at); const top = clamp(Math.round(at) - 1, 0, 3); [0, 1, 2, 3].sort((a, b) => Math.abs(b - top) - Math.abs(a - top)).forEach(i => card(i, at));
    ['tint', 'cherry', 'bow', 'camera'].forEach((p, k) => prop(p, at, k + 2));
    const m = Math.round(clamp(s, 0, 5) + .02); if (!calm && m !== now) { now = m; says.forEach((e, i) => { e.classList.toggle('on', i === m); e.inert = i !== m; }); }
  }
  const read = () => { goal = clamp((scrollY - box.offsetTop) / (box.offsetHeight - innerHeight)) * 5.2; };
  const loop = t => { if (!on) return; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; s = s < 0 ? goal : s + (goal - s) * (1 - Math.exp(-dt * H.smooth)); draw(dt); requestAnimationFrame(loop); };
  const props = Object.keys(PROPS.wide).map(n => `p-${n}.webp`);
  Promise.all(['curtain.jpg', 'wink.webp', ...CARDS.map(d => d.src), ...props].map(load)).then(() => {
    cache.card = shade(400, 345, 26, .30, (g, p) => g.fillRect(p, p, 400, 345));
    for (const d of CARDS) { const i = img[d.src]; cache[d.src] = shade(220, Math.round(220 * i.height / i.width), 12, .5, (g, p) => g.drawImage(i, p, p, 220, Math.round(220 * i.height / i.width))); }
    for (const n of props) { const i = img[n], w = 140; cache[n] = shade(w, Math.round(w * i.height / i.width), 9, .55, (g, p) => g.drawImage(i, p, p, w, Math.round(w * i.height / i.width))); cache[n].base = w; }
    ready = true; read(); s = calm ? 0 : goal; fit(); box.classList.add('lit'); new ResizeObserver(() => { read(); fit(); }).observe(pin);
    if (calm) return;
    addEventListener('scroll', read, { passive: true }); addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(loop); } }).observe(pin);
    // 미리보기 촬영용: 장면과 시각을 직접 정함
    window.heroFrame = (at, sec) => { on = false; s = at; clock = sec; draw(0); };
  }).catch(() => box.classList.add('still', 'nogl'));
})();
