/* 모든 페이지가 함께 쓰는 메뉴, 문의폼, 하단, 등장 효과 */
const $ = q => document.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const M = MOTION, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const won = v => v >= 10000 ? `${Math.floor(v / 10000)}억${v % 10000 ? ' ' + (v % 10000).toLocaleString() + '만' : ''} 원` : v.toLocaleString() + '만 원';
document.documentElement.style.cssText = `--rise:${M.reveal.distance}px;--rs:${M.reveal.seconds}s;--bs:${M.bar.seconds}s`;

/* 메뉴 */
const here = location.pathname.split('/').pop() || 'index.html';
const link = (u, t) => `<a href="${u}"${here === u ? ' aria-current="page"' : ''}>${t}</a>`;
document.body.insertAdjacentHTML('afterbegin', `<header id="top"><a class="logo" href="index.html">${SITE.name}</a>
<button id="burger" type="button" aria-label="메뉴" aria-expanded="false" aria-controls="menu"><i></i><i></i></button>
<nav id="menu" aria-label="주요 메뉴">${link('process.html', '법률서비스 과정')}${link('lawyers.html', '변호사 소개')}${link('cases.html', '성공사례')}<a class="btn" href="#contact">상담 문의</a></nav></header>`);
const top_ = $('#top'), burger = $('#burger');
const menu = on => { top_.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; };
burger.onclick = () => menu(!top_.classList.contains('open'));
$('#menu').addEventListener('click', e => e.target.closest('a') && menu(false));
addEventListener('keydown', e => e.key === 'Escape' && menu(false));
let py = scrollY;
const bar = () => { const y = scrollY, h = $('#hero'), limit = h ? h.offsetHeight - innerHeight * .4 : 120; top_.classList.toggle('solid', y > limit); if (Math.abs(y - py) > 6) { top_.classList.toggle('away', y > py && y > limit && !top_.classList.contains('open')); py = y; } };
addEventListener('scroll', bar, { passive: true }); bar();
top_.addEventListener('focusin', () => top_.classList.remove('away'));

/* 공통 문의폼 */
const opts = (name, list, type) => list.map(v => `<label><input type="${type}" name="${name}" value="${v}"><span>${v}</span></label>`).join('');
$('main').insertAdjacentHTML('afterend', `<section class="block" id="contact"><div class="wrap ask">
<aside><h2>${SITE.short}과<br>상담하기</h2><p>받을 금액과 거래 시기, 가지고 계신 자료를 적어주세요. 담당 변호사가 소멸시효와 회수 가능성을 확인해 접수 순서대로 연락드립니다.</p>
<dl><div><dt>전화</dt><dd>${SITE.tel}</dd></div><div><dt>상담 시간</dt><dd>${SITE.hours}</dd></div><div><dt>오시는 길</dt><dd>${SITE.place}</dd></div></dl></aside>
<form novalidate>
<div data-need="name"><label class="lab" for="f-name"><span>이름 <em>*</em></span></label><input id="f-name" name="name" type="text" autocomplete="name" placeholder="예) 홍길동" aria-describedby="e-name"><p class="err" id="e-name">이름을 적어주세요.</p></div>
<div data-need="phone"><label class="lab" for="f-phone"><span>연락처 <em>*</em></span></label><input id="f-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" maxlength="13" placeholder="010-1234-5678 또는 02-1234-5678" aria-describedby="e-phone"><p class="err" id="e-phone">연락받으실 번호를 끝까지 적어주세요.</p></div>
<fieldset data-need="amount"><legend class="lab"><span>채권 금액 <em>*</em></span></legend><div class="pick">${opts('amount', FORM.amount, 'radio')}</div><p class="err">금액대를 하나 골라주세요.</p></fieldset>
<fieldset data-need="field"><legend class="lab"><span>문의 분야 <em>*</em></span><small>최대 3개까지 선택하실 수 있습니다.</small></legend><div class="pick">${opts('field', FORM.field, 'checkbox')}</div><p class="err">문의 분야를 하나 이상 골라주세요.</p></fieldset>
<fieldset data-need="route"><legend class="lab"><span>알게 된 경로 <em>*</em></span></legend><div class="round">${opts('route', FORM.route, 'radio')}</div><p class="err">알게 된 경로를 골라주세요.</p></fieldset>
<div data-need="text"><label class="lab" for="f-text"><span>상담 내용 <em>*</em></span></label><textarea id="f-text" name="text" maxlength="500" placeholder="채무자와의 관계, 채권 발생 경위, 현재 상황을 적어주세요." aria-describedby="e-text"></textarea><p class="count"><span>0</span>/500</p><p class="err" id="e-text">지금 상황을 한 줄이라도 적어주세요.</p></div>
<div class="agree" data-need="agree"><label><input type="checkbox" name="agree"><span>(필수) 개인정보 수집에 동의합니다.</span></label><button type="button" id="policy">내용 보기</button><p class="err">동의하셔야 접수할 수 있습니다.</p></div>
<button class="btn" type="submit">상담 신청하기</button>
</form></div></section>
<footer><div class="wrap"><div><strong>${SITE.name}</strong>${SITE.place}<br>${SITE.tel}</div><small>포트폴리오용 가상 브랜드입니다. 이름, 연락처, 이력, 사례는 모두 예시이며 인물과 배경 일부는 AI로 만든 이미지입니다.</small></div></footer>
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
  if (wrong.length) { const i = $('input,textarea', wrong[0]) || wrong[0].querySelector('input,textarea'); i.focus({ preventScroll: true }); wrong[0].scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); return; }
  const who = form.name_().trim(), d = document.createElement('div'); d.className = 'done'; d.tabIndex = -1;
  d.innerHTML = '<h3></h3><p>샘플 화면이라 실제로 전송되지는 않았습니다. 실제 홈페이지에서는 여기서 접수 알림이 전달됩니다.</p><button class="btn" type="button">다시 작성하기</button>';
  d.firstChild.textContent = `${who}님, 상담 신청이 완료됐습니다`;
  form.hidden = true; form.style.display = 'none'; form.after(d); d.focus({ preventScroll: true }); d.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  d.lastChild.onclick = () => { d.remove(); form.reset(); $('.count span').textContent = 0; $$('[name=field]').forEach(i => i.disabled = false); form.hidden = false; form.style.display = ''; };
});

/* 내용 채우기 */
const sum = c => `<div class="sum" style="--v:${c.got / c.claim}"><p><span>돌려받은 돈</span><b>${won(c.got)}</b></p><i></i><p style="margin-top:8px"><span>받을 돈 ${won(c.claim)}</span><span>${c.months}개월 걸림</span></p></div>`;
$('.duo') && ($('.duo').innerHTML = LAWYERS.map((l, i) => `<a class="who up" style="--tone:${l.tone};--i:${i}" href="lawyers.html#${l.id}"><img src="images/${l.img}" alt=""><div><span>${l.role}</span><strong>${l.name}</strong><p>${l.line}</p></div></a>`).join(''));
$('.list') && ($('.list').innerHTML = CASES.slice(0, 4).map(c => `<article class="case up"><span class="tag">${c.type}</span><h3>${c.t}</h3>${sum(c)}</article>`).join(''));
$('#profs') && ($('#profs').innerHTML = LAWYERS.map(l => `<article class="prof" id="${l.id}"><div class="pic up" style="--tone:${l.tone}"><img src="images/${l.img}" alt="${l.name} 변호사"></div><div class="up"><h2>${l.name}<small>${l.role}</small></h2><p>${l.about}</p><h3>주로 맡는 일</h3><ul>${l.areas.map(a => `<li class="tag" style="background:var(--tone,${l.tone})">${a}</li>`).join('')}</ul><h3>이력</h3><ul class="v">${l.career.map(a => `<li>${a}</li>`).join('')}</ul></div></article>`).join(''));
if ($('.road')) {
  const show = k => { const list = k === 'yes' ? [1, 4, 5] : [0, 1, 2, 3, 4, 5]; $('.road').innerHTML = list.map((n, i) => `<li><b>${String(i + 1).padStart(2, '0')}</b><div><h3>${STEPS[n].t}</h3><p>${STEPS[n].d}</p></div><ul>${STEPS[n].more.map(m => `<li>${m}</li>`).join('')}</ul></li>`).join(''); $$('[data-road]').forEach(b => b.setAttribute('aria-pressed', b.dataset.road === k)); };
  $$('[data-road]').forEach(b => b.onclick = () => show(b.dataset.road)); show('no');
}
if ($('.chips')) {
  const kinds = ['전체', ...new Set(CASES.map(c => c.type))], g = $('.grid');
  $('.chips').innerHTML = kinds.map((k, i) => `<button type="button" aria-pressed="${!i}">${k}</button>`).join('');
  const show = k => { g.classList.remove('pop'); g.innerHTML = CASES.filter(c => k === '전체' || c.type === k).map(c => `<article class="card"><span class="tag">${c.type}</span><h3>${c.t}</h3><p>${c.story}</p><ul class="way">${c.path.map(p => `<li>${p}</li>`).join('')}</ul>${sum(c)}</article>`).join(''); void g.offsetWidth; g.classList.add('pop'); $$('.sum', g).forEach(s => see.observe(s)); };
  $('.chips').onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('.chips button').forEach(x => x.setAttribute('aria-pressed', x === b)); show(b.textContent); };
  queueMicrotask(() => show('전체'));
}

/* 화면에 들어올 때 한 번만 */
const see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); see.unobserve(e.target); } }), { rootMargin: '0px 0px -10%' });
$$('.up').forEach(e => see.observe(e));

/* 안쪽 페이지 머리 그림 */
const lead = $('.lead');
if (lead && !calm) {
  const [c, a, b] = $$('.lead>div'); let on = true, id = 0;
  const tick = t => { id = 0; if (!on || document.hidden) return; const s = scrollY, k = t / 1000, w = innerWidth; c.style.transform = `translate3d(0,${s * .22}px,0)`; a.style.transform = `translate3d(${Math.sin(k * 6.283 / M.mist[0].seconds) * w * M.mist[0].drift}px,${s * .12}px,0)`; b.style.transform = `translate3d(${Math.sin(k * 6.283 / M.mist[1].seconds + 2) * w * M.mist[1].drift}px,${s * .05}px,0)`; id = requestAnimationFrame(tick); };
  const go = () => { if (!id && on && !document.hidden) id = requestAnimationFrame(tick); };
  new IntersectionObserver(e => { on = e[0].isIntersecting; go(); }).observe(lead); document.addEventListener('visibilitychange', go);
}
// 다른 페이지에서 특정 위치로 들어왔을 때
if (location.hash.length > 1) addEventListener('load', () => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));
