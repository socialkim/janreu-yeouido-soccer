// ============================================================
// 캔버스 기반 절차적 텍스처 생성 (외부 이미지 에셋 불필요)
// ============================================================
import * as THREE from 'three';
import { FIELD } from '../config.js';
import { rand, pick } from './utils.js';

// 잔디 + 라인이 그려진 피치 텍스처
export function pitchTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640;
  const g = c.getContext('2d');
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#2e8b3d' : '#339843'; g.fillRect(i * 64, 0, 64, 640); }
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 4;
  const mx = 32, mz = 32, W = 1024 - mx * 2, H = 640 - mz * 2;
  g.strokeRect(mx, mz, W, H);
  g.beginPath(); g.moveTo(512, mz); g.lineTo(512, 640 - mz); g.stroke();
  g.beginPath(); g.arc(512, 320, 86, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(512, 320, 6, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill();
  for (const side of [0, 1]) {
    const x0 = side ? 1024 - mx : mx, dir = side ? -1 : 1;
    g.strokeRect(Math.min(x0, x0 + dir * 150), 320 - 140, 150, 280);
    g.strokeRect(Math.min(x0, x0 + dir * 60), 320 - 70, 60, 140);
  }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}

// 관중석 텍스처 (알록달록한 점묘)
export function crowdTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = '#1a2136'; g.fillRect(0, 0, 512, 128);
  const cols = ['#e6007e','#ffd23f','#7fe3ff','#ffffff','#ff8a00','#39d98a','#9fb0d8'];
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = pick(cols); g.globalAlpha = rand(.5, 1);
    g.fillRect(Math.random() * 512, Math.random() * 128, 3, 3);
  }
  return new THREE.CanvasTexture(c);
}

// 축구공 표면 텍스처
export function ballTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 64);
  g.fillStyle = '#111';
  for (let i = 0; i < 10; i++) { g.beginPath(); g.arc(rand(8, 120), rand(8, 56), 7, 0, Math.PI * 2); g.fill(); }
  return new THREE.CanvasTexture(c);
}

// 선수 머리 위 이름표 스프라이트
export function nameSprite(text, color) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 72;
  const g = c.getContext('2d');
  g.font = '900 34px "Malgun Gothic", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(0,0,0,.55)';
  const w = g.measureText(text).width + 28;
  if (g.roundRect) { g.beginPath(); g.roundRect(128 - w / 2, 10, w, 52, 12); g.fill(); }
  else g.fillRect(128 - w / 2, 10, w, 52);
  g.fillStyle = color; g.fillText(text, 128, 38);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false }));
  sp.scale.set(3.2, 0.9, 1); sp.position.y = 3.1;
  return sp;
}

// 광고보드 텍스처
export function adTexture(text, idx) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 40;
  const g = c.getContext('2d');
  g.fillStyle = idx % 2 ? '#e6007e' : '#111a33'; g.fillRect(0, 0, 256, 40);
  g.fillStyle = '#fff'; g.font = '900 22px "Malgun Gothic",sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 128, 21);
  return new THREE.CanvasTexture(c);
}
