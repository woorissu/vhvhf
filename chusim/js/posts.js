/* 성공사례와 법률소식을 그리는 부분. 홈페이지와 관리자 미리보기가 똑같이 씀 */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const pic = v => /^(files\/[0-9a-f-]{36}|images\/[\w.-]+|data:image\/(jpeg|png|webp);base64,[\w+/=]+)$/.test(v || '') ? v : '';
const day = d => esc(d).replace(/-/g, '.');
const lines = s => esc(s).replace(/\n/g, '<br>');
const POSTS = (() => {
  const tick = '<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>';
  const board = c => {
    const b = c.body.board || {}, rows = (b.rows || []).filter(r => r[0]);
    if (b.type === 'photo' && pic(c.cover)) return `<div class="board photo"><img src="${pic(c.cover)}" alt="" loading="lazy"></div>`;
    if (b.type === 'monthly') return `<div class="board"><p>매월 급여 추심으로 쌓이는 회수액</p><div class="months">${Array.from({ length: 12 }, (_, i) => `<i style="--h:${(i + 1) / 12};--k:${i * .28}"></i>`).join('')}</div><div class="ends"><span>압류 시작</span><b>원금 전액 회수</b></div></div>`;
    return rows.length ? `<div class="board"><p>회수 진행 상황</p><ol>${rows.map(([a, r], i) => `<li style="--k:${i}">${tick}<span>${esc(a)}</span><b>${esc(r)}</b></li>`).join('')}</ol><div class="bar"><i></i></div></div>` : '';
  };
  const words = p => p.body.blocks.filter(b => b.t === 'p').map(b => b.v).join(' ');
  return {
    words,
    case: (c, i) => { const b = board(c); return `<article class="case up${i % 2 ? ' flip' : ''}${b ? '' : ' solo'}">${b}<div class="txt"><small>${esc(c.tag)}</small><h3>${esc(c.title)}</h3><p>${lines(c.body.summary)}</p>${c.body.result ? `<strong>${esc(c.body.result)}</strong>` : ''}</div></article>`; },
    full: c => {
      const b = board(c), x = c.body;
      return `<article class="full"><div class="ttl up"><small>${esc(c.tag)}</small><h2>${esc(c.title)}</h2></div><div class="cols${b ? '' : ' solo'}">${b}<dl class="up">${x.summary ? `<dt>사건 개요</dt><dd>${lines(x.summary)}</dd>` : ''}${x.help.length ? `<dt>조력 내용</dt><dd><ol>${x.help.map(h => `<li>${lines(h)}</li>`).join('')}</ol></dd>` : ''}${x.result ? `<dt>결과</dt><dd class="res">${esc(x.result)}</dd>` : ''}</dl></div></article>`;
    },
    card: (p, i) => `<a class="post up${pic(p.cover) ? '' : ' plain'}" style="--i:${i % 3}" href="news.html?id=${+p.id}">${pic(p.cover) ? `<div class="pic"><img src="${pic(p.cover)}" alt="" loading="lazy"></div>` : ''}<div class="txt"><small>${esc(p.tag)}</small><h3>${esc(p.title)}</h3><p>${esc(words(p))}</p><time datetime="${esc(p.date)}">${day(p.date)}</time></div></a>`,
    read: p => `<article class="read"><small>${esc(p.tag)}</small><h2>${esc(p.title)}</h2><time datetime="${esc(p.date)}">${day(p.date)}</time>${pic(p.cover) ? `<img class="top" src="${pic(p.cover)}" alt="">` : ''}<div class="body">${p.body.blocks.map(b => b.t === 'img' ? (pic(b.v) ? `<figure><img src="${pic(b.v)}" alt="${esc(b.cap)}" loading="lazy">${b.cap ? `<figcaption>${esc(b.cap)}</figcaption>` : ''}</figure>` : '') : b.t === 'h' ? `<h3>${esc(b.v)}</h3>` : b.v.split(/\n{2,}/).map(t => `<p>${lines(t)}</p>`).join('')).join('')}</div></article>`
  };
})();
