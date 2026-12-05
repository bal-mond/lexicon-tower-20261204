// Lexicon Tower: small seeded random number generator.
// Every rack, shuffle and screenshot scene comes from one of these, so a
// fixed seed replays the exact same game. Normal play seeds from the clock;
// screenshot mode seeds from the ?seed= URL parameter.

// mulberry32: a tiny deterministic PRNG with a good spread for shuffling.
export function createRng(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

// Turn any short seed string (or number) into a 32-bit seed integer.
export function hashSeed(seed) {
  const text = String(seed);
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// Fisher-Yates shuffle that draws only from the given RNG: same seed,
// same order, every time. Returns a new array; the input is untouched.
export function shuffle(array, rng) {
  const shuffled = array.slice();
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const other = Math.floor(rng() * (index + 1));
    const temp = shuffled[index];
    shuffled[index] = shuffled[other];
    shuffled[other] = temp;
  }
  return shuffled;
}

// Pick one item from an array using the RNG.
export function pickOne(array, rng) {
  return array[Math.floor(rng() * array.length)];
}
