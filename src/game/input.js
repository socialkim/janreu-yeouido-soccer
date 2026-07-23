// ============================================================
// 입력 관리 — 키보드 + 터치(가상 조이스틱/버튼)
// ============================================================
import * as THREE from 'three';
import { $ } from '../core/utils.js';

export class Input {
  constructor() {
    this.keys = {};
    this.touch = { joy: new THREE.Vector2(), shoot: false, pass: false, skill: false };
    this._bindKeyboard();
    this._bindTouch();
  }

  _bindKeyboard() {
    addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      this.keys[k] = true;
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
    });
    addEventListener('keyup', (e) => { this.keys[e.key.toLowerCase()] = false; });
  }

  _bindTouch() {
    if (!('ontouchstart' in window)) return;
    document.body.classList.add('touch');
    const base = $('joyBase'), knob = $('joyKnob');
    let jid = null, cx = 0, cy = 0;

    base.addEventListener('touchstart', (e) => {
      const t = e.changedTouches[0]; jid = t.identifier;
      const r = base.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2;
      e.preventDefault();
    }, { passive: false });

    addEventListener('touchmove', (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === jid) {
          let dx = t.clientX - cx, dy = t.clientY - cy;
          const len = Math.hypot(dx, dy), max = 45;
          if (len > max) { dx = dx / len * max; dy = dy / len * max; }
          knob.style.left = (35 + dx) + 'px'; knob.style.top = (35 + dy) + 'px';
          this.touch.joy.set(dx / max, dy / max);
        }
      }
    }, { passive: true });

    addEventListener('touchend', (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === jid) { jid = null; this.touch.joy.set(0, 0); knob.style.left = '35px'; knob.style.top = '35px'; }
      }
    });

    $('btnShoot').addEventListener('touchstart', (e) => { this.touch.shoot = true; e.preventDefault(); }, { passive: false });
    $('btnPass').addEventListener('touchstart',  (e) => { this.touch.pass  = true; e.preventDefault(); }, { passive: false });
    $('btnSkill').addEventListener('touchstart', (e) => { this.touch.skill = true; e.preventDefault(); }, { passive: false });
  }

  // 조작 이동 벡터 (키보드 + 조이스틱 합산)
  moveVector() {
    const v = new THREE.Vector3();
    const k = this.keys;
    if (k['arrowup'] || k['w']) v.z -= 1;
    if (k['arrowdown'] || k['s']) v.z += 1;
    if (k['arrowleft'] || k['a']) v.x -= 1;
    if (k['arrowright'] || k['d']) v.x += 1;
    v.x += this.touch.joy.x; v.z += this.touch.joy.y;
    return v;
  }

  consume(name) {
    // 일회성 액션(슛/패스/스킬/교체) 소비
    if (name === 'shoot') { const v = this.keys[' '] || this.touch.shoot; this.keys[' '] = false; this.touch.shoot = false; return v; }
    if (name === 'pass')  { const v = this.keys['x'] || this.touch.pass;  this.keys['x'] = false; this.touch.pass = false; return v; }
    if (name === 'skill') { const v = this.keys['shift'] || this.touch.skill; this.keys['shift'] = false; this.touch.skill = false; return v; }
    if (name === 'switch'){ const v = this.keys['c']; this.keys['c'] = false; return v; }
    return false;
  }
}
