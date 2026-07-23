// ============================================================
// 엔트리 포인트 — 메뉴/게임/종료 화면 흐름 연결
// ============================================================
import { Game } from './game/Game.js';
import { Input } from './game/input.js';
import { HUD } from './ui/hud.js';
import { buildMenu } from './ui/menu.js';
import { $ } from './core/utils.js';

const input = new Input();
const hud = new HUD();
const game = new Game($('game'), input, hud);

buildMenu();

// 경기 종료 콜백 → 결과 화면
game.onEnd = (score) => {
  const [a, b] = score;
  $('endScore').textContent = `${a} : ${b}`;
  let title, comment;
  if (a > b) {
    title = '🏆 장르만 FC 승리!';
    comment = '<b style="color:#ffd23f">정프로</b> "축구요? 이것도 저희가 잘하네요. 다음 장르 접수하러 갑니다."<br>백다혜 아나운서 "여의도가 핑크빛으로 물들었습니다!"';
  } else if (a < b) {
    title = '😤 여의도 UTD 승리...';
    comment = '<b style="color:#ffd23f">정프로</b> "오늘 경기는... 저희 브리핑에서 아주 세심하게 복기하겠습니다."<br>김준일 평론가 "패배 원인 분석, 청문회를 요청합니다."';
  } else {
    title = '🤝 무승부!';
    comment = '<b style="color:#ffd23f">백다혜</b> "승부는 다음 라이브에서! 매일 오전 11시, 장르만 여의도에서 뵙겠습니다!"';
  }
  $('endTitle').textContent = title;
  $('endComment').innerHTML = comment;
  $('endScreen').classList.remove('hidden');
  const pct = 70 + Math.floor(Math.random() * 29);
  setTimeout(() => { $('pollFill').style.width = pct + '%'; $('pollPct').textContent = pct + '%'; }, 300);
};

// ---- 버튼 ----
$('startBtn').addEventListener('click', () => {
  $('menu').classList.add('hidden');
  hud.showGameUI();
  game.start();
});
$('againBtn').addEventListener('click', () => {
  $('endScreen').classList.add('hidden');
  $('pollFill').style.width = '0%';
  game.start();
});
