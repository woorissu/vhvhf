# 채권추심 변호사 홈페이지 시안

빌드 없이 `index.html`을 열면 됩니다.

| 페이지 | 내용 |
|---|---|
| `index.html` | 첫 화면, 변호사가 필요한 이유, 업무 6가지, 절차 4단계, 성공사례, 지연손해금 계산기, 변호사, 법률정보 |
| `about.html` | 변호사 소개 |
| `process.html` | 채권추심절차 (판결문이 있을 때와 없을 때) |
| `cost.html` | 비용안내 |
| `info.html` | 법률정보, 소멸시효 |
| `cases.html` | 성공사례 |
| `location.html` | 오시는길 |

메뉴, 문의폼, 하단, 빠른 메뉴는 `js/site.js`에서 만들어 모든 페이지에 똑같이 붙습니다.

## 고객에게 받아서 바꿀 것

1. `js/content.js`의 `FILL`: 성공사례의 금액과 기간 (지금은 ○ 표시)
2. `js/content.js`의 `SITE`, `LAWYERS`: 사무소 이름, 연락처, 변호사 이력
3. `js/content.js`의 `COSTS`: 비용 안내 문구
4. `location.html`: 주소와 실제 지도
5. `images/06-lawyer-*.webp`: 변호사 사진
6. 문의폼 전송: 지금은 저장도 전송도 하지 않습니다. `js/site.js`의 `submit` 부분에 접수 방법을 연결합니다.

색은 `css/style.css` 맨 위 `:root`, 움직임 값은 `js/motion.js`에 있습니다.

## 이미지

- `hero-base.webp` 위에 불 켜진 창문 `hero-light-1~5.webp`를 겹쳐 하나씩 켭니다. Blender로 렌더링했습니다.
- `svc-*.webp` 6장도 Blender로 렌더링했습니다.
- 변호사 사진은 Gemini로 만든 가상 인물입니다.
