// Lexicon Tower: the tower. Every accepted word becomes one floor, stacked
// bottom-up beside the rack. A floor's height and colour grow with the
// word's length, so a tall tower at a glance says "long words". A GRAND
// WORD crowns the tower with a golden roof.
import { CONFIG } from './config.js';

// One floor: the word, its points, its height in pixels, and whether it
// was a grand word (9 letters, all of the rack at once).
export function makeFloor(word, points) {
  const length = word.length;
  return {
    word: word.toUpperCase(),
    points,
    length,
    grand: length === CONFIG.rackSize,
    height: CONFIG.floorHeight[length] ?? CONFIG.floorHeight[3],
  };
}

// Floor colours, short words warm clay, long words bright gold.
export function floorColour(length, grand) {
  if (grand) return '#f5b301';
  const colours = {
    3: '#b06a3b', 4: '#c07f2e', 5: '#cf9437', 6: '#dda93f',
    7: '#e8bc4a', 8: '#f2cf5c', 9: '#f5b301',
  };
  return colours[length] ?? colours[3];
}

// Total tower height in pixels, floors plus roof.
export function towerHeightPx(floors) {
  let height = 0;
  for (const floor of floors) height += floor.height;
  if (floors.some((floor) => floor.grand)) height += 46;
  return height;
}

// How many floors the tower holds, and its best (longest) word.
export function towerSummary(floors) {
  let best = null;
  for (const floor of floors) {
    if (!best || floor.length > best.length) best = floor;
  }
  return { floors: floors.length, bestWord: best ? best.word : null };
}
