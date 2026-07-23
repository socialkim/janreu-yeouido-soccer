// ============================================================
// 메뉴 화면 — 출연진 카드 렌더링
// ============================================================
import { CAST } from '../data/cast.js';
import { $ } from '../core/utils.js';

export function buildMenu() {
  const wrap = $('castCards');
  wrap.innerHTML = '';
  CAST.forEach((c) => {
    const el = document.createElement('div');
    el.className = 'card';
    el.innerHTML = `
      <div class="ava" style="background:${c.color}">${c.name[0]}</div>
      <div class="nm">${c.name} <small>${c.nick}</small></div>
      <div class="role">${c.role}</div>
      <div class="desc">${c.desc}</div>
      <div class="skill">⚡ ${c.skill}</div>`;
    wrap.appendChild(el);
  });
}
