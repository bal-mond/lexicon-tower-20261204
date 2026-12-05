// Lexicon Tower: deterministic screenshot scenes.
// ?shot=start|play|grand|end&seed=N builds a fixed, dense, legible scene
// through the same rules a player uses — racks are dealt, words are
// submitted with submitWord — so every screenshot is a real render of a
// real game state, and the same seed always gives the same picture.
import { WORDS } from './words.js';
import { canSpellFromRack, tilesForWord } from './rack.js';
import { dealFreshRack, endRound, startRound, submitWord } from './state.js';

// Words from the list that the current rack can spell, in list order,
// skipping words already used. minLength keeps the tower's floors tall.
export function findPlayableWords(state, minLength) {
  const found = [];
  for (const word of WORDS) {
    if (word.length < minLength) continue;
    if (state.usedWords.has(word.toUpperCase())) continue;
    if (canSpellFromRack(state.rack, word)) found.push(word);
  }
  return found;
}

// Submit a word by picking its tiles, exactly as a player would.
function playWord(state, word) {
  const tileIds = tilesForWord(state.rack, word);
  if (!tileIds) return false;
  state.currentTileIds = tileIds;
  const result = submitWord(state);
  return result.ok;
}

// Apply up to `count` words of at least `minLength`, dealing a fresh rack
// when the current one offers nothing more.
function playSeveralWords(state, count, minLength) {
  let played = 0;
  let racksTried = 0;
  while (played < count && racksTried < 4) {
    const options = findPlayableWords(state, minLength);
    if (options.length === 0) {
      dealFreshRack(state);
      racksTried += 1;
      continue;
    }
    if (playWord(state, options[0])) played += 1;
    else break;
  }
  return played;
}

// Build one named scene. The timer is frozen so the shot never depends
// on when the browser happened to render it.
export function applyShot(state, shot) {
  state.shotMode = true;
  if (shot === 'start') {
    // Title screen over a freshly dealt rack.
    state.screen = 'title';
    dealFreshRack(state);
    state.frozenTimeLeft = 90;
    return state;
  }
  startRound(state);
  if (shot === 'play') {
    // Mid-round: three solid words on the tower, the last one flashing its
    // +points, 47 seconds left on the clock.
    playSeveralWords(state, 3, 4);
    state.frozenTimeLeft = 47;
  } else if (shot === 'grand') {
    // The grand moment: the rack's own 9-letter word, golden roof, +500.
    playWord(state, state.rackSourceWord.toLowerCase());
    state.frozenTimeLeft = 63;
  } else if (shot === 'end') {
    // Round over: a tall finished tower and a full results list.
    playSeveralWords(state, 6, 4);
    endRound(state);
    state.frozenTimeLeft = 0;
  } else {
    state.frozenTimeLeft = 90;
  }
  return state;
}
