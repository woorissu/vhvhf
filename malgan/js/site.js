/* 모든 페이지가 함께 쓰는 메뉴, 상담 신청서, 하단, 화면 채우기 */
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const M = MOTION, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
document.documentElement.style.cssText = `--rise:${M.reveal.distance}px;--rs:${M.reveal.seconds}s;--snap:${M.snap.seconds}s;--gap:${M.snap.gap}s`;
const won = n => n.toLocaleString('ko-KR') + '원', man = n => (n / 1e4).toLocaleString('ko-KR') + '만 원';
const jump = el => el.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
const ITEMS = Object.fromEntries(FIELDS.flatMap(f => f.items.map(x => [x.id, { ...x, f }])));
// 사진: small 은 좁은 화면에서 쓸 사진 이름
const pic = (n, alt, cls = '', small) => `<picture class="pic ${cls}">${small ? `<source media="(max-width:820px)" srcset="img/${small}.jpg">` : ''}<img src="img/${n}.jpg" alt="${alt}" loading="lazy" decoding="async"></picture>`;

// 폴라로이드: 화면에 들어올 때 플래시가 터지고 사진이 또렷해짐. tone 이 있으면 배경이 투명한 사진을 색 커튼 앞에 세움
const TONE = { eye: 'cut-main.webp', nose: 'cut-side.webp', line: 'cut-laugh.webp', skin: 'cut-wink.webp', petit: 'petit.jpg' };
const pola = (src, tone, cls = '', i = 0, alt = '') => `<div class="pola ${tone && src.endsWith('webp') ? 't-' + tone : 'full'} ${cls}" style="--n:${i}"><div class="shot"><img src="img/${src}" alt="${alt}" loading="lazy" decoding="async"></div></div>`;
const ICON = { tel: '<path d="M6.5 3.5l3 4-2 2.2a13 13 0 0 0 6.8 6.8l2.2-2 4 3c0 2-1.6 3.5-3.5 3.5A14.5 14.5 0 0 1 3 7c0-1.900 1.500-3.500 3.500-3.500z"/>', talk: '<path d="M12 4c5 0 9 3 9 6.900s-4 6.900-9 6.900l-1.500-.1L6.500 21l.8-4C4.700 15.800 3 13.500 3 10.900 3 7 7 4 12 4z"/>', cal: '<path d="M4 6.500h16V20H4zM4 10.500h16M8.500 4v4M15.500 4v4M9 15l2.200 2.200L15.500 13"/>' };
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
// 지금 진료 중인지 (한국 시간)
const seoul = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Seoul' })), today = seoul.getDay(), span = h => h ? `${h[0]}:00 ~ ${h[1]}:00` : '휴진';
const state = () => { const h = SITE.week[today], t = seoul.getHours() + seoul.getMinutes() / 60; return !h ? '오늘은 휴진입니다' : t < h[0] ? `오늘 ${h[0]}시에 시작합니다` : t >= h[1] ? '오늘 진료가 끝났습니다' : today !== 6 && t >= 13 && t < 14 ? '점심시간입니다' : '지금 진료 중입니다'; };

/* 메뉴 */
const here = location.pathname.split('/').pop() || 'index.html';
const MENU = [['treatments.html', '시술'], ['cost.html', '비용'], ['event.html', '이벤트'], ['consult.html', '상담 안내'], ['recovery.html', '회복 일정'], ['clinic.html', '병원 소개']];
document.body.insertAdjacentHTML('afterbegin', `<header id="top"><a class="logo" href="index.html">${SITE.name}</a>
<nav id="menu" aria-label="주요 메뉴">${MENU.map(([u, t]) => `<a href="${u}"${here === u ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<a class="btn" href="#contact">상담 예약</a></nav>
<button id="burger" type="button" aria-label="메뉴" aria-expanded="false" aria-controls="menu"><i></i><i></i></button></header>`);
const head = $('#top'), burger = $('#burger');
const menu = on => { head.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; };
burger.onclick = () => menu(!head.classList.contains('open'));
$('#menu').addEventListener('click', e => e.target.closest('a') && menu(false));
addEventListener('keydown', e => e.key === 'Escape' && menu(false));
const bar = () => { const hero = $('#hero'); head.classList.toggle('solid', scrollY > (hero ? 120 : 40)); };
addEventListener('scroll', bar, { passive: true }); bar();

/* 담은 이벤트: 페이지를 옮겨도 남아 있음 */
let cart = []; try { cart = (JSON.parse(localStorage.getItem('malgan-events')) || []).filter(id => EVENTS.some(e => e.id === id)); } catch { }
const was = e => e.was || e.parts.reduce((s, p) => s + p[1], 0), off = e => Math.round((1 - e.now / was(e)) * 100);
const until = m => { const d = new Date(), e = new Date(d.getFullYear(), d.getMonth() + m, 0), f = x => `${x.getFullYear()}. ${x.getMonth() + 1}. ${x.getDate()}.`; return `${f(new Date(d.getFullYear(), d.getMonth(), 1))} ~ ${f(e)}`; };
const picked = () => {
  $$('[data-pick]').forEach(b => { const on = cart.includes(b.dataset.pick); b.setAttribute('aria-pressed', on); b.textContent = on ? '상담 신청서에 담음' : '상담에 담기'; });
  const box = $('#picked'); if (!box) return; const l = cart.map(id => EVENTS.find(e => e.id === id)), young = !$('#guard').hidden, can = e => !young || !e.who.includes('19세 이상');
  box.hidden = !l.length;
  box.innerHTML = l.length ? `<p class="lab"><span>담은 이벤트</span></p><ul>${l.map(e => `<li><span>${e.t}</span><b>${can(e) ? won(e.now) : '19세 이상만'}</b><button type="button" data-drop="${e.id}" aria-label="${e.t} 빼기"></button></li>`).join('')}</ul><p class="sum"><span>합계</span><b>${won(l.filter(can).reduce((s, e) => s + e.now, 0))}</b></p>` : '';
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pick],[data-drop]'); if (!b) return;
  const id = b.dataset.pick || b.dataset.drop; cart = cart.includes(id) ? cart.filter(x => x !== id) : [...cart, id];
  try { localStorage.setItem('malgan-events', JSON.stringify(cart)); } catch { } picked();
});

/* 상담 신청서, 하단 */
const opts = (name, list, type = 'radio') => list.map(v => `<label><input type="${type}" name="${name}" value="${v}"><span>${v}</span></label>`).join('');
$('main').insertAdjacentHTML('afterend', `<section id="contact" class="block"><div class="wrap ask">
<aside><h2>상담 예약</h2><p>영업시간 안에 전화로 시간을 정해 드립니다. 상담한 날 결정하지 않으셔도 됩니다.</p>
<div class="ways"><button type="button" data-way="전화 상담">${icon('tel')}<span><b>전화 상담</b>${SITE.tel}</span></button><button type="button" class="kakao" data-way="카카오톡 상담">${icon('talk')}<span><b>카카오톡 상담</b>평일 10:00 ~ 18:00</span></button><button type="button" class="naver" data-way="네이버 예약">${icon('cal')}<span><b>네이버 예약</b>빈 시간 바로 확인</span></button></div>
${pola('cut-side.webp', 'nose', 'up', 0)}</aside>
<form novalidate><div id="picked" aria-live="polite" hidden></div>
<div class="pair"><div data-need="name"><label class="lab" for="f-name"><span>이름 <em>*</em></span></label><input id="f-name" name="name" type="text" autocomplete="name" placeholder="예) 홍길동" aria-describedby="e-name"><p class="err" id="e-name">이름을 적어주세요.</p></div>
<div data-need="phone"><label class="lab" for="f-phone"><span>연락처 <em>*</em></span></label><input id="f-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" maxlength="13" placeholder="010-1234-5678" aria-describedby="e-phone"><p class="err" id="e-phone">연락받으실 번호를 끝까지 적어주세요.</p></div></div>
<fieldset data-need="age"><legend class="lab"><span>나이 <em>*</em></span></legend><div class="pick two">${opts('age', FORM.age)}</div><p class="err">나이를 골라주세요.</p></fieldset>
<div data-need="guard" id="guard" hidden><label class="lab" for="f-guard"><span>보호자 연락처 <em>*</em></span></label><input id="f-guard" name="guard" type="tel" inputmode="numeric" maxlength="13" placeholder="010-1234-5678" aria-describedby="e-guard"><p class="err" id="e-guard">보호자 번호를 끝까지 적어주세요.</p><p class="note">19세 미만은 보호자와 통화한 뒤 예약을 확정합니다.</p></div>
<fieldset data-need="field"><legend class="lab"><span>상담 부위 <em>*</em></span><small>3개까지 고를 수 있습니다.</small></legend><div class="pick three">${opts('field', FORM.field, 'checkbox')}</div><p class="err">상담 부위를 골라주세요.</p></fieldset>
<div class="pair"><fieldset data-need="way"><legend class="lab"><span>상담 방식 <em>*</em></span></legend><div class="pick two">${opts('way', FORM.way)}</div><p class="err">상담 방식을 골라주세요.</p></fieldset>
<fieldset data-need="past"><legend class="lab"><span>시술 경험 <em>*</em></span></legend><div class="pick two">${opts('past', FORM.past)}</div><p class="err">시술 경험을 골라주세요.</p></fieldset></div>
<fieldset data-need="when"><legend class="lab"><span>원하는 시간 <em>*</em></span></legend><div class="pick four">${opts('when', FORM.when)}</div><p class="err">원하는 시간을 골라주세요.</p></fieldset>
<div><label class="lab" for="f-text"><span>고민 내용</span><small>선택</small></label><textarea id="f-text" name="text" maxlength="500" placeholder="고민되는 부위, 원하는 수술 시기, 복용 중인 약이 있으면 적어주세요."></textarea><p class="count"><span>0</span>/500</p></div>
<div class="agree" data-need="agree"><label><input type="checkbox" name="agree"><span>(필수) 개인정보와 건강정보 수집에 동의합니다.</span></label><button type="button" id="policy">내용 보기</button><p class="err">동의하셔야 접수할 수 있습니다.</p></div>
<button class="btn" type="submit">상담 예약 신청</button>
</form></div></section>
<footer><div class="wrap"><div><strong>${SITE.name}</strong>${SITE.place}<br>${SITE.tel}, ${SITE.mail}</div><small>수술과 시술 뒤에는 출혈, 감염, 염증, 흉터, 비대칭, 감각 변화 같은 부작용이 생길 수 있고 결과는 사람마다 다릅니다. 의료진과 충분히 상담한 뒤 결정하시기 바랍니다.<br><br>포트폴리오용 가상 브랜드입니다. 병원, 의료진, 금액, 이벤트는 모두 예시이고 사진은 AI로 만든 가상 인물입니다. 의료 정보는 일반적인 안내이며 진단이나 처방이 아닙니다.</small></div></footer>
<div id="quick"><button type="button" data-way="전화 상담">전화</button><button type="button" data-way="카카오톡 상담">카카오톡</button><a href="#contact">상담 예약</a></div>
<dialog id="d-policy" aria-labelledby="pt"><h3 id="pt">개인정보와 건강정보 수집 안내</h3><p>수집 항목: 이름, 연락처, 나이, 보호자 연락처(19세 미만), 상담 부위, 시술 경험, 고민 내용<br>이용 목적: 상담 예약과 진료 준비<br>보관 기간: 상담이 끝난 뒤 바로 삭제, 진료로 이어지면 의료법에 따라 보관</p><p>이 페이지는 샘플이라 입력한 내용이 저장되거나 전송되지 않습니다.</p><form method="dialog"><button class="btn">확인</button></form></dialog>
<dialog id="d-way" aria-labelledby="wt"><h3 id="wt"></h3><p>샘플 화면이라 연결되어 있지 않습니다. 실제 홈페이지에서는 이 버튼을 누르면 바로 연결됩니다.</p><form method="dialog"><button class="btn">확인</button></form></dialog>`);
$$('[data-way]').forEach(b => b.onclick = () => { $('#wt').textContent = b.dataset.way; $('#d-way').showModal(); });
const form = $('.ask form'); picked();
$('#policy').onclick = () => $('#d-policy').showModal();
const chosen = n => () => $(`[name=${n}]:checked`, form);
const tel = q => /^0\d{1,2}-\d{3,4}-\d{4}$/.test($(q).value);
const check = { name: () => $('#f-name').value.trim().length > 1, phone: () => tel('#f-phone'), guard: () => $('#guard').hidden || tel('#f-guard'), age: chosen('age'), field: chosen('field'), way: chosen('way'), past: chosen('past'), when: chosen('when'), agree: chosen('agree') };
const mark = box => { const ok = !!check[box.dataset.need](); box.classList.toggle('bad', !ok); $$('input[type=text],input[type=tel]', box).forEach(i => i.setAttribute('aria-invalid', !ok)); return ok; };
form.addEventListener('input', e => {
  const t = e.target;
  if (t.type === 'tel') { // 숫자만 적어도 하이픈이 자동으로 들어감
    const n = t.value.replace(/\D/g, '').slice(0, 11), a = n.startsWith('02') ? 2 : 3, mid = n.length > a + 7 ? 4 : 3;
    t.value = n.length <= a ? n : n.length <= a + 3 ? `${n.slice(0, a)}-${n.slice(a)}` : `${n.slice(0, a)}-${n.slice(a, a + mid)}-${n.slice(a + mid, a + mid + 4)}`;
  }
  if (t.id === 'f-text') $('.count span').textContent = t.value.length;
  if (t.name === 'age') { $('#guard').hidden = t.value !== FORM.age[1]; picked(); }
  if (t.name === 'field') { const l = $$('[name=field]', form), full = l.filter(i => i.checked).length >= 3; l.forEach(i => i.disabled = full && !i.checked); }
  const box = t.closest('[data-need]'); if (box?.classList.contains('bad')) mark(box);
});
form.addEventListener('submit', e => {
  e.preventDefault();
  const wrong = $$('[data-need]', form).filter(b => !mark(b));
  if (wrong.length) { $('input', wrong[0]).focus({ preventScroll: true }); jump(wrong[0]); return; }
  const who = $('#f-name').value.trim(), d = document.createElement('div'); d.className = 'done'; d.tabIndex = -1;
  d.innerHTML = '<h3></h3><p>샘플 화면이라 실제로 전송되지는 않았습니다. 실제 홈페이지에서는 여기서 접수 알림이 전달됩니다.</p><button class="btn" type="button">다시 작성하기</button>';
  d.firstChild.textContent = `${who}님, 상담 예약이 접수됐습니다`;
  form.style.display = 'none'; form.after(d); d.focus({ preventScroll: true }); jump(d);
  d.lastChild.onclick = () => { d.remove(); form.reset(); $('#guard').hidden = true; picked(); $$('[name=field]', form).forEach(i => i.disabled = false); $('.count span').textContent = 0; form.style.display = ''; };
});

/* 탭: 눌러서 바꾸고, 방향키로도 옮김 */
const rise = p => { if (!calm) $$('.in', p).forEach((c, k) => c.animate([{ opacity: 0, transform: `translateY(${M.panel.distance}px)` }, { opacity: 1, transform: 'none' }], { duration: M.panel.seconds * 1000, delay: Math.min(k, 8) * M.panel.step * 1000, fill: 'backwards', easing: 'cubic-bezier(.2,.7,.2,1)' })); };
const tabs = (el, list, body, first = 0) => {
  const n = el.dataset.fill;
  el.innerHTML = `<div class="tabs" role="tablist">${list.map((x, i) => `<button type="button" role="tab" id="${n}-t${i}" aria-controls="${n}-p" aria-selected="${i === first}" tabindex="${i === first ? 0 : -1}">${x.t}</button>`).join('')}</div><div class="panel" role="tabpanel" id="${n}-p"></div>`;
  const bs = $$('.tabs button', el), p = $('.panel', el);
  const show = (i, move = true) => { bs.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; }); p.setAttribute('aria-labelledby', bs[i].id); p.innerHTML = body(list[i], i); picked(); if (move) rise(p); };
  bs.forEach((b, i) => { b.onclick = () => show(i); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const k = (i + d + bs.length) % bs.length; show(k); bs[k].focus(); } }; });
  show(first, false); return show;
};
const faq = l => l.map(([q, a], i) => `<details class="up"${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('');
const CELL = ['수술 시간', '마취', '입원', '실밥 제거', '일상 복귀'];
const sheet = x => `<dl class="cells">${x.cell.map((c, i) => `<div><dt>${CELL[i]}</dt><dd>${c}</dd></div>`).join('')}</dl><div class="more3"><div><h4>수술 방법</h4><p>${x.how}</p></div><div><h4>이런 분께 권합니다</h4><ul>${x.who.map(w => `<li>${w}</li>`).join('')}</ul></div><div><h4>생길 수 있는 부작용</h4><p>${x.risk}</p></div></div>`;
const deal = e => `<article class="deal in"><header><small>${FIELDS.find(f => f.id === e.f).t}</small><h3>${e.t}</h3></header>
<div class="price"><p><s>${won(was(e))}</s><i>${off(e)}%</i></p><b>${won(e.now)}</b>${e.parts ? `<small>${e.parts.map(p => `${p[0]} ${man(p[1])}`).join(', ')}</small>` : ''}</div>
<dl><div><dt>기간</dt><dd>${until(e.months)}</dd></div><div><dt>대상</dt><dd>${e.who}</dd></div><div><dt>포함</dt><dd>${e.in}</dd></div><div><dt>별도</dt><dd>${e.out}</dd></div></dl><button type="button" class="line" data-pick="${e.id}" aria-pressed="false">상담에 담기</button></article>`;

/* 화면 채우기: data-fill 이름과 같은 함수가 내용을 넣음 */
const FILL = {
  bar: e => { const v = EVENTS.find(x => x.main); e.innerHTML = [['#place', 'camera', state(), `${'일월화수목금토'[today]}요일 <em>${span(SITE.week[today])}</em>`], ['event.html', 'cherry', '이달의 이벤트', `${v.t} <em>${man(v.now)}</em>`], ['#cost', 'tint', '예상 비용 확인', `시술 ${Object.keys(ITEMS).length}가지 영수증`], ['#contact', 'mirror', '상담 예약', '첫 상담 약 1시간']].map(([u, p, t, d]) => `<a href="${u}"><img src="img/p-${p}.webp" alt=""><span><b>${t}</b>${d}</span></a>`).join(''); },
  grid: e => e.innerHTML = FIELDS.map((f, i) => `<li class="snap" style="--n:${i}"><a href="treatments.html#${f.id}">${pic(f.img, '')}<div><h3>${f.t}</h3><p>${f.d}</p></div></a></li>`).join(''),
  worry: e => {
    e.innerHTML = `<div class="look"></div><div><ul class="worry" role="tablist" aria-label="고민">${WORRY.map((w, i) => `<li role="presentation"><button type="button" role="tab" id="w-${i}" aria-controls="w-p" aria-selected="${!i}">${w.t}</button></li>`).join('')}</ul><div class="found" id="w-p" role="tabpanel"></div></div>`;
    const bs = $$('button', e), p = $('.found', e), look = $('.look', e); let now;
    const show = (i, move) => {
      const w = WORRY[i], f = ITEMS[w.go[0]].f.id; bs.forEach((b, k) => b.setAttribute('aria-selected', k === i)); p.setAttribute('aria-labelledby', 'w-' + i);
      if (f !== now) { now = f; look.innerHTML = pola(TONE[f], f, move ? 'on' : 'up'); if (!move) return void (look.dataset.first = 1, fillIn(w)); } // 부위가 바뀌면 사진도 플래시와 함께 바뀜
      fillIn(w); if (move) rise(p);
    };
    const fillIn = w => p.innerHTML = `<p class="lead2 in">${w.d}</p><div class="hits">${w.go.map(id => { const x = ITEMS[id], k = COST[id]; return `<a class="in" href="treatments.html#${id}"><h3>${x.t}</h3><p>${x.one}</p><dl><div><dt>시간</dt><dd>${x.cell[0]}</dd></div><div><dt>일상 복귀</dt><dd>${x.cell[4]}</dd></div><div><dt>비용</dt><dd>${k.unit ? k.unit + ' ' : ''}${man(k.cost * 1e4)}</dd></div></dl></a>`; }).join('')}</div>`;
    bs.forEach((b, i) => b.onclick = () => show(i, true)); show(0);
  },
  menu: e => {
    const find = h => { const f = FIELDS.findIndex(x => x.id === h || x.items.some(i => i.id === h)); return f < 0 ? 0 : f; };
    const id = () => decodeURIComponent(location.hash.slice(1)), body = f => `<div class="book">${pic(f.img + '-t', '', 'tall', f.img)}<div>${f.items.map(x => `<details class="op in" id="${x.id}"${x.id === id() ? ' open' : ''}><summary><h3>${x.t}</h3><p>${x.one}</p><span>${x.cell[0]}</span></summary>${sheet(x)}</details>`).join('')}</div></div>`;
    const show = tabs(e, FIELDS, body, find(id()));
    if (!ITEMS[id()]) $('.op', e).open = true;
    const go = () => { const h = id(); if (!ITEMS[h] && !FIELDS.some(f => f.id === h)) return; show(find(h)); const x = document.getElementById(h); if (x) x.open = true; else $('.op', e).open = true; (x || e).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); };
    addEventListener('hashchange', go); if (id() && id() !== 'contact') addEventListener('load', () => (document.getElementById(id()) || e).scrollIntoView({ behavior: 'instant' }));
    e.addEventListener('click', x => { if (x.target.closest('.tabs')) $('.op', e).open = true; });
  },
  deals: e => e.innerHTML = EVENTS.filter(x => x.main).map(deal).join(''),
  dealsall: e => { const l = [{ t: '전체' }, ...FIELDS.filter(f => EVENTS.some(x => x.f === f.id))]; tabs(e, l, f => `<div class="deals">${EVENTS.filter(x => !f.id || x.f === f.id).map(deal).join('')}</div>`); },
  month: e => e.textContent = `${new Date().getMonth() + 1}월 이벤트`, rules: e => e.innerHTML = EVENT_RULES.map(r => `<li>${r}</li>`).join(''),
  minor: e => e.innerHTML = MINOR.rows.map(([t, w, d, c], i) => `<li class="up" style="--i:${i}"><i class="tag t-${c}">${w}</i><h3>${t}</h3><p>${d}</p></li>`).join(''),
  papers: e => e.innerHTML = MINOR.docs.map(([t, d]) => `<li><h4>${t}</h4><p>${d}</p></li>`).join(''),
  cost: e => {
    const st = { f: 0, id: 'suture', sleep: 0, age: 0 }, radio = (n, l, v) => `<div class="pick auto">${l.map(([k, t]) => `<label><input type="radio" name="c-${n}" value="${k}"${k == v ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
    e.innerHTML = '<form class="ask3" aria-label="비용 확인"></form><div class="slot"><div class="mouth" aria-hidden="true"></div><div class="feed"><div class="paper" aria-live="polite"></div></div></div>';
    const f = $('form', e), out = $('.paper', e), kinds = () => { const l = ITEMS[st.id].cell[1].split(' 또는 '); return l.length > 1 && l.every(x => x in EXTRA) ? l : []; };
    const ask = () => f.innerHTML = `<fieldset><legend class="lab"><span>나이</span></legend>${radio('age', FORM.age.map((t, i) => [i, t]), st.age)}</fieldset><fieldset><legend class="lab"><span>부위</span></legend>${radio('f', FIELDS.map((x, i) => [i, x.t]), st.f)}</fieldset><fieldset><legend class="lab"><span>시술</span></legend>${radio('id', FIELDS[st.f].items.map(x => [x.id, x.t]), st.id)}</fieldset>${kinds().length ? `<fieldset><legend class="lab"><span>마취</span></legend>${radio('sleep', kinds().map((t, i) => [i, t + '마취']), st.sleep)}</fieldset>` : ''}`;
    const print = move => {
      const x = ITEMS[st.id], k = COST[st.id], ev = !st.age && EVENTS.find(v => v.item === st.id), inc = ev ? ev.inc : [], sleep = kinds()[st.sleep] || (x.cell[1] in EXTRA ? x.cell[1] : ''), W1 = 1e4, D = new Date();
      const young = st.age && !k.free, no = st.age && x.f.id === 'petit', rows = [[`${x.t}${k.unit ? ` ${k.unit}` : ''}`, k.cost * W1]];
      if (ev) rows.push(['이달의 이벤트', ev.now - ev.was]);
      if (sleep) rows.push([sleep + '마취', inc.includes(sleep) ? 0 : EXTRA[sleep] * W1]);
      if (!k.free) rows.push(['수술 전 검사', inc.includes('test') ? 0 : EXTRA.test * W1]);
      if (k.ct) rows.push(['3D CT', EXTRA.ct * W1]);
      const sum = rows.reduce((a, r) => a + r[1], 0), hide = young || no;
      out.innerHTML = `<header class="in"><b>${SITE.name}</b><span>${D.getFullYear()}. ${D.getMonth() + 1}. ${D.getDate()}.</span></header>${hide ? `<p class="in big">${no ? '19세 이상만 받는 시술입니다' : '보호자와 함께 상담한 뒤<br>비용을 안내합니다'}</p><p class="in">${no ? '급하지 않은 시술은 성인이 된 뒤에 권합니다.' : BONE.includes(st.id) ? '뼈가 자라는 부위라 성장이 끝났는지 먼저 확인합니다.' : '시력과 눈꺼풀 상태, 회복 기간을 보호자께도 설명합니다.'}</p>` : `<ul>${rows.map(([t, v]) => `<li class="in${v < 0 ? ' cut' : ''}"><span>${t}</span><b>${v ? won(v) : '포함'}</b></li>`).join('')}</ul><p class="in sum"><span>예상 합계</span><b>${won(sum)}</b></p>`}<dl class="in"><div><dt>걸리는 시간</dt><dd>${x.cell[0]}</dd></div><div><dt>일상 복귀</dt><dd>${x.cell[4]}</dd></div></dl><p class="in tiny">${no ? '피부 관리나 제모는 보호자 동의 뒤 받으실 수 있습니다.' : hide ? '진료 뒤 항목별 견적서로 안내합니다.' : `부가세 포함 예시 금액입니다. 정확한 비용은 진료 뒤 견적서로 안내합니다.${st.age ? ' 19세 미만은 보호자 동의가 필요합니다.' : ''}`}</p><button type="button" class="btn in">${young && !no ? '보호자와 상담 예약' : '이 내용으로 상담 예약'}</button>`;
      if (move && !calm) { const R = M.receipt; out.animate([{ transform: 'translateY(-101%)' }, { transform: 'none' }], { duration: R.seconds * 1000, easing: 'steps(22,end)' }); $$('.in', out).forEach((n, i) => n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: R.seconds * 350 + i * R.line * 1000, fill: 'backwards' })); }
      $('.btn', out).onclick = () => { // 고른 내용을 상담 신청서에 옮겨 적음
        const set = (n, v) => { const i = $$(`[name=${n}]`, form).find(z => z.value === v); if (i && !i.checked && !i.disabled) i.click(); };
        set('age', FORM.age[st.age]); set('field', x.f.t); const t = $('#f-text'); t.value = `${x.t}${sleep && !hide ? `, ${sleep}마취` : ''}${hide ? '' : `, 예상 합계 ${won(sum)}`}`; $('.count span').textContent = t.value.length; $('#contact').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
      };
    };
    f.addEventListener('submit', v => v.preventDefault());
    f.addEventListener('change', v => { const n = v.target.name.slice(2), a = v.target.value; st[n] = n === 'id' ? a : +a; if (n === 'f') st.id = FIELDS[st.f].items[0].id; if (n === 'f' || n === 'id') st.sleep = 0; if (n !== 'age') { ask(); $(`[name=c-${n}]:checked`, f)?.focus({ preventScroll: true }); } print(true); });
    ask(); print(false);
  },
  steps: e => e.innerHTML = STEPS.map((s, i) => `<li>${s.bill ? `<div class="pola up t-${s.tone}" style="--n:${i % 3}"><div class="shot"><div class="bill"><b>견적서</b><span>시술비<i></i></span><span>마취<i></i></span><span>검사<i></i></span><span class="t">합계<i></i></span></div></div></div>` : pola(s.img, s.tone, 'up' + (s.prop ? ' thing' : ''), i % 3)}<p class="time">${s.time}</p><h3><i>${i + 1}</i>${s.t}</h3><p>${s.d}</p></li>`).join(''),
  ready: e => tabs(e, READY, g => `<ul class="ready">${g.list.map(([t, d]) => `<li class="in"><h3>${t}</h3><p>${d}</p></li>`).join('')}</ul>`),
  safe: e => e.innerHTML = SAFE.slice(0, +e.dataset.max || 99).map((s, i) => `<li class="up" style="--i:${i % 2}"><h3>${s.t}</h3><p>${s.d}</p></li>`).join(''),
  doctors: e => e.innerHTML = DOCTORS.map((d, i) => `<article class="up" style="--i:${i}"><h3>${d.name}</h3><p class="role">${d.role}</p><dl><div><dt>진료 분야</dt><dd>${d.area}</dd></div><div><dt>진료 요일</dt><dd>${d.day}</dd></div><div><dt>약력</dt><dd>${d.d.join('<br>')}</dd></div></dl></article>`).join(''),
  hours: e => {
    const lo = 9, hi = 22, at = h => (h - lo) / (hi - lo) * 100;
    e.innerHTML = `<div class="open up"><p class="now">${state()}</p><ol class="week">${[1, 2, 3, 4, 5, 6, 0].map(d => { const h = SITE.week[d]; return `<li${d === today ? ' class="today" aria-current="date"' : ''}><b>${'일월화수목금토'[d]}</b><span class="rod">${h ? `<i style="left:${at(h[0])}%;right:${100 - at(h[1])}%"></i>` : ''}</span><small>${span(h)}</small></li>`; }).join('')}</ol><p class="note">${SITE.lunch} 공휴일은 쉽니다.</p></div>
<div class="map up" style="--i:1"><svg viewBox="0 0 640 440" role="img" aria-label="${SITE.way}"><rect width="640" height="440" fill="#e8eefb"/><g fill="#fff"><path d="M0 250h640v46H0zM232 0h40v440h-40zM470 0h28v250h-28zM0 96h232v22H0zM272 150h198v20H272zM498 120h142v20H498zM272 360h368v20H272z"/></g><g fill="#d5f0e3"><path d="M20 316h192v104H20z"/></g><g fill="#dbe3f6"><path d="M20 138h90v94h-90zM126 138h88v94h-88zM20 18h192v60H20zM290 18h162v114H290zM516 18h106v84H516zM516 158h106v74H516zM290 190h70v42h-70zM290 314h150v28H290zM460 314h162v28H460zM290 398h332v30H290z"/></g><path d="M0 273h640" stroke="#3c5bd0" stroke-width="7" stroke-dasharray="2 0" opacity=".25"/><path d="M150 273h102V160h138" fill="none" stroke="#1f3fa8" stroke-width="4" stroke-dasharray="1 10" stroke-linecap="round"/><g><rect x="82" y="254" width="104" height="38" rx="3" fill="#3c5bd0"/><text x="134" y="279" text-anchor="middle" fill="#fff" font-size="17">○○역 2번</text></g><path class="pinmark" d="M400 164c-17-22-26-34-26-47a26 26 0 1 1 52 0c0 13-9 25-26 47z" fill="#e0315a"/><circle class="pinmark" cx="400" cy="117" r="9" fill="#fff"/></svg><div><h3>${SITE.name}</h3><p>${SITE.place}<br>${SITE.way}</p></div></div>`;
  },
  faq: e => e.innerHTML = faq(FAQ.slice(0, 6)), faqall: e => e.innerHTML = faq(FAQ),
  alert: e => e.innerHTML = ALERT.map(a => `<li>${a}</li>`).join(''),
  plan: e => {
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, day = d => `${d.getMonth() + 1}월 ${d.getDate()}일`, wk = d => '일월화수목금토'[d.getDay()];
    const add = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; }; let sat = add(7); while (sat.getDay() !== 6) sat.setDate(sat.getDate() + 1);
    e.innerHTML = `<form class="set"><label><span class="lab"><span>수술 종류</span></span><select id="p-op">${RECOVERY.map((r, i) => `<option value="${i}">${r.t}</option>`).join('')}</select></label><label><span class="lab"><span>수술 날짜</span></span><input type="date" id="p-day" value="${iso(sat)}" min="${iso(add(0))}"></label></form><div class="result" aria-live="polite"></div>`;
    const out = $('.result', e), run = move => {
      const r = RECOVERY[+$('#p-op').value], v = $('#p-day').value; if (!v) return; const [y, m, d] = v.split('-').map(Number), at = n => new Date(y, m - 1, d + n), last = r.rows.at(-1)[0];
      out.innerHTML = `<ul class="keys">${r.rows.filter(x => x[3]).map(x => `<li class="in"><span>${x[3]}</span><b>${day(at(x[0]))}</b><small>${wk(at(x[0]))}요일, 수술 뒤 ${x[0]}일</small></li>`).join('')}</ul>
<div class="rail" aria-hidden="true">${r.rows.map(x => `<i style="left:${Math.sqrt(x[0] / last) * 100}%"${x[3] ? ' class="k"' : ''}></i>`).join('')}</div>
<ol class="days"><li class="in"><p><b>${day(at(0))}</b><small>${wk(at(0))}, 수술일</small></p><h3>수술, 회복실에서 안정</h3><p>마취가 깬 뒤 보호자와 함께 귀가합니다.</p></li>${r.rows.map(x => `<li class="in${x[3] ? ' k' : ''}"><p><b>${day(at(x[0]))}</b><small>${wk(at(x[0]))}, ${x[0]}일 뒤</small></p><h3>${x[1]}</h3><p>${x[2]}</p></li>`).join('')}</ol>`;
      if (move) rise(out);
    };
    e.addEventListener('change', () => run(true)); $('.set', e).addEventListener('submit', x => x.preventDefault()); run();
  }
};
$$('[data-fill]').forEach(e => FILL[e.dataset.fill](e)); picked();
$$('[data-pic]').forEach(e => e.outerHTML = pic(e.dataset.pic, e.dataset.alt || '', e.className, e.dataset.small));

/* 화면에 들어올 때 한 번만 */
const see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); see.unobserve(e.target); } }), { rootMargin: '0px 0px -8%' });
$$('.up,.snap').forEach(e => see.observe(e));
// 다른 페이지에서 특정 위치로 들어왔을 때
if (location.hash.length > 1 && here !== 'treatments.html') addEventListener('load', () => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));

/* 안쪽 페이지 맨 위: 소품이 마우스를 따라 조금씩 다르게 움직임 */
if (!calm && $('.lead')) addEventListener('pointermove', e => { if (e.pointerType === 'mouse') $$('.bit').forEach((b, i) => b.style.translate = `${(e.clientX / innerWidth - .5) * -M.lead.mouse * (1 + i % 3 * .6)}px ${(e.clientY / innerHeight - .5) * -M.lead.mouse * (1 + i % 2 * .7)}px`); }, { passive: true });
