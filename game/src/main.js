// main.js — Twin Lanterns game state, input and frame rendering.
// Two near-identical paintings side by side; click either panel where
// they differ. Six scenes, rising counts, timer, streaks, hints, a
// magnifier lens and full keyboard play.
import { LEVELS } from './levels.js';
import { paintScene, SCENE_W, SCENE_H } from './paint.js';
import { sfxFind, sfxMiss, sfxHint, sfxTick, sfxWin, sfxLose, sfxClick, setMuted, isMuted } from './audio.js';

const W = 1280, H = 720;
const PANEL_Y = 106, PANEL_X = [28, 660];
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const MODES = [
  { name: 'Relaxed', time: 1.6, radius: 1.15, score: 0.8 },
  { name: 'Classic', time: 1, radius: 1, score: 1 },
  { name: 'Expert', time: 0.72, radius: 0.78, score: 1.6 },
];

const S = {
  screen: 'play', level: 0, mode: 1,
  found: new Set(), foundAt: new Map(), mistakes: 0, hints: 3, hintsUsed: 0,
  timeLeft: 0, score: 0, levelScore: 0, streak: 0, bestStreak: 0,
  message: '', messageUntil: 0, hintDiff: -1, hintUntil: 0,
  misses: [], particles: [], mouse: { x: -99, y: -99 }, zoom: false,
  cursor: { panel: 0, x: 296, y: 250, shown: false },
  stars: [0, 0, 0, 0, 0, 0], shakeUntil: 0, lastTickSec: -1, frozen: false,
};
let panels = [null, null];
let buttons = [];

function makePanel(level, altered) {
  const cv = document.createElement('canvas');
  cv.width = SCENE_W; cv.height = SCENE_H;
  paintScene(cv.getContext('2d'), level, altered);
  return cv;
}

function startLevel(level, keepScore = true) {
  S.level = level;
  S.found = new Set(); S.foundAt = new Map();
  S.mistakes = 0; S.hints = 3; S.hintsUsed = 0; S.streak = 0; S.levelScore = 0;
  if (!keepScore) S.score = 0;
  S.timeLeft = Math.round(LEVELS[level].time * MODES[S.mode].time);
  S.hintDiff = -1; S.misses = []; S.particles = []; S.lastTickSec = -1;
  S.screen = 'play';
  panels = [makePanel(level, false), makePanel(level, true)];
  say(`${LEVELS[level].name}: find ${LEVELS[level].diffs.length} differences. Click either picture.`);
  announce();
}
function say(msg, secs = 3.2) { S.message = msg; S.messageUntil = performance.now() + secs * 1000; }
function announce() {
  const total = LEVELS[S.level].diffs.length;
  statusEl.textContent = `${LEVELS[S.level].name}. ${S.found.size} of ${total} differences found, ${total - S.found.size} remain.`;
}
function remaining() { return LEVELS[S.level].diffs.length - S.found.size; }

function markAt(panel, px, py) {
  if (S.screen !== 'play') return;
  const diffs = LEVELS[S.level].diffs;
  let best = -1, bestD = 1e9;
  diffs.forEach((d, i) => {
    if (S.found.has(i)) return;
    const dist = Math.hypot(px - d.x, py - d.y);
    if (dist < d.r * MODES[S.mode].radius && dist < bestD) { best = i; bestD = dist; }
  });
  if (best >= 0) {
    S.found.add(best); S.foundAt.set(best, performance.now());
    S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak);
    const gain = Math.round((100 + (S.streak - 1) * 25) * MODES[S.mode].score);
    S.score += gain; S.levelScore += gain;
    sfxFind(S.streak);
    burst(PANEL_X[panel] + px, PANEL_Y + py);
    burst(PANEL_X[1 - panel] + diffs[best].x, PANEL_Y + diffs[best].y);
    if (S.hintDiff === best) S.hintDiff = -1;
    if (remaining() === 0) return winLevel();
    say(`Found — ${diffs[best].label}!  +${gain}${S.streak > 1 ? `  ·  streak ×${S.streak}` : ''}  ·  ${remaining()} to go`);
  } else {
    S.mistakes++; S.streak = 0;
    S.timeLeft = Math.max(0, S.timeLeft - 5);
    S.misses.push({ panel, x: px, y: py, at: performance.now() });
    S.shakeUntil = performance.now() + 260;
    sfxMiss();
    say('Not there — 5 seconds gone. Compare the twins again…', 2.2);
    if (S.timeLeft <= 0) loseLevel();
  }
  announce();
}

function burst(x, y) {
  const cols = ['#ffd54f', '#ff8a65', '#81d4fa', '#a5d6a7', '#f48fb1'];
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 190;
    S.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, at: performance.now(), col: cols[i % 5], r: 2.5 + Math.random() * 3.5 });
  }
}

function useHint() {
  if (S.screen !== 'play' || S.hints <= 0) { if (S.hints <= 0) say('No hints left this scene.'); return; }
  const open = LEVELS[S.level].diffs.map((d, i) => i).filter((i) => !S.found.has(i));
  if (!open.length) return;
  S.hints--; S.hintsUsed++;
  S.score = Math.max(0, S.score - 50);
  S.hintDiff = open[Math.floor(Math.random() * open.length)];
  S.hintUntil = performance.now() + 3200;
  sfxHint();
  say(`Hint: watch the shrinking ring…  (${S.hints} left)`, 3);
}

function winLevel() {
  const bonus = Math.round(S.timeLeft * 5 * MODES[S.mode].score);
  S.score += bonus; S.levelScore += bonus;
  const stars = S.mistakes === 0 && S.hintsUsed === 0 ? 3 : (S.mistakes <= 3 && S.hintsUsed <= 1 ? 2 : 1);
  S.stars[S.level] = Math.max(S.stars[S.level], stars);
  S.winBonus = bonus; S.winStars = stars;
  S.screen = 'won'; sfxWin();
  try { localStorage.setItem('twin-lanterns-stars', JSON.stringify(S.stars)); } catch { /* private mode */ }
  say('Scene complete!');
}
function loseLevel() {
  S.screen = 'lost'; sfxLose();
  say('Time up — the rings show what hid from you.');
}

// ---- drawing ---------------------------------------------------------------
function rr(x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function text(s, x, y, size, col, align = 'center', weight = 700, font = 'Georgia, serif') {
  ctx.fillStyle = col; ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

function drawHeader(now) {
  const lv = LEVELS[S.level];
  text('◆ Twin Lanterns', 30, 34, 34, '#ffe9b8', 'left');
  text(`Scene ${S.level + 1} of 6 · ${lv.name} — ${lv.place}`, 32, 70, 17, '#cbb8e8', 'left', 400);
  // counter pill, centre — the number the whole game hangs on
  rr(452, 14, 376, 76, 20, '#241436ee');
  ctx.strokeStyle = '#ffb30088'; ctx.lineWidth = 2; ctx.stroke();
  text(`${S.found.size} found · ${remaining()} to go`, 640, 42, 33, '#fff3d6');
  const total = lv.diffs.length, dw = Math.min(30, 320 / total);
  for (let i = 0; i < total; i++) {
    const x = 640 - (total * dw) / 2 + dw / 2 + i * dw;
    ctx.beginPath(); ctx.arc(x, 74, 8, 0, Math.PI * 2);
    ctx.fillStyle = S.found.has(i) ? '#69f0ae' : '#4a3566'; ctx.fill();
    if (S.found.has(i)) text('✓', x, 75, 11, '#123524');
  }
  // timer + score, right
  const low = S.timeLeft <= 20 && S.screen === 'play';
  const pulse = low ? 1 + Math.sin(now / 130) * 0.06 : 1;
  ctx.save(); ctx.translate(958, 36); ctx.scale(pulse, pulse);
  text(`⏱ ${fmtTime(S.timeLeft)}`, 0, 0, 32, low ? '#ff8a80' : '#ffe9b8');
  ctx.restore();
  const frac = Math.max(0, S.timeLeft / (lv.time * MODES[S.mode].time));
  rr(880, 58, 156, 10, 5, '#3a2653');
  rr(880, 58, 156 * frac, 10, 5, low ? '#ef5350' : '#ffb300');
  text(`Score ${S.score}`, 1196, 34, 24, '#fff3d6', 'right');
  text(`${MODES[S.mode].name} · ✗ ${S.mistakes}${S.streak > 1 ? ` · streak ×${S.streak}` : ''}`, 1196, 64, 16, '#cbb8e8', 'right', 400);
}

function drawPanels(now) {
  const shake = now < S.shakeUntil ? Math.sin(now / 18) * 4 : 0;
  for (let p = 0; p < 2; p++) {
    const x = PANEL_X[p] + shake;
    ctx.save();
    ctx.shadowColor = '#00000088'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
    rr(x - 5, PANEL_Y - 5, SCENE_W + 10, SCENE_H + 10, 18, '#17102a');
    ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, PANEL_Y, SCENE_W, SCENE_H, 13); ctx.clip();
    ctx.drawImage(panels[p], x, PANEL_Y);
    ctx.restore();
    rr(x + 14, PANEL_Y + 12, p ? 86 : 112, 30, 15, '#17102acc');
    text(p ? 'TWIN' : 'ORIGINAL', x + 14 + (p ? 43 : 56), PANEL_Y + 28, 15, '#ffe9b8');
    drawMarkers(p, x, now);
  }
  // divider lantern between the twins
  ctx.beginPath(); ctx.arc(640, PANEL_Y + 250, 21, 0, Math.PI * 2);
  ctx.fillStyle = '#ffb300'; ctx.fill();
  ctx.beginPath(); ctx.arc(640, PANEL_Y + 250, 30, 0, Math.PI * 2);
  ctx.fillStyle = '#ffb30033'; ctx.fill();
  text('◆', 640, PANEL_Y + 251, 20, '#5d3a00');
}

function drawMarkers(panel, ox, now) {
  const diffs = LEVELS[S.level].diffs;
  diffs.forEach((d, i) => {
    const x = ox + d.x, y = PANEL_Y + d.y;
    if (S.found.has(i)) {
      const age = Math.min(1, (now - (S.foundAt.get(i) || 0)) / 420);
      const r = 30 * (0.5 + 0.5 * age) + Math.sin(now / 420 + i) * 1.6;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#69f0ae'; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, r + 6, 0, Math.PI * 2);
      ctx.strokeStyle = '#69f0ae55'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(x + r * 0.72, y - r * 0.72, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#2e7d32'; ctx.fill();
      text('✓', x + r * 0.72, y - r * 0.72 + 1, 16, '#ffffff');
    } else if (S.screen === 'lost') {
      const r = 30 + Math.sin(now / 300 + i * 1.3) * 5;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#ff8a80'; ctx.lineWidth = 4; ctx.setLineDash([8, 7]); ctx.stroke(); ctx.setLineDash([]);
    } else if (i === S.hintDiff && now < S.hintUntil) {
      const t = S.frozen ? 0.45 : 1 - (S.hintUntil - now) / 3200;
      const r = 120 - t * 82;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fillStyle = '#ffd54f'; ctx.fill();
    }
  });
  for (const m of S.misses) {
    if (m.panel !== panel || now - m.at > 900) continue;
    const a = 1 - (now - m.at) / 900, x = ox + m.x, y = PANEL_Y + m.y;
    ctx.strokeStyle = `rgba(239,83,80,${a})`; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y + 14);
    ctx.moveTo(x + 14, y - 14); ctx.lineTo(x - 14, y + 14);
    ctx.stroke();
  }
  if (S.cursor.shown && S.cursor.panel === panel && S.screen === 'play') {
    const x = ox + S.cursor.x, y = PANEL_Y + S.cursor.y;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 28, y); ctx.lineTo(x - 10, y); ctx.moveTo(x + 10, y); ctx.lineTo(x + 28, y);
    ctx.moveTo(x, y - 28); ctx.lineTo(x, y - 10); ctx.moveTo(x, y + 10); ctx.lineTo(x, y + 28);
    ctx.stroke();
  }
}

function drawZoom() {
  if (!S.zoom || S.screen !== 'play') return;
  const { x, y } = S.mouse;
  for (let p = 0; p < 2; p++) {
    const px = x - PANEL_X[p], py = y - PANEL_Y;
    if (px < 0 || px > SCENE_W || py < 0 || py > SCENE_H) continue;
    const R = 92, zoom = 2.1;
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(panels[p], px - R / zoom, py - R / zoom, (2 * R) / zoom, (2 * R) / zoom, x - R, y - R, 2 * R, 2 * R);
    ctx.restore();
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + R * 0.7, y + R * 0.7); ctx.lineTo(x + R * 0.7 + 34, y + R * 0.7 + 34);
    ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke();
  }
}

function button(x, y, w, h, label, action, opts = {}) {
  const hover = S.mouse.x >= x && S.mouse.x <= x + w && S.mouse.y >= y && S.mouse.y <= y + h;
  rr(x, y, w, h, 14, opts.primary ? (hover ? '#ffc233' : '#ffb300') : (hover ? '#4a3566' : '#33204d'));
  ctx.strokeStyle = opts.primary ? '#ffe082' : '#6a4c93'; ctx.lineWidth = 2; ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, opts.size || 19, opts.primary ? '#4a2c00' : '#f3e9ff');
  buttons.push({ x, y, w, h, action });
}

function drawFooter(now) {
  if (now < S.messageUntil && S.message) {
    text(S.message, 640, 634, 21, '#ffe9b8');
  } else {
    text('Click either picture where the twins differ · wrong clicks cost 5s · H hint · Z magnifier · arrows + Enter also play', 640, 634, 17, '#a98fc9', 'center', 400);
  }
  button(28, 656, 190, 48, `💡 Hint ×${S.hints}`, useHint);
  button(232, 656, 210, 48, S.zoom ? '🔍 Magnifier on' : '🔍 Magnifier', () => { S.zoom = !S.zoom; sfxClick(); });
  button(456, 656, 170, 48, '🗺 Scenes', () => { S.screen = 'menu'; sfxClick(); });
  button(640, 656, 190, 48, `Mode: ${MODES[S.mode].name}`, () => {
    S.mode = (S.mode + 1) % MODES.length; startLevel(S.level); sfxClick();
  });
  button(844, 656, 170, 48, '⏸ Pause', () => { if (S.screen === 'play') S.screen = 'paused'; sfxClick(); });
  button(1028, 656, 224, 48, '↻ Restart scene', () => { startLevel(S.level); sfxClick(); });
}

function overlayPanel(w, h) {
  ctx.fillStyle = '#120a20b8'; ctx.fillRect(0, 0, W, H);
  rr((W - w) / 2, (H - h) / 2, w, h, 24, '#241436f5');
  ctx.strokeStyle = '#ffb30088'; ctx.lineWidth = 2; ctx.stroke();
}

function drawMenu() {
  overlayPanel(1060, 600);
  text('◆ Twin Lanterns — choose a scene', 640, 108, 38, '#ffe9b8');
  text('Every pair hides a few quiet changes. Find them all before the lanterns dim.', 640, 146, 18, '#cbb8e8', 'center', 400);
  LEVELS.forEach((lv, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 150 + col * 340, y = 178 + row * 208, w = 312, h = 188;
    const hover = S.mouse.x >= x && S.mouse.x <= x + w && S.mouse.y >= y && S.mouse.y <= y + h;
    rr(x, y, w, h, 16, hover ? '#3a2653' : '#2c1a44');
    ctx.strokeStyle = i === S.level ? '#ffb300' : '#6a4c93'; ctx.lineWidth = i === S.level ? 3 : 2; ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x + 12, y + 12, w - 24, 104, 10); ctx.clip();
    if (!S.thumbs) S.thumbs = LEVELS.map((_, j) => makePanel(j, false));
    ctx.drawImage(S.thumbs[i], 0, 130, SCENE_W, 214, x + 12, y + 12, w - 24, 104);
    ctx.restore();
    text(`${i + 1}. ${lv.name}`, x + 16, y + 138, 21, '#fff3d6', 'left');
    text(`${lv.diffs.length} differences · ${fmtTime(lv.time)}`, x + 16, y + 164, 16, '#cbb8e8', 'left', 400);
    text('★★★'.slice(0, S.stars[i]) + '☆☆☆'.slice(0, 3 - S.stars[i]), x + w - 16, y + 140, 20, '#ffd54f', 'right');
    buttons.push({ x, y, w, h, action: () => { startLevel(i); sfxClick(); } });
  });
  button(490, 612, 300, 52, 'Back to the hunt', () => { S.screen = 'play'; sfxClick(); }, { primary: true });
}

function drawEnd(now) {
  const won = S.screen === 'won';
  overlayPanel(620, 420);
  text(won ? '🏮 Scene complete!' : '🌙 The lanterns dimmed…', 640, 232, 40, '#ffe9b8');
  if (won) {
    text('★'.repeat(S.winStars) + '☆'.repeat(3 - S.winStars), 640, 284, 46, '#ffd54f');
    text(`${LEVELS[S.level].name} cleared · time bonus +${S.winBonus}`, 640, 332, 21, '#f3e9ff', 'center', 400);
    text(`Mistakes ${S.mistakes} · hints used ${S.hintsUsed} · best streak ×${S.bestStreak} · score ${S.score}`, 640, 364, 18, '#cbb8e8', 'center', 400);
  } else {
    text(`${S.found.size} of ${LEVELS[S.level].diffs.length} found in ${LEVELS[S.level].name}.`, 640, 300, 22, '#f3e9ff', 'center', 400);
    text('The dashed rings behind this card show the rest.', 640, 334, 18, '#cbb8e8', 'center', 400);
  }
  if (won && S.level < LEVELS.length - 1) {
    button(430, 404, 420, 56, `Next scene: ${LEVELS[S.level + 1].name} →`, () => { startLevel(S.level + 1); sfxClick(); }, { primary: true, size: 21 });
  } else if (won) {
    text('All six scenes cleared — master of the twins!', 640, 428, 22, '#69f0ae');
  }
  button(430, 474, 200, 52, '↻ Play again', () => { startLevel(S.level); sfxClick(); });
  button(650, 474, 200, 52, '🗺 Scenes', () => { S.screen = 'menu'; sfxClick(); });
}

function drawPaused() {
  overlayPanel(520, 340);
  text('⏸ Paused', 640, 262, 42, '#ffe9b8');
  text('The twins wait, perfectly still. Probably.', 640, 308, 18, '#cbb8e8', 'center', 400);
  button(470, 348, 340, 56, 'Resume the hunt', () => { S.screen = 'play'; sfxClick(); }, { primary: true, size: 21 });
  button(470, 418, 340, 52, '🗺 Scenes', () => { S.screen = 'menu'; sfxClick(); });
}

let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastNow) / 1000);
  lastNow = now;
  if (S.screen === 'play' && !S.frozen) {
    S.timeLeft -= dt;
    const sec = Math.ceil(S.timeLeft);
    if (sec <= 10 && sec > 0 && sec !== S.lastTickSec) { S.lastTickSec = sec; sfxTick(); }
    if (S.timeLeft <= 0) { S.timeLeft = 0; loseLevel(); }
  }
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#2a1a44'); bg.addColorStop(1, '#17102a');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  buttons = [];
  drawHeader(now);
  drawPanels(now);
  drawZoom();
  // particles
  S.particles = S.particles.filter((p) => now - p.at < 750);
  for (const p of S.particles) {
    const t = (now - p.at) / 1000;
    ctx.globalAlpha = 1 - t / 0.75;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * t, p.y + p.vy * t + 260 * t * t, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.col; ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawFooter(now);
  if (S.screen === 'menu') drawMenu();
  else if (S.screen === 'won' || S.screen === 'lost') drawEnd(now);
  else if (S.screen === 'paused') drawPaused();
  requestAnimationFrame(frame);
}

// ---- input -----------------------------------------------------------------
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
canvas.addEventListener('pointermove', (e) => { S.mouse = toGame(e); });
canvas.addEventListener('pointerdown', (e) => {
  const { x, y } = toGame(e);
  S.mouse = { x, y };
  for (const b of [...buttons].reverse()) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + h(b)) { b.action(); return; }
  }
  function h(b) { return b.h; }
  if (S.screen !== 'play') return;
  for (let p = 0; p < 2; p++) {
    const px = x - PANEL_X[p], py = y - PANEL_Y;
    if (px >= 0 && px <= SCENE_W && py >= 0 && py <= SCENE_H) { markAt(p, px, py); return; }
  }
});
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'z') S.zoom = !S.zoom;
  else if (k === 'm') setMuted(!isMuted());
  else if (k === 'r') startLevel(S.level);
  else if (k === 'p' || k === 'escape') {
    if (S.screen === 'play') S.screen = 'paused';
    else if (S.screen === 'paused' || S.screen === 'menu') S.screen = 'play';
  } else if (k >= '1' && k <= '6') startLevel(Number(k) - 1);
  else if (k.startsWith('arrow')) {
    e.preventDefault();
    S.cursor.shown = true;
    const step = e.shiftKey ? 42 : 14;
    if (k === 'arrowleft') S.cursor.x -= step;
    if (k === 'arrowright') S.cursor.x += step;
    if (k === 'arrowup') S.cursor.y -= step;
    if (k === 'arrowdown') S.cursor.y += step;
    S.cursor.x = Math.max(0, Math.min(SCENE_W, S.cursor.x));
    S.cursor.y = Math.max(0, Math.min(SCENE_H, S.cursor.y));
  } else if (k === 'tab') { e.preventDefault(); S.cursor.shown = true; S.cursor.panel = 1 - S.cursor.panel; }
  else if (k === 'enter' || k === ' ') {
    if (S.cursor.shown) { e.preventDefault(); markAt(S.cursor.panel, S.cursor.x, S.cursor.y); }
  }
});

// ---- boot, plus deterministic screenshot states -----------------------------
try {
  const saved = JSON.parse(localStorage.getItem('twin-lanterns-stars') || 'null');
  if (Array.isArray(saved) && saved.length === 6) S.stars = saved;
} catch { /* fresh start */ }

startLevel(0, false);
const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  S.frozen = true;
  const stage = (level, foundIdx, score, time, msg) => {
    startLevel(level);
    foundIdx.forEach((i, n) => { S.found.add(i); S.foundAt.set(i, performance.now() - 900 - n * 10); });
    S.score = score; S.timeLeft = time; S.streak = 2;
    say(msg, 9999); announce();
  };
  if (shot === 'cover') stage(0, [0, 2, 5], 375, 107, 'Found — the big sail!  +125 · streak ×2 · 5 to go');
  else if (shot === 'reef') {
    stage(4, [3, 5, 6, 0], 520, 138, 'Found — the treasure chest opened!  ·  6 to go');
    S.hintDiff = 2; S.hintUntil = performance.now() + 999999;
    S.zoom = true; S.mouse = { x: PANEL_X[1] + 398, y: PANEL_Y + 150 };
  } else if (shot === 'snow') stage(5, [0, 3, 4, 5, 6, 8], 890, 74, 'Found — the sled changed colour!  ·  4 to go');
  else if (/^level[1-6]$/.test(shot)) stage(Number(shot[5]) - 1, [0, 1], 250, 120, 'Found one! Keep comparing the twins…');
  else if (shot === 'map') {
    stage(5, [0, 3, 4, 5], 890, 96, '');
    S.stars = [3, 2, 3, 1, 2, 0];
    S.screen = 'menu';
  }
}
window.__twinLanterns = S;
requestAnimationFrame(frame);
