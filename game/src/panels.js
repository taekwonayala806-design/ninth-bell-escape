// Zoom panels: the keypad, the clock hands, the book spines, the symbol dials.
// Each panel is a big, readable close-up — and each returns its click targets.
import { rr, grad, glow, text, drawDialRow } from './room.js';
import { BOOK_COLORS, SAFE_CODE } from './puzzles.js';

export function drawPanel(c, s, t) {
  if (!s.panel) return [];
  c.fillStyle = 'rgba(4,4,14,0.72)'; c.fillRect(0, 0, 1280, 720);
  const x = 340, y = 92, w = 600, h = 500;
  grad(c, x, y, w, h, [[0, '#232946'], [1, '#141830']]);
  c.strokeStyle = '#c9a24f'; c.lineWidth = 3; rr(c, x, y, w, h, 18); c.stroke();
  c.strokeStyle = 'rgba(201,162,79,0.35)'; c.lineWidth = 1; rr(c, x + 10, y + 10, w - 20, h - 20, 14); c.stroke();
  const targets = [{ id: 'close', x: x + w - 58, y: y + 14, w: 44, h: 44 }];
  text(c, '✕', x + w - 36, y + 37, 24, '#e8c877');
  const titles = {
    safe: 'THE SAFE — four digits', clock: 'THE STOPPED CLOCK',
    books: 'THE BOOKSHELF — pull in order', dials: 'DOOR LOCK ① — three symbols',
    painting: 'THE PORTRAIT — est. 1894', drawer: 'THE DESK DRAWER',
  };
  text(c, titles[s.panel] || '', 640, y + 44, 25, '#ffd98a');
  if (s.panel === 'safe') targets.push(...safePanel(c, s, x, y, w));
  if (s.panel === 'clock') targets.push(...clockPanel(c, s, x, y, w, t));
  if (s.panel === 'books') targets.push(...booksPanel(c, s, x, y, w));
  if (s.panel === 'dials') targets.push(...dialsPanel(c, s, x, y, w));
  if (s.panel === 'painting') targets.push(...paintingPanel(c, s, x, y, w));
  if (s.panel === 'drawer') targets.push(...drawerPanel(c, s, x, y, w));
  return targets;
}

function button(c, x, y, w, h, label, accent = false) {
  grad(c, x, y, w, h, accent ? [[0, '#a8843f'], [1, '#7a5c22']] : [[0, '#2a3358'], [1, '#1a2038']]);
  c.strokeStyle = accent ? '#ffd98a' : '#8a6d35'; c.lineWidth = 2; rr(c, x, y, w, h, 10); c.stroke();
  text(c, label, x + w / 2, y + h / 2 + 1, 19, '#fff3d6');
  return { x, y, w, h };
}

function safePanel(c, s, x, y, w) {
  const targets = [];
  glow(c, 640, y + 250, 240, '#7fe8a8', 0.18);
  c.fillStyle = '#0c0f18'; rr(c, 500, y + 84, 280, 62, 10); c.fill();
  c.strokeStyle = '#3f8a52'; c.lineWidth = 2; rr(c, 500, y + 84, 280, 62, 10); c.stroke();
  const shown = s.safeOpen ? SAFE_CODE + ' ✓' : (s.safeEntry.padEnd(4, '·').split('').join(' '));
  text(c, shown, 640, y + 116, 42, '#7fe8a8', 'center', 'ui-monospace,monospace', 'bold');
  text(c, s.safeOpen ? 'The crystal handle was inside.' : 'A year the room keeps showing you…', 640, y + 172, 17, '#cdbd97');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '⏎'];
  keys.forEach((k, i) => {
    const kx = 512 + (i % 3) * 92, ky = y + 200 + Math.floor(i / 3) * 72;
    const b = button(c, kx, ky, 76, 58, k, k === '⏎');
    targets.push({ id: 'key:' + k, ...b });
  });
  return targets;
}

function clockPanel(c, s, x, y, w, t) {
  const targets = [];
  const cx = 520, cy = y + 268;
  glow(c, cx, cy, 190, '#ffe9b8', 0.3);
  c.fillStyle = '#f3e9d2'; c.beginPath(); c.arc(cx, cy, 138, 0, 7); c.fill();
  c.strokeStyle = '#8a6d35'; c.lineWidth = 10; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    text(c, String(i === 0 ? 12 : i), cx + Math.sin(a) * 108, cy - Math.cos(a) * 108, 26, '#333', 'center', 'Georgia,serif', 'bold');
  }
  const ha = ((s.clockH % 12) + s.clockM / 60) * Math.PI / 6, ma = s.clockM * Math.PI / 30;
  c.strokeStyle = '#1c1c28'; c.lineCap = 'round';
  c.lineWidth = 13; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ha) * 74, cy - Math.cos(ha) * 74); c.stroke();
  c.lineWidth = 8; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ma) * 112, cy - Math.cos(ma) * 112); c.stroke();
  c.fillStyle = '#8a6d35'; c.beginPath(); c.arc(cx, cy, 12, 0, 7); c.fill();
  text(c, `${String(s.clockH).padStart(2, '0')}:${String(s.clockM).padStart(2, '0')}`, 790, y + 150, 54, '#ffd98a', 'center', 'ui-monospace,monospace', 'bold');
  const rows = [['h+', 'Hour +'], ['h-', 'Hour −'], ['m+', 'Minute +'], ['m-', 'Minute −']];
  rows.forEach(([id, label], i) => {
    const b = button(c, 700, y + 196 + i * 62, 180, 50, label);
    targets.push({ id: 'clock:' + id, ...b });
  });
  const note = s.clockDone ? 'It chimes — a compartment springs open. 🔑'
    : !s.gearInClock ? 'A gear is missing. The hands turn, nothing answers.'
    : 'The note: “the ninth bell remembers 7:42”.';
  text(c, note, 640, y + 462, 18, '#e7dcc0');
  return targets;
}

function booksPanel(c, s, x, y, w) {
  const targets = [];
  const shelf = ['green', 'crimson', 'blue', 'gold', 'brown', 'teal', 'grey', 'violet'];
  text(c, s.booksDone ? 'A compartment clicks open behind the books. ⚙️'
    : `Pulled ${s.bookProgress} of 4 — follow the coloured stars.`, 640, y + 92, 18, '#e7dcc0');
  let bx = x + 66;
  shelf.forEach((name, i) => {
    const bw = 52, bh = 250 + (i % 3) * 22, by = y + 400 - bh;
    const pulled = s.booksDone && ['crimson', 'gold', 'teal', 'violet'].includes(name);
    grad(c, bx, by - (pulled ? 26 : 0), bw, bh, [[0, BOOK_COLORS[name]], [1, '#12081c']]);
    c.strokeStyle = 'rgba(255,217,138,0.6)'; c.lineWidth = 1.5;
    c.strokeRect(bx + 6, by - (pulled ? 26 : 0) + 14, bw - 12, bh - 28);
    c.save(); c.translate(bx + bw / 2, by + bh / 2 - (pulled ? 26 : 0)); c.rotate(-Math.PI / 2);
    text(c, name.toUpperCase(), 0, 0, 16, '#ffe9b8'); c.restore();
    text(c, '★', bx + bw / 2, by - (pulled ? 26 : 0) + 30, 20, '#ffd98a');
    targets.push({ id: 'book:' + name, x: bx, y: by - 30, w: bw, h: bh + 30 });
    bx += bw + 8;
  });
  c.fillStyle = '#5a3d1e'; c.fillRect(x + 44, y + 400, w - 88, 16);
  const cols = ['#a8324a', '#d9a441', '#2e7d7b', '#6b4a9e'];
  cols.forEach((col, i) => text(c, '★', 640 - 66 + i * 44, y + 452, 34, i < s.bookProgress || s.booksDone ? col : 'rgba(160,150,130,0.35)'));
  return targets;
}

function dialsPanel(c, s, x, y, w) {
  const targets = [];
  text(c, s.locks.dials ? '✓ The dials settle with a deep clunk.' : 'Click a dial to turn it. What order did the wall show?', 640, y + 104, 18, '#e7dcc0');
  glow(c, 640, y + 250, 260, '#ffd98a', 0.22);
  drawDialRow(c, s, 640, y + 250, 2.1);
  s.dials.forEach((_, i) => {
    targets.push({ id: 'dial:' + i, x: 640 + (i - 1) * 122 - 56, y: y + 250 - 56, w: 112, h: 112 });
    text(c, '↻', 640 + (i - 1) * 122, y + 340, 26, '#cdbd97');
  });
  text(c, '☾   ★   ☀', 640, y + 424, 30, 'rgba(255,217,138,0.4)');
  return targets;
}

function paintingPanel(c, s, x, y, w) {
  const targets = [];
  if (s.paintingOff) {
    text(c, '☾   ★   ☀', 640, y + 190, 84, '#ffd98a');
    text(c, 'moon · star · sun', 640, y + 262, 24, '#e7dcc0');
    ['#a8324a', '#d9a441', '#2e7d7b', '#6b4a9e'].forEach((col, i) =>
      text(c, '★', 640 - 90 + i * 60, y + 348, 52, col));
    text(c, 'crimson, gold, teal, violet — then the books', 640, y + 412, 19, '#cdbd97');
  } else {
    glow(c, 640, y + 230, 200, '#e8c877', 0.3);
    text(c, '🖼️', 640, y + 210, 130, '#fff');
    text(c, 'The portrait hangs crooked. Four loose screws.', 640, y + 330, 20, '#e7dcc0');
    text(c, 'Plaque: · 1894 ·', 640, y + 372, 22, '#ffd98a');
    const b = button(c, 520, y + 404, 240, 54, '🪛 Unscrew it', true);
    targets.push({ id: 'unscrew', ...b });
  }
  return targets;
}

function drawerPanel(c, s, x, y, w) {
  const targets = [];
  if (s.drawerOpen) {
    text(c, '🪛', 540, y + 220, 90, '#fff');
    text(c, '✉️', 740, y + 220, 90, '#fff');
    text(c, 'A screwdriver, and a note:', 640, y + 320, 20, '#e7dcc0');
    c.fillStyle = '#efe3c2'; rr(c, 440, y + 348, 400, 74, 6); c.fill();
    text(c, '“the ninth bell remembers 7:42”', 640, y + 386, 24, '#4a380f');
  } else {
    text(c, '🗄️', 640, y + 220, 120, '#fff');
    text(c, 'Locked. A small brass keyhole.', 640, y + 330, 20, '#e7dcc0');
    const b = button(c, 520, y + 368, 240, 54, '🗝️ Use brass key', true);
    targets.push({ id: 'unlockDrawer', ...b });
  }
  return targets;
}
