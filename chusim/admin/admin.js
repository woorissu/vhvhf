/* 관리자 화면: 문의함, 성공사례, 법률소식 */
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const I = {
  ask: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>', case: '<path d="M12 4v16M7 20h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>', news: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2h-1M7.500 9h6M7.500 12h6M7.500 15h4"/>',
  more: '<path d="M4 7h16M4 12h16M4 17h16"/>', book: '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M9 8h6"/>', home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3"/>', out: '<path d="M14 4h5v16h-5M4 12h11M11 8l4 4-4 4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>', pic: '<path d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4"/><circle cx="15.500" cy="9" r="1.300"/>', left: '<path d="M14 6l-6 6 6 6"/>', phone: '<path d="M5 3h4l2 5-2.500 1.500a12 12 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>'
};
const ico = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const NAME = { case: '성공사례', news: '법률소식' }, STATUS = { new: '새 문의', called: '연락함', done: '상담 완료' };
const src = v => { const p = pic(v); return p.startsWith('data:') ? p : p && ROOT + p; };
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const ago = t => { const m = Math.floor((Date.now() - t) / 6e4); return m < 1 ? '방금' : m < 60 ? `${m}분 전` : m < 1440 ? `${Math.floor(m / 60)}시간 전` : m < 10080 ? `${Math.floor(m / 1440)}일 전` : new Date(t).toLocaleDateString('ko-KR'); };
const full = t => new Date(t).toLocaleString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' });
const app = $('#app'), gate = $('#gate');
let asks = [], posts = [], filter = 'all', draft = null, saved = '', shown = '', after = null;

/* 알림과 확인창 */
let tt;
const toast = (msg, link) => { const t = $('#toast'); t.textContent = msg; if (link) { const a = document.createElement('a'); a.href = link[1]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = link[0]; t.append(a); } t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), link ? 7000 : 3200); };
const sure = (title, text, yes, red) => new Promise(ok => { const d = $('#sure'); $('h2', d).textContent = title; $('p', d).textContent = text; const b = $('[value=yes]', d); b.textContent = yes; b.classList.toggle('red', !!red); d.returnValue = 'no'; d.onclose = () => ok(d.returnValue === 'yes'); d.showModal(); });
/* 서버 일을 하고, 로그인이 풀렸으면 쓰던 글을 그대로 둔 채 로그인 창만 띄움 */
const work = async (f, quiet) => { try { return await f(); } catch (e) { if (e.status === 401) login(); else if (!quiet) toast(e.message); return undefined; } };

/* ───── 로그인 ───── */
function login(mode = 'in') {
  const setup = mode === 'setup';
  gate.hidden = false; app.inert = true;
  gate.innerHTML = `<form><h1><small>${esc(SITE.name)}</small>${setup ? '비밀번호 정하기' : '홈페이지 관리자'}</h1>
  ${setup ? '<label><span>설치 열쇠</span><input name="key" type="password" autocomplete="off" required></label><p class="hint">설치 열쇠는 홈페이지 제작자가 가지고 있습니다.</p>' : ''}
  <label><span>${setup ? '새 비밀번호 (10자 이상)' : '비밀번호'}</span><input name="pw" type="password" autocomplete="${setup ? 'new-password' : 'current-password'}" ${setup ? 'minlength="10"' : ''} required ${DEMO ? 'value="demo-password"' : ''}></label>
  ${DEMO ? '<p class="hint">시연용이라 비밀번호가 미리 적혀 있습니다. 바로 로그인을 눌러주세요.</p>' : ''}
  <p class="err" role="alert" hidden></p><button class="btn">${setup ? '정하고 시작하기' : '로그인'}</button>
  ${DEMO ? '' : `<button type="button" class="text">${setup ? '로그인으로 돌아가기' : '비밀번호를 잊었어요'}</button>`}</form>`;
  const f = $('form', gate), err = $('.err', f);
  if (!DEMO || innerWidth > 860) $('input', f).focus();
  const t = $('.text', f); if (t) t.onclick = () => login(setup ? 'in' : 'setup');
  f.onsubmit = async e => {
    e.preventDefault(); const b = $('.btn', f); b.disabled = true; err.hidden = true;
    try { await (setup ? STORE.setup(f.key.value, f.pw.value) : STORE.login(f.pw.value)); gate.hidden = true; gate.innerHTML = ''; app.inert = false; if (draft) toast('다시 로그인됐습니다. 쓰던 글을 이어서 저장해 주세요.'); else start(); }
    catch (x) { err.textContent = x.message; err.hidden = false; b.disabled = false; }
  };
}

/* ───── 틀 ───── */
const LOW = () => `<a href="../index.html" target="_blank" rel="noopener">${ico('home')}홈페이지 보기</a><a href="guide.html" target="_blank" rel="noopener">${ico('book')}사용법</a>${DEMO ? '' : `<a href="#password">${ico('key')}비밀번호 바꾸기</a>`}<button type="button" data-out>${ico('out')}로그아웃</button>`;
function frame() {
  app.innerHTML = `<div class="shell">${DEMO ? '<div class="demo"><span>시연용 화면입니다. 바꾼 내용은 이 브라우저에만 저장됩니다.</span><button type="button" data-reset>처음 상태로 되돌리기</button></div>' : ''}
  <nav class="side" aria-label="관리자 메뉴"><a class="brand" href="#asks">${esc(SITE.name)}</a>
  <a href="#asks" data-k="asks">${ico('ask')}문의함<b class="n" hidden></b></a><a href="#case" data-k="case">${ico('case')}성공사례</a><a href="#news" data-k="news">${ico('news')}법률소식</a><a href="#more" data-k="more" class="m">${ico('more')}더보기</a>
  <div class="low">${LOW()}</div></nav><main></main></div>`;
}
app.addEventListener('click', async e => {
  if (e.target.closest('[data-out]') && await leave()) { await work(STORE.logout); draft = null; location.hash = ''; login(); }
  if (e.target.closest('[data-reset]') && await sure('처음 상태로 되돌릴까요?', '시연하면서 쓴 글과 문의가 모두 지워지고 예시 내용으로 돌아갑니다.', '되돌리기')) { STORE.reset(); draft = null; location.hash = '#asks'; await start(); toast('처음 상태로 되돌렸습니다.'); }
});
const badge = () => { const n = asks.filter(a => a.status === 'new').length, b = $('.side .n'); if (b) { b.hidden = !n; b.textContent = n > 99 ? '99+' : n; b.setAttribute('aria-label', `새 문의 ${n}건`); } document.title = `${n ? `(${n}) ` : ''}${SITE.short} 관리자`; };
async function start() {
  const got = await work(() => Promise.all([STORE.asks(), STORE.all()])); if (!got) return;
  [asks, posts] = got; frame(); show();
}
const dirty = () => draft && JSON.stringify(draft) !== saved;
const leave = async () => !dirty() || sure('저장하지 않고 나갈까요?', '지금 쓰고 있는 내용이 사라집니다.', '나가기', true);
addEventListener('beforeunload', e => { if (dirty()) e.preventDefault(); });
addEventListener('hashchange', async () => {
  if (location.hash === shown || !$('main', app)) return;
  if (dirty()) { const to = location.hash; history.replaceState(null, '', shown); if (!await leave()) return; draft = null; location.hash = to; if (location.hash === shown) show(); return; }
  show();
});
function show() {
  const [k, id] = (location.hash.slice(1) || 'asks').split('/'), main = $('main', app); shown = location.hash; draft = null;
  document.body.classList.toggle('writing', !!id && k !== 'asks'); document.body.classList.toggle('pageopen', !!id && k === 'asks');
  $$('.side [data-k]').forEach(a => a.dataset.k === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); badge();
  if (NAME[k]) id ? edit(main, k, id) : list(main, k);
  else if (k === 'password' && !DEMO) password(main);
  else if (k === 'more') main.innerHTML = `<div class="bar"><h1>더보기</h1></div><div class="morelist">${LOW()}</div>`;
  else inbox(main, +id);
  if (k !== 'asks' || innerWidth <= 860) scrollTo(0, 0);
}

/* ───── 문의함 ───── */
function inbox(main, id) {
  const count = s => asks.filter(a => a.status === s).length, rows = asks.filter(a => filter === 'all' || a.status === filter), a = asks.find(x => x.id === id) || (innerWidth > 860 ? rows[0] : null);
  main.innerHTML = `<div class="bar"><h1>문의함</h1><div class="tabs" role="group" aria-label="문의 상태">${[['all', '전체', asks.length], ...Object.entries(STATUS).map(([k, n]) => [k, n, count(k)])].map(([k, n, c]) => `<button type="button" data-f="${k}" aria-pressed="${filter === k}">${n}<b>${c}</b></button>`).join('')}</div></div>` +
    (rows.length || a ? `<div class="inbox${id && a ? ' open' : ''}"><ul class="asks">${rows.map(r => `<li><a href="#asks/${r.id}"${a?.id === r.id ? ' aria-current="true"' : ''}><strong>${esc(r.name)}</strong><time>${ago(r.at)}</time><span class="sum">${esc(r.amount)}</span><span class="st ${r.status}">${STATUS[r.status]}</span><p>${esc(r.text)}</p></a></li>`).join('')}</ul>${a ? one(a) : ''}</div>`
      : `<div class="empty"><b>${asks.length ? '여기에 해당하는 문의가 없습니다' : '아직 들어온 문의가 없습니다'}</b>${asks.length ? '' : '홈페이지 상담 신청이 들어오면 여기에 쌓입니다.'}</div>`);
  $$('[data-f]', main).forEach(b => b.onclick = () => { filter = b.dataset.f; if (location.hash.includes('/')) location.hash = '#asks'; else inbox(main); });
  if (!a) return;
  const patch = async d => { const ok = await work(() => STORE.setAsk(a.id, d).then(() => true)); if (ok) Object.assign(a, d); return ok; };
  $$('.three button', main).forEach(b => b.onclick = async () => { if (await patch({ status: b.dataset.s })) { if (filter !== 'all' && filter !== a.status) filter = 'all'; badge(); inbox(main, id || a.id); toast(`'${STATUS[a.status]}'${a.status === 'called' ? '으로' : '로'} 바꿨습니다.`); } });
  const memo = $('#memo', main), note = $('#memo-s', main); let timer, last = a.memo;
  const keep = async () => { clearTimeout(timer); const v = memo.value; if (v === last) return; last = v; note.textContent = '저장하는 중'; if (await patch({ memo: v })) note.textContent = '저장됨'; else { last = null; note.textContent = '저장하지 못했습니다'; } };
  memo.oninput = () => { note.textContent = '쓰는 중'; clearTimeout(timer); timer = setTimeout(keep, 900); }; memo.onblur = keep;
  $('[data-copy]', main).onclick = async () => { try { await navigator.clipboard.writeText(a.phone); toast('전화번호를 복사했습니다.'); } catch { toast('복사하지 못했습니다. 번호를 직접 눌러 복사해 주세요.'); } };
  $('[data-del]', main).onclick = async () => { if (!await sure('이 문의를 삭제할까요?', `${a.name}님의 이름, 연락처, 상담 내용이 모두 지워지고 되돌릴 수 없습니다.`, '삭제', true)) return; if (await work(() => STORE.dropAsk(a.id).then(() => true))) { asks = asks.filter(x => x !== a); badge(); if (location.hash === '#asks') inbox(main); else location.hash = '#asks'; toast('삭제했습니다.'); } };
}
const one = a => `<section class="detail" aria-label="문의 내용"><a class="text back" href="#asks">${ico('left')}목록으로</a><div class="who"><h2>${esc(a.name)}</h2><time>${full(a.at)}</time></div>
<div class="tel"><strong>${esc(a.phone)}</strong><a class="btn" href="tel:${esc(a.phone)}">${ico('phone')}전화하기</a><a class="btn ghost" href="sms:${esc(a.phone)}">문자 보내기</a><button class="btn ghost" type="button" data-copy>번호 복사</button></div>
<dl class="facts"><div><dt>채권 금액</dt><dd>${esc(a.amount)}</dd></div><div><dt>문의 분야</dt><dd>${esc(a.field)}</dd></div><div><dt>알게 된 경로</dt><dd>${esc(a.route)}</dd></div></dl><p class="say">${esc(a.text)}</p>
<p class="label">진행 상태</p><div class="three" role="group" aria-label="진행 상태">${Object.entries(STATUS).map(([k, n]) => `<button type="button" data-s="${k}" aria-pressed="${a.status === k}">${n}</button>`).join('')}</div>
<label class="label" for="memo"><span>메모</span><small id="memo-s">나만 볼 수 있고 저절로 저장됩니다</small></label><textarea id="memo" maxlength="5000" placeholder="통화 내용이나 다음에 할 일을 적어두세요.">${esc(a.memo)}</textarea>
<button class="text del" type="button" data-del style="margin-top:14px">이 문의 삭제하기</button></section>`;

/* ───── 글 목록 ───── */
function list(main, kind) {
  const rows = posts.filter(p => p.kind === kind).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  main.innerHTML = `<div class="bar"><h1>${NAME[kind]}</h1><a class="btn" href="#${kind}/new">${ico('plus')}새 글 쓰기</a></div>` + (rows.length ? `<ul class="list">${rows.map(p => `<li class="item"><a class="thumb" href="#${kind}/${p.id}" tabindex="-1" aria-hidden="true">${src(p.cover) ? `<img src="${src(p.cover)}" alt="" loading="lazy">` : ico(kind)}</a><div><p class="meta"><span>${esc(p.tag)}</span><time>${day(p.date)}</time></p><h2><a href="#${kind}/${p.id}">${esc(p.title)}</a></h2></div>
  <div class="do"><button class="sw" type="button" role="switch" aria-checked="${p.status === 'on'}" data-on="${p.id}" aria-label="홈페이지에 공개: ${esc(p.title)}"><i></i>${p.status === 'on' ? '공개 중' : '비공개'}</button><a class="text" href="#${kind}/${p.id}">수정</a><button class="text del" type="button" data-rm="${p.id}">삭제</button></div></li>`).join('')}</ul>`
    : `<div class="empty"><b>아직 쓴 글이 없습니다</b>첫 글을 써서 홈페이지에 올려보세요.</div>`);
  $$('[data-on]', main).forEach(b => b.onclick = async () => { const p = posts.find(x => x.id === +b.dataset.on), n = { ...p, status: p.status === 'on' ? 'off' : 'on' }; b.disabled = true; if (await work(() => STORE.save(n))) { Object.assign(p, n); toast(p.status === 'on' ? '홈페이지에 공개했습니다.' : '홈페이지에서 내렸습니다. 글은 여기 남아 있습니다.'); } list(main, kind); $(`[data-on="${p.id}"]`, main)?.focus(); });
  $$('[data-rm]', main).forEach(b => b.onclick = async () => { const p = posts.find(x => x.id === +b.dataset.rm); if (!await sure('이 글을 삭제할까요?', `'${p.title}' 글과 사진이 지워지고 되돌릴 수 없습니다. 잠깐 숨기려면 '공개 중' 단추를 눌러 비공개로 바꾸세요.`, '삭제', true)) return; if (await work(() => STORE.drop(p.id).then(() => true))) { posts = posts.filter(x => x !== p); list(main, kind); toast('삭제했습니다.'); } });
}

/* ───── 사진: 올리기 전에 알맞은 크기로 줄임 ───── */
async function shrink(file) {
  let bmp; try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { throw new Error('이 사진은 열 수 없습니다. JPG나 PNG 사진으로 올려주세요.'); }
  for (const [max, q] of DEMO ? [[1000, .78], [800, .7]] : [[1600, .86], [1400, .8], [1100, .75]]) {
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(bmp, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); if (b && b.size < (DEMO ? 4e5 : 1.5e6)) return b;
  }
  throw new Error('사진이 너무 큽니다. 다른 사진으로 해주세요.');
}
const photoBox = (v, key, text) => `<div class="photo${src(v) ? ' has' : ''}" data-photo="${key}">${src(v) ? `<img src="${src(v)}" alt="올린 사진">` : `<div>${ico('pic')}<b>${text}</b>누르거나 사진을 끌어다 놓으세요</div>`}<input type="file" accept="image/*" aria-label="${text}"></div>`;

/* ───── 글쓰기 ───── */
const LOOK = {
  steps: ['진행 단계', '<rect width="120" height="72" fill="#17293b"/><g fill="#ffffff26"><rect x="12" y="12" width="96" height="12" rx="4"/><rect x="12" y="29" width="96" height="12" rx="4"/><rect x="12" y="46" width="96" height="12" rx="4"/></g><g fill="#f3bd84"><circle cx="20" cy="18" r="3.500"/><circle cx="20" cy="35" r="3.500"/><circle cx="20" cy="52" r="3.500"/></g>'],
  monthly: ['매월 회수', '<rect width="120" height="72" fill="#17293b"/><g fill="#6d8ba6"><rect x="16" y="46" width="12" height="14" rx="2"/><rect x="34" y="38" width="12" height="22" rx="2"/><rect x="52" y="29" width="12" height="31" rx="2"/><rect x="70" y="21" width="12" height="39" rx="2"/></g><rect x="88" y="12" width="12" height="48" rx="2" fill="#f3bd84"/>'],
  photo: ['사진', '<rect width="120" height="72" fill="#dbe4ec"/><circle cx="88" cy="20" r="7" fill="#f3bd84"/><path d="M0 72l36-36 24 22 18-14 42 28z" fill="#6d8ba6"/>']
};
function edit(main, kind, id) {
  const old = id === 'new' ? null : posts.find(p => p.id === +id && p.kind === kind);
  if (id !== 'new' && !old) { location.hash = `#${kind}`; return; }
  draft = structuredClone(old) || { kind, title: '', tag: TAGS[kind][0], date: today(), status: 'off', cover: '', body: kind === 'case' ? { summary: '', help: [''], result: '', board: { type: 'steps', rows: [['', ''], ['', '']] } } : { blocks: [{ t: 'p', v: '' }] } };
  if (kind === 'case') { if (!draft.body.help.length) draft.body.help.push(''); draft.body.board.rows ??= [['', '']]; if (!draft.body.board.rows.length) draft.body.board.rows.push(['', '']); } else if (!draft.body.blocks.length) draft.body.blocks.push({ t: 'p', v: '' });
  saved = JSON.stringify(draft); let busy = 0;
  const d = draft, on = d.status === 'on', custom = d.tag && !TAGS[kind].includes(d.tag);
  main.innerHTML = `<div class="bar"><h1>${old ? '글 수정' : `${NAME[kind]} 쓰기`}</h1><a class="text" href="#${kind}">${ico('left')}목록으로</a></div>
  <div class="edit"><div><div class="sheet">
    <div><label class="label" for="e-title">제목</label><input class="title" id="e-title" maxlength="120" value="${esc(d.title)}" placeholder="${kind === 'case' ? '예) 거래처 폐업 직전, 미수금 전액 회수' : '예) 물품대금은 3년이 지나면 받기 어렵습니다'}"><p class="err" hidden>제목을 적어주세요.</p></div>
    <div><p class="label">분류</p><div class="chips">${TAGS[kind].map(t => `<button type="button" data-tag="${esc(t)}" aria-pressed="${d.tag === t}">${esc(t)}</button>`).join('')}<input id="e-tag" maxlength="30" aria-label="분류 직접 쓰기" placeholder="직접 쓰기" value="${custom ? esc(d.tag) : ''}"></div></div>
    <div id="part"></div>
    <div style="max-width:220px"><label class="label" for="e-date">날짜</label><input id="e-date" type="date" value="${esc(d.date)}"></div>
  </div></div>
  <aside class="phone"><p>휴대폰에서 이렇게 보입니다</p><div class="frame"><iframe src="../preview.html" title="미리보기"></iframe></div><button class="btn ghost close" type="button">미리보기 닫기</button></aside></div>
  <div class="save"><button class="btn ghost peek" type="button">미리보기</button><button class="btn ghost" type="button" data-save="off">${on ? '비공개로 저장' : '임시 저장'}</button><button class="btn" type="button" data-save="on">${on ? '수정한 내용 올리기' : '홈페이지에 올리기'}</button></div>`;
  const view = $('iframe', main), part = $('#part', main); let raf;
  const send = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => view.contentWindow?.postMessage({ post: { ...d, title: d.title || '제목이 여기에 나옵니다' } }, location.origin)); };
  after = send;
  const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; };
  const bind = (el, f) => { el.oninput = () => { f(el.value); if (el.tagName === 'TEXTAREA') grow(el); send(); }; if (el.tagName === 'TEXTAREA') grow(el); };
  const photos = f => $$('[data-photo]', part).forEach(box => {
    const take = async file => { if (!file) return; busy++; box.style.opacity = .5; const url = await work(async () => STORE.upload(await shrink(file))); busy--; box.style.opacity = ''; if (url && d === draft) { f(box.dataset.photo, url); draw(); } };
    $('input', box).onchange = e => take(e.target.files[0]);
    box.ondragover = e => { e.preventDefault(); box.classList.add('over'); }; box.ondragleave = () => box.classList.remove('over'); box.ondrop = e => { e.preventDefault(); box.classList.remove('over'); take(e.dataTransfer.files[0]); };
  });
  const focusLast = q => { const l = $$(q, part); l[l.length - 1]?.focus(); };

  const drawCase = () => {
    const b = d.body, type = b.board.type;
    part.innerHTML = `<div style="display:grid;gap:30px"><div><label class="label" for="c-sum"><span>사건 개요</span><small>의뢰인 이름과 회사명은 빼고 적어주세요</small></label><textarea id="c-sum" maxlength="3000" placeholder="어떤 돈을 왜 못 받고 있었는지 적어주세요.">${esc(b.summary)}</textarea></div>
    <div><p class="label"><span>조력 내용</span><small>한 일을 순서대로</small></p>${b.help.map((h, i) => `<div class="pair"><textarea data-help="${i}" rows="2" style="min-height:52px" maxlength="1000" aria-label="조력 내용 ${i + 1}" placeholder="${i ? '다음으로 한 일' : '예) 거래 은행 계좌에 채권압류를 신청했습니다.'}">${esc(h)}</textarea><button class="x" type="button" data-nohelp="${i}" aria-label="${i + 1}번째 줄 지우기">${ico('x')}</button></div>`).join('')}${b.help.length < 10 ? '<button class="add" type="button" data-addhelp>한 줄 더 쓰기</button>' : ''}</div>
    <div><label class="label" for="c-res">결과</label><input id="c-res" maxlength="500" value="${esc(b.result)}" placeholder="예) 원금과 지연이자 전액 회수"></div>
    <div><p class="label"><span>옆에 보여줄 그림</span></p><div class="looks" role="group" aria-label="옆에 보여줄 그림">${Object.entries(LOOK).map(([k, [n, s]]) => `<button type="button" data-look="${k}" aria-pressed="${type === k}"><svg viewBox="0 0 120 72" aria-hidden="true">${s}</svg>${n}</button>`).join('')}</div>
    <div style="margin-top:12px">${type === 'steps' ? `${b.board.rows.map((r, i) => `<div class="pair two"><input data-row="${i}" data-c="0" maxlength="40" aria-label="단계 ${i + 1}" placeholder="예) 거래 은행 계좌" value="${esc(r[0])}"><input data-row="${i}" data-c="1" maxlength="20" aria-label="단계 ${i + 1} 결과" placeholder="예) 압류" value="${esc(r[1])}"><button class="x" type="button" data-norow="${i}" aria-label="${i + 1}번째 단계 지우기">${ico('x')}</button></div>`).join('')}${b.board.rows.length < 5 ? '<button class="add" type="button" data-addrow>단계 더하기</button>' : ''}` : type === 'photo' ? photoBox(d.cover, 'cover', '사진 올리기') : '<p style="color:var(--soft);font-size:15.5px">매달 조금씩 회수한 사례에 어울리는 막대그래프입니다. 따로 적을 것은 없습니다.</p>'}</div></div></div>`;
    bind($('#c-sum', part), v => b.summary = v); bind($('#c-res', part), v => b.result = v);
    $$('[data-help]', part).forEach(t => bind(t, v => b.help[t.dataset.help] = v)); $$('[data-row]', part).forEach(t => bind(t, v => b.board.rows[t.dataset.row][t.dataset.c] = v));
    $$('[data-nohelp]', part).forEach(x => x.onclick = () => { b.help.splice(x.dataset.nohelp, 1); if (!b.help.length) b.help.push(''); draw(); }); $$('[data-norow]', part).forEach(x => x.onclick = () => { b.board.rows.splice(x.dataset.norow, 1); if (!b.board.rows.length) b.board.rows.push(['', '']); draw(); });
    const ah = $('[data-addhelp]', part), ar = $('[data-addrow]', part); if (ah) ah.onclick = () => { b.help.push(''); draw(); focusLast('[data-help]'); }; if (ar) ar.onclick = () => { b.board.rows.push(['', '']); draw(); focusLast('[data-c="0"]'); };
    $$('[data-look]', part).forEach(x => x.onclick = () => { b.board.type = x.dataset.look; draw(); $(`[data-look="${x.dataset.look}"]`, part).focus(); }); photos((_, url) => d.cover = url);
  };
  const drawNews = () => {
    const bl = d.body.blocks, T = { p: '글', h: '소제목', img: '사진' };
    part.innerHTML = `<div style="display:grid;gap:30px"><div><p class="label"><span>대표 사진</span><small>없어도 됩니다</small></p>${photoBox(d.cover, 'cover', '대표 사진 올리기')}${d.cover ? '<div class="under"><button class="text del" type="button" data-nocover>대표 사진 빼기</button></div>' : ''}</div>
    <div><p class="label"><span>내용</span></p>${bl.map((b, i) => `<div class="block"><header><span>${T[b.t]}</span><button class="x" type="button" data-mv="${i},-1" ${i ? '' : 'disabled'} aria-label="위로 옮기기">${ico('up')}</button><button class="x" type="button" data-mv="${i},1" ${i < bl.length - 1 ? '' : 'disabled'} aria-label="아래로 옮기기">${ico('down')}</button><button class="x" type="button" data-no="${i}" aria-label="지우기">${ico('x')}</button></header>${b.t === 'p' ? `<textarea data-b="${i}" maxlength="20000" aria-label="글" placeholder="여기에 내용을 쓰세요. 다른 곳에서 쓴 글을 붙여넣어도 됩니다.">${esc(b.v)}</textarea>` : b.t === 'h' ? `<input class="h" data-b="${i}" maxlength="200" aria-label="소제목" placeholder="소제목" value="${esc(b.v)}">` : `${photoBox(b.v, i, '사진 올리기')}<input class="cap" data-cap="${i}" maxlength="200" aria-label="사진 설명" placeholder="사진 설명 (없어도 됩니다)" value="${esc(b.cap)}">`}</div>`).join('')}
    <div class="tools"><button class="add" type="button" data-new="p">글 추가</button><button class="add" type="button" data-new="h">소제목 추가</button><button class="add" type="button" data-new="img">사진 추가</button></div></div></div>`;
    $$('[data-b]', part).forEach(t => bind(t, v => bl[t.dataset.b].v = v)); $$('[data-cap]', part).forEach(t => bind(t, v => bl[t.dataset.cap].cap = v));
    $$('[data-mv]', part).forEach(x => x.onclick = () => { const [i, k] = x.dataset.mv.split(',').map(Number); [bl[i], bl[i + k]] = [bl[i + k], bl[i]]; draw(); }); $$('[data-no]', part).forEach(x => x.onclick = async () => { const b = bl[x.dataset.no]; if (b.v && !await sure('이 칸을 지울까요?', '이 칸에 있는 내용만 지워집니다.', '지우기', true)) return; bl.splice(bl.indexOf(b), 1); draw(); });
    $$('[data-new]', part).forEach(x => x.onclick = () => { bl.push(x.dataset.new === 'img' ? { t: 'img', v: '', cap: '' } : { t: x.dataset.new, v: '' }); draw(); $$('.block', part).pop().querySelector('textarea,input')?.focus(); });
    const nc = $('[data-nocover]', part); if (nc) nc.onclick = () => { d.cover = ''; draw(); }; photos((k, url) => k === 'cover' ? d.cover = url : bl[k].v = url);
  };
  const draw = () => { const y = scrollY; kind === 'case' ? drawCase() : drawNews(); scrollTo(0, y); send(); };
  draw();
  const title = $('#e-title', main), warn = title.nextElementSibling; bind(title, v => { d.title = v; warn.hidden = true; title.classList.remove('wrong'); });
  const tag = $('#e-tag', main), chips = $$('[data-tag]', main), setTag = v => { d.tag = v; chips.forEach(c => c.setAttribute('aria-pressed', c.dataset.tag === v)); send(); };
  chips.forEach(c => c.onclick = () => { tag.value = ''; setTag(c.dataset.tag); }); tag.oninput = () => setTag(tag.value.trim() || TAGS[kind][0]);
  $('#e-date', main).onchange = e => { d.date = e.target.value || today(); send(); };
  const phone = $('.phone', main); $('.peek', main).onclick = () => { phone.classList.add('full'); send(); }; $('.close', main).onclick = () => phone.classList.remove('full');
  $$('[data-save]', main).forEach(b => b.onclick = async () => {
    if (!d.title.trim()) { warn.hidden = false; title.classList.add('wrong'); title.focus(); title.scrollIntoView({ block: 'center' }); return; }
    if (busy) return toast('사진을 올리는 중입니다. 잠시만 기다려 주세요.');
    const next = { ...structuredClone(d), status: b.dataset.save }, btns = $$('[data-save]', main); btns.forEach(x => x.disabled = true);
    const r = await work(() => STORE.save(next)); btns.forEach(x => x.disabled = false); if (!r) return;
    const all = await work(STORE.all, true); posts = all || [...posts.filter(p => p.id !== r.id), { ...next, id: r.id }];
    draft = null; location.hash = `#${kind}`;
    next.status === 'on' ? toast('홈페이지에 올렸습니다.', ['홈페이지에서 보기', kind === 'case' ? '../cases.html' : `../news.html?id=${r.id}`]) : toast(on ? '비공개로 저장했습니다.' : '임시 저장했습니다. 아직 홈페이지에는 안 보입니다.');
  });
}
addEventListener('message', e => { if (e.origin === location.origin && e.data?.ready) after?.(); });

/* ───── 비밀번호 바꾸기 ───── */
function password(main) {
  main.innerHTML = `<div class="bar"><h1>비밀번호 바꾸기</h1></div><form class="narrow"><label><span>지금 비밀번호</span><input name="old" type="password" autocomplete="current-password" required></label><label><span>새 비밀번호 (10자 이상)</span><input name="pw" type="password" autocomplete="new-password" minlength="10" required></label><label><span>새 비밀번호 한 번 더</span><input name="again" type="password" autocomplete="new-password" required></label><p class="err" role="alert" hidden></p><button class="btn">바꾸기</button></form>`;
  const f = $('form', main), err = $('.err', f);
  f.onsubmit = async e => { e.preventDefault(); err.hidden = true; const say = t => { err.textContent = t; err.hidden = false; }; if (f.pw.value !== f.again.value) return say('새 비밀번호 두 개가 서로 다릅니다.'); try { await STORE.password(f.old.value, f.pw.value); f.reset(); toast('비밀번호를 바꿨습니다. 다른 기기에서는 다시 로그인해야 합니다.'); } catch (x) { x.status === 401 ? login() : say(x.message); } };
}

/* ───── 시작, 새 문의 확인 ───── */
const refresh = async () => {
  if (!gate.hidden || document.hidden || !$('main', app)) return;
  const l = await work(STORE.asks, true); if (!l) return;
  const top = asks[0]?.id || 0, more = l.filter(a => a.id > top).length, typing = document.activeElement?.id === 'memo'; if (!more && l.length === asks.length) return;
  if (typing) { asks = [...l.filter(a => a.id > top), ...asks]; badge(); } else { asks = l; badge(); if (/^(#asks.*)?$/.test(location.hash)) inbox($('main', app), +location.hash.split('/')[1]); }
  if (more) toast(`새 문의가 ${more}건 들어왔습니다.`);
};
setInterval(refresh, 60000); document.addEventListener('visibilitychange', refresh);
if (DEMO) addEventListener('storage', e => { if (e.key === STORE.key) refresh(); });
document.title = `${SITE.short} 관리자`;
STORE.me().then(m => m.in ? start() : login(m.setup ? 'setup' : 'in')).catch(e => { login(); const p = $('#gate .err'); p.textContent = e.message; p.hidden = false; });
