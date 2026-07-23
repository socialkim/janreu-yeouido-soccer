// ============================================================
// HUD — 스코어보드/시계/조작선수/스킬칩/티커/골 오버레이 제어
// ============================================================
import { $ } from '../core/utils.js';

export class HUD {
  constructor() {
    this.el = {
      scA: $('scA'), scB: $('scB'), clock: $('clock'),
      curPlayer: $('curPlayer'), skillChip: $('skillChip'),
      tickerText: $('tickerText'), bigMsg: $('bigMsg'), bm1: $('bm1'), bm2: $('bm2'),
    };
  }
  showGameUI() {
    ['hud', 'curPlayer', 'skillChip', 'ticker'].forEach((id) => $(id).classList.remove('hidden'));
  }
  setScore(a, b) { this.el.scA.textContent = a; this.el.scB.textContent = b; }
  setClock(sec) {
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(Math.floor(sec % 60)).padStart(2, '0');
    this.el.clock.textContent = `${mm}:${ss}`;
  }
  setCurPlayer(name) { this.el.curPlayer.textContent = '⚽ ' + name; }
  setSkill(text, cooldown) {
    this.el.skillChip.textContent = text;
    this.el.skillChip.classList.toggle('cd', !!cooldown);
  }
  say(html) { this.el.tickerText.innerHTML = html; }
  bigMsg(t1, t2) {
    this.el.bm1.textContent = t1; this.el.bm2.textContent = t2;
    this.el.bigMsg.classList.add('show');
  }
  hideBigMsg() { this.el.bigMsg.classList.remove('show'); }
}
