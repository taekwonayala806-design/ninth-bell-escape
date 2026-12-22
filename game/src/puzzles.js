// The puzzle chain. Every clue is visible in the room before it is needed:
// rug -> brass key -> drawer (screwdriver + note "7:42")
// painting plaque "1894" -> safe keypad -> crystal handle
// painting back (screwdriver) -> symbol order + book colours
// books in colour order -> brass gear -> clock, set 7:42 -> iron key
// door: iron key + symbol dials + crystal handle = escape
export const ITEMS = {
  brassKey: { icon: '🗝️', name: 'Brass key' },
  screwdriver: { icon: '🪛', name: 'Screwdriver' },
  gear: { icon: '⚙️', name: 'Brass gear' },
  ironKey: { icon: '🔑', name: 'Iron key' },
  crystal: { icon: '🔮', name: 'Crystal handle' },
  note: { icon: '✉️', name: 'Note · 7:42' },
};
export const BOOK_ORDER = ['crimson', 'gold', 'teal', 'violet'];
export const BOOK_COLORS = {
  crimson: '#a8324a', gold: '#d9a441', teal: '#2e7d7b', violet: '#6b4a9e',
  green: '#3f7a4a', blue: '#35507a', brown: '#7a5230', grey: '#5c5c66',
};
export const SAFE_CODE = '1894';
export const CLOCK_TIME = { h: 7, m: 42 };
export const SYMBOLS = ['☾', '★', '☀', '♞', '⚜', '♜'];
export const DIAL_ANSWER = ['☾', '★', '☀']; // moon, star, sun — painted behind the portrait

export function freshState() {
  return {
    started: false, won: false, startAt: 0, elapsed: 0, clicks: 0, hints: 0,
    inventory: [], selected: null, panel: null, // panel: painting|books|clock|safe|dials|drawer
    rugLifted: false, drawerOpen: false, paintingOff: false,
    bookProgress: 0, booksDone: false,
    gearInClock: false, clockH: 11, clockM: 58, clockDone: false,
    safeEntry: '', safeOpen: false,
    dials: ['♞', '⚜', '♜'],
    locks: { key: false, dials: false, crystal: false },
    message: 'The door has three locks. The room is keeping its secrets in plain sight.',
    lastActionAt: Date.now(),
  };
}

export function nextHint(s) {
  if (!s.inventory.includes('brassKey') && !s.drawerOpen) return 'Something glints under the edge of the rug.';
  if (!s.drawerOpen) return 'The brass key looks desk-drawer sized.';
  if (!s.paintingOff) return 'The portrait hangs crooked, and its screws look loose. The plaque reads 1894.';
  if (!s.booksDone) return 'Behind the portrait: four coloured stars. The bookshelf wears the same colours.';
  if (!s.gearInClock) return 'A brass gear belongs inside a clock that has stopped.';
  if (!s.clockDone) return 'The note says the ninth bell remembers 7:42. Set the clock hands.';
  if (!s.safeOpen) return 'A keypad wants four digits. A year, perhaps — the portrait plaque?';
  if (!s.locks.key) return 'The iron key fits the door\'s lowest lock.';
  if (!s.locks.dials) return 'Moon, star, sun — the order painted behind the portrait.';
  if (!s.locks.crystal) return 'The crystal handle slots into the door\'s empty socket.';
  return 'Turn the handle. Walk out.';
}
