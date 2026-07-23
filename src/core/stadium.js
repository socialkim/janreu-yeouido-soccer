// ============================================================
// 경기장 빌더 — 잔디, 골대, 관중석, 국회의사당, 조명탑, 광고보드
// ============================================================
import * as THREE from 'three';
import { FIELD } from '../config.js';
import { pitchTexture, crowdTexture, adTexture } from './textures.js';
import { AD_BOARDS } from '../data/commentary.js';

const { HL, HW, GOAL_W, GOAL_H } = FIELD;

export function buildStadium(scene) {
  // ---- 잔디 ----
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(HL * 2 + 8, HW * 2 + 8),
    new THREE.MeshLambertMaterial({ map: pitchTexture() }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  const apron = new THREE.Mesh(new THREE.PlaneGeometry(220, 160),
    new THREE.MeshLambertMaterial({ color: 0x1f6b2e }));
  apron.rotation.x = -Math.PI / 2; apron.position.y = -.02; apron.receiveShadow = true; scene.add(apron);

  // ---- 골대 ----
  for (const side of [-1, 1]) {
    const goal = new THREE.Group();
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const pGeo = new THREE.CylinderGeometry(.09, .09, GOAL_H, 8);
    const p1 = new THREE.Mesh(pGeo, mat); p1.position.set(0, GOAL_H / 2, -GOAL_W);
    const p2 = p1.clone(); p2.position.z = GOAL_W;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, GOAL_W * 2, 8), mat);
    bar.rotation.x = Math.PI / 2; bar.position.y = GOAL_H;
    const netMat = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: .25 });
    const net = new THREE.Mesh(new THREE.BoxGeometry(1.6, GOAL_H, GOAL_W * 2, 2, 4, 8), netMat);
    net.position.set(side * .9, GOAL_H / 2, 0);
    goal.add(p1, p2, bar, net);
    goal.position.x = side * HL;
    scene.add(goal);
  }

  // ---- 관중석 (양 측면) ----
  const crowdT = crowdTexture();
  for (const zs of [-1, 1]) {
    const stand = new THREE.Mesh(new THREE.BoxGeometry(HL * 2 + 16, 7, 10),
      new THREE.MeshLambertMaterial({ color: 0x141b30 }));
    stand.position.set(0, 3.5, zs * (HW + 11)); scene.add(stand);
    const crowd = new THREE.Mesh(new THREE.PlaneGeometry(HL * 2 + 16, 6.4),
      new THREE.MeshBasicMaterial({ map: crowdT }));
    crowd.position.set(0, 4.1, zs * (HW + 11) - zs * 5.02);
    if (zs > 0) crowd.rotation.y = Math.PI;
    crowd.rotation.x = zs * -0.25;
    scene.add(crowd);
  }
  // 뒤편 스탠드 (-x)
  const backStand = new THREE.Mesh(new THREE.BoxGeometry(10, 7, HW * 2 + 8),
    new THREE.MeshLambertMaterial({ color: 0x141b30 }));
  backStand.position.set(-(HL + 10), 3.5, 0); scene.add(backStand);
  const bc = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2 + 8, 6.4), new THREE.MeshBasicMaterial({ map: crowdT }));
  bc.rotation.y = Math.PI / 2; bc.position.set(-(HL + 10) + 5.02, 4.1, 0); scene.add(bc);

  // ---- 국회의사당 (+x 골대 뒤) ----
  buildParliament(scene);

  // ---- 조명탑 ----
  for (const [x, z] of [[-HL - 6, -HW - 6], [-HL - 6, HW + 6], [HL + 6, -HW - 6], [HL + 6, HW + 6]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.25, .35, 16, 8),
      new THREE.MeshLambertMaterial({ color: 0x8a93a8 }));
    pole.position.set(x, 8, z);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(3, 1.6, .6), new THREE.MeshBasicMaterial({ color: 0xfff6cc }));
    lamp.position.set(x, 16.5, z); lamp.lookAt(0, 0, 0);
    scene.add(pole, lamp);
  }

  // ---- 광고보드 ----
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.1),
      new THREE.MeshBasicMaterial({ map: adTexture(AD_BOARDS[i], i) }));
    const zs = i < 3 ? -1 : 1;
    b.position.set(-22 + (i % 3) * 22, .6, zs * (HW + 2.2));
    if (zs > 0) b.rotation.y = Math.PI;
    scene.add(b);
  }
}

function buildParliament(scene) {
  const parl = new THREE.Group();
  const white = new THREE.MeshLambertMaterial({ color: 0xe8e6df });
  const body = new THREE.Mesh(new THREE.BoxGeometry(34, 10, 18), white);
  body.position.y = 5; parl.add(body);
  // 기둥
  const colGeo = new THREE.CylinderGeometry(.55, .55, 9, 10);
  for (let i = 0; i < 8; i++) {
    const col = new THREE.Mesh(colGeo, new THREE.MeshLambertMaterial({ color: 0xf5f3ec }));
    col.position.set(-14 + i * 4, 4.5, -9.6); parl.add(col);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(36, 1.4, 20), white);
  roof.position.y = 10.7; parl.add(roof);
  // 청록 돔
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(7.5, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshLambertMaterial({ color: 0x39c2c9 }));
  dome.position.y = 11.2; parl.add(dome);
  const domeBase = new THREE.Mesh(new THREE.CylinderGeometry(7.7, 7.7, 1, 20), white);
  domeBase.position.y = 11.4; parl.add(domeBase);

  parl.position.set(HL + 34, 0, 0);
  parl.rotation.y = -Math.PI / 2; // 정면이 구장을 향하도록
  scene.add(parl);
}
