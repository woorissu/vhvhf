# 채권추심 변호사 홈페이지 시안

홈페이지와 관리자 화면이 한 폴더에 들어 있습니다. 새 고객을 받으면 이 폴더를 통째로 복사해서 씁니다.

- **시연:** github.io에서 열면 서버 없이 움직입니다. 문의와 글은 보고 있는 브라우저에만 저장됩니다.
- **실제 홈페이지:** Cloudflare Workers에 올리면 문의와 글이 D1 데이터베이스에 저장됩니다. 내 컴퓨터에서는 `.dev.vars.example`을 `.dev.vars`로 복사해 열쇠를 적고 `npm install`, `npm run dev`로 봅니다.

| 페이지 | 내용 |
|---|---|
| `index.html` | 첫 화면, 변호사가 필요한 이유, 업무 6가지, 절차 4단계, 성공사례, 지연손해금 계산기, 변호사, 법률정보 |
| `about.html` | 변호사 소개 |
| `process.html` | 채권추심절차 (판결문이 있을 때와 없을 때) |
| `cost.html` | 비용안내 |
| `info.html` | 법률정보, 소멸시효 |
| `cases.html` | 성공사례 (관리자에서 쓴 글) |
| `news.html` | 법률소식 (관리자에서 쓴 글) |
| `location.html` | 오시는길 |

메뉴, 문의폼, 하단, 빠른 메뉴는 `js/site.js`에서 만들어 모든 페이지에 똑같이 붙습니다.

## 관리자

| 파일 | 하는 일 |
|---|---|
| `admin/` | 관리자 화면. 문의함, 성공사례, 법률소식 |
| `admin/guide.html` | 고객이 보는 사용법. 화면 사진은 `admin/guide/` |
| `worker/index.js` | 서버. 문의 접수, 글과 사진 저장, 로그인, 새 문의 메일 |
| `wrangler.jsonc` | Cloudflare 설정. 알림 메일 주소(`NOTIFY_TO`, `NOTIFY_FROM`)도 여기에 적음 |
| `js/store.js` | 시연용과 실제 서버를 나눠서 저장하는 부분 |
| `js/posts.js` | 글을 그리는 부분. 홈페이지와 관리자 미리보기가 함께 씀 |
| `js/seed.json` | 처음 켤 때 한 번 들어가는 예시 글 |

- 비밀 열쇠 `SETUP_KEY`는 Cloudflare의 Secret에만 넣습니다. 저장소에 적지 않습니다.
- 관리자 비밀번호는 `/admin/`에서 `SETUP_KEY`로 처음 정합니다. 잊어버렸을 때도 같은 방법으로 다시 정합니다.
- 문의 내용은 저장소가 아니라 D1에만 저장됩니다.
- 올라가면 안 되는 파일은 `.assetsignore`에 적혀 있습니다. 서버용 파일을 새로 만들면 여기에도 적습니다.

## 고객에게 받아서 바꿀 것

1. `js/seed.json`: 처음 들어갈 성공사례와 법률소식. 예시의 금액과 기간은 ○로 비어 있음
2. `js/content.js`의 `SITE`, `LAWYERS`: 사무소 이름, 연락처, 변호사 이력
3. `js/content.js`의 `COSTS`, `TAGS`: 비용 안내 문구, 글 분류
4. `location.html`: 주소와 실제 지도
5. `images/06-lawyer-*.webp`: 변호사 사진
6. `js/site.js`: 개인정보 수집 안내(보관 기간)와 맨 아래 "제안용 시안" 문구
7. `admin/admin.css` 맨 위: 관리자 화면 색

색은 `css/style.css` 맨 위 `:root`, 움직임 값은 `js/motion.js`에 있습니다.

## 이미지

- `hero-base.webp` 위에 불 켜진 창문 `hero-light-1~5.webp`를 겹쳐 하나씩 켭니다. Blender로 렌더링했습니다.
- `svc-*.webp` 6장도 Blender로 렌더링했습니다.
- 변호사 사진은 Gemini로 만든 가상 인물입니다.
