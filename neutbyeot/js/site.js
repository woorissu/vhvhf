/* 모든 페이지가 함께 쓰는 메뉴, 문의폼, 하단, 등장 효과 */
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const M = MOTION, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
document.documentElement.style.cssText = `--rise:${M.reveal.distance}px;--rs:${M.reveal.seconds}s;--len:${M.hero.length}`;
const won = n => n.toLocaleString('ko-KR') + '원', item = id => PRODUCTS.find(p => p.id === id);

/* 메뉴 */
const here = location.pathname.split('/').pop() || 'index.html';
const link = (u, t) => `<a href="${u}"${here === u ? ' aria-current="page"' : ''}>${t}</a>`;
document.body.insertAdjacentHTML('afterbegin', `<header id="top"><a class="logo" href="index.html">${SITE.name}</a>
<button id="burger" type="button" aria-label="메뉴" aria-expanded="false" aria-controls="menu"><i></i><i></i></button>
<nav id="menu" aria-label="주요 메뉴">${link('products.html', '향수')}${link('story.html', '브랜드 이야기')}<a href="index.html#engrave">각인</a><a href="#contact">시향지 신청</a></nav><button id="bag" type="button" aria-haspopup="dialog">장바구니 <b>0</b></button></header>`);
const top_ = $('#top'), burger = $('#burger');
const menu = on => { top_.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; };
burger.onclick = () => menu(!top_.classList.contains('open'));
$('#menu').addEventListener('click', e => e.target.closest('a') && menu(false));
addEventListener('keydown', e => e.key === 'Escape' && menu(false));
if ($('.lead.photo')) top_.classList.add('light'); // 어두운 사진 위에서는 밝은 글자
let py = scrollY;
const bar = () => { const y = scrollY, h = $('#hero'), limit = h ? h.offsetHeight - innerHeight * .9 : $('.lead').offsetHeight * .3; top_.classList.toggle('solid', y > limit); if (Math.abs(y - py) > 6) { top_.classList.toggle('away', y > py && y > limit && !top_.classList.contains('open')); py = y; } };
addEventListener('scroll', bar, { passive: true }); bar();
top_.addEventListener('focusin', () => top_.classList.remove('away'));

/* 공통 문의폼 */
const opts = (name, list, type) => list.map(v => `<label><input type="${type}" name="${name}" value="${v}"><span>${v}</span></label>`).join('');
$('main').insertAdjacentHTML('afterend', `<section class="block" id="contact"><div class="wrap ask">
<aside><h2>종이 한 장으로<br>먼저 맡아보세요</h2><p>고르신 향을 뿌린 시향지를 봉투에 담아 보내드립니다. 각인이나 선물 상담도 편하게 남겨주세요.</p>
<dl><div><dt>전화</dt><dd>${SITE.tel}</dd></div><div><dt>상담 시간</dt><dd>${SITE.hours}</dd></div><div><dt>이메일</dt><dd>${SITE.mail}</dd></div></dl></aside>
<form novalidate>
<div data-need="name"><label class="lab" for="f-name"><span>이름 <em>*</em></span></label><input id="f-name" name="name" type="text" autocomplete="name" placeholder="예) 홍길동" aria-describedby="e-name"><p class="err" id="e-name">이름을 적어주세요.</p></div>
<div data-need="phone"><label class="lab" for="f-phone"><span>연락처 <em>*</em></span></label><input id="f-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" maxlength="13" placeholder="010-1234-5678 또는 02-1234-5678" aria-describedby="e-phone"><p class="err" id="e-phone">연락받으실 번호를 끝까지 적어주세요.</p></div>
<fieldset data-need="amount"><legend class="lab"><span>좋아하는 향 <em>*</em></span></legend><div class="pick">${opts('amount', FORM.amount, 'radio')}</div><p class="err">좋아하는 향을 하나 골라주세요.</p></fieldset>
<fieldset data-need="field"><legend class="lab"><span>받아볼 시향지 <em>*</em></span><small>최대 3개까지 선택하실 수 있습니다.</small></legend><div class="pick">${opts('field', FORM.field, 'checkbox')}</div><p class="err">시향지나 상담을 하나 이상 골라주세요.</p></fieldset>
<fieldset data-need="route"><legend class="lab"><span>알게 된 경로 <em>*</em></span></legend><div class="round">${opts('route', FORM.route, 'radio')}</div><p class="err">알게 된 경로를 골라주세요.</p></fieldset>
<div data-need="text"><label class="lab" for="f-text"><span>상담 내용 <em>*</em></span></label><textarea id="f-text" name="text" maxlength="500" placeholder="평소 쓰는 향수나 궁금한 점을 적어주세요." aria-describedby="e-text"></textarea><p class="count"><span>0</span>/500</p><p class="err" id="e-text">한 줄이라도 적어주세요.</p></div>
<div class="agree" data-need="agree"><label><input type="checkbox" name="agree"><span>(필수) 개인정보 수집에 동의합니다.</span></label><button type="button" id="policy">내용 보기</button><p class="err">동의하셔야 접수할 수 있습니다.</p></div>
<button class="btn" type="submit">신청하기</button>
</form></div></section>
<footer><div class="wrap"><div><strong>${SITE.name}</strong>${SITE.tel}<br>${SITE.mail}</div><small>포트폴리오용 가상 브랜드입니다. 향수, 가격, 재료, 후기는 모두 예시이며 인물과 제품 사진은 AI로 만든 이미지입니다.</small></div></footer>
<dialog aria-labelledby="pt"><h3 id="pt">개인정보 수집 안내</h3><p>수집 항목: 이름, 연락처, 상담 내용<br>이용 목적: 상담 답변<br>보관 기간: 상담이 끝난 뒤 바로 삭제</p><p>이 페이지는 샘플이라 입력한 내용이 저장되거나 전송되지 않습니다.</p><form method="dialog"><button class="btn">확인</button></form></dialog>`);
const form = $('.ask form'), dlg = $('dialog');
$('#policy').onclick = () => dlg.showModal();
const check = {
  name: () => form.name_().trim().length > 1, phone: () => /^0\d{1,2}-\d{3,4}-\d{4}$/.test($('#f-phone').value),
  amount: () => $('[name=amount]:checked'), field: () => $('[name=field]:checked'), route: () => $('[name=route]:checked'),
  text: () => $('#f-text').value.trim().length > 0, agree: () => $('[name=agree]').checked
};
form.name_ = () => $('#f-name').value;
const mark = box => { const ok = !!check[box.dataset.need](); box.classList.toggle('bad', !ok); $$('input[type=text],input[type=tel],textarea', box).forEach(i => i.setAttribute('aria-invalid', !ok)); return ok; };
form.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'f-phone') { // 숫자만 적어도 하이픈이 자동으로 들어감
    const n = t.value.replace(/\D/g, '').slice(0, 11), a = n.startsWith('02') ? 2 : 3, mid = n.length > a + 7 ? 4 : 3;
    t.value = n.length <= a ? n : n.length <= a + 3 ? `${n.slice(0, a)}-${n.slice(a)}` : `${n.slice(0, a)}-${n.slice(a, a + mid)}-${n.slice(a + mid, a + mid + 4)}`;
  }
  if (t.id === 'f-text') $('.count span').textContent = t.value.length;
  if (t.name === 'field') { const full = $$('[name=field]:checked').length >= 3; $$('[name=field]').forEach(i => i.disabled = full && !i.checked); }
  const box = t.closest('[data-need]'); if (box?.classList.contains('bad')) mark(box);
});
form.addEventListener('submit', e => {
  e.preventDefault();
  const wrong = $$('[data-need]', form).filter(b => !mark(b));
  if (wrong.length) { const i = $('input,textarea', wrong[0]); i.focus({ preventScroll: true }); wrong[0].scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); return; }
  const who = form.name_().trim(), d = document.createElement('div'); d.className = 'done'; d.tabIndex = -1;
  d.innerHTML = '<h3></h3><p>샘플 화면이라 실제로 전송되지는 않았습니다. 실제 홈페이지에서는 여기서 접수 알림이 전달됩니다.</p><button class="btn" type="button">다시 작성하기</button>';
  d.firstChild.textContent = `${who}님, 신청이 완료됐습니다`;
  form.hidden = true; form.style.display = 'none'; form.after(d); d.focus({ preventScroll: true }); d.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  d.lastChild.onclick = () => { d.remove(); form.reset(); $('.count span').textContent = 0; $$('[name=field]').forEach(i => i.disabled = false); form.hidden = false; form.style.display = ''; };
});

/* 장바구니: 고른 향수와 새길 글자는 이 브라우저에만 기억됨. 열쇠는 "향수|새길 글자" */
let cart = {}; try { cart = JSON.parse(localStorage.getItem('neutbyeot-cart')) || {}; } catch { }
document.body.insertAdjacentHTML('beforeend', `<dialog id="cart" aria-labelledby="ct"><div class="hd"><h3 id="ct">장바구니</h3><button type="button" class="x" aria-label="닫기"></button></div><ul></ul><div class="sum"><p><span>합계</span><strong></strong></p><button class="btn" type="button">주문하기</button><small role="status"></small></div></dialog>`);
const box = $('#cart'), bag = $('#bag'), part = k => { const i = k.indexOf('|'); return i < 0 ? [k, ''] : [k.slice(0, i), k.slice(i + 1)]; };
const fill = () => {
  const ids = Object.keys(cart).filter(k => item(part(k)[0]) && cart[k] > 0), n = ids.reduce((a, k) => a + cart[k], 0);
  $('b', bag).textContent = n; bag.setAttribute('aria-label', `장바구니, ${n}개`); box.classList.toggle('empty', !n);
  $('ul', box).innerHTML = ids.map((k, i) => { const p = item(part(k)[0]); return `<li data-i="${i}"><span class="th"><img src="images/${p.id}.webp" alt=""></span><div><b>${p.t}</b><span class="en">${p.size}</span><div class="qty"><button type="button" data-n="-1" aria-label="${p.t} 하나 빼기">-</button><span>${cart[k]}</span><button type="button" data-n="1" aria-label="${p.t} 하나 더하기">+</button></div></div><strong>${won(p.price * cart[k])}</strong></li>`; }).join('') || '<li class="none">아직 담은 향수가 없습니다.</li>';
  $$('li[data-i]', box).forEach((li, i) => { li.dataset.k = ids[i]; const t = part(ids[i])[1]; if (t) $('.en', li).textContent += `, 각인 "${t}"`; });
  $('.sum strong').textContent = won(ids.reduce((a, k) => a + cart[k] * item(part(k)[0]).price, 0)); $('.sum small').textContent = '';
  try { localStorage.setItem('neutbyeot-cart', JSON.stringify(cart)); } catch { }
};
const add = (k, n) => { cart[k] = clamp((cart[k] || 0) + n, 0, 9); if (!cart[k]) delete cart[k]; fill(); };
bag.onclick = () => box.showModal(); fill();
box.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) { const li = b.closest('li'), i = li.dataset.i, n = b.dataset.n; add(li.dataset.k, +n); ($(`li[data-i="${i}"] [data-n="${n}"]`, box) || $('.x', box)).focus(); } else if (e.target === box || e.target.closest('.x')) box.close(); });
$('.sum .btn').onclick = () => $('.sum small').textContent = '샘플 화면이라 결제는 연결되어 있지 않습니다.';
document.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) { add(b.dataset.add, 1); box.showModal(); } });

/* 내용 채우기 */
const put = (q, html) => { const el = $(q); if (el) el.innerHTML = html; return el; };
const bottle = p => `<span class="bt ${p.id}"><img src="images/${p.id}.webp" alt="${p.t}" loading="lazy" decoding="async" draggable="false"><span class="tag" aria-hidden="true"><b>${SITE.name}</b><i>${p.t}</i><i>${p.size}</i></span></span>`;
put('.says', REVIEWS.map((r, i) => `<li class="up" style="--i:${i}"><blockquote>${r.q}</blockquote><p class="by"><b>${r.who}</b>${r.what}</p></li>`).join(''));
put('.spots', WEAR.list.map(([t, d], i) => `<li class="up" style="--i:${i}"><h3>${t}</h3><p>${d}</p></li>`).join(''));
put('.promise', PROMISE.map(([t, d], i) => `<li class="up" style="--i:${i}"><h3>${t}</h3><p>${d}</p></li>`).join(''));
put('.goods', PRODUCTS.map(p => `<article id="${p.id}" class="g-${p.id}"><div class="stand"><img class="win" src="images/window.webp" alt="" loading="lazy"><div class="up">${bottle(p)}</div></div><div class="up"><p class="at">${p.hour}</p><h2>${p.t}</h2><p class="d">${p.d}</p><dl><div><dt>뿌린 직후</dt><dd>${p.top.join(', ')}</dd></div><div><dt>30분 뒤</dt><dd>${p.mid.join(', ')}</dd></div><div><dt>4시간 뒤</dt><dd>${p.base.join(', ')}</dd></div><div><dt>지속 시간</dt><dd>${p.last}</dd></div><div><dt>용량</dt><dd>${p.size}, 오 드 퍼퓸</dd></div></dl><div class="go"><strong>${won(p.price)}</strong><button class="btn" type="button" data-add="${p.id}">담기</button></div></div></article>`).join(''));
$$('[data-t]').forEach(e => { const [o, k] = e.dataset.t.split('.'); e.innerHTML = { MOOD, ENGRAVE, WEAR }[o][k]; });
const soften = k => k * k * (3 - 2 * k);

/* 향수 고르기: 해를 옮기면 하늘빛, 창 그림자, 병이 함께 움직임 */
if ($('#scents')) {
  const root = $('#scents'), sky = $$('.sky i', root), win = $('.win', root), trio = put('.trio', PRODUCTS.map((p, i) => `<button type="button" data-i="${i}" aria-label="${p.hour}, ${p.t} 보기">${bottle(p)}<span class="un"></span></button>`).join('')), bs = $$('button', trio);
  const hours = put('.hours', PRODUCTS.map(p => `<b>${p.hour}</b>`).join('')), hs = [...hours.children], sun = $('#sun'), info = $('#scents .info'); put('.marks', PRODUCTS.map(p => `<span>${p.hour}</span>`).join(''));
  let v = 1, to = 1, pick = -1, id = 0, last = 0;
  const show = () => {
    const w = root.clientWidth, gap = Math.min(w * (w > 820 ? .27 : .5), 520);
    sky[0].style.opacity = 1; sky[1].style.opacity = soften(clamp(v)).toFixed(3); sky[2].style.opacity = soften(clamp(v - 1)).toFixed(3);
    win.style.transform = `translate3d(${(w * (.24 - v * .13)).toFixed(1)}px,${(-60 + v * 90).toFixed(1)}px,0) skew(${(-6 - v * 9).toFixed(2)}deg,${(-8 - v * 9).toFixed(2)}deg) scale(${(1 + v * .22).toFixed(3)},${(1 - v * .1).toFixed(3)})`;
    bs.forEach((b, i) => { const d = i - v, a = Math.min(Math.abs(d), 2); b.style.transform = `translate3d(calc(-50% + ${(d * gap).toFixed(1)}px),0,0) scale(${(1 - Math.min(a, 1) * .34 - Math.max(a - 1, 0) * .1).toFixed(4)})`; b.style.opacity = (1 - Math.min(a, 1) * .28 - Math.max(a - 1, 0) * .4).toFixed(3); b.style.zIndex = 10 - Math.round(a * 4); });
    hs.forEach((h, i) => { const d = i - v; h.style.opacity = clamp(1 - Math.abs(d) * 1.9).toFixed(3); h.style.transform = `translate3d(${(d * w * .16).toFixed(1)}px,0,0)`; });
    const n = Math.round(v); if (n !== pick) { pick = n; const p = PRODUCTS[n]; bs.forEach((b, i) => { b.setAttribute('aria-pressed', i === n); }); sun.setAttribute('aria-valuetext', `${p.hour}, ${p.t}`); info.innerHTML = `<div><h3>${p.t}</h3><p>${p.one}</p></div><div class="go"><strong>${won(p.price)}</strong><button class="btn" type="button" data-add="${p.id}">담기</button><a class="more" href="products.html#${p.id}">자세히 보기</a></div>`; if (!calm) [...info.children].forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: k * 80, fill: 'backwards', easing: 'cubic-bezier(.2,.7,.2,1)' })); }
  };
  const run = t => { const dt = Math.min((t - last) / 1000, .05); last = t; v += (to - v) * (calm ? 1 : 1 - Math.exp(-M.scents.smooth * dt)); if (Math.abs(to - v) < .001) v = to; show(); id = v === to ? 0 : requestAnimationFrame(run); };
  const go = (x, move = true) => { to = clamp(x, 0, 2); if (move) sun.value = to; if (!id) { last = performance.now(); id = requestAnimationFrame(run); } };
  sun.addEventListener('input', () => go(+sun.value, false)); sun.addEventListener('change', () => go(Math.round(to)));
  sun.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (d) { e.preventDefault(); go(Math.round(to) + d); } });
  // 병을 직접 끌어도 됨
  let x0 = null, v0, far = false; trio.addEventListener('pointerdown', e => { x0 = e.clientX; v0 = to; far = false; });
  addEventListener('pointermove', e => { if (x0 === null) return; const d = e.clientX - x0; if (Math.abs(d) > 8) far = true; if (far) go(v0 - d / Math.min(root.clientWidth * .4, 460)); }, { passive: true });
  const drop = () => { if (x0 === null) return; x0 = null; if (far) go(Math.round(to)); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  trio.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !far) go(+b.dataset.i); });
  addEventListener('resize', show); show();
}

/* 이름 새기기: 적는 글자가 바로 병에 새겨짐 */
if ($('#engrave')) {
  const f = $('.carve'), inp = $('#carve'), cut = $('#engrave .cut'), img = $('#engrave .bt img'), tag = $('#engrave .tag'), src = { green: 'green', amber: 'bottle', rose: 'rose' }; let id = 'amber';
  inp.maxLength = ENGRAVE.max; inp.placeholder = `예) ${ENGRAVE.sample}`; $('b', tag).textContent = SITE.name;
  put('#engrave .pick', PRODUCTS.map(p => `<label><input type="radio" name="scent" value="${p.id}"${p.id === id ? ' checked' : ''}><span>${p.t}</span></label>`).join(''));
  const now = () => { const t = inp.value.trim(); cut.textContent = t || ENGRAVE.sample; cut.classList.toggle('ex', !t); $('.lab small', f).textContent = `${[...inp.value].length}/${ENGRAVE.max}`; $('i', tag).textContent = item(id).t; };
  inp.addEventListener('input', now); f.addEventListener('change', e => { if (e.target.name === 'scent') { id = e.target.value; img.src = `images/${src[id]}.webp`; now(); } });
  f.addEventListener('submit', e => { e.preventDefault(); const t = inp.value.trim(); add(t ? `${id}|${t}` : id, 1); box.showModal(); }); now();
}

/* 향의 변화: 스크롤하면 시간이 흐르고 재료가 바뀜 */
const notes = $('#notes'); let stepEls = [];
if (notes) { notes.style.setProperty('--n', M.notes.length); put('.steps', NOTES.map((n, i) => `<div class="step s${i}"><img src="images/${n.items[0][0]}.webp" alt="${n.items[0][1]}" loading="lazy"><img src="images/${n.items[1][0]}.webp" alt="${n.items[1][1]}" loading="lazy"><div><h2>${n.t}</h2><p>${n.d}</p><p class="mat">${n.items.map(x => x[1]).join(', ')}</p></div></div>`).join('')); stepEls = $$('.step', notes); }

/* 스크롤에 따라 사진이 밀리고, 향의 시간이 흐르고, 볕이 따뜻해짐 */
const views = $$('.view'), air = $$('.air i'), mood = $('#mood');
const slide = () => {
  if (calm) return; const H = innerHeight, R = e => e.getBoundingClientRect(), V = views.map(R), N = notes && R(notes), W = mood && R(mood);
  views.forEach((v, i) => { const r = V[i]; if (r.bottom > -80 && r.top < H + 80 && r.height) v.firstElementChild.style.transform = `translate3d(0,${(-clamp((r.top + r.height / 2 - H / 2) / H, -1, 1) * M.frame * H).toFixed(1)}px,0)`; });
  if (N && N.bottom > -50 && N.top < H + 50) {
    const p = clamp(-N.top / (N.height - H)) * 3, D = M.notes.drift * H / 100; // 0~3: 단계가 셋
    air.forEach((a, i) => a.style.opacity = i ? soften(clamp((p - i + .22) / .44)).toFixed(3) : 1);
    stepEls.forEach((s, i) => { const k = p - i, a = i ? soften(clamp((k + .2) / .4)) : 1, b = i < 2 ? soften(clamp((k - .8) / .4)) : 0, o = a * (1 - b), c = k - .5; s.style.visibility = o > .004 ? 'visible' : 'hidden'; if (o <= .004) return;
      const [x, y, t] = s.children; s.style.opacity = o.toFixed(3); x.style.transform = `translate3d(${(c * -14).toFixed(1)}px,${(-c * D).toFixed(1)}px,0) rotate(${(c * 24).toFixed(2)}deg) scale(${(1 + c * .12).toFixed(4)})`; y.style.transform = `translate3d(${(c * 18).toFixed(1)}px,${(-c * D * 1.7).toFixed(1)}px,0) rotate(${(-c * 30).toFixed(2)}deg)`; t.style.transform = `translate3d(0,${((1 - a) * 50 - b * 50).toFixed(1)}px,0)`; });
  }
  if (W && W.bottom > -50 && W.top < H + 50) $('.warm', mood).style.opacity = soften(clamp((H * .55 - W.top) / (H * .9))).toFixed(3);
};
let sid = 0; const ask = () => sid ||= requestAnimationFrame(() => { sid = 0; slide(); });
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); slide();

/* 화면에 들어올 때 한 번만 */
const see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); see.unobserve(e.target); } }), { rootMargin: '0px 0px -10%' });
$$('.up').forEach(e => see.observe(e));
// 다른 페이지에서 특정 위치로 들어왔을 때
if (location.hash.length > 1) addEventListener('load', () => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));
