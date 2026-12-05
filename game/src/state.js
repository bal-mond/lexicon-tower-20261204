// Lexicon Tower: the game state and the rules that move it.
// One state object holds everything the screen shows: the screen the
// player is on, the rack, the word being typed, the tower, the score, the
// timer, and the last feedback. Every move goes through submitWord,
// dealNewRack or startRound, so the screenshots drive the same rules as
// a real player does.
import { CONFIG } from './config.js';
import { WORD_SET } from './words.js';
import { createLetterBag, dealRack, replaceUsedTiles, tilesForWord } from './rack.js';
import { isGrandWord, wordScore } from './scoring.js';
import { makeFloor } from './tower.js';
import { createRng, hashSeed } from './rng.js';

export function createGame(seedText) {
  const rng = createRng(hashSeed(seedText ?? String(Date.now())));
  const state = {
    screen: 'title',
    rng,
    bag: createLetterBag(rng),
    rack: [],
    rackSourceWord: '',
    currentTileIds: [],
    score: 0,
    wordsFound: [],
    usedWords: new Set(),
    bestWord: '',
    bestPoints: 0,
    tower: [],
    grandWords: 0,
    feedback: { kind: 'hint', text: 'Type letters or click tiles, then Enter.' },
    muted: false,
    showHowTo: false,
    // Seconds left. In shot mode this is frozen at a fixed value.
    timeLeft: CONFIG.roundSeconds,
    frozenTimeLeft: null,
    endsAt: 0,
    roundOver: false,
    shotMode: false,
    racksDealt: 0,
  };
  return state;
}

// Start (or restart) a round: fresh score, fresh tower, fresh rack, 90s.
export function startRound(state) {
  state.screen = 'playing';
  state.score = 0;
  state.wordsFound = [];
  state.usedWords = new Set();
  state.bestWord = '';
  state.bestPoints = 0;
  state.tower = [];
  state.grandWords = 0;
  state.currentTileIds = [];
  state.roundOver = false;
  state.timeLeft = CONFIG.roundSeconds;
  state.frozenTimeLeft = null;
  dealFreshRack(state);
  state.endsAt = performance.now() + CONFIG.roundSeconds * 1000;
  setFeedback(state, 'hint', 'Build a word from the rack — longer words build taller floors.');
  return state;
}

// Deal a brand-new rack (also the N key: costs 25 points, never below 0).
export function dealFreshRack(state) {
  const dealt = dealRack(state.rng);
  state.rack = dealt.tiles;
  state.rackSourceWord = dealt.sourceWord;
  state.currentTileIds = [];
  state.racksDealt += 1;
  return dealt;
}

export function dealNewRack(state) {
  if (state.screen !== 'playing' || state.roundOver) return false;
  state.score = Math.max(0, state.score - CONFIG.newRackCost);
  dealFreshRack(state);
  setFeedback(state, 'hint', `New rack dealt (−${CONFIG.newRackCost} points). A grand word hides in it.`);
  return true;
}

// The word the player is typing right now, from the chosen tile ids.
export function currentWord(state) {
  const byId = new Map(state.rack.map((tile) => [tile.id, tile]));
  return state.currentTileIds.map((id) => byId.get(id)?.letter ?? '').join('');
}

// Pick a tile by id (click or keypress): adds its letter to the word.
export function pickTile(state, tileId) {
  const tile = state.rack.find((candidate) => candidate.id === tileId);
  if (!tile || tile.used || state.currentTileIds.includes(tileId)) return false;
  if (state.currentTileIds.length >= CONFIG.rackSize) return false;
  state.currentTileIds.push(tileId);
  return true;
}

// Un-pick the last letter (Backspace).
export function undoLetter(state) {
  state.currentTileIds.pop();
}

// Clear the word being typed without submitting it.
export function clearWord(state) {
  state.currentTileIds = [];
}

// Submit the word being typed. Returns the result; the feedback line and
// the tower always say what happened, in plain words.
export function submitWord(state) {
  const word = currentWord(state);
  if (state.screen !== 'playing' || state.roundOver) {
    return { ok: false, reason: 'not playing' };
  }
  if (word.length < CONFIG.minWordLength) {
    setFeedback(state, 'bad', `"${word || '…'}" is too short — words need ${CONFIG.minWordLength}+ letters.`);
    clearWord(state);
    return { ok: false, reason: 'too short' };
  }
  if (state.usedWords.has(word)) {
    setFeedback(state, 'bad', `"${word}" is already used — find a fresh word.`);
    clearWord(state);
    return { ok: false, reason: 'already used' };
  }
  if (!WORD_SET.has(word.toLowerCase())) {
    setFeedback(state, 'bad', `"${word}" is not in the word list — try another.`);
    clearWord(state);
    return { ok: false, reason: 'not in the word list' };
  }
  const tileIds = tilesForWord(state.rack, word);
  if (!tileIds) {
    setFeedback(state, 'bad', `"${word}" cannot be spelled from this rack.`);
    clearWord(state);
    return { ok: false, reason: 'cannot spell from rack' };
  }
  const points = wordScore(word);
  const grand = isGrandWord(word);
  state.score += points;
  state.wordsFound.push({ word: word.toUpperCase(), points, grand });
  state.usedWords.add(word);
  if (points > state.bestPoints) {
    state.bestPoints = points;
    state.bestWord = word.toUpperCase();
  }
  state.tower.push(makeFloor(word, points));
  if (grand) state.grandWords += 1;
  for (const id of tileIds) {
    const tile = state.rack.find((candidate) => candidate.id === id);
    if (tile) tile.used = true;
  }
  state.rack = replaceUsedTiles(state.rack, state.bag);
  state.currentTileIds = [];
  if (grand) {
    setFeedback(state, 'grand', `GRAND WORD! "${word.toUpperCase()}" uses all 9 letters — golden roof, +${points}!`);
  } else {
    setFeedback(state, 'good', `+${points} — "${word.toUpperCase()}" adds a floor to your tower.`);
  }
  return { ok: true, points, grand, word: word.toUpperCase() };
}

// Seconds left in the round (frozen in shot mode, live in play).
export function secondsLeft(state, now) {
  if (state.frozenTimeLeft !== null) return state.frozenTimeLeft;
  if (state.screen !== 'playing') return state.timeLeft;
  const left = Math.max(0, (state.endsAt - (now ?? performance.now())) / 1000);
  return left;
}

// End the round: freeze the tower and show the results screen.
export function endRound(state) {
  state.roundOver = true;
  state.screen = 'end';
  state.timeLeft = 0;
  state.currentTileIds = [];
  return state;
}

export function setFeedback(state, kind, text) {
  state.feedback = { kind, text };
}

export { CONFIG };
