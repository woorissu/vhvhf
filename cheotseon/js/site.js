/* 모든 페이지가 함께 쓰는 메뉴, 문의폼, 하단, 등장 효과 */
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const M = MOTION, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
document.documentElement.style.cssText = `--rise:${M.reveal.distance}px;--rs:${M.reveal.seconds}s;--len:${M.walk.length};--cv:${M.cover}s;--cl:${M.classes}s;--fl:${M.walk.flash.seconds}s`;

/* 메뉴 */
const here = location.pathname.split('/').pop() || 'index.html';
const link = (u, t) => `<a href="${u}"${here === u ? ' aria-current="page"' : ''}>${t}</a>`;
document.body.insertAdjacentHTML('afterbegin', `<header id="top"><a class="logo" href="index.html">${SITE.name}</a>
<button id="burger" type="button" aria-label="메뉴" aria-expanded="false" aria-controls="menu"><i></i><i></i></button>
<nav id="menu" aria-label="주요 메뉴">${link('classes.html', '수업')}${link('models.html', '수강생')}${link('about.html', '아카데미')}<a class="btn" href="#contact">오디션 신청</a></nav></header>`);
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
<aside><h2>오디션과<br>상담 신청</h2><p>나이대와 배우고 싶은 과목을 적어주시면 원장이 영업일 하루 안에 연락드립니다. 경력이 없어도 지원하실 수 있습니다.</p>
<dl><div><dt>전화</dt><dd>${SITE.tel}</dd></div><div><dt>상담 시간</dt><dd>${SITE.hours}</dd></div><div><dt>오시는 길</dt><dd>${SITE.place}</dd></div></dl></aside>
<form novalidate>
<div data-need="name"><label class="lab" for="f-name"><span>이름 <em>*</em></span></label><input id="f-name" name="name" type="text" autocomplete="name" placeholder="예) 홍길동" aria-describedby="e-name"><p class="err" id="e-name">이름을 적어주세요.</p></div>
<div data-need="phone"><label class="lab" for="f-phone"><span>연락처 <em>*</em></span></label><input id="f-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" maxlength="13" placeholder="010-1234-5678 또는 02-1234-5678" aria-describedby="e-phone"><p class="err" id="e-phone">연락받으실 번호를 끝까지 적어주세요.</p></div>
<fieldset data-need="amount"><legend class="lab"><span>나이대 <em>*</em></span></legend><div class="pick">${opts('amount', FORM.amount, 'radio')}</div><p class="err">나이대를 하나 골라주세요.</p></fieldset>
<fieldset data-need="field"><legend class="lab"><span>관심 있는 수업 <em>*</em></span><small>최대 3개까지 선택하실 수 있습니다.</small></legend><div class="pick">${opts('field', FORM.field, 'checkbox')}</div><p class="err">수업을 하나 이상 골라주세요.</p></fieldset>
<fieldset data-need="route"><legend class="lab"><span>알게 된 경로 <em>*</em></span></legend><div class="round">${opts('route', FORM.route, 'radio')}</div><p class="err">알게 된 경로를 골라주세요.</p></fieldset>
<div data-need="text"><label class="lab" for="f-text"><span>상담 내용 <em>*</em></span></label><textarea id="f-text" name="text" maxlength="500" placeholder="키, 해본 경험, 서고 싶은 무대를 편하게 적어주세요." aria-describedby="e-text"></textarea><p class="count"><span>0</span>/500</p><p class="err" id="e-text">한 줄이라도 적어주세요.</p></div>
<div class="agree" data-need="agree"><label><input type="checkbox" name="agree"><span>(필수) 개인정보 수집에 동의합니다.</span></label><button type="button" id="policy">내용 보기</button><p class="err">동의하셔야 접수할 수 있습니다.</p></div>
<button class="btn" type="submit">신청하기</button>
</form></div></section>
<footer><div class="wrap"><div><strong>${SITE.name}</strong>${SITE.place}<br>${SITE.tel}</div><small>포트폴리오용 가상 브랜드입니다. 이름, 연락처, 이력, 수강생과 수업 내용은 모두 예시이며 인물과 공간 사진은 AI로 만든 이미지입니다.</small></div></footer>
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

/* 내용 채우기 */
const face = f => `images/face-${f.id}.webp`;
$('.weeks') && ($('.weeks').innerHTML = WEEKS.map(w => `<li class="up"><b>${w.w}</b><h3>${w.t}</h3><p>${w.d}</p></li>`).join(''));
$('.lessons') && ($('.lessons').innerHTML = CLASSES.map((c, i) => `<article id="${c.id}" class="lesson${i % 2 ? ' flip' : ''}"><div class="view up"><img src="images/${c.img}" alt="${c.t} 수업 모습" loading="lazy" decoding="async"></div><div class="up"><h2>${c.t}</h2><p class="when">${c.time}</p><p>${c.d}</p><ul>${c.learn.map(l => `<li>${l}</li>`).join('')}</ul></div></article>`).join(''));
$('.boss') && ($('.boss').innerHTML = `<img class="up" src="images/${DIRECTOR.img}" alt="라일락 정장을 입은 ${DIRECTOR.name} ${DIRECTOR.role}" loading="lazy"><div class="up"><h2>${DIRECTOR.line}</h2><p>${DIRECTOR.about}</p><p class="sign">${DIRECTOR.name} ${DIRECTOR.role}</p>${$('.rules') ? `<ul>${DIRECTOR.career.map(c => `<li>${c}</li>`).join('')}</ul>` : '<a class="more" href="about.html">아카데미 이야기</a>'}</div>`);
$('.rules') && ($('.rules').innerHTML = DIRECTOR.rules.map(([t, d], i) => `<div class="up" style="--i:${i}"><h3>${t}</h3><p>${d}</p></div>`).join(''));
const facts = f => `<dl><div><dt>나이</dt><dd>${f.age}세</dd></div><div><dt>키</dt><dd>${f.tall}cm</dd></div><div><dt>과정</dt><dd>${f.group}</dd></div><div><dt>강점</dt><dd>${f.can}</dd></div></dl>`;

/* 수강생 표지: 색 면이 옆에서 지나가며 다음 사람으로 바뀜 */
if ($('#cover')) {
  const box = $('#cover'), info = $('.who'), picks = $('.picks');
  const tint = f => `--bg:${f.bg};--fg:${f.ink};--nm:${f.name}`;
  $('.sheets').innerHTML = FACES.map((f, i) => `<div class="sheet" style="${tint(f)}" data-i="${i}"><div><b aria-hidden="true">${f.t}</b><img src="${face(f)}" alt="${f.t}" ${i ? 'loading="lazy"' : ''} decoding="async"></div></div>`).join('');
  picks.innerHTML = FACES.map((f, i) => `<button type="button" style="${tint(f)}" aria-label="${f.t}"><img src="${face(f)}" alt=""></button>`).join('');
  const sheets = $$('.sheet'); let now = 0, z = 1;
  const fill = i => { const f = FACES[i]; info.innerHTML = `<h3>${f.t}</h3><p>${f.line}</p>${facts(f)}`; box.style.setProperty('--fg', f.ink); box.classList.toggle('lightink', f.ink === '#ffffff'); $$('button', picks).forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
  const go = i => {
    if (i === now) return; const s = sheets[i], dir = i > now ? 1 : -1; now = i; s.style.zIndex = ++z;
    if (!calm) { const o = { duration: M.cover * 1000, easing: 'cubic-bezier(.7,0,.15,1)' }; s.animate([{ transform: `translateX(${100 * dir}%)` }, { transform: 'none' }], o); s.firstChild.animate([{ transform: `translateX(${-100 * dir}%)` }, { transform: 'none' }], o); $('img', s).animate([{ transform: `translateX(${26 * dir}%)` }, { transform: 'none' }], { ...o, duration: o.duration * 1.25, easing: 'cubic-bezier(.2,.7,.2,1)' }); info.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 320, fill: 'backwards', easing: 'ease-out' }); }
    fill(i);
  };
  sheets[0].style.zIndex = 1; fill(0);
  picks.onclick = e => { const b = e.target.closest('button'); b && go([...picks.children].indexOf(b)); };
  let sx = null; box.addEventListener('pointerdown', e => sx = e.target.closest('button') ? null : e.clientX); // 밀어서 넘기기
  addEventListener('pointerup', e => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 60) go((now + (d < 0 ? 1 : -1) + FACES.length) % FACES.length); });
}

/* 수업: 이름에 올리면 사진이 바뀜 */
if ($('.menu')) {
  $('.menu').innerHTML = CLASSES.map((c, i) => `<li><a href="classes.html#${c.id}" data-i="${i}"><strong>${c.t}</strong><span>${c.time}<br>${c.learn[0]}</span></a><img src="images/${c.img}" alt="${c.t} 수업 모습" loading="lazy"></li>`).join('');
  $('.screen').innerHTML = CLASSES.map(c => `<div class="slide"><div><img src="images/${c.img}" alt="" loading="lazy"></div></div>`).join('');
  const sl = $$('.slide'), as = $$('.menu a'); let now = -1, z = 1;
  const show = i => { if (i === now) return; const first = now < 0; now = i; sl[i].style.zIndex = ++z; as.forEach((a, k) => a.classList.toggle('on', k === i)); if (first || calm) return; const o = { duration: M.classes * 1000, easing: 'cubic-bezier(.7,0,.15,1)' }; sl[i].animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], o); sl[i].firstChild.animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], o); };
  as.forEach((a, i) => { a.addEventListener('pointerenter', () => show(i)); a.addEventListener('focus', () => show(i)); }); show(0);
}

/* 연습복과 쇼 의상 비교 */
if ($('#swap')) {
  const r = $('#swap input'), a = $('.half.show'), b = $('.half.day'), bar_ = $('.edge');
  const put = v => { a.style.transform = `translateX(${v - 100}%)`; a.firstChild.style.transform = `translateX(${100 - v}%)`; b.style.transform = `translateX(${v}%)`; b.firstChild.style.transform = `translateX(${-v}%)`; bar_.style.transform = `translateX(${v}%)`; r.setAttribute('aria-valuetext', v > 50 ? '쇼 의상이 더 보임' : '연습복이 더 보임'); };
  r.oninput = () => put(+r.value); put(+r.value);
}

/* 수강생 목록 */
if ($('.cards')) {
  const kinds = ['전체', ...new Set(FACES.map(f => f.group))];
  $('.chips').innerHTML = kinds.map((k, i) => `<button type="button" aria-pressed="${!i}">${k}</button>`).join('');
  $('.cards').innerHTML = FACES.map(f => `<article class="card" data-g="${f.group}" style="--bg:${f.bg};--fg:${f.ink};--nm:${f.name}"><div class="pose"><b aria-hidden="true">${f.t}</b><img src="${face(f)}" alt="${f.t}" decoding="async"></div><div class="cap"><h2>${f.t}</h2><p>${f.line}</p>${facts(f)}<ul>${f.did.map(d => `<li>${d}</li>`).join('')}</ul></div></article>`).join('');
  $('.chips').onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('.chips button').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.card').forEach(c => c.style.display = b.textContent === '전체' || c.dataset.g === b.textContent ? '' : 'none'); };
}

/* 연습실 조명 켜고 끄기 */
$('.lamp') && ($('.lamp').onclick = e => { const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.textContent = on ? '연습실로 돌리기' : '런웨이 조명 켜기'; b.parentNode.classList.toggle('dark', on); });

/* 액자 안 사진이 스크롤에 따라 천천히 밀림 */
const slide = () => { if (calm) return; for (const v of $$('.view')) { const r = v.getBoundingClientRect(); if (r.bottom < -80 || r.top > innerHeight + 80 || !r.height) continue; const k = clamp((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -1, 1); $$('img', v).forEach(i => i.style.transform = `translate3d(0,${(-k * M.frame * r.height).toFixed(1)}px,0)`); } };
let sid = 0; const ask = () => sid ||= requestAnimationFrame(() => { sid = 0; slide(); });
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); slide();

/* 화면에 들어올 때 한 번만 */
const see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); see.unobserve(e.target); } }), { rootMargin: '0px 0px -10%' });
$$('.up').forEach(e => see.observe(e));
// 다른 페이지에서 특정 위치로 들어왔을 때
if (location.hash.length > 1) addEventListener('load', () => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));
