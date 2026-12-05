// Lexicon Tower: rendering. One render(state) redraws every visible part
// of the game from the state: the HUD, the tower, the rack, the word being
// typed, the feedback line, the words found, and which screen is showing.
// The timer bar has its own light update so it can tick every frame
// without rebuilding the whole screen.
import { CONFIG } from './config.js';
import { LETTER_VALUES } from './config.js';
import { currentWord, secondsLeft } from './state.js';
import { floorColour, towerHeightPx } from './tower.js';

let elements = null;

export function grabElements() {
  const byId = (id) => document.getElementById(id);
  elements = {
    app: byId('app'),
    scoreValue: byId('score-value'),
    timerText: byId('timer-text'),
    timerFill: byId('timer-fill'),
    wordsCount: byId('words-count'),
    bestWord: byId('best-word'),
    tower: byId('tower'),
    towerStats: byId('tower-stats'),
    currentWord: byId('current-word'),
    feedback: byId('feedback'),
    floatPoints: byId('float-points'),
    rack: byId('rack'),
    wordsList: byId('words-list'),
    titleScreen: byId('title-screen'),
    endScreen: byId('end-screen'),
    howtoPanel: byId('howto-panel'),
    startButton: byId('start-button'),
    againButton: byId('again-button'),
    howtoButton: byId('howto-button'),
    howtoClose: byId('howto-close'),
    newRackButton: byId('new-rack-button'),
    muteButton: byId('mute-button'),
    finalScore: byId('final-score'),
    finalBest: byId('final-best'),
    finalWords: byId('final-words'),
    finalTower: byId('final-tower'),
    finalFloors: byId('final-floors'),
    status: byId('status'),
  };
  return elements;
}

function formatTime(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function render(state) {
  if (!elements) grabElements();
  const el = elements;

  // HUD: big score, timer, words found, best word.
  el.scoreValue.textContent = String(state.score);
  el.wordsCount.textContent = String(state.wordsFound.length);
  el.bestWord.textContent = state.bestWord ? `${state.bestWord} (+${state.bestPoints})` : '—';
  el.muteButton.textContent = state.muted ? 'Sound: off (M)' : 'Sound: on (M)';
  renderTimer(state);

  // Tower: floors stacked bottom-up, golden roof when a grand word landed.
  const floorsHtml = state.tower.map((floor) => {
    const colour = floorColour(floor.length, floor.grand);
    return `<div class="floor${floor.grand ? ' grand' : ''}" style="height:${floor.height}px;background:${colour}">`
      + `<span class="floor-word">${escapeHtml(floor.word)}</span>`
      + `<span class="floor-points">+${floor.points}</span></div>`;
  }).join('');
  const roofHtml = state.tower.some((floor) => floor.grand)
    ? '<div class="roof">★ GRAND WORD ★</div>' : '';
  // The tower stacks bottom-up (column-reverse), so the roof comes last in
  // the DOM to sit on top of the highest floor.
  el.tower.innerHTML = floorsHtml + roofHtml;
  const height = towerHeightPx(state.tower);
  el.towerStats.textContent = state.tower.length === 0
    ? 'Your tower starts empty — build a word to lay the first floor.'
    : `${state.tower.length} floor${state.tower.length === 1 ? '' : 's'} · ${height}px tall`
      + (state.grandWords > 0 ? ` · ${state.grandWords} grand word${state.grandWords === 1 ? '' : 's'}` : '');

  // Current word, large, with empty slots for the rest of the rack.
  const word = currentWord(state);
  const slots = [];
  for (let index = 0; index < CONFIG.rackSize; index += 1) {
    slots.push(`<span class="slot${index < word.length ? ' filled' : ''}">${word[index] ?? ''}</span>`);
  }
  el.currentWord.innerHTML = slots.join('');

  // Feedback line: green for a good word, gold for a grand word, red for
  // a rejected word, plain for a hint. Always in plain words.
  el.feedback.className = `feedback ${state.feedback.kind}`;
  el.feedback.textContent = state.feedback.text;
  el.status.textContent = state.feedback.text;

  // Floating "+points" over the tower after a good word.
  const lastGood = [...state.wordsFound].reverse().find((entry) => !entry.grand)
    ?? [...state.wordsFound].reverse()[0];
  if (state.feedback.kind === 'good' && lastGood) {
    el.floatPoints.textContent = `+${lastGood.points}`;
    el.floatPoints.className = 'float-points show good';
  } else if (state.feedback.kind === 'grand' && lastGood) {
    el.floatPoints.textContent = `+${lastGood.points} ★`;
    el.floatPoints.className = 'float-points show grand';
  } else {
    el.floatPoints.className = 'float-points';
    el.floatPoints.textContent = '';
  }

  // Rack tiles: picked tiles lift, spent tiles grey out.
  el.rack.innerHTML = state.rack.map((tile) => {
    const picked = state.currentTileIds.includes(tile.id);
    const value = LETTER_VALUES[tile.letter] ?? 1;
    return `<button type="button" class="tile${tile.used ? ' used' : ''}${picked ? ' picked' : ''}" `
      + `data-tile-id="${tile.id}" ${tile.used ? 'disabled' : ''} aria-label="tile ${tile.letter}">`
      + `<span class="tile-letter">${tile.letter}</span>`
      + `<span class="tile-value">${value}</span></button>`;
  }).join('');

  // Words found so far, newest first.
  el.wordsList.innerHTML = state.wordsFound.length === 0
    ? '<li class="empty">No words yet — your first word lays the first floor.</li>'
    : [...state.wordsFound].reverse().slice(0, 10).map((entry) => (
      `<li${entry.grand ? ' class="grand-word"' : ''}>`
      + `<span>${escapeHtml(entry.word)}</span><span>+${entry.points}</span></li>`
    )).join('');

  // Screens: title over the game at first, results at the end, how-to panel
  // on top of either when asked for.
  el.titleScreen.classList.toggle('hidden', state.screen !== 'title');
  el.endScreen.classList.toggle('hidden', state.screen !== 'end');
  el.howtoPanel.classList.toggle('hidden', !state.showHowTo);

  if (state.screen === 'end') {
    el.finalScore.textContent = String(state.score);
    el.finalBest.textContent = state.bestWord ? `${state.bestWord} (+${state.bestPoints})` : '—';
    el.finalFloors.textContent = `${state.tower.length} floors · ${towerHeightPx(state.tower)}px tall`
      + (state.grandWords > 0 ? ` · ${state.grandWords} grand word${state.grandWords === 1 ? '' : 's'}` : '');
    const finalRoof = state.tower.some((floor) => floor.grand)
      ? '<div class="roof mini">★ GRAND WORD ★</div>' : '';
    el.finalTower.innerHTML = state.tower.map((floor) => {
      const colour = floorColour(floor.length, floor.grand);
      return `<div class="floor mini${floor.grand ? ' grand' : ''}" style="height:${Math.round(floor.height * 0.45)}px;background:${colour}">`
        + `<span class="floor-word">${escapeHtml(floor.word)}</span></div>`;
    }).join('') + finalRoof;
    el.finalWords.innerHTML = state.wordsFound.length === 0
      ? '<li class="empty">No words found this round.</li>'
      : [...state.wordsFound].map((entry) => (
        `<li${entry.grand ? ' class="grand-word"' : ''}>`
        + `<span>${escapeHtml(entry.word)}</span><span>+${entry.points}</span></li>`
      )).join('');
  }
}

// Light timer-only update: the bar and the clock, called every frame.
export function renderTimer(state) {
  if (!elements) grabElements();
  const left = secondsLeft(state);
  elements.timerText.textContent = formatTime(left);
  const fraction = Math.max(0, Math.min(1, left / CONFIG.roundSeconds));
  elements.timerFill.style.width = `${(fraction * 100).toFixed(1)}%`;
  elements.timerFill.classList.toggle('low', left <= 15 && state.screen === 'playing');
}
