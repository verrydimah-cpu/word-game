// Lava Letters — the painter. It turns game state into the page: a title
// screen that teaches the whole game, a play screen built around the
// word chain, and an end screen with the score and grade. Everything is
// plain DOM so every letter stays crisp and readable in a screenshot.

import { gradeFor, requiredLetter, SCREEN_OVER, SCREEN_PLAY } from './game.js';

const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function letterTile(ch, kind) {
  const tile = el('span', `tile ${kind || ''}`, ch.toUpperCase());
  return tile;
}

function wordTiles(word, goldLetter) {
  const wrap = el('span', 'word-tiles');
  for (const ch of word) wrap.appendChild(letterTile(ch, ch === goldLetter ? 'gold-tile' : ''));
  return wrap;
}

function renderHeader(root, state) {
  const header = el('header', 'hud');
  const brand = el('div', 'brand', '🌋 LAVA LETTERS');
  const stats = el('div', 'hud-stats');
  const timePct = Math.max(0, Math.min(100, state.timeLeft / 75 * 100));
  const time = el('div', 'hud-stat');
  time.innerHTML = '';
  time.appendChild(el('span', 'hud-label', 'TIME'));
  time.appendChild(el('strong', state.timeLeft <= 10 ? 'hud-value danger' : 'hud-value', `${state.timeLeft}s`));
  const score = el('div', 'hud-stat');
  score.appendChild(el('span', 'hud-label', 'SCORE'));
  score.appendChild(el('strong', 'hud-value', String(state.score)));
  const combo = el('div', 'hud-stat');
  combo.appendChild(el('span', 'hud-label', 'COMBO'));
  combo.appendChild(el('strong', 'hud-value combo-value', `×${state.combo}`));
  const chainStat = el('div', 'hud-stat');
  chainStat.appendChild(el('span', 'hud-label', 'CHAIN'));
  chainStat.appendChild(el('strong', 'hud-value', `${state.chain.length - 1} words`));
  stats.append(time, score, combo, chainStat);
  header.append(brand, stats);
  const bar = el('div', 'timebar');
  const fill = el('div', state.timeLeft <= 10 ? 'timebar-fill danger' : 'timebar-fill');
  fill.style.width = `${timePct}%`;
  bar.appendChild(fill);
  root.append(header, bar);
}

function renderHazards(root, state) {
  const panel = el('section', 'hazards');
  const need = el('div', 'hazard need');
  need.appendChild(el('span', 'hazard-title', '▶ NEXT WORD STARTS WITH'));
  need.appendChild(letterTile(requiredLetter(state), 'need-tile'));
  const lava = el('div', 'hazard lava');
  lava.appendChild(el('span', 'hazard-title', '🔥 LAVA LETTER — NEVER USE'));
  lava.appendChild(letterTile(state.lavaLetter, 'lava-tile'));
  const gold = el('div', 'hazard gold');
  gold.appendChild(el('span', 'hazard-title', '★ GOLD LETTER — DOUBLE POINTS'));
  gold.appendChild(letterTile(state.goldLetter, 'gold-tile'));
  panel.append(need, lava, gold);
  root.appendChild(panel);
}

function renderChain(root, state) {
  const panel = el('section', 'chain-panel');
  panel.appendChild(el('h2', 'panel-title', '🔗 THE CHAIN'));
  const trail = el('div', 'chain-trail');
  state.chain.forEach((word, index) => {
    if (index > 0) trail.appendChild(el('span', 'chain-arrow', '➜'));
    const item = el('span', index === 0 ? 'chain-word seed' : 'chain-word');
    item.appendChild(wordTiles(word, state.goldLetter));
    trail.appendChild(item);
  });
  const next = el('span', 'chain-word next-word');
  next.appendChild(el('span', 'next-label', `${requiredLetter(state).toUpperCase()}…`));
  trail.appendChild(el('span', 'chain-arrow', '➜'));
  trail.appendChild(next);
  panel.appendChild(trail);
  root.appendChild(panel);
}

function renderInput(root, state, handlers) {
  const panel = el('section', 'input-panel');
  const display = el('div', 'input-display');
  if (state.input) {
    for (const ch of state.input) display.appendChild(letterTile(ch, ch === state.goldLetter ? 'gold-tile' : 'input-tile'));
  } else {
    display.appendChild(el('span', 'input-placeholder', `Type a word starting with ${requiredLetter(state).toUpperCase()}…`));
  }
  const enterBtn = el('button', 'btn btn-enter', 'ENTER ↵');
  enterBtn.addEventListener('click', handlers.onSubmit);
  const delBtn = el('button', 'btn btn-del', '⌫ DELETE');
  delBtn.addEventListener('click', handlers.onDelete);
  const hintBtn = el('button', 'btn btn-hint', `💡 HINT (${state.hintsLeft})`);
  hintBtn.addEventListener('click', handlers.onHint);
  const row = el('div', 'input-row');
  row.append(display, enterBtn, delBtn, hintBtn);
  panel.appendChild(row);
  const feedback = el('p', `feedback ${state.feedbackKind}`, state.feedback || ' ');
  panel.appendChild(feedback);
  root.appendChild(panel);
}

function renderKeyboard(root, state, handlers) {
  const kb = el('section', 'keyboard');
  for (const rowText of KEY_ROWS) {
    const row = el('div', 'kb-row');
    for (const ch of rowText) {
      const key = el('button', 'key', ch.toUpperCase());
      if (ch === state.lavaLetter) key.classList.add('key-lava');
      if (ch === state.goldLetter) key.classList.add('key-gold');
      if (ch === requiredLetter(state)) key.classList.add('key-need');
      key.addEventListener('click', () => handlers.onKey(ch));
      row.appendChild(key);
    }
    kb.appendChild(row);
  }
  root.appendChild(kb);
}

function renderTitle(root, handlers) {
  const hero = el('section', 'hero');
  hero.appendChild(el('div', 'hero-emoji', '🌋'));
  hero.appendChild(el('h1', 'game-title', 'LAVA LETTERS'));
  hero.appendChild(el('p', 'tagline', 'The word-chain game where one letter burns and one letter pays double.'));
  const rules = el('section', 'rules');
  rules.appendChild(el('h2', 'panel-title', '📖 HOW TO PLAY'));
  const items = [
    '🔗 CHAIN IT — Each new word must START with the LAST letter of the word before it. VOLCANO ➜ ORANGE ➜ EMBER…',
    '🔥 DODGE THE LAVA — Every turn one LAVA LETTER is forbidden. A word containing it burns: −4 seconds!',
    '★ CHASE THE GOLD — The GOLD LETTER pays DOUBLE letter points. Build words around it!',
    '🔥 FEED THE COMBO — Words of 5+ letters in a row raise your combo up to ×5. Short words cool it down.',
    '⏱ BEAT THE CLOCK — 75 seconds. Every accepted word adds time back. Mistakes cost 4 seconds.',
    '⌨ CONTROLS — Type with your keyboard or click the letter keys, ENTER to play a word, ⌫ to delete, 💡 for a hint (3 per game).',
  ];
  const list = el('ul', 'rules-list');
  for (const text of items) list.appendChild(el('li', '', text));
  rules.appendChild(list);
  const startBtn = el('button', 'btn btn-start', '▶ START THE ERUPTION');
  startBtn.addEventListener('click', handlers.onStart);
  hero.append(rules, startBtn);
  root.appendChild(hero);
}

function renderOver(root, state, handlers) {
  const panel = el('section', 'over-panel');
  panel.appendChild(el('div', 'hero-emoji', '🏆'));
  panel.appendChild(el('h1', 'game-title small', 'TIME UP — THE LAVA SETTLES'));
  const result = gradeFor(state);
  const grade = el('div', 'grade-badge', `${result.grade}`);
  panel.appendChild(grade);
  panel.appendChild(el('p', 'grade-label', result.label));
  const stats = el('div', 'over-stats');
  const lines = [
    ['FINAL SCORE', String(state.score)],
    ['WORDS CHAINED', String(state.chain.length - 1)],
    ['BEST WORD', state.bestWord ? `${state.bestWord.toUpperCase()} (+${state.bestWordScore})` : '—'],
    ['MISTAKES', String(state.mistakes)],
  ];
  for (const [label, value] of lines) {
    const row = el('div', 'over-row');
    row.append(el('span', 'hud-label', label), el('strong', 'hud-value', value));
    stats.appendChild(row);
  }
  panel.appendChild(stats);
  const trail = el('p', 'over-chain', state.chain.map((w) => w.toUpperCase()).join(' ➜ '));
  panel.appendChild(trail);
  const again = el('button', 'btn btn-start', '↻ PLAY AGAIN');
  again.addEventListener('click', handlers.onStart);
  panel.appendChild(again);
  root.appendChild(panel);
}

export function createRenderer(root, handlers) {
  function draw(state) {
    root.innerHTML = '';
    const page = el('main', 'page');
    if (state.screen === SCREEN_PLAY) {
      renderHeader(page, state);
      renderHazards(page, state);
      renderChain(page, state);
      renderInput(page, state, handlers);
      renderKeyboard(page, state, handlers);
    } else if (state.screen === SCREEN_OVER) {
      renderOver(page, state, handlers);
    } else {
      renderTitle(page, handlers);
    }
    root.appendChild(page);
    const status = document.getElementById('status');
    if (status) status.textContent = state.feedback || '';
  }
  return { draw };
}
