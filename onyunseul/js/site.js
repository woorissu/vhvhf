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
<nav id="menu" aria-label="주요 메뉴">${link('products.html', '제품')}${link('story.html', '브랜드 이야기')}<a href="index.html#routine">사용 순서</a><a href="#contact">체험분 신청</a></nav><button id="bag" type="button" aria-haspopup="dialog">장바구니 <b>0</b></button></header>`);
const top_ = $('#top'), burger = $('#burger');
const menu = on => { top_.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; };
burger.onclick = () => menu(!top_.classList.contains('open'));
$('#menu').addEventListener('click', e => e.target.closest('a') && menu(false));
addEventListener('keydown', e => e.key === 'Escape' && menu(false));
let py = scrollY;
const bar = () => { const y = scrollY, h = $('#hero'), limit = h ? h.offsetHeight - innerHeight * .9 : $('.lead').offsetHeight * .3; top_.classList.toggle('solid', y > limit); if (Math.abs(y - py) > 6) { top_.classList.toggle('away', y > py && y > limit && !top_.classList.contains('open')); py = y; } };
addEventListener('scroll', bar, { passive: true }); bar();
top_.addEventListener('focusin', () => top_.classList.remove('away'));

/* 공통 문의폼 */
const opts = (name, list, type) => list.map(v => `<label><input type="${type}" name="${name}" value="${v}"><span>${v}</span></label>`).join('');
$('main').insertAdjacentHTML('afterend', `<section class="block" id="contact"><div class="wrap ask">
<aside><h2>체험분<br>신청</h2><p>피부 타입에 맞는 3일 분량을 보내드립니다. 팔 안쪽에 먼저 발라 24시간 뒤 이상이 없는지 확인하고 쓰세요.</p>
<dl><div><dt>전화</dt><dd>${SITE.tel}</dd></div><div><dt>상담 시간</dt><dd>${SITE.hours}</dd></div><div><dt>이메일</dt><dd>${SITE.mail}</dd></div></dl></aside>
<form novalidate>
<div data-need="name"><label class="lab" for="f-name"><span>이름 <em>*</em></span></label><input id="f-name" name="name" type="text" autocomplete="name" placeholder="예) 홍길동" aria-describedby="e-name"><p class="err" id="e-name">이름을 적어주세요.</p></div>
<div data-need="phone"><label class="lab" for="f-phone"><span>연락처 <em>*</em></span></label><input id="f-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" maxlength="13" placeholder="010-1234-5678 또는 02-1234-5678" aria-describedby="e-phone"><p class="err" id="e-phone">연락받으실 번호를 끝까지 적어주세요.</p></div>
<fieldset data-need="amount"><legend class="lab"><span>피부 타입 <em>*</em></span></legend><div class="pick">${opts('amount', FORM.amount, 'radio')}</div><p class="err">피부 타입을 하나 골라주세요.</p></fieldset>
<fieldset data-need="field"><legend class="lab"><span>궁금한 제품 <em>*</em></span><small>최대 3개까지 선택하실 수 있습니다.</small></legend><div class="pick">${opts('field', FORM.field, 'checkbox')}</div><p class="err">제품을 하나 이상 골라주세요.</p></fieldset>
<fieldset data-need="route"><legend class="lab"><span>알게 된 경로 <em>*</em></span></legend><div class="round">${opts('route', FORM.route, 'radio')}</div><p class="err">알게 된 경로를 골라주세요.</p></fieldset>
<div data-need="text"><label class="lab" for="f-text"><span>상담 내용 <em>*</em></span></label><textarea id="f-text" name="text" maxlength="500" placeholder="요즘 피부 고민이나 궁금한 점을 적어주세요." aria-describedby="e-text"></textarea><p class="count"><span>0</span>/500</p><p class="err" id="e-text">한 줄이라도 적어주세요.</p></div>
<div class="agree" data-need="agree"><label><input type="checkbox" name="agree"><span>(필수) 개인정보 수집에 동의합니다.</span></label><button type="button" id="policy">내용 보기</button><p class="err">동의하셔야 접수할 수 있습니다.</p></div>
<button class="btn" type="submit">신청하기</button>
</form></div></section>
<footer><div class="wrap"><div><strong>${SITE.name}</strong>${SITE.tel}<br>${SITE.mail}</div><small>포트폴리오용 가상 브랜드입니다. 제품, 가격, 성분, 후기는 모두 예시이며 인물과 제품 사진은 AI로 만든 이미지입니다.</small></div></footer>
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

/* 장바구니: 고른 제품은 이 브라우저에만 기억됨 */
let cart = {}; try { cart = JSON.parse(localStorage.getItem('onyunseul-cart')) || {}; } catch { }
document.body.insertAdjacentHTML('beforeend', `<dialog id="cart" aria-labelledby="ct"><div class="hd"><h3 id="ct">장바구니</h3><button type="button" class="x" aria-label="닫기"></button></div><ul></ul><div class="sum"><p><span>합계</span><strong></strong></p><button class="btn" type="button">주문하기</button><small role="status"></small></div></dialog>`);
const box = $('#cart'), bag = $('#bag');
const fill = () => {
  const ids = Object.keys(cart).filter(k => item(k) && cart[k] > 0), n = ids.reduce((a, k) => a + cart[k], 0);
  $('b', bag).textContent = n; bag.setAttribute('aria-label', `장바구니, ${n}개`); box.classList.toggle('empty', !n);
  $('ul', box).innerHTML = ids.map(k => { const p = item(k); return `<li><span class="th"><img src="images/${k}.webp" alt=""></span><div><b>${p.t}</b><span>${p.size}</span><div class="qty"><button type="button" data-k="${k}" data-n="-1" aria-label="${p.t} 하나 빼기">-</button><span>${cart[k]}</span><button type="button" data-k="${k}" data-n="1" aria-label="${p.t} 하나 더하기">+</button></div></div><strong>${won(p.price * cart[k])}</strong></li>`; }).join('') || '<li class="none">아직 담은 제품이 없습니다.</li>';
  $('.sum strong').textContent = won(ids.reduce((a, k) => a + cart[k] * item(k).price, 0)); $('.sum small').textContent = '';
  try { localStorage.setItem('onyunseul-cart', JSON.stringify(cart)); } catch { }
};
const add = (k, n) => { cart[k] = clamp((cart[k] || 0) + n, 0, 9); if (!cart[k]) delete cart[k]; fill(); };
bag.onclick = () => box.showModal(); fill();
box.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) { const { k, n } = b.dataset; add(k, +n); ($(`[data-k="${k}"][data-n="${n}"]`, box) || $('.x', box)).focus(); } else if (e.target === box || e.target.closest('.x')) box.close(); });
$('.sum .btn').onclick = () => $('.sum small').textContent = '샘플 화면이라 결제는 연결되어 있지 않습니다.';
document.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) { add(b.dataset.add, 1); box.showModal(); } });

/* 내용 채우기 */
const put = (q, html) => { const el = $(q); if (el) el.innerHTML = html; return el; };
const bottle = p => `<span class="bt ${p.id}"><img src="images/${p.id}.webp" alt="${p.t}" loading="lazy" decoding="async"><span class="tag" aria-hidden="true"><b>${SITE.name}</b><i>${p.t}</i><i>${p.size}</i></span></span>`;
const shot = p => `<span class="shot">${bottle(p)}<span class="mir" aria-hidden="true">${bottle(p)}</span></span>`;

/* 제품 고르기: 고른 병만 앞으로 나옴 */
const row = put('.row', PRODUCTS.map(p => `<button type="button" aria-label="${p.t} 보기">${shot(p)}</button>`).join(''));
if (row) {
  const bs = $$('button', row), info = $('.info');
  const pick = i => { const p = PRODUCTS[i]; bs.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); }); info.innerHTML = `<div><h3>${p.t}</h3><p>${p.one}</p></div><div><strong>${won(p.price)}</strong><span>${p.size}, ${p.skin}</span></div><div class="go"><button class="btn" type="button" data-add="${p.id}">담기</button><a class="more" href="products.html#${p.id}">자세히 보기</a></div>`; if (!calm) [...info.children].forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: k * 80, fill: 'backwards', easing: 'cubic-bezier(.2,.7,.2,1)' })); };
  bs.forEach((b, i) => { b.addEventListener('focus', () => !b.classList.contains('on') && pick(i)); b.addEventListener('click', () => pick(i)); }); pick(2);
}
put('.float', INGREDIENTS.map(g => `<li class="${g.side ? 'r' : ''}" style="--w:${g.w}%" data-s="${g.speed}"><img src="images/${g.img}.webp" alt="${g.t}" loading="lazy" decoding="async"><div class="up"><h3>${g.t}</h3><p>${g.d}</p></div></li>`).join(''));
put('.says', REVIEWS.map((r, i) => `<li class="up" style="--i:${i}"><blockquote>${r.q}</blockquote><p>${r.d}</p><p class="by"><b>${r.who}</b>${r.what}</p></li>`).join(''));
put('.goods', PRODUCTS.map((p, i) => `<article id="${p.id}"><div class="stand up">${shot(p)}</div><div class="up"><h2>${p.t}</h2><p class="d">${p.d}</p><dl><div><dt>용량</dt><dd>${p.size}</dd></div><div><dt>피부 타입</dt><dd>${p.skin}</dd></div><div><dt>주요 성분</dt><dd>${p.main.join(', ')}</dd></div><div><dt>사용법</dt><dd>${p.how}</dd></div></dl><div class="go"><strong>${won(p.price)}</strong><button class="btn" type="button" data-add="${p.id}">담기</button></div></div></article>`).join(''));
put('.promise', PROMISE.map(([t, d], i) => `<li class="up" style="--i:${i}"><h3>${t}</h3><p>${d}</p></li>`).join(''));
$$('[data-t]').forEach(e => { const [o, k] = e.dataset.t.split('.'); e.innerHTML = { SKIN, SMEAR }[o][k]; });

/* 물방울 돋보기: 끌거나 마우스를 올리면 그 자리를 크게 보여줌 */
if ($('.skin')) {
  const s = $('.skin'), l = $('.glass', s), big = $('.zoomed', l), base = $('.face', s); let x = .6, y = .53, W, H, D, iw, ih, ox, oy, hold = false;
  const show = () => { const cx = clamp(x * W, D * .3, W - D * .3), cy = clamp(y * H, D * .3, H - D * .3), m = M.lens; l.style.transform = `translate3d(${cx - D / 2}px,${cy - D / 2}px,0)`; big.style.transform = `translate3d(${D / 2 - (cx - ox) * m}px,${D / 2 - (cy - oy) * m}px,0)`; };
  const fit = () => { W = s.clientWidth; H = s.clientHeight; D = l.clientWidth; const k = Math.max(W / 1752, H / 2170); iw = 1752 * k; ih = 2170 * k; ox = (W - iw) / 2; oy = (H - ih) * .3; base.style.cssText = `width:${iw}px;transform:translate3d(${ox}px,${oy}px,0)`; big.style.width = iw * M.lens + 'px'; show(); };
  const to = e => { const r = s.getBoundingClientRect(); x = clamp((e.clientX - r.left) / W); y = clamp((e.clientY - r.top) / H); show(); };
  s.addEventListener('pointermove', e => (e.pointerType === 'mouse' || hold) && to(e));
  l.addEventListener('pointerdown', e => { hold = true; l.setPointerCapture(e.pointerId); }); l.addEventListener('pointerup', () => hold = false); l.addEventListener('pointercancel', () => hold = false);
  l.addEventListener('keydown', e => { const d = { ArrowLeft: [-.04, 0], ArrowRight: [.04, 0], ArrowUp: [0, -.03], ArrowDown: [0, .03] }[e.key]; if (d) { e.preventDefault(); x = clamp(x + d[0]); y = clamp(y + d[1]); show(); } });
  addEventListener('resize', fit); fit();
}

/* 사용 순서: 아침과 저녁 */
if ($('.shelf')) {
  const f = $('.shelf'), sp = $('.spots'), li = $('.order'), tb = $$('.when button');
  sp.innerHTML = PRODUCTS.map(p => `<button type="button" data-add="${p.id}" style="left:${ROUTINE.spots[p.id][0]}%;top:${ROUTINE.spots[p.id][1]}%" aria-label="${p.t} 담기"><b></b><span>${p.t}</span></button>`).join('');
  const go = k => { const r = ROUTINE[k]; f.classList.toggle('night', k === 'night'); tb.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); PRODUCTS.forEach((p, i) => { const n = r.list.indexOf(p.id), b = sp.children[i]; b.classList.toggle('off', n < 0); b.disabled = n < 0; b.firstChild.textContent = n < 0 ? '' : n + 1; }); li.innerHTML = `<p>${r.d}</p><ol>${r.list.map(id => `<li>${item(id).kind}</li>`).join('')}</ol>`; };
  tb.forEach(b => b.onclick = () => go(b.dataset.k)); go('day');
}

/* 스크롤에 따라 사진이 밀리고, 성분이 떠오르고, 크림이 발림 */
const views = $$('.view'), floats = $$('.float>li'), smear = $('.smear');
const slide = () => {
  if (calm) return; const H = innerHeight, R = e => e.getBoundingClientRect(), V = views.map(R), F = floats.map(R), S = smear && R(smear);
  views.forEach((v, i) => { const r = V[i]; if (r.bottom > -80 && r.top < H + 80 && r.height) v.firstElementChild.style.transform = `translate3d(0,${(-clamp((r.top + r.height / 2 - H / 2) / H, -1, 1) * M.frame * r.height).toFixed(1)}px,0)`; });
  floats.forEach((v, i) => { const r = F[i]; if (r.bottom > -300 && r.top < H + 300) { const k = clamp((r.top + r.height / 2 - H / 2) / H, -1.2, 1.2); v.firstElementChild.style.transform = `translate3d(0,${(k * M.float * v.dataset.s).toFixed(1)}px,0) rotate(${(k * 9 * v.dataset.s).toFixed(2)}deg)`; } });
  if (S && S.bottom > -50 && S.top < H + 50) { const k = clamp((M.smear.from - (S.top + S.height / 2) / H) / (M.smear.from - M.smear.to)), e = k * k * (3 - 2 * k) * 100, w = smear.firstElementChild; w.style.transform = `translate3d(${(e - 100).toFixed(2)}%,0,0)`; w.firstElementChild.style.transform = `translate3d(${(100 - e).toFixed(2)}%,0,0)`; }
};
let sid = 0; const ask = () => sid ||= requestAnimationFrame(() => { sid = 0; slide(); });
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); slide();

/* 화면에 들어올 때 한 번만 */
const see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); see.unobserve(e.target); } }), { rootMargin: '0px 0px -10%' });
$$('.up').forEach(e => see.observe(e));
// 다른 페이지에서 특정 위치로 들어왔을 때
if (location.hash.length > 1) addEventListener('load', () => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));
