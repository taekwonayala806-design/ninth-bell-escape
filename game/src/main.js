// The Ninth Bell — game loop, hotspots, inventory and the escape itself.
import { drawRoom } from './room.js';
import { drawPanel } from './panels.js';
import { ITEMS, BOOK_ORDER, SAFE_CODE, CLOCK_TIME, SYMBOLS, DIAL_ANSWER, freshState, nextHint } from './puzzles.js';
import { sfx, toggleSound } from './audio.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');
const msgEl = document.getElementById('message');
const invEl = document.getElementById('inventory');
const clockEl = document.getElementById('clock');
const locksEl = document.getElementById('locks');
let s = freshState();
let panelTargets = [];
let toastUntil = 0;

function say(text) { s.message = text; msgEl.textContent = text; s.lastActionAt = Date.now(); }
function give(item, text) {
  if (!s.inventory.includes(item)) s.inventory.push(item);
  sfx.pickup(); say(text); renderInventory();
}
function renderInventory() {
  invEl.innerHTML = '';
  const slots = [...s.inventory];
  while (slots.length < 6) slots.push(null);
  slots.slice(0, 6).forEach(item => {
    const d = document.createElement('div');
    d.className = 'slot' + (item ? '' : ' empty') + (s.selected === item && item ? ' selected' : '');
    d.innerHTML = item ? `${ITEMS[item].icon}<small>${ITEMS[item].name}</small>` : '·<small>empty</small>';
    if (item) d.onclick = () => {
      s.selected = s.selected === item ? null : item; sfx.click(); renderInventory();
      say(s.selected ? `${ITEMS[item].name} in hand. Click where to use it.` : 'Put away.');
    };
    invEl.appendChild(d);
  });
  const n = [s.locks.dials, s.locks.crystal, s.locks.key].filter(Boolean).length;
  locksEl.textContent = '🔓 '.repeat(n) + '🔒 '.repeat(3 - n);
}

// Room hotspots: [id, x, y, w, h]
const HOTSPOTS = [
  ['books', 168, 104, 196, 402],
  ['painting', 404, 96, 176, 252],
  ['clock', 610, 52, 134, 464],
  ['desk', 372, 380, 268, 150],
  ['safe', 770, 394, 118, 132],
  ['door', 916, 60, 196, 468],
  ['rug', 262, 556, 560, 120],
  ['window', 740, 64, 176, 262],
  ['plant', 40, 380, 130, 200],
];

function openPanel(name) { s.panel = name; sfx.click(); }
function closePanel() { s.panel = null; }

function checkClock() {
  if (s.gearInClock && !s.clockDone && s.clockH === CLOCK_TIME.h && s.clockM === CLOCK_TIME.m) {
    s.clockDone = true; sfx.chime();
    give('ironKey', 'The clock chimes the ninth bell — a compartment opens. Iron key taken!');
  }
}
function checkDials() {
  if (!s.locks.dials && s.dials.join() === DIAL_ANSWER.join()) {
    s.locks.dials = true; sfx.unlock(); renderInventory();
    say('Moon, star, sun. Lock ① opens with a deep clunk.');
  }
}
function maybeWin() {
  if (s.locks.key && s.locks.dials && s.locks.crystal && !s.won) {
    s.won = true; s.elapsed = (Date.now() - s.startAt) / 1000; sfx.bell(); sfx.creak();
    closePanel();
    const mins = Math.floor(s.elapsed / 60), secs = Math.floor(s.elapsed % 60);
    const grade = s.hints === 0 && s.elapsed < 300 ? 'S · Master of the Ninth Bell'
      : s.elapsed < 600 ? 'A · Sharp-eyed' : 'B · Out, and that is what matters';
    document.getElementById('winStats').textContent =
      `Escaped in ${mins}:${String(secs).padStart(2, '0')} · ${s.clicks} clicks · ${s.hints} hints · Grade ${grade}`;
    setTimeout(() => { document.getElementById('winCard').hidden = false; }, 900);
    say('Three locks open. Dawn is waiting.');
  }
}

function roomClick(id) {
  s.clicks++;
  if (id === 'rug') {
    if (!s.rugLifted) { s.rugLifted = true; give('brassKey', 'Under the rug corner: a small brass key. Classic. Effective.'); }
    else say('☾ ★ ☀ woven into the rug. The room repeats itself, for those who look.');
  } else if (id === 'desk') openPanel('drawer');
  else if (id === 'painting') openPanel('painting');
  else if (id === 'books') openPanel('books');
  else if (id === 'safe') openPanel('safe');
  else if (id === 'clock') {
    if (s.selected === 'gear' && !s.gearInClock) {
      s.gearInClock = true; s.selected = null; sfx.unlock(); renderInventory();
      say('The gear seats with a satisfying click. Now — what time?');
      checkClock();
    } else openPanel('clock');
  } else if (id === 'window') say('Moon over the rooftops. The first symbol, perhaps.');
  else if (id === 'plant') say('A fern, thriving on neglect. Nothing hidden in the soil. You checked.');
  else if (id === 'door') doorClick();
}

function doorClick() {
  if (s.selected === 'ironKey' && !s.locks.key) {
    s.locks.key = true; s.selected = null; sfx.unlock(); renderInventory();
    say('The iron key turns. Lock ③ opens.'); maybeWin(); return;
  }
  if (s.selected === 'crystal' && !s.locks.crystal) {
    s.locks.crystal = true; s.selected = null; sfx.unlock(); renderInventory();
    say('The crystal handle slots home and glows. Lock ② opens.'); maybeWin(); return;
  }
  if (s.locks.key && s.locks.dials && s.locks.crystal) { maybeWin(); return; }
  openPanel('dials');
}

function panelClick(id) {
  s.clicks++;
  if (id === 'close') { closePanel(); sfx.click(); return; }
  if (id === 'unlockDrawer') {
    if (s.inventory.includes('brassKey')) {
      s.drawerOpen = true; sfx.unlock();
      give('screwdriver', 'Drawer open: a screwdriver…');
      setTimeout(() => give('note', '…and a note: “the ninth bell remembers 7:42”.'), 350);
    } else { sfx.denied(); say('Locked. You need a small brass key first.'); }
    return;
  }
  if (id === 'unscrew') {
    if (s.inventory.includes('screwdriver')) {
      s.paintingOff = true; sfx.creak();
      say('Behind the portrait, chalked on the wall: ☾ ★ ☀ and four coloured stars.');
    } else { sfx.denied(); say('Four screws. You need a tool.'); }
    return;
  }
  if (id.startsWith('book:')) {
    const name = id.slice(5); sfx.book();
    if (s.booksDone) { say('The compartment is empty now. The gear is yours.'); return; }
    if (!s.paintingOff) { say('Hundreds of books. Pulling at random could take all night.'); return; }
    if (name === BOOK_ORDER[s.bookProgress]) {
      s.bookProgress++;
      if (s.bookProgress === 4) {
        s.booksDone = true; sfx.unlock();
        give('gear', 'Crimson, gold, teal, violet — a compartment opens. Brass gear taken!');
      } else say(`${name}… it stays pulled. ${s.bookProgress} of 4.`);
    } else {
      s.bookProgress = 0; sfx.denied();
      say('Wrong book — the others slide back. Crimson first.');
    }
    return;
  }
  if (id.startsWith('key:')) {
    const k = id.slice(4); sfx.dial();
    if (s.safeOpen) return;
    if (k === '⌫') s.safeEntry = s.safeEntry.slice(0, -1);
    else if (k === '⏎') {
      if (s.safeEntry === SAFE_CODE) {
        s.safeOpen = true; sfx.safe();
        give('crystal', '1894. The safe sighs open: a crystal door handle!');
      } else { sfx.denied(); say('Buzz. Wrong year. The room showed you one…'); s.safeEntry = ''; }
    } else if (s.safeEntry.length < 4) s.safeEntry += k;
    return;
  }
  if (id.startsWith('clock:')) {
    const what = id.slice(6); sfx.dial();
    if (what === 'h+') s.clockH = s.clockH % 12 + 1;
    if (what === 'h-') s.clockH = (s.clockH + 10) % 12 + 1;
    if (what === 'm+') s.clockM = (s.clockM + 1) % 60;
    if (what === 'm-') s.clockM = (s.clockM + 59) % 60;
    checkClock();
    return;
  }
  if (id.startsWith('dial:')) {
    const i = Number(id.slice(5)); sfx.dial();
    const cur = SYMBOLS.indexOf(s.dials[i]);
    s.dials[i] = SYMBOLS[(cur + 1) % SYMBOLS.length];
    checkDials();
  }
}

canvas.addEventListener('click', e => {
  if (!s.started || s.won) return;
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * 1280 / r.width;
  const y = (e.clientY - r.top) * 720 / r.height;
  if (s.panel) {
    const hit = panelTargets.find(t => x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h);
    if (hit) panelClick(hit.id);
    else closePanel();
    return;
  }
  const hit = HOTSPOTS.find(([, hx, hy, hw, hh]) => x >= hx && x <= hx + hw && y >= hy && y <= hy + hh);
  if (hit) roomClick(hit[0]);
  else { s.clicks++; sfx.click(); }
});
canvas.addEventListener('mousemove', e => {
  if (!s.started) return;
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * 1280 / r.width;
  const y = (e.clientY - r.top) * 720 / r.height;
  const over = s.panel
    ? panelTargets.some(t => x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h)
    : HOTSPOTS.some(([, hx, hy, hw, hh]) => x >= hx && x <= hx + hw && y >= hy && y <= hy + hh);
  canvas.style.cursor = over ? 'pointer' : 'default';
});

function hint() {
  if (!s.started || s.won) return;
  s.hints++; sfx.click(); say('💡 ' + nextHint(s));
}
document.getElementById('hintBtn').onclick = hint;
document.getElementById('soundBtn').onclick = e => {
  e.target.textContent = toggleSound() ? 'Sound on' : 'Sound off';
};
function reset() {
  s = freshState(); s.started = true; s.startAt = Date.now();
  document.getElementById('winCard').hidden = true;
  document.getElementById('titleCard').style.display = 'none';
  say(s.message); renderInventory();
}
document.getElementById('resetBtn').onclick = reset;
document.getElementById('againBtn').onclick = reset;
document.getElementById('startBtn').onclick = () => { sfx.bell(); reset(); };
window.addEventListener('keydown', e => {
  if (e.key === 'h' || e.key === 'H') hint();
  if (e.key === 'Escape') closePanel();
});

// Screenshot / QA states: #room (mid-game), #keypad, #dials, #books, #win, #title
function applyShotState() {
  const h = location.hash;
  if (!h || h === '#title') return;
  s.started = true; s.startAt = Date.now() - 147000;
  document.getElementById('titleCard').style.display = 'none';
  s.rugLifted = true; s.drawerOpen = true; s.paintingOff = true;
  s.inventory = ['brassKey', 'screwdriver', 'note', 'gear'];
  if (h === '#room') {
    s.bookProgress = 2;
    say('Behind the portrait: ☾ ★ ☀ — and four coloured stars. The bookshelf is next.');
  } else if (h === '#keypad') {
    s.safeEntry = '189'; s.panel = 'safe';
    say('Four digits. A year the room keeps showing you…');
  } else if (h === '#dials') {
    s.dials = ['☾', '★', '♞']; s.panel = 'dials';
    say('Moon, star… and the third symbol?');
  } else if (h === '#books') {
    s.bookProgress = 2; s.panel = 'books';
    say('Crimson, gold… teal next, then violet.');
  } else if (h === '#win') {
    s.inventory = ['brassKey', 'screwdriver', 'note', 'ironKey', 'crystal'];
    s.locks = { key: true, dials: true, crystal: true };
    s.dials = [...DIAL_ANSWER]; s.won = true; s.safeOpen = true; s.clockDone = true; s.booksDone = true;
    s.clockH = 7; s.clockM = 42;
    document.getElementById('winStats').textContent = 'Escaped in 2:27 · 31 clicks · 0 hints · Grade S · Master of the Ninth Bell';
    document.getElementById('winCard').hidden = false;
    say('Three locks open. Dawn is waiting.');
  }
  renderInventory();
}
applyShotState();
renderInventory();
say(s.message);

function frame(t) {
  drawRoom(ctx, s, t);
  panelTargets = drawPanel(ctx, s, t);
  if (s.started && !s.won) {
    const el = Math.floor((Date.now() - s.startAt) / 1000);
    clockEl.textContent = `${String(Math.floor(el / 60)).padStart(2, '0')}:${String(el % 60).padStart(2, '0')}`;
    // a gentle nudge only once the room has stalled
    if (Date.now() - s.lastActionAt > 75000 && Date.now() > toastUntil) {
      toastUntil = Date.now() + 75000;
      say('Stuck? Press H — the room will whisper.');
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
