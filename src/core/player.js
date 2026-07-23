// ============================================================
// 선수 3D 모델 빌더 (박스 기반 로우폴리 캐릭터)
// ============================================================
import * as THREE from 'three';

/**
 * @param {object} cfg
 *   jersey, shorts, skin, hairColor, hair('short'|'long'|'wave'|'slick'|'thin'),
 *   glasses(bool), tie(color|null), gk(bool)
 * @returns THREE.Group  (userData.limbs = {legL, legR, armL, armR})
 */
export function buildPlayer(cfg) {
  const grp = new THREE.Group();
  const M = (c) => new THREE.MeshLambertMaterial({ color: c });
  const skin = M(cfg.skin || 0xf0c8a0);

  // 몸통
  const torso = new THREE.Mesh(new THREE.BoxGeometry(.95, 1.1, .55), M(cfg.jersey));
  torso.position.y = 1.45; torso.castShadow = true; grp.add(torso);

  // 반바지
  const hip = new THREE.Mesh(new THREE.BoxGeometry(.9, .42, .52), M(cfg.shorts));
  hip.position.y = .78; hip.castShadow = true; grp.add(hip);

  // 다리 (상단 pivot)
  const legGeo = new THREE.BoxGeometry(.3, .78, .3); legGeo.translate(0, -.39, 0);
  const legL = new THREE.Mesh(legGeo, M(0x222833)); legL.position.set(-.24, .78, 0); legL.castShadow = true;
  const legR = legL.clone(); legR.position.x = .24;
  grp.add(legL, legR);

  // 팔
  const armGeo = new THREE.BoxGeometry(.24, .8, .24); armGeo.translate(0, -.4, 0);
  const armL = new THREE.Mesh(armGeo, M(cfg.jersey)); armL.position.set(-.62, 1.95, 0); armL.castShadow = true;
  const armR = armL.clone(); armR.position.x = .62;
  grp.add(armL, armR);

  // 머리
  const head = new THREE.Mesh(new THREE.SphereGeometry(.36, 14, 12), skin);
  head.position.y = 2.35; head.castShadow = true; grp.add(head);

  // 헤어스타일
  const hc = M(cfg.hairColor || 0x1b1b22);
  let hair;
  switch (cfg.hair) {
    case 'long':  hair = new THREE.Mesh(new THREE.BoxGeometry(.62, .62, .6), hc); hair.position.set(0, 2.42, -.1); break;
    case 'wave':  hair = new THREE.Mesh(new THREE.SphereGeometry(.4, 10, 8), hc); hair.scale.set(1, .62, 1); hair.position.set(0, 2.58, 0); break;
    case 'slick': hair = new THREE.Mesh(new THREE.BoxGeometry(.56, .2, .58), hc); hair.position.set(0, 2.66, -.03); break;
    case 'thin':  hair = new THREE.Mesh(new THREE.BoxGeometry(.5, .12, .5), hc); hair.position.set(0, 2.68, -.06); break;
    default:      hair = new THREE.Mesh(new THREE.BoxGeometry(.58, .24, .58), hc); hair.position.set(0, 2.62, 0);
  }
  grp.add(hair);

  // 안경
  if (cfg.glasses) {
    const gl = new THREE.Mesh(new THREE.BoxGeometry(.5, .1, .06), M(0x111111));
    gl.position.set(0, 2.38, .34); grp.add(gl);
  }

  // 넥타이 (여의도 UTD 필드플레이어)
  if (cfg.tie) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(.14, .6, .06), M(cfg.tie));
    tie.position.set(0, 1.5, .3); grp.add(tie);
  }

  // GK 장갑
  if (cfg.gk) {
    const gGeo = new THREE.BoxGeometry(.3, .22, .3);
    const g1 = new THREE.Mesh(gGeo, M(0xffffff)); g1.position.set(-.62, 1.12, 0);
    const g2 = g1.clone(); g2.position.x = .62;
    grp.add(g1, g2);
  }

  grp.userData.limbs = { legL, legR, armL, armR };
  return grp;
}
