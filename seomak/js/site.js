/* 모든 페이지가 함께 쓰는 메뉴, 문의폼, 하단, 등장 효과 */
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const M = MOTION, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
document.documentElement.style.cssText = `--rise:${M.reveal.distance}px;--rs:${M.reveal.seconds}s;--len:${M.walk.length};--fan:${M.fan}s;--ot:${M.open}s;--fl:${M.walk.flash.seconds}s`;

/* 메뉴 */
const here = location.pathname.split('/').pop() || 'index.html';
const link = (u, t) => `<a href="${u}"${here === u ? ' aria-current="page"' : ''}>${t}</a>`;
document.body.insertAdjacentHTML('afterbegin', `<header id="top"><a class="logo" href="index.html">${SITE.name}</a>
<button id="burger" type="button" aria-label="메뉴" aria-expanded="false" aria-controls="menu"><i></i><i></i></button>
<nav id="menu" aria-label="주요 메뉴">${link('models.html', '모델 소개')}${link('shows.html', '런웨이 후기')}${link('classes.html', '커리큘럼')}${link('about.html', '학원 소개')}<a href="#way">오시는 길</a><a class="btn" href="#contact">오디션 신청</a></nav></header>`);
const top_ = $('#top'), burger = $('#burger');
const menu = on => { top_.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; };
burger.onclick = () => menu(!top_.classList.contains('open'));
$('#menu').addEventListener('click', e => e.target.closest('a') && menu(false));
addEventListener('keydown', e => e.key === 'Escape' && menu(false));
let py = scrollY;
const bar = () => { const y = scrollY, h = $('#hero'), limit = h ? h.offsetHeight - innerHeight * .9 : $('.lead').offsetHeight - 90; top_.classList.toggle('solid', y > limit); if (Math.abs(y - py) > 6) { top_.classList.toggle('away', y > py && y > limit && !top_.classList.contains('open')); py = y; } };
addEventListener('scroll', bar, { passive: true }); bar();
top_.addEventListener('focusin', () => top_.classList.remove('away'));

/* 공통: 오시는 길과 문의폼 */
const opts = (name, list, type) => list.map(v => `<label><input type="${type}" name="${name}" value="${v}"><span>${v}</span></label>`).join('');
// 약도: 실제 주소가 정해지면 지도 서비스로 바꾸거나 선을 고쳐 쓰면 됨
const MAP = `<svg viewBox="0 0 800 560" role="img" aria-label="예시역 3번 출구에서 예시사거리를 지나 서막빌딩까지 가는 약도"><rect width="800" height="560" fill="#ecdcd4"/><g fill="#e2cdc3"><path d="M0 0h196v150H0zM266 0h250v150H266zM586 0h214v150H586zM0 220h196v130H0zM266 220h250v130H266zM586 220h214v130H586zM0 420h196v140H0zM266 420h250v140H266zM586 420h214v140H586z"/></g><path class="route" d="M231 470V185H650" pathLength="1"/><circle cx="231" cy="470" r="13" fill="#0d0608"/><g class="flag"><ellipse cx="650" cy="185" rx="62" ry="38" fill="#b3121f"/><text x="650" y="193" text-anchor="middle" fill="#fff" font-weight="600">서막</text></g><g><text x="258" y="478">예시역 3번 출구</text><text x="258" y="142">예시사거리</text><text x="650" y="252" text-anchor="middle">서막빌딩 4층</text></g></svg>`;
$('main').insertAdjacentHTML('afterend', `<section class="block" id="way"><div class="wrap way"><div><h2 class="up">오시는 길</h2><p class="addr up">${SITE.place}</p><dl class="up">${WAY.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl></div><div class="map up">${MAP}<p>이해를 돕기 위한 예시 약도입니다.</p></div></div></section>
<section class="block" id="contact"><div class="wrap ask">
<aside><h2>오디션과<br>상담 신청</h2><p>희망하는 반과 목표를 적어주시면 원장이 영업일 하루 안에 상담 시간을 안내합니다. 경력이 없어도 지원하실 수 있습니다.</p>
<dl><div><dt>전화</dt><dd>${SITE.tel}</dd></div><div><dt>상담 시간</dt><dd>${SITE.hours}</dd></div></dl></aside>
<form novalidate>
<div data-need="name"><label class="lab" for="f-name"><span>이름 <em>*</em></span></label><input id="f-name" name="name" type="text" autocomplete="name" placeholder="예) 홍길동" aria-describedby="e-name"><p class="err" id="e-name">이름을 적어주세요.</p></div>
<div data-need="phone"><label class="lab" for="f-phone"><span>연락처 <em>*</em></span></label><input id="f-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" maxlength="13" placeholder="010-1234-5678 또는 02-1234-5678" aria-describedby="e-phone"><p class="err" id="e-phone">연락받으실 번호를 끝까지 적어주세요.</p></div>
<fieldset data-need="amount"><legend class="lab"><span>희망하는 반 <em>*</em></span></legend><div class="pick">${opts('amount', FORM.amount, 'radio')}</div><p class="err">반을 하나 골라주세요.</p></fieldset>
<fieldset data-need="field"><legend class="lab"><span>관심 분야 <em>*</em></span><small>최대 3개까지 선택하실 수 있습니다.</small></legend><div class="pick">${opts('field', FORM.field, 'checkbox')}</div><p class="err">분야를 하나 이상 골라주세요.</p></fieldset>
<fieldset data-need="route"><legend class="lab"><span>알게 된 경로 <em>*</em></span></legend><div class="round">${opts('route', FORM.route, 'radio')}</div><p class="err">알게 된 경로를 골라주세요.</p></fieldset>
<div data-need="text"><label class="lab" for="f-text"><span>상담 내용 <em>*</em></span></label><textarea id="f-text" name="text" maxlength="500" placeholder="키, 해본 경험, 서고 싶은 무대를 편하게 적어주세요." aria-describedby="e-text"></textarea><p class="count"><span>0</span>/500</p><p class="err" id="e-text">한 줄이라도 적어주세요.</p></div>
<div class="agree" data-need="agree"><label><input type="checkbox" name="agree"><span>(필수) 개인정보 수집에 동의합니다.</span></label><button type="button" id="policy">내용 보기</button><p class="err">동의하셔야 접수할 수 있습니다.</p></div>
<button class="btn" type="submit">신청하기</button>
</form></div></section>
<footer><div class="wrap"><div><strong>${SITE.name}</strong>${SITE.place}<br>${SITE.tel}</div><small>포트폴리오용 가상 브랜드입니다. 이름, 연락처, 이력, 후기, 수강료는 모두 예시이며 인물과 공간 사진은 AI로 만든 이미지입니다.</small></div></footer>
<div class="dock"><a href="tel:${SITE.tel}">전화하기</a><a href="#contact">오디션 신청</a></div>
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
const put = (q, html) => { const el = $(q); if (el) el.innerHTML = html; return el; };
const facts = f => `<dl><div><dt>나이</dt><dd>${f.age}세</dd></div><div><dt>키</dt><dd>${f.tall}cm</dd></div><div><dt>과정</dt><dd>${f.group}</dd></div><div><dt>강점</dt><dd>${f.can}</dd></div></dl>`;
const rows = put('.covers', CLASSES.map((c, i) => `<li class="up" style="--i:${i};--at:${c.at || '50%'}"><a href="#contact" data-c="${c.t}"><img src="images/class-${c.id}.webp" alt="" loading="lazy" decoding="async"><span class="in"><strong>${c.t}</strong><span class="fee"><b>${c.fee}</b>${c.who}, ${c.time.split(',')[0]}</span><span class="ds">${c.d}</span><span class="cta">신청서에 담기</span></span></a></li>`).join(''));
rows?.addEventListener('click', e => { const a = e.target.closest('a'); if (a) { const i = $(`[name=amount][value="${a.dataset.c}"]`); i.checked = true; i.dispatchEvent(new Event('input', { bubbles: true })); } }); // 고른 반이 신청서에 담김
put('#stages', STAGES.map((s, i) => `<article class="stage" id="${s.id}" style="--bg:${s.bg};--fg:${s.ink};--k:${i}"><h2 aria-label="${s.t}">${[...s.t].map(c => `<b aria-hidden="true">${c}</b>`).join('')}</h2><img src="images/${s.look}.webp" alt="${s.t} 과정의 의상을 입고 걷는 모델" loading="lazy" decoding="async"><div class="txt"><p class="wk">${s.week}</p><p>${s.d}</p><ul>${s.list.map(l => `<li>${l}</li>`).join('')}</ul></div></article>`).join(''));
put('.boss', `<img class="up" src="images/${DIRECTOR.img}" alt="검은 벨벳 정장을 입은 ${DIRECTOR.name} ${DIRECTOR.role}" loading="lazy"><div class="up"><h2>${DIRECTOR.line}</h2><p>${DIRECTOR.about}</p><p class="sign">${DIRECTOR.name} ${DIRECTOR.role}</p>${$('.rules') ? `<ul>${DIRECTOR.career.map(c => `<li>${c}</li>`).join('')}</ul>` : '<a class="more" href="about.html">학원 이야기</a>'}</div>`);
put('.rules', DIRECTOR.rules.map(([t, d], i) => `<li class="up" style="--i:${i}"><h3>${t}</h3><p>${d}</p></li>`).join(''));
put('.rooms', DIRECTOR.room.map(([t, d], i) => `<div class="up" style="--i:${i}"><dt>${t}</dt><dd>${d}</dd></div>`).join(''));
put('.qs', FAQ.map(([q, a]) => `<details class="up"><summary>${q}</summary><p>${a}</p></details>`).join(''));
put('.people', MODELS.map(f => `<article class="person" id="${f.id}"><div class="view up"><img src="images/face-${f.id}.webp" alt="${f.t}" loading="lazy" decoding="async"></div><div class="up"><h2>${f.t}</h2><p>${f.line}</p>${facts(f)}<ul>${f.did.map(d => `<li>${d}</li>`).join('')}</ul></div></article>`).join(''));
put('.tales', REVIEWS.map((r, i) => `<article class="tale${i % 2 ? ' flip' : ''}"><div class="view up"><img src="images/${r.img}" alt="${r.show}" loading="lazy" decoding="async"></div><div class="up"><h2>${r.q}</h2><p>${r.d}</p><p class="by"><b>${r.who}</b>${r.show}, ${r.role}</p></div></article>`).join(''));

/* 모델 소개: 얼굴 띠가 부채처럼 펼쳐짐. 겹쳐 둔 사진을 옆(폰은 아래)으로 밀기만 해서 가벼움 */
if ($('.fan')) {
  const fan = $('.fan'), AT = { a: [.6, .4], b: [.47, .36], c: [.45, .4], d: [.45, .42], e: [.5, .38], f: [.44, .36] }; // 사진 속 얼굴 위치
  fan.innerHTML = MODELS.map((f, i) => `<button type="button" class="leaf" aria-expanded="false" style="z-index:${i}"><img src="images/face-${f.id}.webp" alt="" decoding="async"><span class="nm">${f.t}</span><span class="cap"><strong>${f.t}</strong><em>${f.line}</em><small>${f.age}세, ${f.tall}cm, ${f.group}</small></span></button>`).join('');
  const leaves = $$('.leaf', fan), imgs = $$('img', fan); let now = 0;
  const lay = i => {
    now = i; const W = fan.clientWidth, H = fan.clientHeight, tall = W < 821, n = leaves.length;
    const len = tall ? H : W, slim = tall ? H * .085 : Math.min(W * .092, 170), wide = len - slim * (n - 1);
    const iw = tall ? Math.max(W, wide * 1.32) : Math.max(H * 1.32, wide), ih = iw / 1.32; let at = 0;
    leaves.forEach((l, k) => {
      const on = k === i, w = on ? wide : slim, [fx, fy] = AT[MODELS[k].id];
      l.style.transform = tall ? `translate3d(0,${at}px,0)` : `translate3d(${at}px,0,0)`; l.classList.toggle('on', on); l.setAttribute('aria-expanded', on);
      l.style.setProperty('--w', (tall ? W : w) + 'px'); l.style.setProperty('--h', (tall ? w : H) + 'px');
      const x = tall ? clamp(W / 2 - fx * iw, W - iw, 0) : clamp(w / 2 - fx * iw, w - iw, 0), y = tall ? clamp(w / 2 - fy * ih, w - ih, 0) : clamp(H / 2 - fy * ih, H - ih, 0);
      imgs[k].style.width = iw + 'px'; imgs[k].style.transform = `translate3d(${x}px,${y}px,0)`; at += w;
    });
  };
  leaves.forEach((l, i) => { l.addEventListener('pointerenter', e => e.pointerType === 'mouse' && lay(i)); l.addEventListener('focus', () => lay(i)); l.addEventListener('click', () => lay(i)); });
  addEventListener('resize', () => lay(now)); lay(0);
}

/* 런웨이 후기: 이름을 고르면 글이 바뀜 */
if ($('.quote')) {
  const q = $('.quote'), list = REVIEWS.slice(0, 4);
  put('.names', list.map(r => `<button type="button"><b>${r.who}</b>${r.role}</button>`).join('') + '<a class="more" href="shows.html">후기 모두 보기</a>');
  const bs = $$('.names button'), show = i => { q.innerHTML = `<blockquote>${list[i].q}</blockquote><p>${list[i].d}</p>`; bs.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); if (!calm) [...q.children].forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: k * 130, fill: 'backwards', easing: 'cubic-bezier(.2,.7,.2,1)' })); };
  bs.forEach((b, i) => b.onclick = () => show(i)); show(0);
}

/* 스크롤에 따라 액자 속 사진이 밀리고 실크 띠가 흐름 */
const views = $$('.view'), drifts = $$('.drift');
const slide = () => {
  if (calm) return; const H = innerHeight;
  const jobs = [...views, ...drifts].map(v => [v, (v.classList.contains('drift') ? v.parentNode : v).getBoundingClientRect()]);
  for (const [v, r] of jobs) { if (r.bottom < -80 || r.top > H + 80 || !r.height) continue; const k = clamp((r.top + r.height / 2 - H / 2) / H, -1, 1); if (v.classList.contains('drift')) v.style.transform = `translate3d(${(-k * M.drift * innerWidth).toFixed(1)}px,0,0) rotate(${(k * 3).toFixed(2)}deg)`; else v.firstElementChild.style.transform = `translate3d(0,${(-k * M.frame * r.height).toFixed(1)}px,0)`; }
};
let sid = 0; const ask = () => sid ||= requestAnimationFrame(() => { sid = 0; slide(); });
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); slide();

/* 화면에 들어올 때 한 번만 */
const see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); see.unobserve(e.target); } }), { rootMargin: '0px 0px -10%' });
$$('.up').forEach(e => see.observe(e));
// 다른 페이지에서 특정 위치로 들어왔을 때
if (location.hash.length > 1) addEventListener('load', () => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));
