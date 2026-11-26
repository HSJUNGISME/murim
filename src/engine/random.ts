// One saved unsigned word drives casting, checks and weighted event selection.
export function nextRandomWord(state: number): number {
  let word = state;
  word ^= word << 13;
  word ^= word >>> 17;
  word ^= word << 5;
  return word >>> 0;
}
