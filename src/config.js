// ============================================================
// 게임 전역 상수 & 튜닝 값
// ============================================================

// 필드 (월드 좌표: x = 길이 방향, z = 폭 방향)
export const FIELD = {
  HL: 32,          // half length (x축 반길이)
  HW: 20,          // half width  (z축 반폭)
  GOAL_W: 4.2,     // 골대 반폭
  GOAL_H: 3,       // 골대 높이
};

// 물리
export const PHYS = {
  GRAV: 22,            // 공 중력
  BALL_R: 0.45,        // 공 반지름
  BALL_FRICTION: 0.5,  // 초당 감쇠 계수 (pow(k, dt))
  WALL_BOUNCE: 0.65,   // 벽 반발
  GROUND_BOUNCE: 0.45, // 바닥 반발
};

// 경기 규칙
export const RULES = {
  MATCH_TIME: 180,   // 경기 시간(초) = 3분
  GOAL_PAUSE: 2600,  // 골 세리머니 후 킥오프까지(ms)
  SKILL_CD: 11,      // 스킬 쿨타임(초)
  SUPER_SHOT_DUR: 5, // 팩폭 캐논 유지시간(초)
};

// 팀 컬러
export const COLORS = {
  teamA_jersey: 0xe6007e,  // 장르만 FC (핑크)
  teamA_shorts: 0x1b1b22,
  teamA_gk:     0xffd23f,
  teamB_jersey: 0x27407c,  // 여의도 UTD (네이비)
  teamB_shorts: 0x111827,
  teamB_gk:     0x555e70,
  teamB_tie:    0xd42a2a,
};
