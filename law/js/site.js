/* 모든 페이지가 함께 쓰는 메뉴, 상담 신청서, 하단, 화면 채우기 */
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const M = MOTION, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
document.documentElement.style.cssText = `--rise:${M.reveal.distance}px;--rs:${M.reveal.seconds}s;--len:${M.hero.length}`;
const won = n => n.toLocaleString('ko-KR') + '원';

/* 메뉴 */
const here = location.pathname.split('/').pop() || 'index.html';
const MENU = [['practice.html', '업무 분야'], ['process.html', '선임과 진행 절차'], ['cost.html', '비용 안내'], ['guide.html', '준비 서류와 기한'], ['index.html#people', '변호사']];
document.body.insertAdjacentHTML('afterbegin', `<header id="top"><a class="logo" href="index.html">${SITE.name}</a>
<nav id="menu" aria-label="주요 메뉴">${MENU.map(([u, t]) => `<a href="${u}"${here === u ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<a class="btn" href="#contact">상담 예약</a></nav>
<button id="burger" type="button" aria-label="메뉴" aria-expanded="false" aria-controls="menu"><i></i><i></i></button></header>`);
const head = $('#top'), burger = $('#burger');
const menu = on => { head.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; };
burger.onclick = () => menu(!head.classList.contains('open'));
$('#menu').addEventListener('click', e => e.target.closest('a') && menu(false));
addEventListener('keydown', e => e.key === 'Escape' && menu(false));
const bar = () => { const hero = $('#hero'); head.classList.toggle('solid', scrollY > (hero ? hero.offsetHeight - innerHeight + 4 : 40)); };
addEventListener('scroll', bar, { passive: true }); bar();

/* 상담 신청서, 하단 */
const opts = (name, list) => list.map(v => `<label><input type="radio" name="${name}" value="${v}"><span>${v}</span></label>`).join('');
$('main').insertAdjacentHTML('afterend', `<section id="contact" class="block"><div class="wrap ask">
<aside><h2>상담 예약</h2><p>담당 변호사가 내용을 읽고 영업일 하루 안에 전화로 시간을 정합니다. 기한이 촉박한 사건은 전화로 먼저 알려주십시오.</p>
<dl><div><dt>전화</dt><dd>${SITE.tel}</dd></div><div><dt>상담 시간</dt><dd>${SITE.hours}</dd></div><div><dt>오시는 길</dt><dd>${SITE.place}<br><small>${SITE.way}</small></dd></div></dl></aside>
<form novalidate>
<div class="pair"><div data-need="name"><label class="lab" for="f-name"><span>이름 <em>*</em></span></label><input id="f-name" name="name" type="text" autocomplete="name" placeholder="예) 홍길동" aria-describedby="e-name"><p class="err" id="e-name">이름을 적어주세요.</p></div>
<div data-need="phone"><label class="lab" for="f-phone"><span>연락처 <em>*</em></span></label><input id="f-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" maxlength="13" placeholder="010-1234-5678" aria-describedby="e-phone"><p class="err" id="e-phone">연락받으실 번호를 끝까지 적어주세요.</p></div></div>
<fieldset data-need="field"><legend class="lab"><span>사건 분야 <em>*</em></span></legend><div class="pick">${opts('field', FORM.field)}</div><p class="err">사건 분야를 골라주세요.</p></fieldset>
<fieldset data-need="stage"><legend class="lab"><span>현재 상황 <em>*</em></span></legend><div class="pick">${opts('stage', FORM.stage)}</div><p class="err">현재 상황을 골라주세요.</p></fieldset>
<fieldset data-need="way"><legend class="lab"><span>상담 방식 <em>*</em></span></legend><div class="pick">${opts('way', FORM.way)}</div><p class="err">상담 방식을 골라주세요.</p></fieldset>
<div><label class="lab" for="f-other"><span>상대방 이름</span><small>이미 상대방을 대리하고 있는지 확인하는 데만 씁니다.</small></label><input id="f-other" name="other" type="text" autocomplete="off" placeholder="개인 이름 또는 회사 이름 (선택)"></div>
<div data-need="text"><label class="lab" for="f-text"><span>사건 내용 <em>*</em></span></label><textarea id="f-text" name="text" maxlength="500" placeholder="언제, 누구와, 어떤 일이 있었는지 적어주세요. 받은 서류가 있다면 받은 날짜도 적어주세요." aria-describedby="e-text"></textarea><p class="count"><span>0</span>/500</p><p class="err" id="e-text">한 줄이라도 적어주세요.</p></div>
<div class="agree" data-need="agree"><label><input type="checkbox" name="agree"><span>(필수) 개인정보 수집에 동의합니다.</span></label><button type="button" id="policy">내용 보기</button><p class="err">동의하셔야 접수할 수 있습니다.</p></div>
<button class="btn" type="submit">상담 예약 신청</button>
</form></div></section>
<footer><div class="wrap"><div><strong>${SITE.name}</strong>${SITE.place}<br>${SITE.tel}, ${SITE.mail}</div><small>포트폴리오용 가상 브랜드입니다. 변호사, 이력, 금액, 첫 화면의 사건 서류는 모두 예시입니다. 법률 정보는 일반적인 안내이며 개별 사건에 대한 법률 의견이 아닙니다.</small></div></footer>
<dialog aria-labelledby="pt"><h3 id="pt">개인정보 수집 안내</h3><p>수집 항목: 이름, 연락처, 상대방 이름, 사건 내용<br>이용 목적: 이해관계 확인과 상담 예약<br>보관 기간: 상담이 끝난 뒤 바로 삭제</p><p>이 페이지는 샘플이라 입력한 내용이 저장되거나 전송되지 않습니다.</p><form method="dialog"><button class="btn">확인</button></form></dialog>`);
const form = $('.ask form'), dlg = $('dialog');
$('#policy').onclick = () => dlg.showModal();
const chosen = n => () => $(`[name=${n}]:checked`, form);
const check = { name: () => $('#f-name').value.trim().length > 1, phone: () => /^0\d{1,2}-\d{3,4}-\d{4}$/.test($('#f-phone').value), field: chosen('field'), stage: chosen('stage'), way: chosen('way'), text: () => $('#f-text').value.trim().length > 0, agree: chosen('agree') };
const mark = box => { const ok = !!check[box.dataset.need](); box.classList.toggle('bad', !ok); $$('input[type=text],input[type=tel],textarea', box).forEach(i => i.setAttribute('aria-invalid', !ok)); return ok; };
form.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'f-phone') { // 숫자만 적어도 하이픈이 자동으로 들어감
    const n = t.value.replace(/\D/g, '').slice(0, 11), a = n.startsWith('02') ? 2 : 3, mid = n.length > a + 7 ? 4 : 3;
    t.value = n.length <= a ? n : n.length <= a + 3 ? `${n.slice(0, a)}-${n.slice(a)}` : `${n.slice(0, a)}-${n.slice(a, a + mid)}-${n.slice(a + mid, a + mid + 4)}`;
  }
  if (t.id === 'f-text') $('.count span').textContent = t.value.length;
  const box = t.closest('[data-need]'); if (box?.classList.contains('bad')) mark(box);
});
form.addEventListener('submit', e => {
  e.preventDefault();
  const wrong = $$('[data-need]', form).filter(b => !mark(b));
  if (wrong.length) { const i = $('input,textarea', wrong[0]); i.focus({ preventScroll: true }); wrong[0].scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); return; }
  const who = $('#f-name').value.trim(), d = document.createElement('div'); d.className = 'done'; d.tabIndex = -1;
  d.innerHTML = '<h3></h3><p>샘플 화면이라 실제로 전송되지는 않았습니다. 실제 홈페이지에서는 여기서 접수 알림이 전달됩니다.</p><button class="btn" type="button">다시 작성하기</button>';
  d.firstChild.textContent = `${who}님, 상담 예약이 접수됐습니다`;
  form.style.display = 'none'; form.after(d); d.focus({ preventScroll: true }); d.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  d.lastChild.onclick = () => { d.remove(); form.reset(); $('.count span').textContent = 0; form.style.display = ''; };
});

/* 탭: 눌러서 바꾸고, 방향키로도 옮김 */
const tabs = (el, list, body) => {
  const n = el.dataset.fill;
  el.innerHTML = `<div class="tabs" role="tablist">${list.map((x, i) => `<button type="button" role="tab" id="${n}-t${i}" aria-controls="${n}-p" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${x.t}</button>`).join('')}</div><div class="panel" role="tabpanel" id="${n}-p"></div>`;
  const bs = $$('.tabs button', el), p = $('.panel', el), show = i => { bs.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; }); p.setAttribute('aria-labelledby', bs[i].id); p.innerHTML = body(list[i], i); if (!calm) $$('.in', p).forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: k * 55, fill: 'backwards', easing: 'cubic-bezier(.2,.7,.2,1)' })); };
  bs.forEach((b, i) => { b.onclick = () => show(i); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const k = (i + d + bs.length) % bs.length; show(k); bs[k].focus(); } }; });
  p.innerHTML = body(list[0], 0); p.setAttribute('aria-labelledby', bs[0].id);
};
const faq = l => l.map(([q, a], i) => `<details class="up"${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('');

/* 화면 채우기: data-fill 이름과 같은 함수가 내용을 넣음 */
const FILL = {
  fields: e => e.innerHTML = FIELDS.map((f, i) => `<li class="up" style="--i:${i % 3}"><a href="practice.html#${f.id}"><h3><span>${f.t}</span></h3><p>${f.one}</p></a></li>`).join(''),
  hire: e => e.innerHTML = HIRE.map((s, i) => `<li class="up" style="--i:${i}"><div class="pile" aria-hidden="true">${'<i></i>'.repeat(i + 1)}</div><h3>${s.t}</h3><p class="time">${s.time}</p><p>${s.d}</p><p class="doc"><b>받으시는 문서</b>${s.doc}</p></li>`).join(''),
  flow: e => tabs(e, FLOW, f => `<p class="sum in">${f.sum}</p><div class="flow"><div class="th" aria-hidden="true"><span>시기</span><span>단계</span><span>저희가 하는 일</span><span>직접 하실 일</span></div>${f.rows.map(r => `<div class="tr in"><p class="when">${r[0]}</p><h3>${r[1]}</h3><p>${r[2]}</p><p class="you"><b>직접 하실 일</b>${r[3]}</p></div>`).join('')}</div>`),
  fees: e => e.innerHTML = FEES.map((f, i) => `<div class="up" style="--i:${i % 3}"><dt>${f.t}<small>${f.w}</small></dt><dd><b>${f.v}</b>${f.d}</dd></div>`).join(''),
  people: e => e.innerHTML = PEOPLE.map((p, i) => `<article class="up" style="--i:${i}"><h3>${p.name}<span>${p.role}</span></h3><p class="area">${p.area}</p><blockquote>${p.q}</blockquote><ul>${p.d.map(x => `<li>${x}</li>`).join('')}</ul></article>`).join(''),
  faq: e => e.innerHTML = faq(FAQ.slice(0, 5)), faqall: e => e.innerHTML = faq(FAQ),
  jump: e => e.innerHTML = FIELDS.map(f => `<a href="#${f.id}">${f.t}</a>`).join(''),
  areas: e => e.innerHTML = FIELDS.map(f => `<article id="${f.id}"><h2 class="up">${f.t}</h2><div class="up"><ul class="cases">${f.cases.map(c => `<li>${c}</li>`).join('')}</ul><dl><div><dt>먼저 확인하는 것</dt><dd>${f.first}</dd></div><div><dt>지켜야 할 기한</dt><dd><mark>${f.due}</mark></dd></div><div><dt>주로 쓰는 절차</dt><dd>${f.ways.join(', ')}</dd></div></dl></div></article>`).join(''),
  rules: e => e.innerHTML = FEE_RULES.map(([t, d]) => `<li class="up"><h3>${t}</h3><p>${d}</p></li>`).join(''),
  deadlines: e => e.innerHTML = DEADLINES.map(([a, b, c], i) => `<li class="up" style="--i:${i % 4}"><b>${c}</b><h3>${a}</h3><p>${b}</p></li>`).join(''),
  paperwork: e => {
    let ok = {}; try { ok = JSON.parse(localStorage.getItem('gajireon-papers')) || {}; } catch { }
    tabs(e, PAPERWORK, (g, i) => `<ul class="tick">${g.list.map(([t, d], k) => `<li class="in"><label><input type="checkbox" data-k="${i}-${k}"${ok[`${i}-${k}`] ? ' checked' : ''}><span><b>${t}</b>${d}</span></label></li>`).join('')}</ul><p class="left" role="status">${left(i)}</p>`);
    function left(i) { const n = PAPERWORK[i].list.length, d = PAPERWORK[i].list.filter((_, k) => ok[`${i}-${k}`]).length; return d === n ? '모두 준비하셨습니다.' : `${n}개 중 ${d}개 준비`; }
    e.addEventListener('change', x => { const k = x.target.dataset.k; if (!k) return; ok[k] = x.target.checked; if (!ok[k]) delete ok[k]; try { localStorage.setItem('gajireon-papers', JSON.stringify(ok)); } catch { } $('.left', e).textContent = left(+k.split('-')[0]); });
  },
  calc: e => {
    // 막대는 낮은 금액을 촘촘하게: 100만 원 ~ 10억 원
    const S = [1, 2, 3, 5, 7, 10, 15, 20, 30, 40, 50, 70, 100, 150, 200, 240, 300, 400, 500, 700, 1000].map(x => x * 1e6);
    e.innerHTML = `<label class="lab" for="amt"><span>청구 금액</span><output for="amt"></output></label><input type="range" id="amt" min="0" max="${S.length - 1}" step="1" value="${S.indexOf(24e7)}"><div class="ends"><span>100만 원</span><span>10억 원</span></div><label class="sw"><input type="checkbox" id="esuit" checked><span>전자소송으로 접수 (인지대 10% 감액)</span></label><dl><div><dt>인지대</dt><dd></dd></div><div><dt>송달료<small></small></dt><dd></dd></div><div class="all"><dt>합계</dt><dd></dd></div></dl><p class="note">원고 1명, 피고 1명인 민사 1심 기준입니다. 민사소송 등 인지법 제2조와 2026년 7월 송달료(1회 ${won(COURT.unit)})로 계산했습니다. 3천만 원 이하 금전 청구는 소액사건 횟수를 적용했습니다.</p>`;
    const r = $('#amt', e), kor = v => { const a = Math.floor(v / 1e8), b = Math.round(v % 1e8 / 1e4); return `${a ? a + '억 ' : ''}${b ? b.toLocaleString() + '만 ' : ''}원`; };
    const run = () => { const v = S[+r.value], raw = v < 1e7 ? v * .005 : v < 1e8 ? v * .0045 + 5e3 : v < 1e9 ? v * .004 + 55e3 : v * .0035 + 555e3, cut = x => Math.floor(x / 100 + 1e-6) * 100, st = Math.max(cut($('#esuit', e).checked ? cut(raw) * .9 : raw), 1000), n = v <= COURT.small ? COURT.times.small : COURT.times.normal, post = n * 2 * COURT.unit, d = $$('dd', e);
      $('output', e).textContent = kor(v); r.setAttribute('aria-valuetext', kor(v)); r.style.setProperty('--p', r.value / r.max); d[0].textContent = won(st); d[1].textContent = won(post); $('dt small', e).textContent = `${n}회분, 당사자 2명`; d[2].textContent = won(st + post); };
    e.addEventListener('input', run); e.addEventListener('submit', x => x.preventDefault()); run();
  }
};
$$('[data-fill]').forEach(e => FILL[e.dataset.fill](e));

/* 화면에 들어올 때 한 번만 */
const see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); see.unobserve(e.target); } }), { rootMargin: '0px 0px -8%' });
$$('.up').forEach(e => see.observe(e));
// 다른 페이지에서 특정 위치로 들어왔을 때
if (location.hash.length > 1) addEventListener('load', () => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));
