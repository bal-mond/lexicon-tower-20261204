// Lexicon Tower: game tuning in one place.
// A round lasts 90 seconds. Every word of 3+ letters built from the rack
// becomes a floor of the tower; longer words build taller floors and pay
// a bigger length bonus. Spelling all 9 rack letters at once is a GRAND
// WORD: a golden roof worth +500 points on top of the word's own score.
export const CONFIG = {
  roundSeconds: 90,
  rackSize: 9,
  minWordLength: 3,
  grandWordBonus: 500,
  newRackCost: 25,
  // Length bonus paid on top of the letters' own values, by word length.
  lengthBonus: { 3: 5, 4: 10, 5: 20, 6: 35, 7: 55, 8: 80, 9: 120 },
  // Tower floor height in pixels, by word length (3 letters = short floor).
  floorHeight: { 3: 34, 4: 42, 5: 52, 6: 62, 7: 74, 8: 86, 9: 100 },
};

// Scrabble-style letter values: rare letters pay more.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};
