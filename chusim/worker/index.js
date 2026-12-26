/* 관리자 서버: 문의 접수, 글 저장, 사진 보관, 로그인. Cloudflare Workers + D1 */
const TABLES = [
  `CREATE TABLE IF NOT EXISTS posts (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, title TEXT NOT NULL, tag TEXT NOT NULL, date TEXT NOT NULL, status TEXT NOT NULL, cover TEXT NOT NULL, body TEXT NOT NULL, updated INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS posts_list ON posts (kind, date DESC, id DESC)`,
  `CREATE TABLE IF NOT EXISTS asks (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, phone TEXT NOT NULL, amount TEXT NOT NULL, field TEXT NOT NULL, route TEXT NOT NULL, text TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', memo TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS files (id TEXT PRIMARY KEY, type TEXT NOT NULL, data BLOB NOT NULL, at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, until INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS tries (who TEXT NOT NULL, at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS tries_who ON tries (who, at)`,
  `CREATE TABLE IF NOT EXISTS config (k TEXT PRIMARY KEY, v TEXT NOT NULL)`
];
const MIN = 60e3, DAY = 864e5, SESSION = 14 * DAY;

class Stop extends Error { constructor(status, message) { super(message); this.status = status; } }
const json = (data, status = 200, headers = {}) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const bytes = s => new TextEncoder().encode(s);
const sha = async s => hex(await crypto.subtle.digest('SHA-256', bytes(s)));
const token = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const same = async (a, b) => crypto.subtle.timingSafeEqual(bytes(await sha(a)), bytes(await sha(b)));
const text = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';

/* 비밀번호는 원문을 저장하지 않음. 설치 열쇠까지 섞어서, 저장소만 새어 나가도 풀 수 없게 함 */
async function passHash(password, salt, env) {
  const base = await crypto.subtle.importKey('raw', bytes(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(salt), iterations: 10000 }, base, 256);
  const key = await crypto.subtle.importKey('raw', bytes(env.SETUP_KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, bits));
}

async function ready(req, env) {
  try { if ((await env.DB.prepare(`SELECT v FROM config WHERE k = 'seeded'`).first())) return; } catch { /* 처음 켜진 날: 표가 아직 없음 */ }
  await env.DB.batch(TABLES.map(s => env.DB.prepare(s)));
  // 처음 한 번만 예시 글을 넣음. 먼저 표시를 남긴 쪽만 넣어서 두 번 들어가지 않음
  const first = await env.DB.prepare(`INSERT OR IGNORE INTO config (k, v) VALUES ('seeded', '1')`).run();
  if (!first.meta.changes) return;
  const res = await env.ASSETS.fetch(new Request(new URL('/js/seed.json', req.url)));
  if (!res.ok) return;
  const { posts } = await res.json();
  if (posts.length) await env.DB.batch(posts.map(p => insert(env, clean(p))));
}

/* 짧은 시간에 너무 많이 시도하면 막음 */
async function limit(req, env, what, max, span) {
  const who = await sha(`${what}|${req.headers.get('CF-Connecting-IP') || 'local'}|${env.SETUP_KEY || ''}`), now = Date.now();
  await env.DB.batch([env.DB.prepare(`DELETE FROM tries WHERE at < ?`).bind(now - DAY), env.DB.prepare(`INSERT INTO tries (who, at) VALUES (?, ?)`).bind(who, now)]);
  const { n } = await env.DB.prepare(`SELECT COUNT(*) n FROM tries WHERE who = ? AND at > ?`).bind(who, now - span).first();
  if (n > max) throw new Stop(429, '시도가 너무 많습니다. 잠시 뒤에 다시 해주세요.');
  return () => env.DB.prepare(`DELETE FROM tries WHERE who = ?`).bind(who).run();
}

const cookieName = url => url.protocol === 'https:' ? '__Host-admin' : 'admin';
const cookie = (url, v, age) => `${cookieName(url)}=${v}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${url.protocol === 'https:' ? '; Secure' : ''}`;
const readCookie = (req, url) => (req.headers.get('Cookie') || '').split(/;\s*/).find(c => c.startsWith(cookieName(url) + '='))?.split('=')[1] || '';
async function signedIn(req, env, url) {
  const v = readCookie(req, url);
  return !!v && !!(await env.DB.prepare(`SELECT id FROM sessions WHERE id = ? AND until > ?`).bind(await sha(v), Date.now()).first());
}
async function open(env, url) {
  const v = token();
  await env.DB.batch([env.DB.prepare(`DELETE FROM sessions WHERE until < ?`).bind(Date.now()), env.DB.prepare(`INSERT INTO sessions (id, until) VALUES (?, ?)`).bind(await sha(v), Date.now() + SESSION)]);
  return json({ ok: true }, 200, { 'Set-Cookie': cookie(url, v, SESSION / 1000) });
}
async function setPassword(env, password) {
  if (typeof password !== 'string' || password.length < 10 || password.length > 100) throw new Stop(400, '비밀번호는 10자 이상으로 정해주세요.');
  const salt = token(), hash = await passHash(password, salt, env);
  await env.DB.batch([env.DB.prepare(`INSERT OR REPLACE INTO config (k, v) VALUES ('pass', ?)`).bind(`${salt}:${hash}`), env.DB.prepare(`DELETE FROM sessions`)]);
}
async function rightPassword(env, password) {
  const row = await env.DB.prepare(`SELECT v FROM config WHERE k = 'pass'`).first();
  if (!row || typeof password !== 'string' || password.length > 100) return false;
  const [salt, hash] = row.v.split(':');
  return same(await passHash(password, salt, env), hash);
}

/* 글: 정해진 칸만 받아서 저장 */
const IMG = /^(files\/[0-9a-f-]{36}|images\/[\w.-]+)$/;
const img = v => typeof v === 'string' && IMG.test(v) ? v : '';
function clean(p) {
  const kind = p?.kind === 'case' ? 'case' : p?.kind === 'news' ? 'news' : null, title = text(p?.title, 120), b = p?.body || {};
  if (!kind) throw new Stop(400, '글 종류를 알 수 없습니다.');
  if (!title) throw new Stop(400, '제목을 적어주세요.');
  const list = (v, max) => Array.isArray(v) ? v.slice(0, max) : [];
  const body = kind === 'case'
    ? { summary: text(b.summary, 3000), help: list(b.help, 10).map(h => text(h, 1000)).filter(Boolean), result: text(b.result, 500), board: b.board?.type === 'monthly' || b.board?.type === 'photo' ? { type: b.board.type } : { type: 'steps', rows: list(b.board?.rows, 5).map(r => [text(r?.[0], 40), text(r?.[1], 20)]).filter(r => r[0]) } }
    : { blocks: list(b.blocks, 200).map(x => x?.t === 'img' ? { t: 'img', v: img(x.v), cap: text(x.cap, 200) } : { t: x?.t === 'h' ? 'h' : 'p', v: text(x?.v, 20000) }).filter(x => x.v) };
  return { kind, title, tag: text(p.tag, 30), date: /^\d{4}-\d{2}-\d{2}$/.test(p.date) ? p.date : new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10), status: p.status === 'on' ? 'on' : 'off', cover: img(p.cover), body: JSON.stringify(body) };
}
const insert = (env, p) => env.DB.prepare(`INSERT INTO posts (kind, title, tag, date, status, cover, body, updated) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).bind(p.kind, p.title, p.tag, p.date, p.status, p.cover, p.body, Date.now());
const row = r => ({ id: r.id, kind: r.kind, title: r.title, tag: r.tag, date: r.date, status: r.status, cover: r.cover, body: JSON.parse(r.body) });
const pictures = r => [r.cover, ...(JSON.parse(r.body).blocks || []).filter(b => b.t === 'img').map(b => b.v)].filter(v => v?.startsWith('files/')).map(v => v.slice(6));
const dropFiles = (env, ids) => ids.map(id => env.DB.prepare(`DELETE FROM files WHERE id = ?`).bind(id));

async function upload(req, env) {
  const MAX = 1.8e6, type = req.headers.get('Content-Type');
  if (+req.headers.get('Content-Length') > MAX) throw new Stop(413, '사진이 너무 큽니다.');
  const data = new Uint8Array(await req.arrayBuffer());
  if (!data.length || data.length > MAX) throw new Stop(413, '사진이 너무 큽니다.');
  const kind = data[0] === 0xff && data[1] === 0xd8 ? 'image/jpeg' : hex(data.slice(0, 4)) === '89504e47' ? 'image/png' : hex(data.slice(8, 12)) === '57454250' ? 'image/webp' : '';
  if (!kind || kind !== type) throw new Stop(415, 'JPG, PNG, WebP 사진만 올릴 수 있습니다.');
  const id = crypto.randomUUID();
  await env.DB.prepare(`INSERT INTO files (id, type, data, at) VALUES (?, ?, ?, ?)`).bind(id, kind, data, Date.now()).run();
  return json({ url: `files/${id}` });
}

/* 새 문의 알림 메일: 홈페이지 주인이 메일만 보고 바로 연락할 수 있게 모두 적음 */
function mail(a, env, admin) {
  const rows = [['이름', a.name], ['연락처', a.phone], ['채권 금액', a.amount], ['문의 분야', a.field], ['알게 된 경로', a.route]], one = s => s.replace(/\s+/g, ' ');
  return {
    to: env.NOTIFY_TO, from: { email: env.NOTIFY_FROM, name: '홈페이지 상담 문의' }, subject: `[새 상담 문의] ${one(a.name)}님, ${one(a.amount)}`,
    text: `홈페이지에 새 상담 문의가 들어왔습니다.\n\n${rows.map(r => r.join(': ')).join('\n')}\n\n상담 내용\n${a.text}\n\n관리자에서 보기: ${admin}`,
    html: `<div style="max-width:560px;margin:0 auto;padding:24px 16px;font-family:'Apple SD Gothic Neo','Malgun Gothic',sans-serif;font-size:16px;line-height:1.7;color:#17222d"><p style="margin:0 0 6px;font-size:21px;font-weight:bold">새 상담 문의가 들어왔습니다</p><p style="margin:0 0 20px;font-size:23px;font-weight:bold"><a href="tel:${esc(a.phone)}" style="color:#2f5d86">${esc(a.phone)}</a></p><table style="width:100%;border-collapse:collapse;border-top:1px solid #dde3e9">${rows.map(([k, v]) => `<tr><td style="padding:9px 0;width:110px;color:#5b6875;border-bottom:1px solid #dde3e9">${k}</td><td style="padding:9px 0;border-bottom:1px solid #dde3e9">${esc(v)}</td></tr>`).join('')}</table><p style="margin:22px 0 6px;font-weight:bold">상담 내용</p><p style="margin:0 0 26px">${esc(a.text).replace(/\n/g, '<br>')}</p><a href="${esc(admin)}" style="display:inline-block;padding:13px 24px;border-radius:10px;background:#17222d;color:#ffffff;text-decoration:none;font-weight:bold">관리자에서 보기</a></div>`
  };
}

async function ask(req, env, ctx, d) {
  if (d.website) return json({ ok: true }); // 사람 눈에 안 보이는 칸을 채운 자동 프로그램
  const a = { name: text(d.name, 40), phone: text(d.phone, 13), amount: text(d.amount, 40), field: (Array.isArray(d.field) ? d.field : []).slice(0, 3).map(f => text(f, 30)).filter(Boolean).join(', '), route: text(d.route, 40), text: text(d.text, 500) };
  if (a.name.length < 2 || !/^0\d{1,2}-\d{3,4}-\d{4}$/.test(a.phone) || !a.text || d.agree !== true) throw new Stop(400, '빠진 칸이 있습니다. 다시 확인해 주세요.');
  await limit(req, env, 'ask', 5, 10 * MIN);
  await env.DB.prepare(`INSERT INTO asks (name, phone, amount, field, route, text, at) VALUES (?, ?, ?, ?, ?, ?, ?)`).bind(a.name, a.phone, a.amount, a.field, a.route, a.text, Date.now()).run();
  if (env.NOTIFY_TO && env.NOTIFY_FROM) ctx.waitUntil(env.EMAIL.send(mail(a, env, new URL('/admin/', req.url).href)).catch(e => console.error(JSON.stringify({ event: 'notify_failed', code: e.code, message: e.message }))));
  return json({ ok: true });
}

async function api(req, env, ctx, url) {
  const path = url.pathname.slice(5), m = req.method, id = +path.split('/')[1] || 0, is = (method, re) => m === method && re.test(path);
  if (m !== 'GET' && req.headers.get('Origin') !== url.origin) throw new Stop(403, '다른 사이트에서 온 요청은 받지 않습니다.');
  if (+req.headers.get('Content-Length') > 2e6) throw new Stop(413, '내용이 너무 큽니다.');
  const body = async () => { if (!req.headers.get('Content-Type')?.startsWith('application/json')) throw new Stop(415, '형식이 올바르지 않습니다.'); try { return await req.json() || {}; } catch { throw new Stop(400, '형식이 올바르지 않습니다.'); } };

  /* 누구나 */
  if (is('GET', /^posts$/)) {
    const { results } = await env.DB.prepare(`SELECT * FROM posts WHERE kind = ? AND status = 'on' ORDER BY date DESC, id DESC LIMIT 200`).bind(url.searchParams.get('kind') === 'news' ? 'news' : 'case').all();
    return json(results.map(row));
  }
  if (is('GET', /^posts\/\d+$/)) {
    const r = await env.DB.prepare(`SELECT * FROM posts WHERE id = ? AND status = 'on'`).bind(id).first();
    if (!r) throw new Stop(404, '글을 찾을 수 없습니다.');
    return json(row(r));
  }
  if (is('POST', /^ask$/)) return ask(req, env, ctx, await body());

  /* 로그인 */
  if (path === 'me') return json({ in: await signedIn(req, env, url), setup: !(await env.DB.prepare(`SELECT k FROM config WHERE k = 'pass'`).first()) });
  if (path === 'login' || path === 'setup') {
    if (m !== 'POST') throw new Stop(405, '지원하지 않는 요청입니다.');
    if (!env.SETUP_KEY || env.SETUP_KEY.length < 20) throw new Stop(503, '설치 열쇠(SETUP_KEY)가 없거나 20자보다 짧습니다. 홈페이지 제작자에게 알려주세요.');
    const d = await body(), done = await limit(req, env, 'login', 8, 15 * MIN);
    if (path === 'setup') { if (!await same(String(d.key || ''), env.SETUP_KEY)) throw new Stop(401, '설치 열쇠가 맞지 않습니다.'); await setPassword(env, d.password); }
    else if (!await rightPassword(env, d.password)) throw new Stop(401, '비밀번호가 맞지 않습니다.');
    await done();
    return open(env, url);
  }

  /* 여기부터는 로그인한 사람만 */
  if (!await signedIn(req, env, url)) throw new Stop(401, '다시 로그인해 주세요.');
  if (is('POST', /^logout$/)) { await env.DB.prepare(`DELETE FROM sessions WHERE id = ?`).bind(await sha(readCookie(req, url))).run(); return json({ ok: true }, 200, { 'Set-Cookie': cookie(url, '', 0) }); }
  if (is('POST', /^password$/)) {
    const d = await body(), done = await limit(req, env, 'login', 8, 15 * MIN);
    if (!await rightPassword(env, d.old)) throw new Stop(400, '지금 비밀번호가 맞지 않습니다.');
    await setPassword(env, d.password); await done();
    return open(env, url);
  }
  if (is('GET', /^asks$/)) return json((await env.DB.prepare(`SELECT * FROM asks ORDER BY id DESC LIMIT 1000`).all()).results);
  if (is('PATCH', /^asks\/\d+$/)) {
    const d = await body();
    if (['new', 'called', 'done'].includes(d.status)) await env.DB.prepare(`UPDATE asks SET status = ? WHERE id = ?`).bind(d.status, id).run();
    if (typeof d.memo === 'string') await env.DB.prepare(`UPDATE asks SET memo = ? WHERE id = ?`).bind(d.memo.slice(0, 5000), id).run();
    return json({ ok: true });
  }
  if (is('DELETE', /^asks\/\d+$/)) { await env.DB.prepare(`DELETE FROM asks WHERE id = ?`).bind(id).run(); return json({ ok: true }); }
  if (is('GET', /^all$/)) return json((await env.DB.prepare(`SELECT * FROM posts ORDER BY date DESC, id DESC LIMIT 1000`).all()).results.map(row));
  if (is('POST', /^all$/)) { const r = await insert(env, clean(await body())).run(); return json({ id: r.meta.last_row_id }); }
  if (is('PUT', /^all\/\d+$/)) {
    const p = clean(await body()), old = await env.DB.prepare(`SELECT cover, body FROM posts WHERE id = ?`).bind(id).first();
    if (!old) throw new Stop(404, '이미 삭제된 글입니다.');
    const keep = pictures(p), gone = pictures(old).filter(f => !keep.includes(f));
    await env.DB.batch([env.DB.prepare(`UPDATE posts SET kind = ?, title = ?, tag = ?, date = ?, status = ?, cover = ?, body = ?, updated = ? WHERE id = ?`).bind(p.kind, p.title, p.tag, p.date, p.status, p.cover, p.body, Date.now(), id), ...dropFiles(env, gone)]);
    return json({ id });
  }
  if (is('DELETE', /^all\/\d+$/)) {
    const old = await env.DB.prepare(`SELECT cover, body FROM posts WHERE id = ?`).bind(id).first();
    if (old) await env.DB.batch([env.DB.prepare(`DELETE FROM posts WHERE id = ?`).bind(id), ...dropFiles(env, pictures(old))]);
    return json({ ok: true });
  }
  if (is('POST', /^files$/)) return upload(req, env);
  throw new Stop(404, '없는 주소입니다.');
}

/* 법률소식 글은 검색 로봇이 읽을 수 있도록 제목과 본문을 미리 넣어서 보냄 */
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
async function newsPage(req, env, url) {
  const page = await env.ASSETS.fetch(new Request(new URL('/news', url)));
  const id = url.searchParams.get('id'), here = `${url.origin}/news.html`;
  if (!id) return new HTMLRewriter().on('head', { element: e => { e.append(`<link rel="canonical" href="${here}">`, { html: true }); } }).transform(page);
  const r = /^\d+$/.test(id) ? await env.DB.prepare(`SELECT * FROM posts WHERE id = ? AND kind = 'news' AND status = 'on'`).bind(+id).first() : null;
  if (!r) return new Response(page.body, { status: 404, headers: page.headers });
  const p = row(r), words = p.body.blocks.filter(b => b.t === 'p').map(b => b.v).join(' ').replace(/\s+/g, ' ').slice(0, 150);
  const html = `<h2>${esc(p.title)}</h2><p>${esc(p.date)}</p>` + p.body.blocks.map(b => b.t === 'img' ? `<img src="${esc(b.v)}" alt="${esc(b.cap)}">` : b.t === 'h' ? `<h3>${esc(b.v)}</h3>` : `<p>${esc(b.v)}</p>`).join('');
  return new HTMLRewriter()
    .on('title', { element: e => { e.prepend(`${p.title} | `); } })
    .on('meta[name=description]', { element: e => { e.setAttribute('content', words); } })
    .on('head', { element: e => { e.append(`<link rel="canonical" href="${here}?id=${p.id}"><meta property="og:type" content="article"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(words)}">${p.cover ? `<meta property="og:image" content="${url.origin}/${esc(p.cover)}">` : ''}`, { html: true }); } })
    .on('#news', { element: e => { e.setInnerContent(html, { html: true }); } })
    .transform(page);
}
async function sitemap(env, url) {
  const { results } = await env.DB.prepare(`SELECT id, date FROM posts WHERE kind = 'news' AND status = 'on' ORDER BY id DESC LIMIT 5000`).all();
  const pages = ['', 'about', 'process', 'cost', 'info', 'cases', 'news.html', 'location'].map(p => `<url><loc>${url.origin}/${p}</loc></url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.join('')}${results.map(r => `<url><loc>${url.origin}/news.html?id=${r.id}</loc><lastmod>${r.date}</lastmod></url>`).join('')}</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    try {
      await ready(req, env);
      if (url.pathname.startsWith('/api/')) return await api(req, env, ctx, url);
      if (url.pathname.startsWith('/files/')) {
        const f = await env.DB.prepare(`SELECT type, data FROM files WHERE id = ?`).bind(url.pathname.slice(7)).first();
        return f ? new Response(new Uint8Array(f.data), { headers: { 'Content-Type': f.type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } }) : new Response('없는 사진입니다.', { status: 404 });
      }
      if (url.pathname === '/sitemap.xml') return await sitemap(env, url);
      return await newsPage(req, env, url);
    } catch (e) {
      if (e instanceof Stop) return json({ error: e.message }, e.status);
      console.error(JSON.stringify({ event: 'error', path: url.pathname, message: e.message }));
      if (url.pathname.startsWith('/news')) return env.ASSETS.fetch(new Request(new URL('/news', url)));
      return json({ error: '잠시 문제가 생겼습니다. 조금 뒤에 다시 해주세요.' }, 500);
    }
  }
};
