// ============================================================
// 선수 AI — 골키퍼 / 볼 소유 / 체이서 / 포메이션 유지
// ============================================================
import * as THREE from 'three';
import { FIELD } from '../config.js';
import { clamp } from '../core/utils.js';

const { HL } = FIELD;

export function aiMove(game, p, dt) {
  if (p.frozen > 0) { p.vel.set(0, 0, 0); return; }
  const bp = game.ball.position;
  const spd = p.baseSpd * (p.boost > 0 ? 1.55 : 1);
  let target = null;

  if (p.gk) {
    // 골라인 근처에서 공의 z를 추적
    const gx = p.team === 0 ? -HL + 1.5 : HL - 1.5;
    target = new THREE.Vector3(gx, 0, clamp(bp.z * .75, -FIELD.GOAL_W - .6, FIELD.GOAL_W + .6));
  } else if (game.owner === p) {
    // 볼 소유 AI (팀B 또는 비조작 팀A)
    const gx = p.team === 0 ? HL : -HL;
    const goalDist = Math.abs(gx - p.mesh.position.x);
    if (goalDist < 17 && Math.random() < .02 + dt) { game.shoot(p); }
    else {
      const foes = p.team === 0 ? game.teamB : game.teamA;
      const pressured = foes.some((f) => f.mesh.position.distanceTo(p.mesh.position) < 2.2);
      if (pressured && Math.random() < .04) { game.passBall(p); }
      target = new THREE.Vector3(gx, 0, p.mesh.position.z * .6 + Math.sin(game.clockT * 1.7 + p.home.z) * 4);
    }
  } else {
    // 체이서: 팀 내 볼과 가장 가까운 필드플레이어가 공을 쫓음
    const team = p.team === 0 ? game.teamA : game.teamB;
    let chaser = null, cd = 1e9;
    team.forEach((m) => {
      if (m.gk) return;
      if (p.team === 0 && m === game.ctrl) return;
      const d = m.mesh.position.distanceTo(bp);
      if (d < cd) { cd = d; chaser = m; }
    });
    const ballFree = !game.owner || game.owner.team !== p.team;
    if (p === chaser && ballFree) {
      target = bp.clone();
    } else {
      // 포메이션 유지 + 볼 방향 시프트 + 공격 지원 전진
      target = p.home.clone().lerp(bp, .28);
      if (game.owner && game.owner.team === p.team && !p.gk) {
        target.x += p.team === 0 ? 6 : -6;
      }
    }
  }

  if (target) {
    const d = target.sub(p.mesh.position); d.y = 0;
    const dist = d.length();
    if (dist > .4) {
      d.normalize();
      p.vel.lerp(d.multiplyScalar(spd * (p.gk ? 1.15 : 1)), .12);
      p.face.lerp(d, .25).normalize();
    } else p.vel.multiplyScalar(.8);
  }
}
