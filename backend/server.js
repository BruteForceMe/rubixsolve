const express = require('express');
const cors = require('cors');
const Cube = require('cubejs');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const SOLVED_STATE = 'UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB';
const EXPECTED_CENTERS = { 4: 'U', 13: 'R', 22: 'F', 31: 'D', 40: 'L', 49: 'B' };

// Pre-build Kociemba pruning tables once on server startup (~1.5s)
console.log('Initializing Kociemba Two-Phase solver tables...');
const initStart = Date.now();
Cube.initSolver();
console.log(`Solver ready in ${Date.now() - initStart}ms`);

function validateStickers(state) {
  if (typeof state !== 'string') return 'Cube state must be a string.';
  const clean = state.trim().toUpperCase();
  if (clean.length !== 54 || !/^[URFDLB]{54}$/.test(clean)) {
    return 'Cube state must be exactly 54 characters using U, R, F, D, L, B.';
  }

  const counts = { U: 0, R: 0, F: 0, D: 0, L: 0, B: 0 };
  for (const ch of clean) counts[ch]++;

  const badCounts = Object.entries(counts)
    .filter(([, count]) => count !== 9)
    .map(([color, count]) => `${color}=${count}`);

  if (badCounts.length > 0) {
    return `Invalid sticker counts (each must be 9): ${badCounts.join(', ')}`;
  }

  for (const [idx, expected] of Object.entries(EXPECTED_CENTERS)) {
    if (clean[idx] !== expected) {
      return `Center sticker at index ${idx} must be ${expected}.`;
    }
  }

  return null;
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', engine: 'Kociemba Two-Phase' });
});

app.post('/api/solve', (req, res) => {
  const rawState = req.body?.scramble || req.body?.state;
  const validationError = validateStickers(rawState);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const clean = rawState.trim().toUpperCase();
  if (clean === SOLVED_STATE) {
    return res.json({ solution: 'SOLVED', moves: [], timeMs: 0 });
  }

  try {
    const start = Date.now();
    const cube = Cube.fromString(clean);
    const solution = cube.solve().trim();
    const moves = solution ? solution.split(/\s+/) : [];
    return res.json({ solution, moves, timeMs: Date.now() - start });
  } catch (err) {
    return res.status(400).json({
      error: 'Physically impossible cube state (check for a twisted corner, flipped edge, or swapped pieces).',
    });
  }
});

app.listen(PORT, () => {
  console.log(`Rubik's Cube Solver API listening on port ${PORT}`);
});