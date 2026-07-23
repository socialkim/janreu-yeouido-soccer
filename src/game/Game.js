// ============================================================
// Game — 씬 구성, 선수 스폰, 게임 루프, 볼 물리, 득점 처리
// ============================================================
import * as THREE from 'three';
import { FIELD, PHYS, RULES, COLORS } from '../config.js';
import { CAST, OPP, FORMATION_A, FORMATION_B } from '../data/cast.js';
import { COMMENT } from '../data/commentary.js';
import { buildStadium } from '../core/stadium.js';
import { buildPlayer } from '../core/player.js';
import { buildBall } from '../core/ball.js';
import { nameSprite } from '../core/textures.js';
import { Effects } from '../core/effects.js';
import { aiMove } from './ai.js';
import { useSkill } from './skills.js';
import { rand, pick, clamp } from '../core/utils.js';

const { HL, HW, GOAL_W, GOAL_H } = FIELD;

export class Game {
  constructor(mount, input, hud) {
    this.mount = mount;
    this.input = input;
    this.hud = hud;
    this.commentary = COMMENT;

    // 상태
    this.state = 'menu';        // menu | play | goal | end
    this.time = RULES.MATCH_TIME;
    this.score = [0, 0];
    this.players = []; this.teamA = []; this.teamB = [];
    this.ball = null; this.ballV = new THREE.Vector3();
    this.owner = null; this.ownerLock = 0;
    this.ctrl = null;
    this.skillCd = 0; this.superShot = 0;
    this.msgTimer = 0; this.idleTimer = 5; this.gkHold = 0;
    this.clockT = 0; this._lastT = 0;

    this._initThree();
    buildStadium(this.scene);
    this.fx = new Effects(this.scene);
    this._spawnPlayers();
    this.ball = buildBall(this.scene);
    this.ctrl = this.teamA[0];

    addEventListener('resize', () => this._onResize());
    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  // ---------- Three 초기화 ----------
  _initThree() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x9fd4f5);
    this.scene.fog = new THREE.Fog(0x9fd4f5, 90, 190);

    this.camera = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, .1, 400);
    this.camera.position.set(0, 20, 30);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.mount.appendChild(this.renderer.domElement);

    this.scene.add(new THREE.HemisphereLight(0xdfefff, 0x2e6b35, .85));
    const sun = new THREE.DirectionalLight(0xfff2d8, 1.0);
    sun.position.set(-30, 45, 25); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -45; sun.shadow.camera.right = 45;
    sun.shadow.camera.top = 45; sun.shadow.camera.bottom = -45;
    this.scene.add(sun);
  }

  _onResize() {
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(innerWidth, innerHeight);
  }

  // ---------- 선수 스폰 ----------
  _spawnPlayers() {
    FORMATION_A.forEach((f) => {
      const c = CAST[f.castIndex];
      const gk = f.castIndex === 4;
      const mesh = buildPlayer({
        jersey: gk ? COLORS.teamA_gk : COLORS.teamA_jersey,
        shorts: COLORS.teamA_shorts, hair: c.hair, hairColor: c.hairColor,
        glasses: c.glasses, gk,
      });
      mesh.add(nameSprite(c.name, '#ffffff'));
      mesh.position.set(f.x, 0, f.z);
      this.scene.add(mesh);
      const p = this._makePlayer(mesh, 0, gk, c.name, c, f);
      this.players.push(p); this.teamA.push(p);
    });

    FORMATION_B.forEach((f) => {
      const c = OPP[f.castIndex];
      const gk = f.castIndex === 4;
      const mesh = buildPlayer({
        jersey: gk ? COLORS.teamB_gk : COLORS.teamB_jersey,
        shorts: COLORS.teamB_shorts, hair: c.hair, hairColor: 0x23232b,
        tie: gk ? null : COLORS.teamB_tie, gk,
      });
      mesh.add(nameSprite(c.name, '#cdd7f0'));
      mesh.position.set(f.x, 0, f.z);
      this.scene.add(mesh);
      const p = this._makePlayer(mesh, 1, gk, c.name, c, f);
      this.players.push(p); this.teamB.push(p);
    });
  }

  _makePlayer(mesh, team, gk, name, stat, f) {
    return {
      mesh, team, gk, name, cast: stat, stat,
      home: new THREE.Vector3(f.x, 0, f.z),
      vel: new THREE.Vector3(),
      face: new THREE.Vector3(team === 0 ? 1 : -1, 0, 0),
      frozen: 0, boost: 0, riskMode: 0,
      baseSpd: 8 * (stat.spd || 1),
    };
  }

  // ---------- 경기 제어 ----------
  start() {
    this.state = 'play'; this.time = RULES.MATCH_TIME; this.score = [0, 0];
    this.hud.setScore(0, 0); this.resetKickoff();
    this.say(this.pickComment('kickoff'));
  }
  resetKickoff() {
    this.players.forEach((p) => {
      p.mesh.position.copy(p.home); p.vel.set(0, 0, 0);
      p.face.set(p.team === 0 ? 1 : -1, 0, 0); p.frozen = 0; p.boost = 0;
    });
    this.ball.position.set(0, PHYS.BALL_R, 0); this.ballV.set(0, 0, 0);
    this.owner = null; this.ownerLock = 0; this.ctrl = this.teamA[0];
    this.gkHold = 0; this.superShot = 0;
  }

  // ---------- 킥/슛/패스 ----------
  kickBall(dir, power, lift) {
    this.owner = null; this.ownerLock = .45;
    this.ballV.copy(dir).normalize().multiplyScalar(power);
    this.ballV.y = lift;
  }
  shoot(p) {
    const gx = p.team === 0 ? HL : -HL;
    const aim = new THREE.Vector3(gx, 0,
      clamp(this.ball.position.z * .3 + rand(-2.5, 2.5), -GOAL_W + .5, GOAL_W - .5));
    const dir = aim.sub(this.ball.position); dir.y = 0;
    let pow = 15 + p.stat.shot * 6;
    let lift = rand(2.5, 4.5);
    if (p === this.ctrl && this.superShot > 0) {
      pow = 34; lift = 2.2; this.superShot = 0;
      this.hud.bigMsg('팩폭 캐논!', '반박 불가 초강력 슛!!'); this.msgTimer = 1.2;
    }
    this.kickBall(dir, pow, lift);
    if (p.team === 0) setTimeout(() => {
      if (this.state === 'play' && Math.random() < .4) this.say(this.pickComment('miss'));
    }, 1600);
  }
  passBall(p) {
    const mates = (p.team === 0 ? this.teamA : this.teamB).filter((m) => m !== p && !m.gk);
    let best = null, bs = -1e9;
    mates.forEach((m) => {
      const d = m.mesh.position.clone().sub(p.mesh.position);
      const dist = d.length(); d.normalize();
      const score = d.dot(p.face) * 10 - dist * .25 +
        (p.team === 0 ? m.mesh.position.x : -m.mesh.position.x) * .15;
      if (score > bs) { bs = score; best = m; }
    });
    if (!best) return;
    const target = best.mesh.position.clone().add(best.vel.clone().multiplyScalar(.4));
    const dir = target.sub(this.ball.position); const dist = dir.length(); dir.y = 0;
    this.kickBall(dir, clamp(9 + dist * .55, 10, 22), dist > 14 ? 3 : 1.2);
    if (p.team === 0) this.ctrl = best;
  }

  // ---------- 득점 ----------
  onGoal(team) {
    this.score[team]++;
    this.hud.setScore(this.score[0], this.score[1]);
    if (team === 0) { this.hud.bigMsg('GOAL!!', pick(COMMENT.goalBigA)); this.say(this.pickComment('goalA')); }
    else            { this.hud.bigMsg('실점...', pick(COMMENT.goalBigB)); this.say(this.pickComment('goalB')); }
    this.msgTimer = 2.6;
    this.state = 'goal';
    setTimeout(() => { if (this.state === 'goal') { this.resetKickoff(); this.state = 'play'; } }, RULES.GOAL_PAUSE);
  }

  // ---------- 중계 ----------
  say(html) { this.hud.say(html); this.idleTimer = 8; }
  pickComment(key) { return pick(COMMENT[key]); }

  // ---------- 메인 업데이트 ----------
  update(dt) {
    this.clockT += dt;
    this.time -= dt;
    if (this.time <= 0) { this.endMatch(); return; }
    this.hud.setClock(this.time);

    if (this.skillCd > 0) this.skillCd -= dt;
    if (this.superShot > 0) this.superShot -= dt;
    if (this.msgTimer > 0) { this.msgTimer -= dt; if (this.msgTimer <= 0) this.hud.hideBigMsg(); }
    this.idleTimer -= dt;
    if (this.idleTimer <= 0) this.say(this.pickComment('idle'));

    // 스킬칩/조작선수 갱신
    if (this.skillCd > 0) this.hud.setSkill(`SKILL 쿨타임 ${Math.ceil(this.skillCd)}s`, true);
    else {
      const label = this.ctrl && this.ctrl.cast.skill ? this.ctrl.cast.skill.split(' — ')[0] : '부스트';
      this.hud.setSkill(`SKILL: ${label} (Shift)`, false);
    }
    this.hud.setCurPlayer(this.ctrl ? this.ctrl.name : '');

    this._handleInput(dt);
    this._updateAI(dt);
    this._movePlayers(dt);
    this._updateBall(dt);
    this.fx.update(dt);
    this._updateCamera();
  }

  _handleInput(dt) {
    const p = this.ctrl;
    if (!p || p.frozen > 0) return;
    const iv = this.input.moveVector();
    if (iv.lengthSq() > .01) {
      iv.normalize();
      const spd = p.baseSpd * (p.boost > 0 ? 1.55 : 1);
      p.vel.lerp(iv.clone().multiplyScalar(spd), .2);
      p.face.lerp(iv, .35).normalize();
    } else p.vel.multiplyScalar(.82);

    if (this.input.consume('shoot') && this.owner === p) this.shoot(p);
    if (this.input.consume('pass') && this.owner === p) this.passBall(p);
    if (this.input.consume('skill')) useSkill(this);
    if (this.input.consume('switch')) {
      let best = null, bd = 1e9;
      this.teamA.forEach((m) => {
        if (m.gk || m === this.ctrl) return;
        const d = m.mesh.position.distanceTo(this.ball.position);
        if (d < bd) { bd = d; best = m; }
      });
      if (best) this.ctrl = best;
    }
  }

  _updateAI(dt) {
    this.players.forEach((pl) => {
      if (pl.frozen > 0) pl.frozen -= dt;
      if (pl.boost > 0) pl.boost -= dt;
      if (pl.riskMode > 0) pl.riskMode -= dt;
      if (pl !== this.ctrl) aiMove(this, pl, dt);
    });
  }

  _movePlayers(dt) {
    this.players.forEach((pl) => {
      pl.mesh.position.addScaledVector(pl.vel, dt);
      pl.mesh.position.x = clamp(pl.mesh.position.x, -HL - 1, HL + 1);
      pl.mesh.position.z = clamp(pl.mesh.position.z, -HW - 1, HW + 1);
      pl.mesh.rotation.y = Math.atan2(pl.face.x, pl.face.z);
      // 걷기 애니메이션
      const sp = pl.vel.length();
      const L = pl.mesh.userData.limbs;
      if (sp > .5) {
        const sw = Math.sin(this.clockT * 11) * clamp(sp / 9, 0, 1) * .7;
        L.legL.rotation.x = sw; L.legR.rotation.x = -sw;
        L.armL.rotation.x = -sw * .8; L.armR.rotation.x = sw * .8;
      } else {
        L.legL.rotation.x *= .8; L.legR.rotation.x *= .8; L.armL.rotation.x *= .8; L.armR.rotation.x *= .8;
      }
      // 얼음 상태 발광
      pl.mesh.children.forEach((ch) => {
        if (ch.material && ch.material.emissive !== undefined)
          ch.material.emissive.setHex(pl.frozen > 0 ? 0x2266aa : 0x000000);
      });
    });
  }

  _updateBall(dt) {
    if (this.ownerLock > 0) this.ownerLock -= dt;
    const bp = this.ball.position;

    if (this.owner) {
      const o = this.owner;
      const front = o.mesh.position.clone().addScaledVector(o.face, 1.05);
      bp.lerp(new THREE.Vector3(front.x, PHYS.BALL_R, front.z), .5);
      this.ballV.copy(o.vel);
      // 탈취 시도
      const foes = o.team === 0 ? this.teamB : this.teamA;
      for (const f of foes) {
        if (f.frozen > 0) continue;
        if (f.mesh.position.distanceTo(o.mesh.position) < 1.35) {
          if (Math.random() < (f.stat.tackle || 1) * .018) {
            this.owner = f;
            if (f.team === 0) { this.ctrl = f; this.say(this.pickComment('steal')); }
            break;
          }
        }
      }
    } else {
      // 자유 이동
      this.ballV.y -= PHYS.GRAV * dt;
      bp.addScaledVector(this.ballV, dt);
      if (bp.y < PHYS.BALL_R) {
        bp.y = PHYS.BALL_R; this.ballV.y *= -PHYS.GROUND_BOUNCE;
        if (Math.abs(this.ballV.y) < 1) this.ballV.y = 0;
        this.ballV.x *= .985; this.ballV.z *= .985;
      }
      const fr = Math.pow(PHYS.BALL_FRICTION, dt); this.ballV.x *= fr; this.ballV.z *= fr;
      // 측면 벽
      if (Math.abs(bp.z) > HW) { bp.z = Math.sign(bp.z) * HW; this.ballV.z *= -PHYS.WALL_BOUNCE; }
      // 골라인
      if (Math.abs(bp.x) > HL) {
        const inGoalMouth = Math.abs(bp.z) < GOAL_W && bp.y < GOAL_H;
        if (inGoalMouth && Math.abs(bp.x) < HL + 1.5) { this.onGoal(bp.x > 0 ? 0 : 1); return; }
        if (!inGoalMouth) { bp.x = Math.sign(bp.x) * HL; this.ballV.x *= -PHYS.WALL_BOUNCE; }
      }
      // 포획
      if (this.ownerLock <= 0 && bp.y < 1.8) {
        let best = null, bd = 1e9;
        this.players.forEach((pl) => {
          if (pl.frozen > 0) return;
          const r = pl.gk ? (pl.riskMode > 0 ? 4.2 : 2.0) : 1.35;
          const d = pl.mesh.position.distanceTo(bp);
          if (d < r && d < bd) { bd = d; best = pl; }
        });
        if (best) {
          this.owner = best;
          if (best.team === 0) this.ctrl = best.gk ? this.ctrl : best;
          if (best.gk) { this.gkHold = .9; if (this.ballV.length() > 10) this.say(this.pickComment('save')); }
        }
      }
    }

    // GK 자동 펀트
    if (this.owner && this.owner.gk) {
      this.gkHold -= dt;
      if (this.gkHold <= 0) {
        const o = this.owner;
        const dir = new THREE.Vector3(o.team === 0 ? 1 : -1, 0, rand(-.5, .5));
        this.kickBall(dir, 20, 6);
      }
    }

    // 공 회전
    this.ball.rotation.x += this.ballV.length() * dt * .8;
    this.ball.rotation.z += this.ballV.x * dt * .3;
  }

  _updateCamera() {
    const focus = this.ball.position.clone()
      .lerp(this.ctrl ? this.ctrl.mesh.position : this.ball.position, .3);
    const cx = clamp(focus.x * .82, -24, 24);
    const cz = 27 + focus.z * .18;
    this.camera.position.lerp(new THREE.Vector3(cx, 19, cz), .06);
    this.camera.lookAt(new THREE.Vector3(clamp(focus.x * .9, -26, 26), 0, focus.z * .45));
  }

  // ---------- 종료 ----------
  endMatch() {
    this.state = 'end';
    if (this.onEnd) this.onEnd(this.score);
  }

  // ---------- 루프 ----------
  _loop(t) {
    requestAnimationFrame(this._loop);
    const dt = Math.min((t - this._lastT) / 1000, .05); this._lastT = t;
    if (this.state === 'play') this.update(dt);
    else if (this.state === 'menu') {
      const a = t * .00012;
      this.camera.position.set(Math.sin(a) * 34, 16, Math.cos(a) * 34);
      this.camera.lookAt(0, 1, 0);
    }
    this.renderer.render(this.scene, this.camera);
  }
}
