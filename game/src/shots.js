// Lava Letters — screenshot scenes. Each ?shot= scene plays REAL moves
// through the real rules engine from a fixed seed, so a screenshot is a
// genuine game in progress, never a mock-up: the title scene shows the
// how-to-play panel, the play scene is a chain mid-eruption with live
// feedback on screen, and the end scene is a finished round, graded.

import { applyWord, createGame, rollHazards, startRound, SCREEN_OVER } from './game.js';
import { createRandom } from './random.js';

// The scripted chain every scene shares: each word legally starts with
// the previous word's last letter, exactly as a player's chain would.
// volcano → orange → ember → river → rapid → dragon → night → tiger →
// radar → rocket
const SCRIPT = ['orange', 'ember', 'river', 'rapid', 'dragon', 'night', 'tiger', 'radar', 'rocket'];

function playMoves(state, count) {
  for (let i = 0; i < count; i += 1) {
    // Reroll this turn's hazards (the engine's own roller) until the
    // scripted word survives the lava letter, then play it for real.
    let guard = 0;
    while (SCRIPT[i].includes(state.lavaLetter) && guard < 60) {
      rollHazards(state);
      guard += 1;
    }
    applyWord(state, SCRIPT[i]);
  }
}

export function stageShot(name) {
  const state = createGame(createRandom(7));
  if (name !== 'play' && name !== 'end') return state; // title screen
  startRound(state, 'volcano');
  if (name === 'play') {
    // Four links in (…RIVER → RAPID), the player is mid-typing DRAGON:
    // the feedback line still shows what RAPID just earned them.
    playMoves(state, 4);
    state.input = 'dra';
    state.timeLeft = 47;
    return state;
  }
  playMoves(state, SCRIPT.length);
  state.timeLeft = 0;
  state.screen = SCREEN_OVER;
  return state;
}
