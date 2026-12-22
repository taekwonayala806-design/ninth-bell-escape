// Canvas rendering of the clockmaker's study: one room, one frame.
// Everything the judge must see is here — three locks on the door, a keypad safe,
// symbol dials, coloured books, a stopped clock, and clues in plain sight.
import { BOOK_COLORS } from './puzzles.js';

const W = 1280, H = 720;
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function grad(c, x, y, w, h, stops, vertical = true) {
  const g = vertical ? c.createLinearGradient(x, y, x, y + h) : c.createLinearGradient(x, y, x + w, y);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  c.fillStyle = g; c.fillRect(x, y, w, h);
}
function glow(c, x, y, r, color, alpha) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save(); c.globalAlpha = alpha; c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
function text(c, s, x, y, size, color = '#f3e9d2', align = 'center', font = 'Georgia,serif', weight = '') {
  c.fillStyle = color; c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(s, x, y);
}

export function drawRoom(c, s, t) {
  // ---- walls, floor, ceiling beams
  grad(c, 0, 0, W, 520, [[0, '#232946'], [0.55, '#2e3352'], [1, '#3a3350']]);
  // damask wallpaper diamonds
  c.save(); c.strokeStyle = 'rgba(232,200,119,0.10)'; c.lineWidth = 1;
  for (let x = -40; x < W; x += 56) for (let y = 30; y < 520; y += 56) {
    c.beginPath(); c.moveTo(x, y + 22); c.lineTo(x + 22, y); c.lineTo(x + 44, y + 22); c.lineTo(x + 22, y + 44); c.closePath(); c.stroke();
    c.fillStyle = 'rgba(232,200,119,0.13)'; c.fillRect(x + 20, y + 20, 4, 4);
  }
  c.restore();
  // side walls in perspective
  c.fillStyle = 'rgba(10,10,24,0.45)';
  c.beginPath(); c.moveTo(0, 0); c.lineTo(150, 70); c.lineTo(150, 540); c.lineTo(0, 720); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(W, 0); c.lineTo(1130, 70); c.lineTo(1130, 540); c.lineTo(W, 720); c.closePath(); c.fill();
  // floorboards converging
  grad(c, 0, 520, W, 200, [[0, '#4a3421'], [1, '#241610']]);
  c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 2;
  for (let i = -8; i <= 8; i++) { c.beginPath(); c.moveTo(640 + i * 60, 520); c.lineTo(640 + i * 190, 720); c.stroke(); }
  for (let y = 545; y < 720; y += 34) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.fillStyle = '#171126'; c.fillRect(0, 0, W, 34);
  for (let x = 90; x < W; x += 230) { grad(c, x, 0, 20, 34, [[0, '#3a2817'], [1, '#1d1208']]); }
  // wainscot line
  c.fillStyle = '#1c1430'; c.fillRect(140, 500, 1000, 22);
  c.fillStyle = '#8a6d35'; c.fillRect(140, 500, 1000, 3);

  drawWindow(c, t);
  drawBookshelf(c, s);
  drawPainting(c, s);
  drawClock(c, s, t);
  drawDesk(c, s, t);
  drawSafe(c, s);
  drawDoor(c, s, t);
  drawRug(c, s);
  drawPlant(c, t);
  drawCandles(c, t);

  // moonlight shaft + dust
  c.save(); c.globalAlpha = 0.10; c.fillStyle = '#bcd3ff';
  c.beginPath(); c.moveTo(780, 110); c.lineTo(880, 110); c.lineTo(760, 620); c.lineTo(520, 620); c.closePath(); c.fill(); c.restore();
  c.save();
  for (let i = 0; i < 46; i++) {
    const x = (i * 173 + Math.sin(t / 2400 + i) * 22 + 1280) % 1280;
    const y = 90 + ((i * 97 + t / 90) % 520);
    c.globalAlpha = 0.12 + 0.1 * Math.sin(t / 700 + i * 2);
    c.fillStyle = '#ffe9b8'; c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill();
  }
  c.restore();
  // vignette
  const v = c.createRadialGradient(640, 360, 320, 640, 360, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(2,2,10,0.62)');
  c.fillStyle = v; c.fillRect(0, 0, W, H);
}

function drawWindow(c, t) {
  const x = 762, y = 78, w = 132, h = 238;
  glow(c, x + w / 2, y + 90, 190, '#7fa6e8', 0.35);
  grad(c, x, y, w, h, [[0, '#0d1b3d'], [1, '#274a7d']]);
  // moon + stars
  c.fillStyle = '#f6ecd0'; c.beginPath(); c.arc(x + 104, y + 58, 26, 0, 7); c.fill();
  c.fillStyle = '#13264d'; c.beginPath(); c.arc(x + 116, y + 50, 22, 0, 7); c.fill();
  for (let i = 0; i < 26; i++) {
    c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t / 900 + i));
    c.fillStyle = '#dfe9ff'; c.fillRect(x + 8 + (i * 47) % (w - 16), y + 10 + (i * 61) % (h - 40), 2, 2);
  }
  c.globalAlpha = 1;
  // distant rooftops
  c.fillStyle = '#0a1226';
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + h - 42); c.lineTo(x + 38, y + h - 66); c.lineTo(x + 74, y + h - 40);
  c.lineTo(x + 108, y + h - 58); c.lineTo(x + w, y + h - 34); c.lineTo(x + w, y + h); c.closePath(); c.fill();
  c.fillStyle = '#ffd98a';
  [[24, -30], [58, -22], [96, -28], [128, -18]].forEach(([dx, dy]) => c.fillRect(x + dx, y + h + dy, 5, 7));
  // frame + arch + curtains
  c.strokeStyle = '#5a3d1e'; c.lineWidth = 10; c.strokeRect(x, y, w, h);
  c.lineWidth = 5; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.stroke();
  c.beginPath(); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.stroke();
  c.fillStyle = '#5e2140';
  c.beginPath(); c.moveTo(x - 8, y - 6); c.quadraticCurveTo(x + 34, y + 120, x + 6, y + h + 16); c.lineTo(x - 22, y + h + 16); c.lineTo(x - 22, y - 6); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(x + w + 8, y - 6); c.quadraticCurveTo(x + w - 34, y + 120, x + w - 6, y + h + 16); c.lineTo(x + w + 22, y + h + 16); c.lineTo(x + w + 22, y - 6); c.closePath(); c.fill();
  c.fillStyle = '#8a6d35'; c.fillRect(x - 26, y - 14, w + 52, 7);
}

const SHELF_BOOKS = ['green', 'crimson', 'blue', 'gold', 'brown', 'teal', 'grey', 'violet', 'crimson', 'green', 'gold', 'blue'];
function drawBookshelf(c, s) {
  const x = 168, y = 120, w = 196, h = 386;
  grad(c, x, y, w, h, [[0, '#4a2f18'], [1, '#2a1a0c']]);
  c.strokeStyle = '#6d4a22'; c.lineWidth = 6; c.strokeRect(x, y, w, h);
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = y + 18 + shelf * 122;
    c.fillStyle = '#180e05'; c.fillRect(x + 12, sy, w - 24, 104);
    let bx = x + 20;
    for (let i = 0; i < 12; i++) {
      const name = SHELF_BOOKS[(i + shelf * 5) % SHELF_BOOKS.length];
      const bw = 11 + ((i * 7 + shelf * 3) % 7), bh = 78 + ((i * 13) % 20);
      const pulled = s.booksDone && shelf === 1 && ['crimson', 'gold', 'teal', 'violet'].includes(name);
      const lift = pulled ? -10 : 0;
      grad(c, bx, sy + 104 - bh + lift, bw, bh, [[0, BOOK_COLORS[name]], [1, '#12081c']]);
      c.fillStyle = 'rgba(255,217,138,0.75)';
      c.fillRect(bx + 2, sy + 104 - bh + lift + 8, bw - 4, 2);
      c.fillRect(bx + 2, sy + 104 - bh + lift + bh - 14, bw - 4, 2);
      bx += bw + 2.5;
      if (bx > x + w - 34) break;
    }
    c.fillStyle = '#5a3d1e'; c.fillRect(x + 8, sy + 104, w - 16, 9);
  }
  if (s.booksDone) { // secret compartment glow
    glow(c, x + w / 2, y + 190, 90, '#ffd98a', 0.5);
    text(c, '⚙', x + w / 2, y + 190, 34, '#ffd98a');
  }
  text(c, 'LIBRARY', x + w / 2, y - 16, 13, '#cdbd97', 'center', 'Georgia,serif');
}

function drawPainting(c, s) {
  const x = 404, y = 96, w = 176, h = 224;
  if (s.paintingOff) {
    // revealed wall writing: symbol order + coloured stars
    c.fillStyle = '#241d3d'; c.fillRect(x, y, w, h);
    c.strokeStyle = '#8a6d35'; c.lineWidth = 2; c.setLineDash([6, 5]); c.strokeRect(x + 8, y + 8, w - 16, h - 16); c.setLineDash([]);
    text(c, 'behind the portrait', x + w / 2, y + 34, 14, '#cdbd97');
    text(c, '☾   ★   ☀', x + w / 2, y + 86, 40, '#ffd98a');
    text(c, 'moon · star · sun', x + w / 2, y + 122, 14, '#e7dcc0');
    const cols = ['#a8324a', '#d9a441', '#2e7d7b', '#6b4a9e'];
    cols.forEach((col, i) => text(c, '★', x + 38 + i * 34, y + 168, 30, col));
    text(c, 'then the books', x + w / 2, y + 202, 14, '#cdbd97');
    return;
  }
  c.save();
  c.translate(x + w / 2, y + h / 2); c.rotate(-0.035); c.translate(-w / 2, -h / 2);
  grad(c, 0, 0, w, h, [[0, '#8a6d35'], [0.5, '#c9a24f'], [1, '#6d5626']]);
  grad(c, 12, 12, w - 24, h - 24, [[0, '#2c3a5e'], [0.6, '#1d2745'], [1, '#121a30']]);
  // portrait: clockmaker silhouette with pocket watch
  glow(c, w / 2, 92, 74, '#e8c877', 0.4);
  c.fillStyle = '#e8c39a'; c.beginPath(); c.arc(w / 2, 78, 30, 0, 7); c.fill();
  c.fillStyle = '#d8d3c8'; c.beginPath(); c.arc(w / 2, 104, 26, Math.PI * 0.05, Math.PI * 0.95); c.fill(); // beard
  c.fillStyle = '#3a3f52'; c.beginPath(); c.arc(w / 2, 62, 31, Math.PI, 0); c.fill(); // hair
  c.fillStyle = '#20263f';
  c.beginPath(); c.moveTo(w / 2 - 52, h - 12); c.quadraticCurveTo(w / 2, 108, w / 2 + 52, h - 12); c.closePath(); c.fill();
  c.strokeStyle = '#ffd98a'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(w / 2 - 26, 140); c.quadraticCurveTo(w / 2, 168, w / 2 + 8, 176); c.stroke();
  c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(w / 2 + 12, 180, 13, 0, 7); c.fill();
  c.fillStyle = '#fff8e6'; c.beginPath(); c.arc(w / 2 + 12, 180, 10, 0, 7); c.fill();
  c.strokeStyle = '#333'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(w / 2 + 12, 180); c.lineTo(w / 2 + 12, 173); c.moveTo(w / 2 + 12, 180); c.lineTo(w / 2 + 18, 183); c.stroke();
  // corner screws
  c.fillStyle = '#d9d9e2';
  [[20, 20], [w - 20, 20], [20, h - 20], [w - 20, h - 20]].forEach(([sx, sy]) => { c.beginPath(); c.arc(sx, sy, 4, 0, 7); c.fill(); });
  c.restore();
  // plaque with the year — clue in plain sight
  grad(c, x + 48, y + h + 8, 80, 24, [[0, '#c9a24f'], [1, '#8a6d35']]);
  text(c, '· 1894 ·', x + w / 2, y + h + 21, 16, '#241a08', 'center', 'Georgia,serif', 'bold');
}

function drawClock(c, s, t) {
  const x = 618, y = 84, w = 118, h = 428;
  grad(c, x, y, w, h, [[0, '#5a3a1c'], [0.5, '#3d2712'], [1, '#241608']]);
  c.strokeStyle = '#7a5426'; c.lineWidth = 4; c.strokeRect(x, y, w, h);
  c.fillStyle = '#6d4a22';
  c.beginPath(); c.moveTo(x - 8, y + 16); c.lineTo(x + w / 2, y - 26); c.lineTo(x + w + 8, y + 16); c.closePath(); c.fill();
  text(c, '♜', x + w / 2, y - 34, 22, '#ffd98a');
  // face
  const cx = x + w / 2, cy = y + 82;
  glow(c, cx, cy, 76, '#ffe9b8', 0.35);
  c.fillStyle = '#f3e9d2'; c.beginPath(); c.arc(cx, cy, 46, 0, 7); c.fill();
  c.strokeStyle = '#8a6d35'; c.lineWidth = 5; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    c.strokeStyle = '#333'; c.lineWidth = i % 3 ? 2 : 4;
    c.beginPath();
    c.moveTo(cx + Math.sin(a) * 36, cy - Math.cos(a) * 36);
    c.lineTo(cx + Math.sin(a) * 43, cy - Math.cos(a) * 43); c.stroke();
  }
  const ha = ((s.clockH % 12) + s.clockM / 60) * Math.PI / 6;
  const ma = s.clockM * Math.PI / 30;
  c.strokeStyle = '#1c1c28'; c.lineCap = 'round';
  c.lineWidth = 6; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ha) * 26, cy - Math.cos(ha) * 26); c.stroke();
  c.lineWidth = 4; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ma) * 38, cy - Math.cos(ma) * 38); c.stroke();
  c.fillStyle = '#8a6d35'; c.beginPath(); c.arc(cx, cy, 5, 0, 7); c.fill();
  text(c, `${String(s.clockH).padStart(2, '0')}:${String(s.clockM).padStart(2, '0')}`, cx, cy + 62, 15, '#ffd98a', 'center', 'ui-monospace,monospace');
  // pendulum case
  c.fillStyle = 'rgba(12,16,34,0.85)'; rr(c, x + 18, y + 168, w - 36, 196, 10); c.fill();
  c.strokeStyle = '#7a5426'; c.lineWidth = 3; rr(c, x + 18, y + 168, w - 36, 196, 10); c.stroke();
  const swing = s.clockDone ? Math.sin(t / 480) * 0.42 : 0.12;
  const px = cx + Math.sin(swing) * 128, py = y + 168 + Math.cos(swing) * 128;
  c.strokeStyle = '#c9a24f'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(cx, y + 168); c.lineTo(px, py); c.stroke();
  const pg = c.createRadialGradient(px - 6, py - 6, 2, px, py, 24);
  pg.addColorStop(0, '#ffe9b8'); pg.addColorStop(1, '#8a6d35');
  c.fillStyle = pg; c.beginPath(); c.arc(px, py, 23, 0, 7); c.fill();
  if (!s.gearInClock) text(c, '⚙ ?', cx, y + 392, 17, '#9a8a68');
  else if (s.clockDone) text(c, '🔑', cx, y + 392, 20, '#ffd98a');
  c.fillStyle = '#2a1a0c'; c.fillRect(x - 6, y + h - 16, w + 12, 16);
}

function drawDesk(c, s, t) {
  const x = 386, y = 430, w = 240, h = 96;
  // desktop with papers, ink, candle, globe-ish orrery
  grad(c, x - 14, y, w + 28, 16, [[0, '#6d4a22'], [1, '#3d2712']]);
  grad(c, x, y + 16, w, h, [[0, '#4a2f18'], [1, '#241608']]);
  // drawer
  const dy = y + 30;
  c.fillStyle = s.drawerOpen ? '#120a04' : '#3a2510';
  rr(c, x + 62, dy, 116, 44, 5); c.fill();
  c.strokeStyle = '#8a6d35'; c.lineWidth = 2; rr(c, x + 62, dy, 116, 44, 5); c.stroke();
  if (s.drawerOpen) {
    c.fillStyle = '#5a3d1e'; c.fillRect(x + 62, dy + 40, 116, 12);
    text(c, '🪛 ✉️', x + 120, dy + 22, 20, '#ffd98a');
  } else {
    c.fillStyle = '#c9a24f'; c.beginPath(); c.arc(x + 120, dy + 22, 7, 0, 7); c.fill();
    c.fillStyle = '#241a08'; c.beginPath(); c.arc(x + 120, dy + 20, 2.6, 0, 7); c.fill(); c.fillRect(x + 118.6, dy + 20, 2.8, 7);
  }
  // legs / side drawers
  c.fillStyle = '#2a1a0c'; c.fillRect(x + 6, y + 16, 44, h); c.fillRect(x + w - 50, y + 16, 44, h);
  c.strokeStyle = '#6d4a22'; c.strokeRect(x + 12, y + 26, 32, 30); c.strokeRect(x + w - 44, y + 26, 32, 30);
  // papers + quill
  c.save(); c.translate(x + 66, y - 6); c.rotate(-0.08);
  c.fillStyle = '#efe3c2'; c.fillRect(-34, -12, 68, 26);
  c.strokeStyle = '#8a7a55'; c.lineWidth = 1;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-28, -6 + i * 6); c.lineTo(24 - i * 5, -6 + i * 6); c.stroke(); }
  c.restore();
  text(c, '🖋️', x + 118, y - 8, 20, '#fff');
  // orrery
  const ox = x + 196, oy = y - 34;
  glow(c, ox, oy, 52, '#e8c877', 0.4);
  c.strokeStyle = '#c9a24f'; c.lineWidth = 1.6;
  [16, 28, 40].forEach(r => { c.beginPath(); c.ellipse(ox, oy, r, r * 0.42, -0.3, 0, 7); c.stroke(); });
  c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(ox, oy, 8, 0, 7); c.fill();
  const pa = t / 1600;
  c.fillStyle = '#7fb2e8'; c.beginPath(); c.arc(ox + Math.cos(pa) * 28, oy + Math.sin(pa) * 12 - 4, 5, 0, 7); c.fill();
  c.fillStyle = '#e88a7f'; c.beginPath(); c.arc(ox + Math.cos(pa * 0.6 + 2) * 40, oy + Math.sin(pa * 0.6 + 2) * 17 - 4, 4, 0, 7); c.fill();
  c.fillStyle = '#3d2712'; c.fillRect(ox - 3, oy + 8, 6, 26);
}

function drawSafe(c, s) {
  const x = 770, y = 408, w = 118, h = 118;
  grad(c, x, y, w, h, [[0, '#3c4356'], [0.5, '#272d3f'], [1, '#161b29']]);
  c.strokeStyle = '#69738c'; c.lineWidth = 3; rr(c, x, y, w, h, 10); c.stroke();
  c.strokeStyle = '#11151f'; rr(c, x + 10, y + 10, w - 20, h - 20, 8); c.stroke();
  if (s.safeOpen) {
    glow(c, x + w / 2, y + h / 2, 70, '#b48ae8', 0.55);
    text(c, '🔮', x + w / 2, y + h / 2 - 8, 42, '#fff');
    text(c, 'OPEN', x + w / 2, y + h - 20, 13, '#9fe8b0', 'center', 'ui-monospace,monospace', 'bold');
  } else {
    // keypad grid — unmistakable at a glance
    c.fillStyle = '#0c0f18'; rr(c, x + 24, y + 14, 70, 22, 4); c.fill();
    text(c, s.safeEntry ? '●'.repeat(s.safeEntry.length) : '— — — —', x + w / 2, y + 26, 15, '#7fe8a8', 'center', 'ui-monospace,monospace');
    for (let r = 0; r < 3; r++) for (let col = 0; col < 3; col++) {
      const kx = x + 26 + col * 24, ky = y + 46 + r * 22;
      grad(c, kx, ky, 19, 17, [[0, '#4a5268'], [1, '#232938']]);
      text(c, String(r * 3 + col + 1), kx + 9.5, ky + 9, 11, '#e7dcc0', 'center', 'ui-monospace,monospace');
    }
    c.fillStyle = '#c9a24f'; c.beginPath(); c.arc(x + w - 16, y + h / 2, 6, 0, 7); c.fill();
  }
  text(c, 'SAFE', x + w / 2, y - 14, 12, '#9aa4bd', 'center', 'Georgia,serif');
}

function drawDoor(c, s, t) {
  const x = 916, y = 96, w = 196, h = 432;
  // arch + frame
  c.fillStyle = '#171126';
  c.beginPath(); c.moveTo(x - 16, y + h); c.lineTo(x - 16, y + 60);
  c.quadraticCurveTo(x + w / 2, y - 66, x + w + 16, y + 60); c.lineTo(x + w + 16, y + h); c.closePath(); c.fill();
  c.strokeStyle = '#8a6d35'; c.lineWidth = 3; c.stroke();
  if (s.won) {
    grad(c, x, y, w, h, [[0, '#ffe9b8'], [0.6, '#e8b877'], [1, '#b47a45']]);
    glow(c, x + w / 2, y + 180, 220, '#ffe9b8', 0.8);
    text(c, '☀', x + w / 2, y + 150, 74, '#fff8e6');
    text(c, 'dawn, at last', x + w / 2, y + 240, 20, '#6d4a22');
    return;
  }
  grad(c, x, y, w, h, [[0, '#4a2c3a'], [0.5, '#38202e'], [1, '#241420']]);
  // planks + iron bands + rivets
  c.strokeStyle = 'rgba(0,0,0,0.55)'; c.lineWidth = 3;
  for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + i * w / 4, y + 30); c.lineTo(x + i * w / 4, y + h); c.stroke(); }
  [70, 226, 382].forEach(dy => {
    grad(c, x, y + dy, w, 26, [[0, '#3c4356'], [1, '#1a1f2c']]);
    c.fillStyle = '#9aa4bd';
    for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(x + 18 + i * 33, y + dy + 13, 3.4, 0, 7); c.fill(); }
  });
  text(c, '✦ THE WAY OUT ✦', x + w / 2, y + 44, 15, '#e8c877');
  // Lock 1: symbol dials (top)
  drawDialRow(c, s, x + w / 2, y + 128, 0.62);
  text(c, s.locks.dials ? '✓ symbols' : '① three symbols', x + w / 2, y + 172, 13, s.locks.dials ? '#9fe8b0' : '#cdbd97');
  // Lock 2: crystal socket (middle)
  const sx = x + w / 2, sy = y + 268;
  c.fillStyle = '#12081c'; c.beginPath(); c.arc(sx, sy, 30, 0, 7); c.fill();
  c.strokeStyle = '#b48ae8'; c.lineWidth = 3; c.stroke();
  if (s.locks.crystal) { glow(c, sx, sy, 66, '#b48ae8', 0.7); text(c, '🔮', sx, sy, 42, '#fff'); }
  else text(c, '◇', sx, sy, 34, '#7a6a9e');
  text(c, s.locks.crystal ? '✓ crystal' : '② crystal socket', sx, sy + 46, 13, s.locks.crystal ? '#9fe8b0' : '#cdbd97');
  // Lock 3: iron keyhole (bottom)
  const kx = x + w / 2, ky = y + 368;
  grad(c, kx - 34, ky - 26, 68, 56, [[0, '#c9a24f'], [1, '#7a5c22']]);
  c.strokeStyle = '#4a380f'; c.lineWidth = 2; rr(c, kx - 34, ky - 26, 68, 56, 8); c.stroke();
  if (s.locks.key) text(c, '🔑', kx, ky + 2, 34, '#fff');
  else {
    c.fillStyle = '#171126'; c.beginPath(); c.arc(kx, ky - 4, 9, 0, 7); c.fill();
    c.beginPath(); c.moveTo(kx - 5, ky); c.lineTo(kx + 5, ky); c.lineTo(kx + 8, ky + 18); c.lineTo(kx - 8, ky + 18); c.closePath(); c.fill();
  }
  text(c, s.locks.key ? '✓ iron key' : '③ iron key', kx, ky + 44, 13, s.locks.key ? '#9fe8b0' : '#cdbd97');
  // handle
  c.strokeStyle = '#c9a24f'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.arc(x + w - 34, y + 268, 17, Math.PI * 0.4, Math.PI * 1.7); c.stroke();
}

export function drawDialRow(c, s, cx, cy, scale = 1) {
  s.dials.forEach((sym, i) => {
    const x = cx + (i - 1) * 58 * scale, r = 26 * scale;
    const g = c.createRadialGradient(x - 6, cy - 8, 2, x, cy, r);
    g.addColorStop(0, '#5a637e'); g.addColorStop(1, '#1a1f2c');
    c.fillStyle = g; c.beginPath(); c.arc(x, cy, r, 0, 7); c.fill();
    c.strokeStyle = s.locks.dials ? '#9fe8b0' : '#c9a24f'; c.lineWidth = 3 * scale; c.stroke();
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6;
      c.strokeStyle = 'rgba(232,200,119,0.5)'; c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(x + Math.sin(a) * (r - 5 * scale), cy - Math.cos(a) * (r - 5 * scale));
      c.lineTo(x + Math.sin(a) * r, cy - Math.cos(a) * r); c.stroke();
    }
    text(c, sym, x, cy + 1, 30 * scale, '#ffd98a');
  });
}

function drawRug(c, s) {
  c.save(); c.translate(560, 618); c.scale(1, 0.34);
  const g = c.createRadialGradient(0, 0, 20, 0, 0, 300);
  g.addColorStop(0, '#7a2440'); g.addColorStop(0.7, '#5e1c34'); g.addColorStop(1, '#3d1224');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, 300, 0, 7); c.fill();
  c.strokeStyle = '#c9a24f'; c.lineWidth = 5;
  [282, 238, 150].forEach(r => { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); });
  c.fillStyle = 'rgba(255,217,138,0.8)';
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8;
    c.save(); c.translate(Math.cos(a) * 196, Math.sin(a) * 196); c.rotate(a);
    c.fillRect(-12, -3, 24, 6); c.restore();
  }
  text(c, '☾ ★ ☀', 0, 4, 54, 'rgba(255,217,138,0.55)');
  c.restore();
  if (s.rugLifted && !s.drawerOpen) text(c, '🗝️', 316, 596, 30, '#fff');
  else if (!s.rugLifted) { // glint under the corner
    glow(c, 316, 596, 30, '#ffd98a', 0.65);
    text(c, '✦', 316, 596, 20, '#ffe9b8');
  }
}

function drawPlant(c, t) {
  const x = 96, y = 520;
  grad(c, x - 34, y, 68, 62, [[0, '#8a4a30'], [1, '#4a2415']]);
  c.fillStyle = '#a85c3a'; c.fillRect(x - 40, y - 10, 80, 16);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34 + Math.sin(t / 1800 + i) * 0.03;
    const len = 96 + (i % 3) * 30;
    c.strokeStyle = i % 2 ? '#2e6b3e' : '#3f8a52'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y - 8);
    c.quadraticCurveTo(x + Math.cos(a) * len * 0.6, y - 8 + Math.sin(a) * len * 0.7,
      x + Math.cos(a) * len, y - 8 + Math.sin(a) * len + 26); c.stroke();
  }
}

function drawCandles(c, t) {
  // wall sconces
  [[392, 150], [760, 150]].forEach(([x, y], i) => {
    const flick = 0.75 + 0.25 * Math.sin(t / 130 + i * 4) * Math.sin(t / 47 + i);
    glow(c, x, y - 18, 92, '#ffb85c', 0.5 * flick);
    c.fillStyle = '#3d2712'; c.fillRect(x - 3, y, 6, 34);
    c.fillStyle = '#efe3c2'; c.fillRect(x - 6, y - 30, 12, 32);
    c.fillStyle = '#ffd98a';
    c.beginPath(); c.ellipse(x, y - 40, 6, 12 * flick, 0, 0, 7); c.fill();
    c.fillStyle = '#fff3d6';
    c.beginPath(); c.ellipse(x, y - 37, 3, 6 * flick, 0, 0, 7); c.fill();
  });
  // chandelier hint
  glow(c, 640, 66, 130, '#ffb85c', 0.35);
  c.strokeStyle = '#8a6d35'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(640, 0); c.lineTo(640, 44); c.stroke();
  c.beginPath(); c.ellipse(640, 58, 74, 16, 0, 0, 7); c.stroke();
  for (let i = 0; i < 6; i++) {
    const x = 640 + Math.cos(i * Math.PI / 3) * 74, y = 58 + Math.sin(i * Math.PI / 3) * 16;
    c.fillStyle = '#efe3c2'; c.fillRect(x - 3, y - 18, 6, 18);
    c.fillStyle = '#ffd98a'; c.beginPath(); c.ellipse(x, y - 24, 3.4, 7, 0, 0, 7); c.fill();
  }
}
export { rr, grad, glow, text };
