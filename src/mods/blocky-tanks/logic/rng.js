// A small seeded random source (mulberry32), so a match with the same seed plays out the same way: the maze, the
// shapes, the bots' choices and the spread of a machine gun all draw from it.

export function createRng(seed = 1) {
  let a = seed >>> 0;
  function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    range: (lo, hi) => lo + (hi - lo) * next(),
    int: n => Math.floor(next() * n),
    pick: list => list[Math.floor(next() * list.length)],
    chance: p => next() < p,
    get state() { return a; },
    set state(value) { a = value >>> 0; },
  };
}
