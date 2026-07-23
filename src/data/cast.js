// ============================================================
// 출연진 데이터 — 「장르만 여의도」 크루를 축구 선수로 변환
//
//  각 출연자의 실제 캐릭터를 포지션 + 능력치 + 고유 스킬로 매핑
//  spd/shot/tackle : 1.0 기준 배율
//  sp : 스킬 식별자 (game/skills 에서 사용)
// ============================================================

// 장르만 FC — 실제 출연진
export const CAST = [
  {
    name:'정영진', nick:'정프로', role:'ST · 공격수', color:'#e6007e',
    desc:'거침없는 팩폭 진행의 메인 MC. 골문 앞에서도 돌직구, 반박 불가의 마무리.',
    skill:'팩폭 캐논 — 반박불가 초강력 슛',
    spd:1.02, shot:1.30, tackle:0.90,
    hair:'short', hairColor:0x1b1b22, glasses:true, sp:'cannon',
  },
  {
    name:'이상민', nick:'성대모사 장인', role:'WF · 윙어', color:'#ff8a00',
    desc:'정치인 성대모사의 달인. 누구로든 변신하는 페인팅으로 수비수를 혼란에 빠뜨린다.',
    skill:'성대모사 페인트 — 주변 수비 얼리기+가속',
    spd:1.15, shot:1.00, tackle:0.85,
    hair:'wave', hairColor:0x3d2b1f, glasses:false, sp:'mimic',
  },
  {
    name:'신혜원', nick:'팩트체커', role:'MF · 미드필더', color:'#7fe3ff',
    desc:'취재로 다져진 정확성. 팩트체크처럼 한 치의 오차 없는 킬패스를 찔러넣는다.',
    skill:'팩트체크 패스 — 최전방 레이저 패스',
    spd:1.05, shot:0.95, tackle:1.00,
    hair:'long', hairColor:0x1b1b22, glasses:false, sp:'factpass',
  },
  {
    name:'장성철', nick:'공론센터장', role:'DF · 수비수', color:'#39d98a',
    desc:'공론(公論)으로 단련된 철벽. 상대 공격의 논점을 끊어내는 노련한 커트.',
    skill:'공론 태클 — 원거리 볼 강탈',
    spd:0.95, shot:0.85, tackle:1.35,
    hair:'thin', hairColor:0x1b1b22, glasses:false, sp:'debate',
  },
  {
    name:'김현우', nick:'리스크 매니저', role:'GK · 골키퍼', color:'#ffd23f',
    desc:'재무설계사 출신 골키퍼. 실점은 곧 손실 — 리스크 관리로 골문을 지킨다.',
    skill:'리스크 관리 — 슈퍼 세이브 반경 확대',
    spd:0.90, shot:0.80, tackle:1.10,
    hair:'short', hairColor:0x1b1b22, glasses:false, sp:'risk',
  },
];

// 여의도 유나이티드 — 국회 컨셉 상대팀
export const OPP = [
  { name:'금배지',     role:'ST', spd:1.06, shot:1.15, tackle:0.90, hair:'slick' },
  { name:'보좌관',     role:'WF', spd:1.12, shot:0.90, tackle:0.90, hair:'short' },
  { name:'공천심사',   role:'MF', spd:1.00, shot:0.95, tackle:1.05, hair:'thin'  },
  { name:'필리버스터', role:'DF', spd:0.92, shot:0.80, tackle:1.25, hair:'slick' },
  { name:'청문회',     role:'GK', spd:0.90, shot:0.80, tackle:1.10, hair:'short' },
];

// 포메이션 (홈 위치). 장르만 FC 는 -x → +x 방향 공격
export const FORMATION_A = [
  { x:-2,   z:0,  castIndex:0 }, // 정영진  ST
  { x:-9,   z:9,  castIndex:1 }, // 이상민  WF
  { x:-10,  z:-8, castIndex:2 }, // 신혜원  MF
  { x:-19,  z:0,  castIndex:3 }, // 장성철  DF
  { x:-29.5,z:0,  castIndex:4 }, // 김현우  GK
];
export const FORMATION_B = [
  { x:2,    z:0,  castIndex:0 },
  { x:9,    z:-9, castIndex:1 },
  { x:10,   z:8,  castIndex:2 },
  { x:19,   z:0,  castIndex:3 },
  { x:29.5, z:0,  castIndex:4 },
];
