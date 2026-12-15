// paint.js — every picture in Twin Lanterns is drawn here, in code.
// paintScene(ctx, level, altered) paints one panel (592x500). The altered
// panel is the same painting with that level's differences applied; the
// difference coordinates live in levels.js and must match these drawings.
export const SCENE_W = 592;
export const SCENE_H = 500;

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function rr(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x1, y1, x2, y2, col, w = 3) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function txt(c, s, x, y, size, col, align = 'center', weight = 700) {
  c.fillStyle = col; c.font = `${weight} ${size}px Georgia, serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
// Deterministic scatter so both panels share every speck of texture.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function speckles(c, seed, n, x, y, w, h, cols, rMax = 2.4) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) circ(c, x + R() * w, y + R() * h, 0.8 + R() * rMax, cols[i % cols.length]);
}
function bird(c, x, y, s, col) {
  c.beginPath(); c.arc(x - s, y, s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + s, y, s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = col; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke();
}
function cloud(c, x, y, s, col) {
  ell(c, x, y, 34 * s, 15 * s, col); ell(c, x - 26 * s, y + 5 * s, 24 * s, 11 * s, col);
  ell(c, x + 28 * s, y + 5 * s, 26 * s, 12 * s, col); ell(c, x + 2 * s, y - 10 * s, 24 * s, 14 * s, col);
}
function pine(c, x, y, s, col, trunk = '#6b4632') {
  rr(c, x - 4 * s, y - 18 * s, 8 * s, 20 * s, 3 * s, trunk);
  tri(c, x, y - 108 * s, x - 34 * s, y - 44 * s, x + 34 * s, y - 44 * s, col);
  tri(c, x, y - 84 * s, x - 40 * s, y - 14 * s, x + 40 * s, y - 14 * s, col);
}
function house(c, x, y, w, h, wall, roof, litWin) {
  rr(c, x, y, w, h, 4, wall);
  tri(c, x - 8, y + 4, x + w / 2, y - h * 0.52, x + w + 8, y + 4, roof);
  rr(c, x + w * 0.38, y + h * 0.45, w * 0.24, h * 0.55, 8, '#5d4037');
  circ(c, x + w * 0.56, y + h * 0.72, 3, '#ffd54f');
  for (const wx of [x + w * 0.12, x + w * 0.68]) {
    rr(c, wx, y + h * 0.22, w * 0.2, h * 0.26, 3, litWin ? '#ffe082' : '#37474f');
    line(c, wx + w * 0.1, y + h * 0.22, wx + w * 0.1, y + h * 0.48, '#00000033', 2);
  }
}
function lantern(c, x, y, r, col, glow = true) {
  if (glow) circ(c, x, y, r * 2.1, col + '2e');
  ell(c, x, y, r * 0.82, r, col);
  line(c, x, y - r, x, y + r, '#0000002a', 2);
  ell(c, x, y, r * 0.45, r, '#00000014');
  rr(c, x - r * 0.34, y - r - 4, r * 0.68, 6, 2, '#8d6e63');
  line(c, x, y + r + 2, x, y + r + 13, '#c62828', 3);
}
function cat(c, x, y, s, col, tailTip) {
  ell(c, x, y, 26 * s, 15 * s, col); circ(c, x + 24 * s, y - 12 * s, 13 * s, col);
  tri(c, x + 14 * s, y - 20 * s, x + 18 * s, y - 34 * s, x + 24 * s, y - 21 * s, col);
  tri(c, x + 27 * s, y - 22 * s, x + 34 * s, y - 34 * s, x + 36 * s, y - 19 * s, col);
  c.beginPath(); c.arc(x - 30 * s, y - 8 * s, 17 * s, Math.PI * 0.4, Math.PI * 1.5);
  c.strokeStyle = col; c.lineWidth = 7 * s; c.lineCap = 'round'; c.stroke();
  if (tailTip) circ(c, x - 43 * s, y - 20 * s, 6 * s, tailTip);
  circ(c, x + 28 * s, y - 14 * s, 2.2 * s, '#263238');
  line(c, x + 34 * s, y - 8 * s, x + 44 * s, y - 10 * s, '#26323888', 1.4);
  line(c, x + 34 * s, y - 6 * s, x + 44 * s, y - 3 * s, '#26323888', 1.4);
}

// ---- Level 1: Harbor Dawn -------------------------------------------------
function paintHarbor(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#ffe0b2'], [0.45, '#ffccbc'], [0.62, '#b3e5fc'], [1, '#4fc3f7']]);
  c.fillRect(0, 0, 592, 500);
  // sun (diff: colour) with rays
  const sunCol = alt ? '#ec407a' : '#ffb300';
  circ(c, 472, 92, 52, sunCol + '44'); circ(c, 472, 92, 34, sunCol); circ(c, 460, 80, 10, '#ffffff66');
  cloud(c, 150, 66, 1, '#ffffffd9'); cloud(c, 340, 46, 0.75, '#ffffffc4'); cloud(c, 540, 160, 0.65, '#ffffffb8');
  bird(c, 120, 120, 11, '#455a64'); bird(c, 168, 98, 9, '#455a64');
  if (!alt) bird(c, 216, 84, 10, '#455a64'); // diff: bird missing
  bird(c, 392, 130, 8, '#607d8b');
  // distant hills + sea
  poly(c, [[0, 300], [120, 238], [260, 292], [400, 246], [592, 300], [592, 340], [0, 340]], '#7e9bb5');
  c.fillStyle = grad(c, 0, 308, 0, 500, [[0, '#29b6f6'], [1, '#0277bd']]); c.fillRect(0, 308, 592, 192);
  const R = rng(11);
  for (let i = 0; i < 46; i++) {
    const y = 322 + R() * 162, x = R() * 560, w = 14 + R() * 30;
    line(c, x, y, x + w, y, i % 3 ? '#ffffff55' : '#ffe08288', 2.4);
  }
  ell(c, 472, 356, 44, 7, '#ffb30066'); ell(c, 472, 392, 30, 5, '#ffb30055');
  // lighthouse on rocks (diff: stripe colour)
  poly(c, [[18, 330], [150, 330], [128, 292], [44, 292]], '#78909c');
  poly(c, [[58, 296], [112, 296], [104, 150], [66, 150]], '#fafafa');
  const stripe = alt ? '#00897b' : '#e53935';
  poly(c, [[63, 252], [107, 252], [105, 218], [65, 218]], stripe);
  poly(c, [[67, 184], [103, 184], [104, 156], [66, 156]], stripe);
  rr(c, 62, 126, 46, 26, 4, '#37474f'); rr(c, 72, 131, 26, 16, 3, '#fff59d');
  tri(c, 56, 128, 85, 104, 114, 128, '#c62828');
  rr(c, 78, 262, 15, 30, 6, '#4e342e');
  poly(c, [[108, 138], [238, 104], [238, 150]], '#fff9c455');
  // shore houses (diff: right house window lit/dark)
  house(c, 168, 252, 74, 58, '#fff3e0', '#8d6e63', true);
  house(c, 486, 246, 80, 62, '#e3f2fd', '#5d4037', !alt);
  pine(c, 262, 312, 0.72, '#2e7d32'); pine(c, 452, 314, 0.62, '#388e3c');
  // dock hut with number (diff: 7 -> 9)
  rr(c, 330, 252, 66, 56, 4, '#a1887f'); tri(c, 322, 254, 363, 224, 404, 254, '#6d4c41');
  rr(c, 348, 266, 30, 30, 3, '#fff8e1'); txt(c, alt ? '9' : '7', 363, 282, 24, '#c62828');
  rr(c, 300, 292, 26, 18, 2, '#8d6e63'); rr(c, 306, 276, 22, 17, 2, '#a1887f');
  circ(c, 414, 296, 11, '#ef5350'); circ(c, 414, 296, 5, '#fff');
  // big sailboat (diff: sail colour)
  line(c, 300, 322, 300, 414, '#4e342e', 5);
  tri(c, 306, 330, 306, 408, 366, 408, alt ? '#7e57c2' : '#fff8e1');
  tri(c, 294, 342, 294, 408, 248, 408, alt ? '#b39ddb' : '#ffe082');
  poly(c, [[240, 414], [374, 414], [350, 442], [264, 442]], '#6d4c41');
  rr(c, 240, 414, 134, 8, 3, '#c62828');
  circ(c, 286, 428, 6, '#fff59d'); circ(c, 312, 428, 6, '#fff59d'); circ(c, 338, 428, 6, '#fff59d');
  // small boat (diff: flag missing) + buoy (diff: colour)
  poly(c, [[108, 402], [196, 402], [180, 426], [124, 426]], '#00838f');
  line(c, 152, 402, 152, 356, '#4e342e', 4);
  tri(c, 156, 360, 156, 398, 188, 398, '#e0f2f1');
  if (!alt) tri(c, 152, 356, 152, 370, 172, 363, '#e53935');
  ell(c, 152, 434, 52, 6, '#ffffff44');
  circ(c, 438, 420, 15, alt ? '#fdd835' : '#e53935');
  rr(c, 423, 414, 30, 8, 3, '#fafafa'); circ(c, 438, 402, 5, '#37474f');
  ell(c, 438, 442, 30, 5, '#ffffff44');
  speckles(c, 5, 26, 10, 452, 572, 40, ['#ffffff66', '#b3e5fc88'], 1.8);
}

// ---- Level 2: The Corner Bakery -------------------------------------------
function paintBakery(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#fff3e0'], [1, '#ffe0b2']]); c.fillRect(0, 0, 592, 500);
  speckles(c, 21, 90, 0, 0, 592, 360, ['#f5d7a855', '#e8c39e55'], 2);
  // back wall shelf with jars (diff: middle jar colour)
  rr(c, 36, 118, 250, 12, 4, '#8d6e63'); rr(c, 36, 196, 250, 12, 4, '#8d6e63');
  const jarCols = ['#ef9a9a', alt ? '#66bb6a' : '#ffb74d', '#90caf9', '#ce93d8', '#fff59d'];
  jarCols.forEach((col, i) => {
    const x = 58 + i * 48;
    rr(c, x, 76, 34, 42, 7, '#ffffff99'); rr(c, x + 3, 88, 28, 27, 5, col);
    rr(c, x + 2, 70, 30, 9, 3, '#6d4c41');
  });
  for (let i = 0; i < 4; i++) { // loaves on lower shelf
    const x = 56 + i * 60;
    ell(c, x + 22, 184, 26, 15, '#d89a55'); ell(c, x + 22, 176, 20, 10, '#eab676');
    line(c, x + 10, 172, x + 18, 180, '#b97a3c', 3); line(c, x + 24, 170, x + 32, 178, '#b97a3c', 3);
  }
  // clock (diff: hands) 
  circ(c, 500, 92, 44, '#6d4c41'); circ(c, 500, 92, 38, '#fff8e1');
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    circ(c, 500 + Math.sin(a) * 31, 92 - Math.cos(a) * 31, i % 3 ? 2 : 3.4, '#6d4c41');
  }
  line(c, 500, 92, 500, 66, '#37474f', 5);
  if (alt) line(c, 500, 92, 522, 104, '#37474f', 5); else line(c, 500, 92, 478, 104, '#37474f', 5);
  circ(c, 500, 92, 5, '#c62828');
  // menu board (diff: price)
  rr(c, 392, 168, 164, 104, 8, '#37474f'); rr(c, 400, 176, 148, 88, 5, '#263238');
  txt(c, 'MENU', 474, 194, 19, '#ffe082');
  txt(c, 'sourdough', 416, 220, 15, '#eceff1', 'left', 400); txt(c, alt ? '6' : '5', 532, 220, 16, '#ffe082');
  txt(c, 'croissant', 416, 244, 15, '#eceff1', 'left', 400); txt(c, '4', 532, 244, 16, '#ffe082');
  // hanging lamps (diff: right lamp off)
  for (const [x, on] of [[130, true], [316, true], [430, !alt]]) {
    line(c, x, 0, x, 34, '#6d4c41', 3);
    tri(c, x - 30, 62, x, 30, x + 30, 62, '#00897b');
    circ(c, x, 66, 10, on ? '#fff59d' : '#90a4ae');
    if (on) circ(c, x, 72, 34, '#fff59d33');
  }
  // window with awning (diff: awning stripe colour) — left, below shelf
  rr(c, 44, 238, 168, 118, 8, '#b3e5fc'); rr(c, 44, 238, 168, 118, 8, null);
  line(c, 128, 238, 128, 356, '#8d6e63', 6); line(c, 44, 297, 212, 297, '#8d6e63', 6);
  cloud(c, 92, 272, 0.55, '#ffffff'); circ(c, 178, 262, 15, '#ffb300');
  poly(c, [[36, 246], [220, 246], [206, 214], [50, 214]], '#fafafa');
  for (let i = 0; i < 5; i++) {
    const x = 50 + i * 34;
    poly(c, [[x, 214], [x + 17, 214], [x + 21, 246], [x + 4, 246]], alt ? '#5e35b1' : '#e53935');
  }
  // counter
  rr(c, 0, 392, 592, 108, 0, '#8d6e63'); rr(c, 0, 392, 592, 16, 0, '#a1887f');
  for (let i = 0; i < 4; i++) {
    rr(c, 28 + i * 146, 424, 118, 60, 8, '#7a5c50');
    circ(c, 128 + i * 146, 454, 5, '#ffd54f');
  }
  speckles(c, 7, 40, 0, 414, 592, 80, ['#00000022', '#ffffff22'], 2);
  // cake stand (diff: cherry missing)
  ell(c, 330, 392, 74, 10, '#eceff1'); rr(c, 324, 368, 12, 24, 3, '#b0bec5');
  rr(c, 272, 330, 116, 38, 8, '#f8bbd0'); rr(c, 288, 300, 84, 34, 8, '#fff3e0'); rr(c, 304, 274, 52, 30, 8, '#f48fb1');
  for (let i = 0; i < 6; i++) circ(c, 284 + i * 19, 334, 6, '#fff');
  if (!alt) { circ(c, 330, 264, 11, '#c62828'); line(c, 330, 256, 340, 244, '#33691e', 3); }
  circ(c, 306, 292, 7, '#e53935'); circ(c, 354, 292, 7, '#e53935');
  // plant (diff: flower colour)
  poly(c, [[472, 392], [528, 392], [518, 344], [482, 344]], '#bf360c');
  for (const [x, y, a] of [[486, 322, -0.6], [500, 306, 0], [516, 322, 0.6]]) {
    ell(c, x, y, 10, 24, '#43a047', a);
  }
  circ(c, 500, 300, 11, alt ? '#7e57c2' : '#ec407a'); circ(c, 500, 300, 4.5, '#fff59d');
  circ(c, 478, 318, 8, '#ec407a'); circ(c, 524, 318, 8, '#ec407a');
  // cat on counter (diff: collar bell / tail tip)
  cat(c, 128, 372, 1.05, '#fb8c00', alt ? null : '#fff3e0');
  circ(c, 152, 362, 6, '#fdd835');
  // croissants plate + teapot
  ell(c, 440, 386, 44, 9, '#eceff1');
  for (const dx of [-22, 0, 22]) { ell(c, 440 + dx, 374, 17, 10, '#e0a458', dx * 0.01); }
  ell(c, 238, 368, 26, 21, '#00838f'); circ(c, 238, 346, 7, '#006064');
  poly(c, [[262, 362], [284, 352], [264, 376]], '#00838f');
}

// ---- Level 3: Forest Camp --------------------------------------------------
function paintCamp(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#1a237e'], [0.55, '#3949ab'], [1, '#283593']]);
  c.fillRect(0, 0, 592, 500);
  speckles(c, 31, 130, 0, 0, 592, 280, ['#ffffff', '#c5cae9', '#fff9c4'], 1.7);
  // moon (diff: phase — bite taken out)
  circ(c, 500, 78, 34, '#fff9c4'); circ(c, 488, 68, 7, '#f0e6a8'); circ(c, 512, 90, 5, '#f0e6a8');
  if (alt) circ(c, 478, 66, 28, grad(c, 0, 20, 0, 160, [[0, '#1d2784'], [1, '#2c379b']]));
  cloud(c, 150, 70, 0.9, '#5c6bc055'); cloud(c, 330, 110, 0.7, '#5c6bc044');
  // pine forest layers
  for (const [x, s] of [[30, 1.5], [96, 1.9], [560, 1.7], [500, 1.25], [180, 1.15], [420, 1.05]]) {
    pine(c, x, 330, s, '#1b3a2a');
  }
  c.fillStyle = grad(c, 0, 318, 0, 500, [[0, '#2e5d3a'], [1, '#1b4028']]); c.fillRect(0, 318, 592, 182);
  speckles(c, 13, 70, 0, 330, 592, 160, ['#43a04766', '#81c78455', '#fff59d44'], 2);
  // string lights between pines (diff: one bulb colour)
  c.beginPath(); c.moveTo(70, 150); c.quadraticCurveTo(296, 216, 522, 150);
  c.strokeStyle = '#10131f'; c.lineWidth = 3; c.stroke();
  const bulbCols = ['#ffecb3', '#ffcdd2', '#c8e6c9', '#bbdefb', '#ffe0b2', '#f8bbd0', '#d1c4e9', '#fff9c4', '#b2dfdb'];
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9, x = 70 + 452 * t, y = 150 + 2 * t * (1 - t) * 66 + 12;
    const col = (alt && i === 4) ? '#37474f' : bulbCols[i];
    circ(c, x, y, 16, col + '33'); circ(c, x, y, 7.5, col);
  }
  // tent (diff: stripe colour)
  poly(c, [[96, 420], [196, 268], [296, 420]], alt ? '#00897b' : '#fb8c00');
  poly(c, [[196, 268], [296, 420], [238, 420]], '#00000022');
  poly(c, [[196, 318], [240, 420], [152, 420]], '#4e342e');
  poly(c, [[196, 318], [222, 420], [196, 420]], '#ffe082');
  line(c, 196, 268, 196, 246, '#d7ccc8', 3); tri(c, 196, 246, 196, 260, 220, 253, '#e53935');
  // campfire (diff: extra log / flame colour core)
  ell(c, 400, 446, 74, 16, '#00000033');
  for (let i = 0; i < 7; i++) ell(c, 344 + i * 19, 448 - (i % 2) * 5, 12, 8, '#78909c');
  line(c, 366, 442, 434, 424, '#6d4c41', 11); line(c, 434, 442, 366, 424, '#5d4037', 11);
  if (alt) line(c, 400, 450, 400, 418, '#4e342e', 11);
  poly(c, [[400, 336], [436, 416], [400, 440], [364, 416]], '#fb8c00');
  poly(c, [[400, 366], [424, 414], [400, 434], [376, 414]], '#fdd835');
  poly(c, [[400, 392], [414, 416], [400, 430], [386, 416]], '#fff9c4');
  circ(c, 400, 400, 66, '#ffb30022');
  speckles(c, 17, 18, 364, 300, 72, 80, ['#ffcc80', '#ffab91'], 2);
  // log bench + backpack (diff: backpack colour) + mug
  rr(c, 452, 424, 118, 22, 10, '#6d4c41'); circ(c, 458, 435, 11, '#a1887f'); circ(c, 564, 435, 11, '#a1887f');
  rr(c, 486, 372, 46, 54, 14, alt ? '#7e57c2' : '#c62828');
  rr(c, 496, 390, 26, 24, 7, '#00000033'); rr(c, 498, 360, 22, 14, 6, '#37474f');
  rr(c, 452, 402, 18, 20, 3, '#4fc3f7'); line(c, 470, 406, 480, 412, '#4fc3f7', 4);
  // owl on branch (diff: owl missing)
  line(c, 468, 268, 578, 244, '#4e342e', 9);
  if (!alt) {
    ell(c, 524, 232, 21, 27, '#8d6e63'); circ(c, 516, 222, 8, '#fff8e1'); circ(c, 533, 222, 8, '#fff8e1');
    circ(c, 516, 222, 3.6, '#263238'); circ(c, 533, 222, 3.6, '#263238');
    tri(c, 520, 230, 529, 230, 524, 237, '#fb8c00');
    ell(c, 524, 246, 13, 13, '#d7ccc8');
  }
  // signpost (diff: arrow flips)
  rr(c, 52, 356, 10, 76, 3, '#6d4c41');
  if (alt) { poly(c, [[20, 362], [86, 362], [86, 386], [20, 386], [32, 374]], '#a1887f'); }
  else { poly(c, [[28, 362], [94, 362], [82, 374], [94, 386], [28, 386]], '#a1887f'); }
  txt(c, 'LAKE', 57, 375, 14, '#3e2723');
  // mushrooms (diff: spots)
  for (const [x, y, s] of [[322, 470, 1], [352, 482, 0.7]]) {
    rr(c, x - 6 * s, y - 16 * s, 12 * s, 18 * s, 4, '#fff3e0');
    c.beginPath(); c.arc(x, y - 14 * s, 20 * s, Math.PI, 0); c.fillStyle = '#e53935'; c.fill();
    if (!alt) { circ(c, x - 8 * s, y - 24 * s, 3.6 * s, '#fff'); circ(c, x + 7 * s, y - 28 * s, 3 * s, '#fff'); }
  }
  // fox peeking (diff: tail tip / ear) bottom-left of tent
  ell(c, 120, 466, 34, 18, '#ef6c00'); circ(c, 152, 450, 17, '#ef6c00');
  tri(c, 140, 440, 144, 422, 152, 438, '#ef6c00'); tri(c, 156, 438, 166, 422, 168, 442, '#ef6c00');
  ell(c, 164, 458, 10, 7, '#fff3e0'); circ(c, 156, 448, 2.6, '#263238');
  c.beginPath(); c.arc(84, 458, 24, Math.PI * 0.5, Math.PI * 1.4);
  c.strokeStyle = '#ef6c00'; c.lineWidth = 15; c.lineCap = 'round'; c.stroke();
  if (!alt) circ(c, 66, 440, 9, '#fff3e0');
}

// ---- Level 4: Night Market -------------------------------------------------
function paintMarket(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#311b4d'], [0.6, '#4a2a6b'], [1, '#2a1a3e']]);
  c.fillRect(0, 0, 592, 500);
  speckles(c, 41, 90, 0, 0, 592, 200, ['#ffffff', '#d1c4e9'], 1.6);
  circ(c, 64, 58, 26, '#fff9c4'); circ(c, 76, 50, 22, '#37205a');
  // rooftops silhouette
  poly(c, [[0, 210], [90, 150], [190, 210], [300, 138], [420, 210], [510, 156], [592, 210], [592, 500], [0, 500]], '#241436');
  for (let i = 0; i < 14; i++) rr(c, 24 + i * 41, 196 + (i % 3) * 22, 16, 20, 2, i % 4 ? '#ffe082' : '#5e4a7a');
  // cat on roof (diff: missing)
  if (!alt) cat(c, 78, 206, 0.85, '#17102a', null);
  // lantern strings (diff: one lantern colour)
  for (const [y0, sag] of [[66, 54], [118, 44]]) {
    c.beginPath(); c.moveTo(-6, y0); c.quadraticCurveTo(296, y0 + sag * 2, 598, y0);
    c.strokeStyle = '#120a20'; c.lineWidth = 3; c.stroke();
    const cols = ['#ef5350', '#ffb300', '#ec407a', '#26a69a', '#ab47bc', '#ffa726', '#ef5350', '#fdd835'];
    for (let i = 0; i < 8; i++) {
      const t = (i + 0.5) / 8, x = 592 * t, y = y0 + 2 * t * (1 - t) * sag * 2 + 16;
      let col = cols[(i + (y0 > 100 ? 3 : 0)) % 8];
      if (alt && y0 === 66 && i === 5) col = '#42a5f5';
      lantern(c, x, y, 17, col);
    }
  }
  // ground
  c.fillStyle = '#3a2653'; c.fillRect(0, 428, 592, 72);
  speckles(c, 3, 50, 0, 434, 592, 60, ['#ffffff22', '#ffb30033'], 2);
  // left stall: fruit (diff: fruit colour in middle crate)
  rr(c, 36, 268, 196, 164, 6, '#5d4037');
  poly(c, [[24, 272], [244, 272], [218, 224], [50, 224]], '#fafafa');
  for (let i = 0; i < 6; i++) poly(c, [[50 + i * 28, 224], [64 + i * 28, 224], [72 + i * 28, 272], [40 + i * 28, 272]], i % 2 ? '#c62828' : '#fafafa');
  txt(c, alt ? 'FRUITS' : 'FRUIT', 134, 252, 17, '#4e342e');
  const crateCols = ['#ef5350', alt ? '#ab47bc' : '#ffa726', '#fdd835'];
  crateCols.forEach((col, i) => {
    const x = 48 + i * 62;
    rr(c, x, 366, 56, 40, 4, '#8d6e63');
    for (let j = 0; j < 6; j++) circ(c, x + 12 + (j % 3) * 17, 362 - Math.floor(j / 3) * 15, 10, col);
    circ(c, x + 28, 338, 10, col);
  });
  lantern(c, 56, 316, 14, '#ffb300'); lantern(c, 214, 316, 14, alt ? '#42a5f5' : '#ef5350');
  // right stall: noodles, sign (diff: sign symbol), banner (diff: pattern dot)
  rr(c, 360, 268, 196, 164, 6, '#4e342e');
  poly(c, [[348, 272], [568, 272], [542, 224], [374, 224]], '#00897b');
  for (let i = 0; i < 6; i++) poly(c, [[374 + i * 28, 224], [388 + i * 28, 224], [396 + i * 28, 272], [364 + i * 28, 272]], i % 2 ? '#00695c' : '#26a69a');
  rr(c, 416, 284, 84, 44, 6, '#fff8e1');
  txt(c, alt ? '★' : '麺', 458, 307, 30, '#c62828');
  // banner flags under right awning
  for (let i = 0; i < 7; i++) {
    const x = 372 + i * 26;
    tri(c, x, 336, x + 22, 336, x + 11, 362, ['#ef5350', '#ffb300', '#26a69a'][i % 3]);
    if (!(alt && i === 3)) circ(c, x + 11, 346, 3.4, '#fff8e1');
  }
  // steamer baskets + bowls
  for (let i = 0; i < 3; i++) ell(c, 404, 410 - i * 17, 34, 11, '#d7a86b');
  ell(c, 404, 356, 30, 9, '#e8c48c');
  for (const x of [478, 522]) {
    c.beginPath(); c.arc(x, 402, 22, 0, Math.PI); c.fillStyle = '#eceff1'; c.fill();
    ell(c, x, 402, 22, 6, '#ffb74d'); line(c, x + 6, 398, x + 26, 378, '#6d4c41', 3);
    line(c, x + 12, 400, x + 30, 384, '#6d4c41', 3);
  }
  speckles(c, 9, 10, 382, 318, 44, 30, ['#ffffff88'], 2.6);
  // centre: umbrella cart (diff: umbrella stripe) + scooter (diff: colour)
  line(c, 296, 300, 296, 424, '#263238', 5);
  c.beginPath(); c.arc(296, 302, 74, Math.PI, 0); c.fillStyle = '#fafafa'; c.fill();
  for (let i = 0; i < 8; i += 2) {
    c.beginPath(); c.moveTo(296, 302);
    c.arc(296, 302, 74, Math.PI + i * Math.PI / 8, Math.PI + (i + 1) * Math.PI / 8);
    c.closePath(); c.fillStyle = alt ? '#5e35b1' : '#e53935'; c.fill();
  }
  rr(c, 252, 392, 88, 34, 6, '#8d6e63'); circ(c, 270, 434, 13, '#263238'); circ(c, 324, 434, 13, '#263238');
  for (let i = 0; i < 5; i++) circ(c, 264 + i * 17, 384, 9, ['#ef5350', '#ffb300', '#66bb6a'][i % 3]);
  // scooter bottom centre-left
  const scoot = alt ? '#26a69a' : '#ef5350';
  ell(c, 296, 478, 58, 8, '#00000044');
  circ(c, 258, 468, 15, '#263238'); circ(c, 258, 468, 6, '#b0bec5');
  circ(c, 338, 468, 15, '#263238'); circ(c, 338, 468, 6, '#b0bec5');
  poly(c, [[258, 468], [286, 438], [322, 438], [338, 468], [312, 468], [300, 452], [276, 468]], scoot);
  rr(c, 284, 428, 40, 12, 6, '#37474f');
  line(c, 330, 440, 344, 414, '#90a4ae', 5); circ(c, 346, 412, 7, '#fff59d');
}

// ---- Level 5: The Coral Reef -----------------------------------------------
function fish(c, x, y, s, col, stripe, flip = 1) {
  ell(c, x, y, 30 * s, 16 * s, col);
  tri(c, x - flip * 26 * s, y, x - flip * 46 * s, y - 16 * s, x - flip * 46 * s, y + 16 * s, col);
  if (stripe) { ell(c, x + flip * 4 * s, y, 7 * s, 15 * s, stripe); ell(c, x - flip * 14 * s, y, 5 * s, 13 * s, stripe); }
  circ(c, x + flip * 18 * s, y - 4 * s, 3.4 * s, '#10222e');
  ell(c, x - flip * 2 * s, y + 8 * s, 10 * s, 5 * s, '#00000026', flip * 0.5);
}
function paintReef(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#4dd0e1'], [0.55, '#0097a7'], [1, '#01579b']]);
  c.fillRect(0, 0, 592, 500);
  for (let i = 0; i < 5; i++) poly(c, [[60 + i * 120, 0], [110 + i * 120, 0], [70 + i * 120, 300], [10 + i * 120, 300]], '#ffffff14');
  speckles(c, 51, 80, 0, 0, 592, 420, ['#ffffff55', '#b2ebf255'], 1.8);
  // sandy floor + rocks
  poly(c, [[0, 438], [160, 416], [340, 436], [592, 414], [592, 500], [0, 500]], '#ffe0a3');
  speckles(c, 23, 60, 0, 436, 592, 58, ['#e8c47c', '#fff3d6'], 2.2);
  ell(c, 84, 438, 84, 34, '#607d8b'); ell(c, 512, 442, 92, 38, '#546e7a'); ell(c, 300, 456, 70, 26, '#78909c');
  // corals (diff: left coral colour)
  const coral = (x, y, s, col) => {
    line(c, x, y, x, y - 54 * s, col, 13 * s);
    line(c, x, y - 30 * s, x - 28 * s, y - 62 * s, col, 10 * s);
    line(c, x, y - 38 * s, x + 30 * s, y - 70 * s, col, 10 * s);
    line(c, x - 28 * s, y - 62 * s, x - 40 * s, y - 84 * s, col, 8 * s);
    line(c, x + 30 * s, y - 70 * s, x + 44 * s, y - 88 * s, col, 8 * s);
    for (const [px, py] of [[0, -56], [-41, -86], [45, -90], [-29, -64], [31, -72]]) circ(c, x + px * s, y + py * s, 7 * s, col);
  };
  coral(84, 442, 1.05, alt ? '#ab47bc' : '#ff7043');
  coral(516, 448, 0.9, '#ec407a');
  coral(196, 462, 0.62, '#ffa726');
  // seaweed (diff: tall strand shorter)
  const weed = (x, h, col) => {
    c.beginPath(); c.moveTo(x, 462);
    c.bezierCurveTo(x - 16, 462 - h * 0.4, x + 16, 462 - h * 0.7, x - 4, 462 - h);
    c.strokeStyle = col; c.lineWidth = 11; c.lineCap = 'round'; c.stroke();
  };
  weed(140, alt ? 78 : 132, '#2e7d32'); weed(164, 96, '#43a047'); weed(452, 118, '#2e7d32'); weed(476, 84, '#66bb6a');
  // turtle (diff: shell spot missing)
  ell(c, 392, 150, 62, 42, '#43a047'); ell(c, 392, 144, 50, 34, '#66bb6a');
  for (const [x, y, r] of [[368, 132, 13], [398, 124, 11], [420, 146, 12], [382, 158, 10]]) {
    if (alt && x === 398) continue;
    circ(c, x, y, r, '#2e7d32');
  }
  circ(c, 462, 140, 17, '#81c784'); circ(c, 468, 136, 3.4, '#10222e');
  ell(c, 348, 186, 22, 10, '#81c784', 0.6); ell(c, 436, 186, 22, 10, '#81c784', -0.6);
  // fish school + hero fish (diff: stripe colour)
  fish(c, 150, 128, 1.15, '#ffb300', alt ? '#5e35b1' : '#fafafa');
  fish(c, 262, 88, 0.72, '#ef5350', '#fff3e0');
  fish(c, 330, 196, 0.62, '#42a5f5', '#e3f2fd', -1);
  fish(c, 96, 232, 0.58, '#ab47bc', '#f3e5f5');
  fish(c, 520, 250, 0.8, '#26a69a', '#e0f2f1', -1);
  fish(c, 452, 322, 0.55, '#ffa726', '#fff3e0', -1);
  fish(c, 210, 300, 0.5, '#ec407a', '#fce4ec');
  // jellyfish (diff: spots)
  c.beginPath(); c.arc(536, 96, 30, Math.PI, 0); c.fillStyle = '#f48fb1cc'; c.fill();
  ell(c, 536, 96, 30, 8, '#f48fb1');
  if (!alt) { circ(c, 524, 80, 5, '#fff'); circ(c, 546, 74, 4, '#fff'); circ(c, 538, 88, 3.4, '#fff'); }
  for (let i = 0; i < 5; i++) {
    const x = 514 + i * 11;
    c.beginPath(); c.moveTo(x, 100); c.bezierCurveTo(x - 8, 126, x + 8, 140, x - 3, 166);
    c.strokeStyle = '#f48fb1aa'; c.lineWidth = 4; c.stroke();
  }
  // treasure chest (diff: gems visible / lid open)
  rr(c, 248, 404, 96, 52, 7, '#6d4c41'); rr(c, 248, 404, 96, 12, 5, '#8d6e63');
  if (alt) {
    poly(c, [[248, 406], [344, 406], [330, 372], [262, 372]], '#5d4037');
    circ(c, 276, 398, 9, '#fdd835'); circ(c, 300, 392, 10, '#ef5350'); circ(c, 322, 398, 9, '#42a5f5');
    circ(c, 288, 404, 7, '#66bb6a'); circ(c, 312, 404, 7, '#ab47bc');
  } else {
    c.beginPath(); c.arc(296, 406, 48, Math.PI, 0); c.fillStyle = '#5d4037'; c.fill();
    rr(c, 248, 398, 96, 10, 4, '#fdd835');
  }
  rr(c, 286, 416, 20, 24, 4, '#fdd835'); circ(c, 296, 426, 5, '#6d4c41');
  // starfish (diff: colour) + shell (diff: missing) + crab (diff: claw size)
  const star = (x, y, r, col) => {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fillStyle = col; c.fill();
    circ(c, x, y, 3.4, '#ffffff88');
  };
  star(120, 472, 24, alt ? '#42a5f5' : '#fb8c00');
  if (!alt) { ell(c, 428, 474, 20, 14, '#f8bbd0'); line(c, 414, 464, 442, 484, '#ec407a', 2.4); line(c, 428, 460, 428, 488, '#ec407a', 2.4); }
  ell(c, 540, 470, 26, 16, '#e53935');
  circ(c, 508, 448, alt ? 9 : 16, '#e53935'); circ(c, 572, 448, 16, '#e53935');
  circ(c, 532, 456, 4, '#fff'); circ(c, 548, 456, 4, '#fff');
  circ(c, 532, 456, 2, '#10222e'); circ(c, 548, 456, 2, '#10222e');
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) line(c, 540 + s * 22, 476 + i * 5, 540 + s * 40, 486 + i * 4, '#c62828', 4);
  // bubbles (diff: big bubble missing)
  const bub = (x, y, r) => { circ(c, x, y, r, '#ffffff2e'); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.strokeStyle = '#ffffffaa'; c.lineWidth = 2; c.stroke(); circ(c, x - r * 0.35, y - r * 0.35, r * 0.22, '#ffffffcc'); };
  bub(206, 196, 9); bub(224, 164, 6); bub(196, 140, 5);
  if (!alt) bub(238, 116, 13);
  bub(486, 206, 7); bub(500, 176, 5);
}

// ---- Level 6: Snow Observatory ---------------------------------------------
function paintSnow(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#0d1b3e'], [0.6, '#1d3468'], [1, '#2c4a7c']]);
  c.fillRect(0, 0, 592, 500);
  speckles(c, 61, 150, 0, 0, 592, 300, ['#ffffff', '#c5cae9', '#fff9c4'], 1.7);
  // aurora (diff: band colour)
  const aur = alt ? '#ec407a' : '#69f0ae';
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.moveTo(-20, 96 + i * 26);
    c.bezierCurveTo(150, 30 + i * 30, 340, 150 + i * 18, 612, 56 + i * 30);
    c.lineTo(612, 92 + i * 30);
    c.bezierCurveTo(340, 186 + i * 18, 150, 66 + i * 30, -20, 132 + i * 26);
    c.closePath(); c.fillStyle = aur + (i ? '2e' : '4d'); c.fill();
  }
  circ(c, 76, 70, 28, '#fff9c4'); circ(c, 66, 62, 6, '#f0e6a8');
  // mountains + snow ground
  poly(c, [[0, 330], [130, 196], [250, 330]], '#3d5a80');
  poly(c, [[104, 228], [130, 196], [158, 230], [142, 222], [128, 234], [116, 220]], '#eceff1');
  poly(c, [[330, 330], [470, 210], [592, 330]], '#35507a');
  poly(c, [[444, 240], [470, 210], [498, 242], [482, 234], [468, 246], [456, 232]], '#eceff1');
  c.fillStyle = grad(c, 0, 322, 0, 500, [[0, '#e3f2fd'], [1, '#bbdefb']]); c.fillRect(0, 322, 592, 178);
  speckles(c, 19, 70, 0, 336, 592, 156, ['#ffffff', '#90caf955'], 2);
  ell(c, 120, 452, 130, 26, '#ffffff88'); ell(c, 470, 470, 140, 24, '#ffffff77');
  // observatory (diff: dome window lit)
  rr(c, 356, 300, 150, 118, 8, '#eceff1');
  rr(c, 356, 300, 150, 16, 6, '#90a4ae');
  c.beginPath(); c.arc(431, 302, 72, Math.PI, 0); c.fillStyle = '#607d8b'; c.fill();
  c.beginPath(); c.arc(431, 302, 72, Math.PI, 0); c.strokeStyle = '#455a64'; c.lineWidth = 4; c.stroke();
  poly(c, [[424, 232], [446, 232], [470, 302], [438, 302]], '#263238'); // dome slit
  // telescope poking out (diff: angle)
  c.save(); c.translate(446, 252); c.rotate(alt ? -0.18 : -0.62);
  rr(c, 0, -13, 92, 26, 12, '#ffb300'); rr(c, 78, -16, 18, 32, 6, '#c62828'); rr(c, -16, -9, 18, 18, 5, '#37474f');
  c.restore();
  rr(c, 386, 344, 34, 42, 5, alt ? '#37474f' : '#ffe082');
  line(c, 403, 344, 403, 386, '#607d8b', 3);
  rr(c, 452, 344, 34, 74, 14, '#5d4037'); circ(c, 478, 384, 4, '#ffd54f');
  // cabin (diff: smoke puffs count)
  house(c, 56, 330, 118, 84, '#8d6e63', '#eceff1', true);
  rr(c, 138, 292, 20, 42, 3, '#6d4c41');
  circ(c, 148, 276, 13, '#ffffffcc'); circ(c, 160, 252, 17, '#ffffffb8');
  if (!alt) circ(c, 178, 224, 21, '#ffffff99');
  // decorated pine (diff: star missing)
  pine(c, 250, 430, 1.55, '#1b5e20');
  speckles(c, 29, 26, 206, 300, 88, 116, ['#ef5350', '#fdd835', '#42a5f5', '#ec407a'], 3.2);
  if (!alt) txt(c, '★', 250, 272, 34, '#fdd835');
  pine(c, 540, 436, 1.05, '#2e7d32'); pine(c, 36, 448, 0.9, '#2e7d32');
  // snowman (diff: scarf colour)
  circ(c, 128, 448, 34, '#fafafa'); circ(c, 128, 398, 24, '#fafafa'); circ(c, 128, 362, 17, '#fafafa');
  circ(c, 122, 358, 2.6, '#263238'); circ(c, 134, 358, 2.6, '#263238');
  tri(c, 128, 364, 128, 370, 152, 367, '#fb8c00');
  rr(c, 106, 376, 44, 11, 5, alt ? '#7e57c2' : '#e53935');
  rr(c, 138, 384, 12, 30, 5, alt ? '#7e57c2' : '#e53935');
  circ(c, 128, 398, 3.4, '#263238'); circ(c, 128, 414, 3.4, '#263238');
  line(c, 104, 396, 66, 372, '#6d4c41', 5); line(c, 152, 396, 188, 378, '#6d4c41', 5);
  // sled (diff: colour) + penguin (diff: missing)
  poly(c, [[300, 462], [386, 462], [374, 440], [312, 440]], alt ? '#00897b' : '#c62828');
  line(c, 296, 472, 392, 472, '#6d4c41', 6); line(c, 314, 462, 310, 472, '#6d4c41', 5); line(c, 372, 462, 376, 472, '#6d4c41', 5);
  rr(c, 326, 418, 36, 24, 4, '#fdd835'); line(c, 344, 418, 344, 442, '#e53935', 5);
  if (!alt) {
    ell(c, 452, 452, 20, 27, '#263238'); ell(c, 452, 458, 13, 19, '#fafafa');
    circ(c, 445, 438, 3, '#fff'); circ(c, 459, 438, 3, '#fff');
    tri(c, 447, 444, 457, 444, 452, 450, '#fb8c00');
    ell(c, 440, 482, 10, 4, '#fb8c00'); ell(c, 464, 482, 10, 4, '#fb8c00');
  }
  // sign (diff: number) + icicles (diff: one missing)
  rr(c, 516, 386, 9, 56, 3, '#6d4c41');
  rr(c, 488, 356, 66, 34, 6, '#a1887f');
  txt(c, alt ? '9' : '8', 521, 374, 24, '#3e2723');
  for (let i = 0; i < 6; i++) {
    if (alt && i === 2) continue;
    const x = 366 + i * 24;
    tri(c, x, 318, x + 10, 318, x + 5, 342 + (i % 3) * 7, '#b3e5fc');
  }
}

const PAINTERS = [paintHarbor, paintBakery, paintCamp, paintMarket, paintReef, paintSnow];

export function paintScene(c, level, altered) {
  c.save();
  c.beginPath(); c.rect(0, 0, SCENE_W, SCENE_H); c.clip();
  PAINTERS[level](c, altered);
  c.restore();
}
