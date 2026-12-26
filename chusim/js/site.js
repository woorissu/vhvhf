/* 모든 페이지가 함께 쓰는 메뉴, 문의폼, 하단, 빠른 메뉴와 화면 채우기 */
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const M = MOTION, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
document.documentElement.style.cssText = `--rise:${M.reveal.distance}px;--rs:${M.reveal.seconds}s;--mq:${M.marquee.seconds}s;--dr:${M.hero.driftSeconds}s;--fade:${M.hero.fade}s;--bd:${M.board.seconds}s`;
const I = {
  scale: '<path d="M12 4v16M7 20h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>', report: '<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h5M14 3v5h5"/>',
  phone: '<path d="M5 3h4l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>', pen: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>', pin: '<path d="M12 21s7-6.5 7-11.5A7 7 0 0 0 5 9.5C5 14.5 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', up: '<path d="M6 14l6-6 6 6"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', go: '<path d="M4 12h15M13 6l6 6-6 6"/>'
};
const ico = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

/* 메뉴 */
const here = (location.pathname.split('/').pop() || 'index.html').replace(/^[^.]+$/, '$&.html');
const MENU = [['about.html', '변호사 소개'], ['process.html', '채권추심절차'], ['cost.html', '비용안내'], ['info.html', '법률정보'], ['cases.html', '성공사례'], ['news.html', '법률소식'], ['location.html', '오시는길']];
document.body.insertAdjacentHTML('afterbegin', `<header id="top"><div class="wrap"><a class="logo" href="index.html">${SITE.name}</a>
<nav id="menu" aria-label="주요 메뉴">${MENU.map(([u, t]) => `<a href="${u}"${here === u ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<a class="btn lamp" href="#contact">상담신청</a></nav>
<button id="burger" type="button" aria-label="메뉴" aria-expanded="false" aria-controls="menu"><i></i><i></i></button></div></header>`);
const head = $('#top'), burger = $('#burger');
const menu = on => { head.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; };
burger.onclick = () => menu(!head.classList.contains('open'));
$('#menu').addEventListener('click', e => e.target.closest('a') && menu(false));
addEventListener('keydown', e => e.key === 'Escape' && menu(false));

/* 상담 신청, 하단, 빠른 메뉴 */
const opts = (name, list, type) => list.map(v => `<label><input type="${type}" name="${name}" value="${v}"><span>${v}</span></label>`).join('');
$('main').insertAdjacentHTML('afterend', `<section id="contact" class="night"><div class="wrap ask">
<aside><h2>${SITE.short}과<br>상담하기</h2><p>받을 금액과 거래 시기, 가지고 계신 자료를 적어주세요. 대표변호사가 소멸시효와 회수 가능성을 확인해 접수 순서대로 연락드립니다.</p>
<dl><div><dt>전화</dt><dd>${SITE.tel}</dd></div><div><dt>상담 시간</dt><dd>${SITE.hours}</dd></div><div><dt>오시는 길</dt><dd>${SITE.place}</dd></div></dl></aside>
<form novalidate>
<div data-need="name"><label class="lab" for="f-name"><span>이름 <em>*</em></span></label><input id="f-name" name="name" type="text" autocomplete="name" placeholder="예) 홍길동" aria-describedby="e-name"><p class="err" id="e-name">이름을 적어주세요.</p></div>
<div data-need="phone"><label class="lab" for="f-phone"><span>연락처 <em>*</em></span></label><input id="f-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" maxlength="13" placeholder="010-1234-5678 또는 02-1234-5678" aria-describedby="e-phone"><p class="err" id="e-phone">연락받으실 번호를 끝까지 적어주세요.</p></div>
<fieldset data-need="amount"><legend class="lab"><span>채권 금액 <em>*</em></span></legend><div class="pick">${opts('amount', FORM.amount, 'radio')}</div><p class="err">금액대를 하나 골라주세요.</p></fieldset>
<fieldset data-need="field"><legend class="lab"><span>문의 분야 <em>*</em></span><small>최대 3개까지 선택하실 수 있습니다.</small></legend><div class="pick">${opts('field', FORM.field, 'checkbox')}</div><p class="err">문의 분야를 하나 이상 골라주세요.</p></fieldset>
<fieldset data-need="route"><legend class="lab"><span>알게 된 경로 <em>*</em></span></legend><div class="round">${opts('route', FORM.route, 'radio')}</div><p class="err">알게 된 경로를 골라주세요.</p></fieldset>
<div data-need="text"><label class="lab" for="f-text"><span>상담 내용 <em>*</em></span></label><textarea id="f-text" name="text" maxlength="500" placeholder="채무자와의 관계, 채권 발생 경위, 현재 상황을 적어주세요." aria-describedby="e-text"></textarea><p class="count"><span>0</span>/500</p><p class="err" id="e-text">지금 상황을 한 줄이라도 적어주세요.</p></div>
<div class="agree" data-need="agree"><label><input type="checkbox" name="agree"><span>(필수) 개인정보 수집에 동의합니다.</span></label><button type="button" id="policy">내용 보기</button><p class="err">동의하셔야 접수할 수 있습니다.</p></div>
<input class="trap" name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">
<p class="err" id="e-send" role="alert"></p><button class="btn" type="submit">상담 신청하기</button>
</form></div></section>
<footer><div class="wrap"><div><strong>${SITE.name}</strong>${SITE.place}<br>${SITE.tel}</div><small>제안용 시안입니다. 사무소 이름, 연락처, 변호사 이력은 예시이고 인물은 AI로 만든 이미지입니다. 성공사례의 결과는 사건마다 다를 수 있습니다.</small></div></footer>
<div id="quick" aria-label="빠른 메뉴"><a href="tel:${SITE.tel}">${ico('phone')}전화상담</a><a href="#contact" class="lamp">${ico('pen')}온라인 상담</a><a href="location.html">${ico('pin')}오시는길</a><a href="#" class="top" aria-label="맨 위로">${ico('up')}TOP</a></div>
<dialog aria-labelledby="pt"><h3 id="pt">개인정보 수집 안내</h3><p>수집 항목: 이름, 연락처, 상담 내용<br>이용 목적: 상담 답변<br>보관 기간: 상담이 끝난 뒤 바로 삭제</p>${DEMO ? '<p>시연용 페이지라 입력한 내용은 지금 보고 있는 브라우저에만 저장되고, 어디로도 전송되지 않습니다.</p>' : ''}<form method="dialog"><button class="btn">확인</button></form></dialog>`);
$('#quick .top').onclick = e => { e.preventDefault(); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); };
const onScroll = () => { head.classList.toggle('solid', scrollY > 30); $('#quick').classList.toggle('on', scrollY > innerHeight * .5); };
addEventListener('scroll', onScroll, { passive: true }); onScroll();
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
form.addEventListener('submit', async e => {
  e.preventDefault();
  const wrong = $$('[data-need]', form).filter(b => !mark(b));
  if (wrong.length) { const i = $('input,textarea', wrong[0]) || wrong[0].querySelector('input,textarea'); i.focus({ preventScroll: true }); wrong[0].scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); return; }
  const send = $('[type=submit]', form), fail = $('#e-send'), v = n => $(`[name=${n}]:checked`, form)?.value || ''; if (send.disabled) return;
  send.disabled = true; send.textContent = '보내는 중입니다'; fail.style.display = '';
  try { await STORE.ask({ name: form.name_(), phone: $('#f-phone').value, amount: v('amount'), field: $$('[name=field]:checked', form).map(i => i.value), route: v('route'), text: $('#f-text').value, agree: true, website: $('.trap').value }); }
  catch (err) { fail.textContent = `접수하지 못했습니다. ${err.message} 급하시면 ${SITE.tel}로 전화해 주세요.`; fail.style.display = 'block'; return; }
  finally { send.disabled = false; send.textContent = '상담 신청하기'; }
  const who = form.name_().trim(), d = document.createElement('div'); d.className = 'done'; d.tabIndex = -1;
  d.innerHTML = DEMO ? '<h3></h3><p>방금 쓴 문의가 관리자 화면의 문의함에 들어갔습니다. 시연용이라 이 브라우저에서만 보입니다.</p><a class="btn" href="admin/">관리자 화면에서 보기</a> <button class="btn" type="button">다시 작성하기</button>' : '<h3></h3><p>내용을 확인한 뒤 남겨주신 번호로 연락드리겠습니다.</p><button class="btn" type="button">다시 작성하기</button>';
  d.firstChild.textContent = `${who}님, 상담 신청이 완료됐습니다`;
  form.hidden = true; form.style.display = 'none'; form.after(d); d.focus({ preventScroll: true }); d.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  d.lastChild.onclick = () => { d.remove(); form.reset(); $('.count span').textContent = 0; $$('[name=field]').forEach(i => i.disabled = false); form.hidden = false; form.style.display = ''; };
});


/* 화면 채우기: data-fill 이름과 같은 함수가 내용을 넣음 */
const card = (s, i) => `<article class="svc up" style="--i:${i % 3}"><div class="pic"><img src="images/svc-${s.img}.webp" alt="" loading="lazy" width="1000" height="640"></div><div class="txt"><h3>${s.t}</h3><p>${s.d}</p><small>${s.c}</small></div></article>`;
const FILLS = {
  stats: () => STATS.map(s => `<div><dt>${s.t}</dt><dd>${s.pre || ''}<b data-n="${s.n}">${s.n}</b>${s.u}</dd></div>`).join(''),
  band: () => [0, 1].map(k => `<ul${k ? ' aria-hidden="true"' : ''}>${[...BAND, ...BAND].map(b => `<li>${b}</li>`).join('')}</ul>`).join(''),
  why: () => WHY.map((w, i) => `<li class="up" style="--i:${i}">${ico(w.i)}<h3>${w.t}</h3><p>${w.d}</p></li>`).join(''),
  services: () => SERVICES.map(card).join(''),
  steps: () => STEPS.map((s, i) => `<li style="--k:${i}"><em>${i + 1}</em><h3>${s.t}</h3><p>${s.d}</p><small>${s.g}</small></li>`).join(''),
  road: () => STEPS.map((s, i) => `<li class="up"><b>STEP ${i + 1}</b><div><h3>${s.t}</h3><p>${s.d}</p></div><ul>${s.more.map(m => `<li>${ico('check')}${m}</li>`).join('')}</ul></li>`).join(''),
  people: () => LAWYERS.map((l, i) => `<a class="who up" style="--i:${i}" href="about.html#${l.id}"><img src="images/${l.img}" alt="" loading="lazy"><div><span>${l.role}</span><strong>${l.name}</strong><p>${l.a.join(', ')}</p></div></a>`).join(''),
  profiles: () => LAWYERS.map(l => `<article class="prof" id="${l.id}"><div class="shot up"><img src="images/${l.img}" alt="${l.name} 변호사"></div><div class="up"><h2>${l.name}<small>${l.role}</small></h2><p>${l.d}</p><h3>주로 맡는 일</h3><ul class="tags">${l.a.map(a => `<li>${a}</li>`).join('')}</ul><h3>이력</h3><ul class="plain">${l.c.map(a => `<li>${a}</li>`).join('')}</ul></div></article>`).join(''),
  costs: () => COSTS.map(c => `<li class="up"><h3>${c.t}</h3><span>${c.w}</span><p>${c.d}</p><b>${c.p}</b></li>`).join(''),
  faq: e => INFO.slice(0, +e.dataset.max || 99).map((f, i) => `<details${i ? '' : ' open'}><summary>${f.q}<i></i></summary><p>${f.a}</p></details>`).join('')
};
$$('[data-fill]').forEach(e => e.innerHTML = FILLS[e.dataset.fill](e));

/* 지연손해금 계산 */
const calc = $('.calc');
if (calc) {
  const won = v => { const e = Math.floor(v / 1e8), m = Math.floor(v % 1e8 / 1e4); return (e ? e + '억 ' : '') + (m ? m.toLocaleString() + '만 ' : '') + '원'; };
  const A = [100, 200, 300, 500, 700, 1000, 1500, 2000, 3000, 4000, 5000, 7000, 10000, 15000, 20000, 30000, 50000], [amt, mon] = $$('input', calc); let shown = 0, raf = 0;
  const run = () => {
    const p = A[amt.value] * 1e4, m = +mon.value, add = Math.round(p * .12 * m / 12), day = Math.round(p * .12 / 365); amt.style.setProperty('--v', amt.value / amt.max); mon.style.setProperty('--v', (m - 1) / 35);
    $('#o-amt').textContent = won(p); $('#o-mon').textContent = m < 12 ? `${m}개월` : `${Math.floor(m / 12)}년${m % 12 ? ` ${m % 12}개월` : ''}`; $('.day', calc).textContent = day.toLocaleString() + '원'; $('.all', calc).textContent = (p + add).toLocaleString() + '원'; amt.setAttribute('aria-valuetext', won(p)); mon.setAttribute('aria-valuetext', m + '개월');
    $('.stack', calc).style.setProperty('--g', add / (p * .36)); const from = shown, t0 = performance.now(); cancelAnimationFrame(raf);
    const tick = t => { const k = calm ? 1 : clamp((t - t0) / 350); shown = Math.round(from + (add - from) * (1 - (1 - k) ** 3)); $('.plus', calc).textContent = shown.toLocaleString() + '원'; if (k < 1) raf = requestAnimationFrame(tick); }; tick(t0);
  };
  calc.addEventListener('input', run); run();
}

/* 집행권원 유무에 따라 시작 단계 표시 */
const seg = $('.seg');
if (seg && $('.segnote')) seg.onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('button', seg).forEach(x => x.setAttribute('aria-pressed', x === b)); const has = b.dataset.has === '1'; $('.segnote').textContent = has ? '판결문이 있다면 소송을 건너뛰고 재산 조사 뒤 바로 강제집행에 들어갑니다. 판결 확정일부터 10년이 지났는지 먼저 확인합니다.' : '판결문이 없다면 3단계에서 지급명령이나 소송으로 집행권원을 먼저 확보합니다. 재산을 숨길 우려가 있으면 가압류를 함께 신청합니다.'; const li = $('.road>li:nth-child(3) ul'); if (li) { li.children[0].classList.toggle('off', has); li.children[1].classList.toggle('off', has); } };

/* 화면에 들어올 때 한 번만 등장, 반복 동작은 보일 때만 */
const see = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('on'); see.unobserve(e.target); }), { rootMargin: '0px 0px -12%' });
const watch = (r = document) => $$('.up,.board,.steps', r).forEach(e => see.observe(e)); watch();

/* 관리자 화면에서 쓴 글 불러오기 */
const put = (box, html) => { box.innerHTML = html; watch(box); };
const sorry = `<p class="empty">글을 불러오지 못했습니다. 잠시 뒤에 다시 열어주세요.</p>`;
const showCases = async box => {
  const list = await STORE.posts('case'), all = box.dataset.posts === 'full', PAGE = 6; let n = all ? PAGE : 2;
  if (!list.length) return put(box, '<p class="empty">등록된 성공사례가 아직 없습니다.</p>');
  const draw = () => { put(box, list.slice(0, n).map(all ? POSTS.full : POSTS.case).join('') + (all && list.length > n ? '<button class="btn moreposts" type="button">사례 더 보기</button>' : '')); const b = $('.moreposts', box); if (b) b.onclick = () => { const from = n; n += PAGE; draw(); $$('.full', box).slice(0, from).forEach(a => $$('.up,.board', a).forEach(e => e.classList.add('on'))); }; };
  draw();
};
const showLatest = async box => { const list = await STORE.posts('news'); if (list.length) { box.closest('section').hidden = false; put(box, list.slice(0, 3).map(POSTS.card).join('')); } };
const showNews = async box => {
  const id = new URLSearchParams(location.search).get('id');
  if (id) {
    const p = await STORE.post(id).catch(e => { if (e.status === 404) return null; throw e; });
    if (!p) return put(box, '<p class="empty">없거나 비공개로 바뀐 글입니다.</p><a class="btn" href="news.html">목록 보기</a>');
    document.title = `${p.title} | 법률소식 | ${SITE.name}`; put(box, POSTS.read(p) + '<p class="back"><a class="btn" href="news.html">목록 보기</a></p>');
    if (scrollY < 10 && !location.hash) requestAnimationFrame(() => scrollTo({ top: $('.lead').offsetHeight - 76, behavior: 'instant' })); return;
  }
  const list = await STORE.posts('news'); let tag = '전체'; const tags = ['전체', ...new Set(list.map(p => p.tag).filter(Boolean))];
  if (!list.length) return put(box, '<p class="empty">등록된 글이 아직 없습니다.</p>');
  box.innerHTML = `<div class="seg"${tags.length > 2 ? '' : ' hidden'} role="group" aria-label="분류">${tags.map((t, i) => `<button type="button" aria-pressed="${!i}">${esc(t)}</button>`).join('')}</div><div class="posts"></div>`;
  const draw = () => put($('.posts', box), list.filter(p => tag === '전체' || p.tag === tag).map(POSTS.card).join('')); draw();
  $('.seg', box).onclick = e => { const b = e.target.closest('button'); if (!b) return; tag = b.textContent; $$('.seg button', box).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); };
};
$$('[data-posts]').forEach(b => (b.dataset.posts === 'latest' ? showLatest(b).catch(() => { }) : showCases(b).catch(() => put(b, sorry))));
if ($('#news')) showNews($('#news')).catch(() => put($('#news'), sorry));
const live = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('run', e.isIntersecting)));
$$('.hero,.band,.steps').forEach(e => live.observe(e));

/* 첫 화면 숫자 */
const nums = $$('[data-n]');
if (nums.length && !calm) { const t0 = performance.now() + 500; nums.forEach(n => n.textContent = 0); const f = t => { const k = clamp((t - t0) / (M.count.seconds * 1000)); nums.forEach(n => n.textContent = Math.round(n.dataset.n * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
$$('.hero .lit').forEach((e, i) => e.style.transitionDelay = M.hero.firstLight + i * M.hero.gap + 's');
requestAnimationFrame(() => requestAnimationFrame(() => $('.hero')?.classList.add('in')));

/* 진행 절차: 보이는 동안 단계가 차례로 켜짐 */
const st = $('.steps');
if (st && !calm) { let n = 0; const li = $$('li', st), set = () => li.forEach((e, i) => e.classList.toggle('now', i === n)); set(); setInterval(() => { if (st.classList.contains('run') && !document.hidden && !st.matches(':hover')) { n = (n + 1) % li.length; set(); } }, M.process.seconds * 1000); st.addEventListener('pointerover', e => { const l = e.target.closest('li'); if (l) { n = li.indexOf(l); set(); } }); }
if (location.hash.length > 1) addEventListener('load', () => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));
