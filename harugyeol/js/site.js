/* 모든 페이지가 함께 쓰는 메뉴, 문의폼, 하단, 등장 효과 */
const $ = q => document.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const M = MOTION, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
document.documentElement.style.cssText = `--rise:${M.reveal.distance}px;--rs:${M.reveal.seconds}s;--bz:${M.breeze.seconds};--bc:${M.breeze.curtain};--bb:${M.breeze.branch};--len:${M.room.length}`;

/* 메뉴 */
const here = location.pathname.split('/').pop() || 'index.html';
const link = (u, t) => `<a href="${u}"${here === u ? ' aria-current="page"' : ''}>${t}</a>`;
document.body.insertAdjacentHTML('afterbegin', `<header id="top"><a class="logo" href="index.html">${SITE.name}</a>
<button id="burger" type="button" aria-label="메뉴" aria-expanded="false" aria-controls="menu"><i></i><i></i></button>
<nav id="menu" aria-label="주요 메뉴">${link('works.html', '시공 사례')}${link('process.html', '진행 과정')}${link('about.html', '디자이너')}<a class="btn" href="#contact">상담 문의</a></nav></header>`);
const top_ = $('#top'), burger = $('#burger');
const menu = on => { top_.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; };
burger.onclick = () => menu(!top_.classList.contains('open'));
$('#menu').addEventListener('click', e => e.target.closest('a') && menu(false));
addEventListener('keydown', e => e.key === 'Escape' && menu(false));
let py = scrollY;
const bar = () => { const y = scrollY, h = $('#hero'), limit = h ? h.offsetHeight - innerHeight * .9 : 120; top_.classList.toggle('solid', !h || y > limit); if (Math.abs(y - py) > 6) { top_.classList.toggle('away', y > py && y > limit && !top_.classList.contains('open')); py = y; } };
addEventListener('scroll', bar, { passive: true }); bar();
top_.addEventListener('focusin', () => top_.classList.remove('away'));

/* 공통 문의폼 */
const opts = (name, list, type) => list.map(v => `<label><input type="${type}" name="${name}" value="${v}"><span>${v}</span></label>`).join('');
$('main').insertAdjacentHTML('afterend', `<section class="block" id="contact"><div class="wrap ask">
<aside><h2>${SITE.short}과<br>상담하기</h2><p>면적과 공사 범위, 희망 입주일을 알려주세요. 디자이너가 영업일 하루 안에 방문 실측 일정을 안내합니다.</p>
<dl><div><dt>전화</dt><dd>${SITE.tel}</dd></div><div><dt>상담 시간</dt><dd>${SITE.hours}</dd></div><div><dt>오시는 길</dt><dd>${SITE.place}</dd></div></dl></aside>
<form novalidate>
<div data-need="name"><label class="lab" for="f-name"><span>이름 <em>*</em></span></label><input id="f-name" name="name" type="text" autocomplete="name" placeholder="예) 홍길동" aria-describedby="e-name"><p class="err" id="e-name">이름을 적어주세요.</p></div>
<div data-need="phone"><label class="lab" for="f-phone"><span>연락처 <em>*</em></span></label><input id="f-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" maxlength="13" placeholder="010-1234-5678 또는 02-1234-5678" aria-describedby="e-phone"><p class="err" id="e-phone">연락받으실 번호를 끝까지 적어주세요.</p></div>
<fieldset data-need="amount"><legend class="lab"><span>공간 크기 <em>*</em></span></legend><div class="pick">${opts('amount', FORM.amount, 'radio')}</div><p class="err">크기를 하나 골라주세요.</p></fieldset>
<fieldset data-need="field"><legend class="lab"><span>시공 범위 <em>*</em></span><small>최대 3개까지 선택하실 수 있습니다.</small></legend><div class="pick">${opts('field', FORM.field, 'checkbox')}</div><p class="err">시공 범위를 하나 이상 골라주세요.</p></fieldset>
<fieldset data-need="route"><legend class="lab"><span>알게 된 경로 <em>*</em></span></legend><div class="round">${opts('route', FORM.route, 'radio')}</div><p class="err">알게 된 경로를 골라주세요.</p></fieldset>
<div data-need="text"><label class="lab" for="f-text"><span>상담 내용 <em>*</em></span></label><textarea id="f-text" name="text" maxlength="500" placeholder="주소(동까지), 입주 예정일, 불편한 점을 적어주세요." aria-describedby="e-text"></textarea><p class="count"><span>0</span>/500</p><p class="err" id="e-text">바라는 점을 한 줄이라도 적어주세요.</p></div>
<div class="agree" data-need="agree"><label><input type="checkbox" name="agree"><span>(필수) 개인정보 수집에 동의합니다.</span></label><button type="button" id="policy">내용 보기</button><p class="err">동의하셔야 접수할 수 있습니다.</p></div>
<button class="btn" type="submit">상담 신청하기</button>
</form></div></section>
<footer><div class="wrap"><div><strong>${SITE.name}</strong>${SITE.place}<br>${SITE.tel}</div><small>포트폴리오용 가상 브랜드입니다. 이름, 연락처, 이력, 시공 사례는 모두 예시이며 인물과 공간 사진은 AI로 만든 이미지입니다.</small></div></footer>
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
const pic = w => `<div class="view"><img src="images/${w.img}" alt="${w.t}" loading="lazy" decoding="async"></div>`;
const mat = id => MATERIALS.find(m => m.id === id);
$('.hang') && ($('.hang').innerHTML = ['bedroom', 'kitchen', 'bath', 'cafe'].map(id => WORKS.find(w => w.id === id)).map(w => `<a class="up" href="works.html#${w.id}">${pic(w)}<h3>${w.t}</h3><p>${w.spec.join(' · ')}</p></a>`).join(''));
$('.road') && ($('.road').innerHTML = STEPS.map(s => `<li class="up"><b>${s.time}</b><div><h3>${s.t}</h3><p>${s.d}</p></div><ul>${s.more.map(m => `<li>${m}</li>`).join('')}</ul></li>`).join(''));
$('.meet') && ($('.meet').innerHTML = `<div class="up"><h2>${DESIGNER.line}</h2><p>${DESIGNER.about}</p><a class="more" href="about.html">${DESIGNER.name} 디자이너 소개</a></div><img class="up" src="images/${DESIGNER.img}" alt="자재 샘플과 도면을 든 ${DESIGNER.name} 디자이너" loading="lazy">`);
$('#prof') && ($('#prof').innerHTML = `<div class="prof"><div class="pic up"><img src="images/${DESIGNER.img}" alt="자재 샘플과 도면을 든 ${DESIGNER.name} 디자이너"></div><div class="up"><h2>${DESIGNER.name}<small>${DESIGNER.role}</small></h2><p class="big">${DESIGNER.line}</p><p>${DESIGNER.about}</p><h3>이력</h3><ul>${DESIGNER.career.map(c => `<li>${c}</li>`).join('')}</ul></div></div><div class="rules">${DESIGNER.rules.map(([t, d], i) => `<div class="up" style="--i:${i}"><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>`);
if ($('#cases')) {
  const kinds = ['전체', ...new Set(WORKS.map(w => w.kind))];
  $('.chips').innerHTML = kinds.map((k, i) => `<button type="button" aria-pressed="${!i}">${k}</button>`).join('');
  $('#cases').innerHTML = WORKS.map((w, i) => `<article id="${w.id}" data-kind="${w.kind}" class="work${i % 2 ? ' flip' : ''}${/kitchen|bath/.test(w.id) ? ' tall' : ''}"><div class="view up"><img src="images/${w.img}" alt="${w.t}" decoding="async">${w.before ? `<img class="old" src="images/${w.before}" alt=""><button type="button" aria-pressed="false">공사 전 보기</button>` : ''}</div><div class="up"><ul class="spec">${w.spec.map(s => `<li>${s}</li>`).join('')}</ul><h2>${w.t}</h2><p>${w.story}</p><ul class="used">${w.mat.map(m => `<li><img src="images/mat-${m}.webp" alt="">${mat(m).t}</li>`).join('')}</ul></div></article>`).join('');
  $('.chips').onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('.chips button').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.work').forEach(w => w.style.display = b.textContent === '전체' || w.dataset.kind === b.textContent ? '' : 'none'); slide(); };
  $$('.view button').forEach(b => b.onclick = () => { const on = b.parentNode.classList.toggle('was'); b.setAttribute('aria-pressed', on); b.textContent = on ? '공사 후 보기' : '공사 전 보기'; });
}

/* 자재 고르기: 세 개까지 겹쳐 보고 문의폼으로 넘김 */
if ($('.shelf')) {
  let mine = ['oak', 'travertine'];
  const board = $('.board'), tilt = [-5, 4, -2];
  $('.shelf').innerHTML = MATERIALS.map(m => `<button type="button" data-m="${m.id}"><img src="images/mat-${m.id}.webp" alt="" loading="lazy"><span>${m.t}</span></button>`).join('');
  board.innerHTML = '<img alt=""><img alt=""><img alt="">';
  const draw = last => {
    $$('.shelf button').forEach(b => b.setAttribute('aria-pressed', mine.includes(b.dataset.m)));
    [...board.children].forEach((im, i) => { const id = mine[i]; if (id) { im.src = `images/mat-${id}.webp`; im.alt = mat(id).t; } im.style.opacity = id ? 1 : 0; im.style.transform = id ? `rotate(${tilt[i]}deg)` : `translateY(-40px) rotate(${tilt[i] * 3}deg)`; });
    $('.tray h3').textContent = mine.length ? mine.map(i => mat(i).t).join(' + ') : '자재를 골라주세요';
    const m = last && mat(last); $('.tray p').textContent = m ? `${m.t}: ${m.d} 주로 ${m.use}에 씁니다.` : '왼쪽에서 눌러 넣고, 다시 누르면 빠집니다.';
    $('.tray .btn').style.visibility = mine.length ? 'visible' : 'hidden';
  };
  $('.shelf').onclick = e => { const b = e.target.closest('button'); if (!b) return; const id = b.dataset.m, has = mine.includes(id); mine = has ? mine.filter(x => x !== id) : [...mine, id].slice(-3); draw(has ? '' : id); };
  $('.tray .btn').onclick = () => { const t = $('#f-text'), line = `마음에 든 자재: ${mine.map(i => mat(i).t).join(', ')}`; t.value = [t.value.replace(/마음에 든 자재: .*\n?/, '').trim(), line].filter(Boolean).join('\n').slice(0, 500); $('.count span').textContent = t.value.length; };
  draw('travertine');
}

/* 액자 안 사진이 스크롤에 따라 천천히 밀림 */
const slide = () => { if (calm) return; for (const v of $$('.view')) { const r = v.getBoundingClientRect(); if (r.bottom < -80 || r.top > innerHeight + 80 || !r.height) continue; const k = clamp((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -1, 1); $$('img', v).forEach(i => i.style.transform = `translate3d(0,${(-k * M.frame * r.height).toFixed(1)}px,0)`); } };
let sid = 0; const ask = () => sid ||= requestAnimationFrame(() => { sid = 0; slide(); });
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); slide();

/* 화면에 들어올 때 한 번만 */
const see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); see.unobserve(e.target); } }), { rootMargin: '0px 0px -10%' });
$$('.up').forEach(e => see.observe(e));

/* 안쪽 페이지 머리: 화면 밖이면 흔들림을 멈춤 */
$('.lead') && new IntersectionObserver(e => $('.lead').classList.toggle('off', !e[0].isIntersecting)).observe($('.lead'));
// 다른 페이지에서 특정 위치로 들어왔을 때
if (location.hash.length > 1) addEventListener('load', () => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));
