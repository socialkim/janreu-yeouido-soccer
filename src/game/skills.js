// ============================================================
// 고유 스킬 — 출연자 캐릭터별 특수 능력
//   각 함수는 (game, player) 를 받아 효과를 적용한다.
// ============================================================
import * as THREE from 'three';
import { RULES } from '../config.js';

export const SKILLS = {
  // 정영진 — 팩폭 캐논: 다음 슛을 초강력으로 (즉시 소유 중이면 바로 발사)
  cannon(game, p) {
    game.superShot = RULES.SUPER_SHOT_DUR;
    if (game.owner === p) game.shoot(p);
    game.fx.ring(p.mesh.position, 0xff2d95);
  },
  // 이상민 — 성대모사 페인트: 주변 상대 수비 얼리기 + 본인 가속
  mimic(game, p) {
    game.teamB.forEach((o) => { if (o.mesh.position.distanceTo(p.mesh.position) < 9) o.frozen = 2.2; });
    p.boost = 3;
    game.fx.ring(p.mesh.position, 0xff8a00);
  },
  // 신혜원 — 팩트체크 패스: 최전방 아군에게 레이저 패스(소유 중), 아니면 가속
  factpass(game, p) {
    if (game.owner === p) {
      let best = null, bx = -1e9;
      game.teamA.forEach((m) => { if (m !== p && !m.gk && m.mesh.position.x > bx) { bx = m.mesh.position.x; best = m; } });
      if (best) {
        const dir = best.mesh.position.clone().sub(game.ball.position); dir.y = 0;
        game.kickBall(dir, 26, .8); game.ctrl = best;
      }
    } else { p.boost = 2.5; }
    game.fx.ring(p.mesh.position, 0x7fe3ff);
  },
  // 장성철 — 공론 태클: 근처 상대 볼 강탈, 아니면 가속
  debate(game, p) {
    const o = game.owner;
    if (o && o.team === 1 && o.mesh.position.distanceTo(p.mesh.position) < 8) {
      game.owner = p; game.ctrl = p; game.ownerLock = 0;
      game.say(game.pickComment('steal'));
    } else { p.boost = 2.5; }
    game.fx.ring(p.mesh.position, 0x39d98a);
  },
  // 김현우 — 리스크 관리: GK 세이브 반경 확대 + 가속
  risk(game) {
    const gk = game.teamA[4];
    gk.boost = 4; gk.riskMode = 4;
    game.fx.ring(gk.mesh.position, 0xffd23f);
  },
};

// 스킬 실행 진입점
export function useSkill(game) {
  if (game.skillCd > 0) return;
  const p = game.ctrl; if (!p) return;
  const sp = p.cast.sp || 'boost';
  const fn = SKILLS[sp];
  if (fn) fn(game, p);
  else p.boost = 2.5;
  game.skillCd = RULES.SKILL_CD;
  game.say(game.commentary.skill[sp] || game.commentary.skill.boost);
}
