// Lexicon Tower: the letter rack. A rack is always 9 tiles, dealt by
// shuffling one 9-letter word from the game's own word list, so a GRAND
// WORD (all 9 letters in one word) is always possible from a fresh rack.
// Used tiles are replaced from a letter bag that refills itself by
// shuffling another 9-letter word whenever it runs low.
import { CONFIG } from './config.js';
import { NINE_LETTER_WORDS } from './words.js';
import { pickOne, shuffle } from './rng.js';

let nextTileId = 1;

// A tile: one letter, a unique id for the input layer, and whether it is spent.
export function makeTile(letter) {
  const tile = { id: nextTileId, letter, used: false };
  nextTileId += 1;
  return tile;
}

// Deal a fresh rack of 9 tiles from one shuffled 9-letter word.
// Returns the tiles and the word they came from (the grand word on offer).
export function dealRack(rng) {
  const sourceWord = pickOne(NINE_LETTER_WORDS, rng).toUpperCase();
  const letters = shuffle(sourceWord.split(''), rng);
  return { tiles: letters.map((letter) => makeTile(letter)), sourceWord };
}

// The letter bag: shuffled letters of 9-letter words, drawn a few at a time
// to replace spent tiles so the rack always stays full.
export function createLetterBag(rng) {
  return { letters: [], rng };
}

export function drawFromBag(bag, count) {
  const drawn = [];
  while (drawn.length < count) {
    if (bag.letters.length === 0) {
      const word = pickOne(NINE_LETTER_WORDS, bag.rng).toUpperCase();
      bag.letters.push(...shuffle(word.split(''), bag.rng));
    }
    drawn.push(bag.letters.pop());
  }
  return drawn;
}

// Replace every spent tile on the rack with a fresh letter from the bag.
export function replaceUsedTiles(tiles, bag) {
  const fresh = drawFromBag(bag, tiles.filter((tile) => tile.used).length);
  let drawn = 0;
  return tiles.map((tile) => {
    if (!tile.used) return tile;
    const replacement = makeTile(fresh[drawn]);
    drawn += 1;
    return replacement;
  });
}

// Can this word be spelled from the rack's unspent tiles, each used once?
export function canSpellFromRack(tiles, word) {
  const available = {};
  for (const tile of tiles) {
    if (tile.used) continue;
    available[tile.letter] = (available[tile.letter] ?? 0) + 1;
  }
  for (const letter of word.toUpperCase()) {
    if (!available[letter]) return false;
    available[letter] -= 1;
  }
  return true;
}

// The tile ids, in order, that spell the word from the rack (or null).
export function tilesForWord(tiles, word) {
  const chosen = [];
  const usedIds = new Set();
  for (const letter of word.toUpperCase()) {
    const tile = tiles.find((candidate) => candidate.letter === letter && !candidate.used && !usedIds.has(candidate.id));
    if (!tile) return null;
    usedIds.add(tile.id);
    chosen.push(tile.id);
  }
  return chosen;
}

// Count how many times each letter appears on the rack (for the HUD hint).
export function rackLetterCounts(tiles) {
  const counts = {};
  for (const tile of tiles) {
    if (tile.used) continue;
    counts[tile.letter] = (counts[tile.letter] ?? 0) + 1;
  }
  return counts;
}

export { CONFIG };
