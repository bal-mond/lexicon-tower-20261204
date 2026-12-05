// Lexicon Tower: scoring. A word pays the sum of its letters' values plus
// a length bonus that grows steeply with length, so reaching for a longer
// word is always worth more than banking a short one. A 9-letter GRAND WORD
// pays its letters and length bonus plus the grand bonus, and earns the
// golden roof on the tower.
import { CONFIG, LETTER_VALUES } from './config.js';

// Points for one word: letter values + length bonus (+ grand bonus at 9).
export function wordScore(word) {
  const upper = word.toUpperCase();
  let points = 0;
  for (const letter of upper) points += LETTER_VALUES[letter] ?? 1;
  points += CONFIG.lengthBonus[upper.length] ?? 0;
  if (upper.length === CONFIG.rackSize) points += CONFIG.grandWordBonus;
  return points;
}

// True when the word uses every letter of a full rack: a grand word.
export function isGrandWord(word) {
  return word.length === CONFIG.rackSize;
}

// Points for a word's letters alone (shown on the tower floor's tooltip).
export function letterPoints(word) {
  let points = 0;
  for (const letter of word.toUpperCase()) points += LETTER_VALUES[letter] ?? 1;
  return points;
}
