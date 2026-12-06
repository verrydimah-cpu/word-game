# Lava Letters — a word-chain volcano game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/verrydimah-cpu/word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/verrydimah-cpu/word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Play this entry on make.fun: https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

A small, complete, original word game for desktop Chrome. No install,
no network: serve `game/` with any static server and open `index.html`
(for local play, `node serve.ts` then visit http://localhost:8080).

## How to play

A seed word sits on the volcano. Every next word must **start with the
last letter** of the word before it, forming one long chain:
VOLCANO → ORANGE → EMBER → RIVER…

Two hazards roll fresh every turn:

- 🔥 **Lava Letter** — no word may contain it. Touch it and the word
  burns: −4 seconds and your combo cools.
- ★ **Gold Letter** — its tiles pay **double** letter points.

Words of 5+ letters in a row feed the **combo multiplier** (up to ×5).
Every accepted word buys seconds back on the 75-second clock; mistakes
cost 4 seconds. When time dies, the chain is scored and graded from
E (First Steps) to S (Volcano Virtuoso).

**Controls:** type with the keyboard or click the on-screen letter keys,
ENTER plays a word, Backspace deletes, and the 💡 button spends one of
3 hints.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `game/index.html` + `game/style.css` — the page and its volcanic theme.
- `game/src/words.js` — the word vault and letter values.
- `game/src/game.js` — the rules engine (chain, hazards, combo, scoring).
- `game/src/render.js` — DOM rendering for title, play and end screens.
- `game/src/input.js` — keyboard and on-screen key actions.
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=…`).
- `game/src/main.js` — boot, the clock loop, and shot staging.
