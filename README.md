# The Ninth Bell — an escape room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/taekwonayala806-design/ninth-bell-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/taekwonayala806-design/ninth-bell-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

Built for make.fun's [Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600) bounty.

An original, fully offline point-and-click escape room for desktop Chrome.
One room in a single frame, no build step, no network requests, no external
assets — every pixel is canvas-drawn and every sound is synthesized with WebAudio.

![The study: three locks on the door, a keypad safe, coloured books, a stopped clock](screenshots/01-room.jpg)
![The safe keypad](screenshots/02-keypad.jpg)

## The room

The clockmaker locked his study at the ninth bell and vanished. Three locks
hold the door — **① three symbol dials, ② a crystal handle socket, ③ an iron
keyhole** — and everything you need is already in the room, hidden in plain sight:

- a glint under the **rug** corner, a locked **desk drawer**, a note that
  remembers **7:42**;
- a crooked **portrait** (plaque: *1894*) with loose screws — behind it,
  chalked symbols **☾ ★ ☀** and four coloured stars;
- a **bookshelf** wearing those colours, a stopped **grandfather clock**
  missing its gear, and a **keypad safe** that wants a year.

Clues chain in an order you can work out: rug → drawer → portrait → books →
clock → safe → door. The final lock rewards understanding, not brute force.

- **Click** to examine, click an inventory item then where to use it,
  **H** for a hint (the room also whispers if you stall), **Esc** closes a panel.
- Live HUD: escape timer, lock pips, six-slot inventory with named items.
- Zoom panels for the keypad, clock hands, book spines and symbol dials —
  every mechanism answers at once, with synthesized clicks, chimes and bells.
- A complete loop: title → search → three locks → dawn, with a graded debrief
  (time, clicks, hints, S/A/B grade) and instant restart.

The scene is hand-drawn canvas: damask wallpaper, moonlight shaft and drifting
dust, candle sconces and a chandelier, an animated orrery on the desk, a
swinging pendulum once the clock lives again.

## How to play

Open `game/index.html` in desktop Chrome (double-click works — fully offline),
or serve the folder with any static server.

Reproducible demo states for screenshots and QA (append to the URL):
`#title`, `#room` (mid-game, inventory in hand), `#keypad`, `#dials`,
`#books`, `#win`.

## Structure

- `game/index.html` + `game/style.css` — page shell, HUD, inventory, cards
- `game/src/main.js` — game loop, hotspots, inventory, the escape
- `game/src/room.js` — canvas rendering of the study, one frame
- `game/src/panels.js` — zoom panels: keypad, clock, books, dials
- `game/src/puzzles.js` — the clue chain, items, hints
- `game/src/audio.js` — synthesized WebAudio sounds, no audio files
- `main.ts` + `vendor/makefun-game.ts` — make.fun hand-in (dossier builder)
- `screenshots/` — real renders of the game, cover first

MIT licensed.
