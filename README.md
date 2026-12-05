# Lexicon Tower — build words, raise a tower

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/bal-mond/lexicon-tower-20261204/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/bal-mond/lexicon-tower-20261204/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original word game for the make.fun bounty **"Build a Word Game People Want to Play"**
(`u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`). Vanilla JavaScript, no
libraries, no network requests, synthesized WebAudio sound effects.

## The twist

Every word you build becomes a **floor of your tower**. Longer words build taller floors
and pay a bigger length bonus — so reaching for a long word is always worth more than
banking a short one. Spell all 9 rack letters in one word for a **GRAND WORD**: a golden
roof worth **+500 points**.

## How to play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
node serve.ts
# then open http://localhost:8080
```

- **90-second rounds.** A rack of 9 letter tiles is dealt by shuffling one hidden
  9-letter word from the game's own word list — so a grand word always hides in it.
- **Spell a word** (3+ letters) by typing letters or clicking tiles, then **Enter** to
  submit. **Backspace** undoes a letter.
- **Every good word** flashes green with +points and flies onto the tower as a new floor.
  **Rejected words** shake red and say why in plain words: too short, not in the word
  list, or already used.
- **Used tiles are replaced** automatically, so the rack stays full. Stuck? Press **N**
  for a fresh rack (−25 points).
- **R** restarts the round, **H** shows how to play, **M** mutes the sound.

## Scoring

Letter values (Scrabble-style) + a length bonus that grows fast: 3 letters +5,
4 +10, 5 +20, 6 +35, 7 +55, 8 +80, 9 +120 — plus +500 for a grand word.

## Files

- `game/index.html` — the page; `game/word.css` — the look
- `game/src/words.js` — the word list (~3,000 common English words, 3–9 letters)
- `game/src/rack.js` — rack dealing and tile state
- `game/src/state.js` — game state and the submit rules
- `game/src/tower.js` — tower floors, heights, golden roof
- `game/src/scoring.js` — letter values, length bonus, grand word
- `game/src/render.js` — everything the player sees
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — WebAudio synth blips
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=start|play|grand|end&seed=N`)
- `game/src/rng.js` — seeded random; `game/src/config.js` — tuning; `game/src/main.js` — bootstrap
- `main.ts` — hands game/ + screenshots/ to /output with dossier.json
- `screenshots/` — four real renders of the game's own code in headless Chrome
