// Lava Letters — boot and the round loop. Wires the keyboard and the
// on-screen keys to the rules engine, redraws after every action, and
// ticks the clock down once a second while a round is live.
//
// ?seed=N fixes the hazard rolls. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.

import { createGame, startRound, applyWord, useHint, tickSecond, SCREEN_PLAY } from './game.js';
import { createRandom } from './random.js';
import { createRenderer } from './render.js';
import { attachKeyboard, ACTION_LETTER, ACTION_SUBMIT, ACTION_DELETE, ACTION_HINT } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const root = document.getElementById('app');

function makeHandlers(state, renderer) {
  const handlers = {
    onStart() {
      startRound(state);
      renderer.draw(state);
    },
    onKey(letter) {
      if (state.screen !== SCREEN_PLAY) return;
      if (state.input.length < 12) state.input += letter;
      renderer.draw(state);
    },
    onDelete() {
      if (state.screen !== SCREEN_PLAY) return;
      state.input = state.input.slice(0, -1);
      renderer.draw(state);
    },
    onSubmit() {
      if (state.screen !== SCREEN_PLAY) return;
      if (!state.input) return;
      applyWord(state, state.input);
      if (state.timeLeft <= 0) state.screen = 'over';
      renderer.draw(state);
    },
    onHint() {
      if (state.screen !== SCREEN_PLAY) return;
      useHint(state);
      renderer.draw(state);
    },
  };
  return handlers;
}

function runShot(name) {
  const state = stageShot(name);
  let renderer;
  renderer = createRenderer(root, makeHandlers(state, {
    draw: (s) => renderer.draw(s),
  }));
  let painted = 0;
  function paint() {
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const state = createGame(createRandom(seed));
  let renderer;
  const handlers = {
    onStart() {
      startRound(state);
      renderer.draw(state);
    },
    onKey(letter) {
      if (state.screen !== SCREEN_PLAY) return;
      if (state.input.length < 12) state.input += letter;
      renderer.draw(state);
    },
    onDelete() {
      if (state.screen !== SCREEN_PLAY) return;
      state.input = state.input.slice(0, -1);
      renderer.draw(state);
    },
    onSubmit() {
      if (state.screen !== SCREEN_PLAY) return;
      if (!state.input) return;
      applyWord(state, state.input);
      if (state.timeLeft <= 0) state.screen = 'over';
      renderer.draw(state);
    },
    onHint() {
      if (state.screen !== SCREEN_PLAY) return;
      useHint(state);
      renderer.draw(state);
    },
  };
  renderer = createRenderer(root, handlers);
  attachKeyboard((action) => {
    if (action.type === ACTION_LETTER) handlers.onKey(action.letter);
    else if (action.type === ACTION_SUBMIT) {
      if (state.screen === SCREEN_PLAY) handlers.onSubmit();
      else handlers.onStart();
    } else if (action.type === ACTION_DELETE) handlers.onDelete();
    else if (action.type === ACTION_HINT) handlers.onHint();
  });
  renderer.draw(state);
  setInterval(() => {
    if (tickSecond(state)) renderer.draw(state);
    else if (state.screen === SCREEN_PLAY) renderer.draw(state);
  }, 1000);
}

if (shot) runShot(shot);
else runGame();
