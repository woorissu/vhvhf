/* 움직임 값은 여기서만 바꿈 */
const MOTION = {
  // 첫 화면: 창문 불빛 다섯 묶음이 하나씩 켜지는 간격과 시간, 배경이 천천히 다가오는 시간
  hero: { firstLight: .5, gap: .85, fade: 1.6, driftSeconds: 26 },
  // 등장: 아래에서 올라오는 거리(px)와 시간
  reveal: { distance: 30, seconds: .9 },
  // 숫자가 올라가는 시간
  count: { seconds: 1.5 },
  // 흐르는 띠 한 바퀴 시간
  marquee: { seconds: 46 },
  // 진행 절차: 다음 단계로 넘어가는 간격
  process: { seconds: 3.2 },
  // 성공사례 진행판: 한 칸씩 채워지는 간격
  board: { seconds: .75 }
};
