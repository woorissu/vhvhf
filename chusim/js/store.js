/* 글과 문의를 주고받는 곳. 홈페이지와 관리자 화면이 함께 씀.
   실제 홈페이지: 서버(worker/)에 저장. 시연용(github.io): 보고 있는 브라우저 안에만 저장 */
const DEMO = /(^|\.)github\.io$/.test(location.hostname);
const ROOT = new URL('../', document.currentScript.src).href; // 이 폴더의 주소
const STORE = (() => {
  const call = async (path, method = 'GET', data) => {
    const raw = data instanceof Blob, r = await fetch(`${ROOT}api/${path}`, { method, headers: data ? { 'Content-Type': raw ? data.type : 'application/json' } : {}, body: raw ? data : data && JSON.stringify(data) })
      .catch(() => { throw Object.assign(new Error('인터넷 연결을 확인하고 다시 해주세요.'), { status: 0 }); });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(d.error || '잠시 문제가 생겼습니다. 조금 뒤에 다시 해주세요.'), { status: r.status });
    return d;
  };
  if (!DEMO) return {
    posts: kind => call(`posts?kind=${kind}`), post: id => call(`posts/${id}`), ask: d => call('ask', 'POST', d),
    me: () => call('me'), login: password => call('login', 'POST', { password }), setup: (key, password) => call('setup', 'POST', { key, password }), logout: () => call('logout', 'POST', {}),
    password: (old, password) => call('password', 'POST', { old, password }),
    asks: () => call('asks'), setAsk: (id, d) => call(`asks/${id}`, 'PATCH', d), dropAsk: id => call(`asks/${id}`, 'DELETE'),
    all: () => call('all'), save: p => p.id ? call(`all/${p.id}`, 'PUT', p) : call('all', 'POST', p), drop: id => call(`all/${id}`, 'DELETE'),
    upload: blob => call('files', 'POST', blob).then(d => d.url)
  };

  /* 시연용 */
  const KEY = 'ireungil-admin-demo', HOUR = 36e5;
  const sample = () => [
    ['김예시', '010-0000-1234', '1억~5억 원', '채권추심, 강제집행', '네이버/구글 검색', '거래처에 자재를 납품했는데 대금을 다섯 달째 못 받고 있습니다. 세금계산서와 거래명세서는 모두 있습니다. 상대 회사가 폐업한다는 얘기가 있어 급합니다.', 'new', '', .4],
    ['박예시', '010-0000-5678', '1천만~5천만 원', '지급명령', '지인추천', '지인에게 돈을 빌려줬는데 연락을 피합니다. 차용증은 없고 계좌이체 내역과 카카오톡 대화가 있습니다.', 'new', '', 5],
    ['이예시', '010-0000-2468', '5천만~1억 원', '판결금 회수, 재산조사', '블로그', '2년 전에 받은 판결문이 있는데 상대방 재산을 몰라서 아무것도 못 하고 있습니다.', 'called', '판결문 사본 받기로 함. 월요일 오전에 다시 전화.', 27],
    ['최예시', '010-0000-1357', '1천만 원 미만', '내용증명', 'AI추천(ChatGPT 등)', '인테리어 공사를 끝냈는데 잔금을 안 줍니다. 내용증명부터 보내고 싶습니다.', 'done', '내용증명 진행하기로 함.', 74]
  ].map(([name, phone, amount, field, route, text, status, memo, ago], i) => ({ id: 4 - i, name, phone, amount, field, route, text, status, memo, at: Date.now() - ago * HOUR }));
  let making;
  const read = async () => {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) return s; } catch { /* 처음부터 다시 만듦 */ }
    making ??= fetch(`${ROOT}js/seed.json`).then(r => r.json()).then(d => { const s = { posts: d.posts.map((p, i) => ({ ...p, id: i + 1 })), asks: sample(), next: 100 }; write(s); return s; });
    return making;
  };
  const write = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { throw new Error('시연용 저장 공간이 가득 찼습니다. 처음 상태로 되돌린 뒤 다시 해주세요.'); } };
  const change = async f => { const s = structuredClone(await read()), out = f(s); write(s); making = null; return out; };
  const sorted = l => l.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  return {
    posts: async kind => sorted((await read()).posts.filter(p => p.kind === kind && p.status === 'on')),
    post: async id => { const p = (await read()).posts.find(p => p.id === +id && p.status === 'on'); if (!p) throw Object.assign(new Error('글을 찾을 수 없습니다.'), { status: 404 }); return p; },
    ask: d => change(s => { s.asks.unshift({ id: s.next++, name: d.name, phone: d.phone, amount: d.amount, field: d.field.join(', '), route: d.route, text: d.text, status: 'new', memo: '', at: Date.now() }); }),
    me: async () => ({ in: sessionStorage.getItem(KEY) === '1', setup: false }), login: async () => sessionStorage.setItem(KEY, '1'), logout: async () => sessionStorage.removeItem(KEY), password: async () => { },
    asks: async () => (await read()).asks, setAsk: (id, d) => change(s => { Object.assign(s.asks.find(a => a.id === id) || {}, d); }), dropAsk: id => change(s => { s.asks = s.asks.filter(a => a.id !== id); }),
    all: async () => sorted([...(await read()).posts]), save: p => change(s => { const id = p.id || s.next++; s.posts = [...s.posts.filter(x => x.id !== id), { ...p, id }]; return { id }; }), drop: id => change(s => { s.posts = s.posts.filter(p => p.id !== id); }),
    upload: blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); }),
    reset: () => { localStorage.removeItem(KEY); making = null; }, key: KEY
  };
})();
