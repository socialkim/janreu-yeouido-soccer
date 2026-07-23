// ============================================================
// 스킬/이벤트 링 이펙트 매니저
// ============================================================
import * as THREE from 'three';

export class Effects {
  constructor(scene) {
    this.scene = scene;
    this.items = [];
  }
  ring(pos, color) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1, .08, 8, 32),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .9 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.copy(pos); ring.position.y = .1;
    this.scene.add(ring);
    this.items.push({ mesh: ring, t: 0 });
  }
  update(dt) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const e = this.items[i]; e.t += dt;
      e.mesh.scale.setScalar(1 + e.t * 6);
      e.mesh.material.opacity = .9 * (1 - e.t / .8);
      if (e.t > .8) { this.scene.remove(e.mesh); this.items.splice(i, 1); }
    }
  }
}
