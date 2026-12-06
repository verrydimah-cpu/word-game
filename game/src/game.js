// Lava Letters — the rules engine. Pure game state and word rules, with
// no DOM in sight, so the renderer only paints and the screenshot stager
// can play real moves through the very same functions a player triggers.
//
// THE GAME IN ONE BREATH
// A seed word sits on the volcano. Every next word must START with the
// last letter of the word before it, forming one long chain. Two hazards
// roll fresh each turn: the LAVA LETTER, which no word may contain, and
// the GOLD LETTER, whose tiles pay double. Long words feed the combo
// multiplier and buy back seconds. Mistakes cost 4 seconds and cool the
// combo. When the clock dies, the chain is scored and graded.

import { START_WORDS, WORD_LIST, WORD_SET, wordBaseScore } from './words.js';
import { pickFrom } from './random.js';

export const ROUND_SECONDS = 75;
export const MISTAKE_SECONDS = 4;
export const MAX_HINTS = 3;

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'.split('');

export function createGame(rng) {
  return {
    rng,
    screen: SCREEN_TITLE,
    chain: [],
    input: '',
    score: 0,
    bestWord: '',
    bestWordScore: 0,
    streak: 0,
    combo: 1,
    timeLeft: ROUND_SECONDS,
    lavaLetter: 'z',
    goldLetter: 'a',
    hintsLeft: MAX_HINTS,
    hintText: '',
    feedback: '',
    feedbackKind: 'info',
    turnsPlayed: 0,
    mistakes: 0,
    lastGain: 0,
  };
}

export function requiredLetter(state) {
  const last = state.chain[state.chain.length - 1];
  return last ? last[last.length - 1] : '';
}

export function startRound(state, startWord) {
  const seedWord = startWord || pickFrom(state.rng, START_WORDS);
  state.chain = [seedWord];
  state.input = '';
  state.score = 0;
  state.bestWord = '';
  state.bestWordScore = 0;
  state.streak = 0;
  state.combo = 1;
  state.timeLeft = ROUND_SECONDS;
  state.hintsLeft = MAX_HINTS;
  state.hintText = '';
  state.turnsPlayed = 0;
  state.mistakes = 0;
  state.lastGain = 0;
  state.screen = SCREEN_PLAY;
  rollHazards(state);
  state.feedback = `Chain from ${seedWord.toUpperCase()}: your word must start with ${requiredLetter(state).toUpperCase()}!`;
  state.feedbackKind = 'info';
  return state;
}

// Words that could legally be played right now.
export function legalMoves(state) {
  const need = requiredLetter(state);
  return WORD_LIST.filter(
    (w) => w.startsWith(need) && !w.includes(state.lavaLetter) && !state.chain.includes(w),
  );
}

// Roll a fresh lava letter and gold letter for the turn. The lava letter
// is only accepted when at least three legal moves survive it, so a turn
// is never impossible; the gold letter always appears in some legal move.
export function rollHazards(state) {
  const need = requiredLetter(state);
  const candidates = WORD_LIST.filter((w) => w.startsWith(need) && !state.chain.includes(w));
  const safeLava = ALPHABET.filter((letter) => {
    if (letter === need) return false;
    return candidates.filter((w) => !w.includes(letter)).length >= 3;
  });
  state.lavaLetter = safeLava.length ? pickFrom(state.rng, safeLava) : 'q';
  const survivors = candidates.filter((w) => !w.includes(state.lavaLetter));
  const goldPool = [...new Set(survivors.join('').split(''))].filter((ch) => ch !== state.lavaLetter);
  state.goldLetter = goldPool.length ? pickFrom(state.rng, goldPool) : 'a';
}

export function validateWord(state, rawWord) {
  const word = rawWord.trim().toLowerCase();
  if (word.length < 3) return { ok: false, word, reason: 'Too short — words need at least 3 letters.' };
  if (!/^[a-z]+$/.test(word)) return { ok: false, word, reason: 'Letters only, please.' };
  const need = requiredLetter(state);
  if (word[0] !== need) {
    return { ok: false, word, reason: `Chain broken: the word must start with ${need.toUpperCase()}.` };
  }
  if (word.includes(state.lavaLetter)) {
    return { ok: false, word, reason: `Burned! ${word.toUpperCase()} touches the lava letter ${state.lavaLetter.toUpperCase()}.` };
  }
  if (state.chain.includes(word)) return { ok: false, word, reason: 'Already in the chain — no repeats!' };
  if (!WORD_SET.has(word)) return { ok: false, word, reason: `“${word.toUpperCase()}” is not in the word vault.` };
  return { ok: true, word, reason: '' };
}

export function comboForStreak(streak) {
  return Math.min(1 + streak, 5);
}

// Play a word. Returns a result describing what the player should see.
export function applyWord(state, rawWord) {
  const check = validateWord(state, rawWord);
  if (!check.ok) {
    state.mistakes += 1;
    state.streak = 0;
    state.combo = 1;
    state.timeLeft = Math.max(0, state.timeLeft - MISTAKE_SECONDS);
    state.feedback = check.reason;
    state.feedbackKind = 'bad';
    state.hintText = '';
    return { ok: false, reason: check.reason, gain: 0 };
  }
  const word = check.word;
  const base = wordBaseScore(word, state.goldLetter);
  const lengthBonus = (word.length - 3) * 5;
  const gain = (base + lengthBonus) * state.combo;
  const timeBonus = 2 + (word.length >= 6 ? 1 : 0);
  state.chain.push(word);
  state.score += gain;
  state.lastGain = gain;
  state.turnsPlayed += 1;
  state.timeLeft = Math.min(99, state.timeLeft + timeBonus);
  if (gain > state.bestWordScore) {
    state.bestWordScore = gain;
    state.bestWord = word;
  }
  if (word.length >= 5) state.streak += 1;
  else state.streak = 0;
  const usedCombo = state.combo;
  state.combo = comboForStreak(state.streak);
  state.input = '';
  state.hintText = '';
  rollHazards(state);
  state.feedback = `+${gain} pts! ${word.toUpperCase()} scored ${base} letter pts + ${lengthBonus} length bonus ×${usedCombo} combo, +${timeBonus}s on the clock.`;
  state.feedbackKind = 'good';
  return { ok: true, reason: '', gain, word };
}

export function useHint(state) {
  if (state.hintsLeft <= 0) {
    state.feedback = 'No hints left — trust your vocabulary!';
    state.feedbackKind = 'bad';
    return null;
  }
  const moves = legalMoves(state);
  if (!moves.length) return null;
  const word = pickFrom(state.rng, moves);
  state.hintsLeft -= 1;
  state.hintText = `Hint: a ${word.length}-letter word starting ${word.slice(0, 2).toUpperCase()}…`;
  state.feedback = state.hintText;
  state.feedbackKind = 'info';
  return word;
}

export function tickSecond(state) {
  if (state.screen !== SCREEN_PLAY) return false;
  state.timeLeft -= 1;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.screen = SCREEN_OVER;
    return true;
  }
  return false;
}

export function gradeFor(state) {
  const words = state.chain.length - 1;
  if (state.score >= 400 && words >= 10) return { grade: 'S', label: 'Volcano Virtuoso' };
  if (state.score >= 300) return { grade: 'A', label: 'Chain Champion' };
  if (state.score >= 200) return { grade: 'B', label: 'Word Forger' };
  if (state.score >= 120) return { grade: 'C', label: 'Ember Starter' };
  if (state.score >= 50) return { grade: 'D', label: 'Warm-Up Walker' };
  return { grade: 'E', label: 'First Steps' };
}
