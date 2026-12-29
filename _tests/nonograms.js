// Solves a nonogram the way a person would: one row or column at a time,
// filling in only what must be true, and never guessing. If it gets all the
// way, the puzzle is fair and has exactly one answer. Used by check.js.

// What's certain about one line, given its clue and what's known so far
// (1 filled, 0 empty, null not known yet). Returns null if nothing fits.
function solveLine(clue, known) {
  const n = known.length, blocks = clue[0] === 0 ? [] : clue;
  const canFill = Array(n).fill(false), canEmpty = Array(n).fill(false);
  const memo = new Map();
  const fits = (i, b) => {              // can blocks b onwards go in squares i onwards?
    if (i >= n) return b === blocks.length;
    const key = i * 100 + b;
    if (memo.has(key)) return memo.get(key);
    let ok = false;
    if (known[i] !== 1 && fits(i + 1, b)) { ok = true; canEmpty[i] = true; }
    const end = i + blocks[b];
    if (b < blocks.length && end <= n && !known.slice(i, end).includes(0) && known[end] !== 1 && fits(end + 1, b + 1)) {
      ok = true;
      for (let k = i; k < end; k++) canFill[k] = true;
      if (end < n) canEmpty[end] = true;
    }
    memo.set(key, ok);
    return ok;
  };
  if (!fits(0, 0)) return null;
  return known.map((_, i) => (canFill[i] && canEmpty[i] ? null : canFill[i] ? 1 : 0));
}

// Returns { solved, passes }: how many times round the whole grid it took is
// a rough guide to how hard the puzzle is.
function solve({ w, h, rowClues, colClues }) {
  const grid = Array(w * h).fill(null);
  for (let passes = 1; ; passes++) {
    let changed = false;
    const line = (clue, squares) => {
      const next = solveLine(clue, squares.map(i => grid[i]));
      if (!next) throw new Error('the clues contradict each other');
      next.forEach((v, k) => { if (v !== grid[squares[k]]) { grid[squares[k]] = v; changed = true; } });
    };
    rowClues.forEach((c, y) => line(c, Array.from({ length: w }, (_, x) => y * w + x)));
    colClues.forEach((c, x) => line(c, Array.from({ length: h }, (_, y) => y * w + x)));
    if (!grid.includes(null)) return { solved: true, passes, grid };
    if (!changed) return { solved: false, passes, grid };
  }
}

module.exports = { solve };
