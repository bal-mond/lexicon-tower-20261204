// Lexicon Tower: bootstrap. Reads ?shot= and ?seed=, builds the game,
// mounts the screen, and runs the round timer. In shot mode the scene is
// frozen and rendered once, so screenshots are deterministic.
import { createGame, endRound, secondsLeft, startRound, submitWord } from './state.js';
import { grabElements, render, renderTimer } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = params.get('seed') ?? String(Date.now());

const state = createGame(seed);
const elements = grabElements();

if (shot) {
  // Deterministic screenshot scene: no timer, no animations.
  document.body.classList.add('shot');
  applyShot(state, shot);
  render(state);
} else {
  attachInput(state, () => render(state), elements);
  render(state);
  // The round timer: ticks the clock and ends the round at zero.
  let lastLeft = -1;
  const tick = () => {
    if (state.screen === 'playing' && !state.roundOver) {
      const left = secondsLeft(state);
      if (left <= 0) {
        endRound(state);
        render(state);
        return;
      }
      if (Math.ceil(left) !== lastLeft) {
        lastLeft = Math.ceil(left);
        renderTimer(state);
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// Handle for local play-testing (CDP): the real state and the real rules.
window.__lexicon = { state, startRound, submitWord, endRound, render };
