// ============================================================
// 축구공 메시
// ============================================================
import * as THREE from 'three';
import { PHYS } from '../config.js';
import { ballTexture } from './textures.js';

export function buildBall(scene) {
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(PHYS.BALL_R, 16, 12),
    new THREE.MeshLambertMaterial({ map: ballTexture() }));
  ball.castShadow = true;
  ball.position.set(0, PHYS.BALL_R, 0);
  scene.add(ball);
  return ball;
}
