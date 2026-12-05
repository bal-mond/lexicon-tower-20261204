// Lexicon Tower: input. Keyboard and mouse, one place.
//  - letters A–Z: add the matching rack tile to the word (or click a tile)
//  - Enter: submit the word    Backspace: undo a letter
//  - N: new rack (−25)         R: restart the round
//  - H: how to play            M: mute
// Clicking a tile in the word being typed un-picks it.
import {
  clearWord, dealNewRack, pickTile, startRound, submitWord, undoLetter,
} from './state.js';
import { playSound, setMuted } from './audio.js';

export function attachInput(state, render, elements) {
  function afterMove(sound) {
    if (sound) playSound(sound);
    render();
  }

  function handleLetter(letter) {
    if (state.screen !== 'playing' || state.roundOver) return;
    const tile = state.rack.find(
      (candidate) => candidate.letter === letter && !candidate.used
        && !state.currentTileIds.includes(candidate.id),
    );
    if (tile && pickTile(state, tile.id)) afterMove('type');
  }

  function handleSubmit() {
    if (state.screen === 'title') {
      startRound(state);
      afterMove('submit');
      return;
    }
    if (state.screen === 'end') {
      startRound(state);
      afterMove('submit');
      return;
    }
    if (state.screen !== 'playing' || state.roundOver) return;
    const result = submitWord(state);
    afterMove(result.ok ? (result.grand ? 'grand' : 'good') : 'bad');
  }

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (key === 'Enter') {
      event.preventDefault();
      handleSubmit();
    } else if (key === 'Backspace') {
      event.preventDefault();
      undoLetter(state);
      render();
    } else if (key === 'Escape') {
      clearWord(state);
      render();
    } else if (key === 'n' || key === 'N') {
      // Command keys act only when no word is being typed: N, R, H and M
      // are also rack letters, and a word being typed always wins. Esc
      // clears the word, then the command key works. The on-screen
      // buttons always work, whatever is typed.
      if (state.currentTileIds.length === 0) {
        if (dealNewRack(state)) afterMove('submit');
      } else handleLetter('N');
    } else if (key === 'r' || key === 'R') {
      if (state.currentTileIds.length === 0) {
        startRound(state);
        afterMove('submit');
      } else handleLetter('R');
    } else if (key === 'h' || key === 'H') {
      if (state.currentTileIds.length === 0) toggleHowTo(state, render);
      else handleLetter('H');
    } else if (key === 'm' || key === 'M') {
      if (state.currentTileIds.length === 0) {
        state.muted = !state.muted;
        setMuted(state.muted);
        render();
      } else handleLetter('M');
    } else if (/^[a-zA-Z]$/.test(key)) {
      handleLetter(key.toUpperCase());
    }
  });

  elements.rack.addEventListener('click', (event) => {
    const tileElement = event.target.closest('[data-tile-id]');
    if (!tileElement) return;
    const tileId = Number(tileElement.dataset.tileId);
    if (state.currentTileIds.includes(tileId)) {
      state.currentTileIds = state.currentTileIds.filter((id) => id !== tileId);
      render();
      return;
    }
    if (state.screen === 'playing' && pickTile(state, tileId)) afterMove('type');
  });

  elements.startButton.addEventListener('click', () => {
    startRound(state);
    afterMove('submit');
  });
  elements.againButton.addEventListener('click', () => {
    startRound(state);
    afterMove('submit');
  });
  elements.howtoButton.addEventListener('click', () => toggleHowTo(state, render));
  elements.howtoClose.addEventListener('click', () => toggleHowTo(state, render));
  elements.newRackButton.addEventListener('click', () => {
    if (dealNewRack(state)) afterMove('submit');
  });
  elements.muteButton.addEventListener('click', () => {
    state.muted = !state.muted;
    setMuted(state.muted);
    render();
  });

}

// Show or hide the how-to panel over the game.
export function toggleHowTo(state, render) {
  state.showHowTo = !state.showHowTo;
  render();
}
