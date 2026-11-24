const express = require('express');
const { execFile } = require('child_process');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Rubik Cube Solver Backend is online',
    timestamp: new Date().toISOString()
  });
});

app.post('/api/solve', (req, res) => {
  const { scramble } = req.body;

  if (!scramble || typeof scramble !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid "scramble" parameter.' });
  }

  const cleanScramble = scramble.trim().toUpperCase();

  if (cleanScramble.length !== 54 || !/^[URFDLB]{54}$/.test(cleanScramble)) {
    return res.status(400).json({
      error: 'Invalid cube state. Must be 54 characters using only U, R, F, D, L, B.'
    });
  }

  const counts = { U: 0, R: 0, F: 0, D: 0, L: 0, B: 0 };
  for (const ch of cleanScramble) counts[ch]++;
  for (const [color, count] of Object.entries(counts)) {
    if (count !== 9) {
      return res.status(400).json({
        error: `Invalid cube: expected 9 "${color}" stickers, found ${count}.`
      });
    }
  }

  const binaryName = process.platform === 'win32' ? 'solver.exe' : 'solver';
  const solverPath = path.join(__dirname, binaryName);

  execFile(solverPath, [cleanScramble], { cwd: __dirname, timeout: 15000 }, (error, stdout, stderr) => {
    if (error) {
      if (error.killed) {
        return res.status(408).json({
          error: 'Solver timed out. Try a shallower scramble (up to 10-12 moves).'
        });
      }
      console.error('[EXEC ERROR]', error.message);
      return res.status(500).json({
        error: 'Failed to compute solution.',
        details: stderr || error.message
      });
    }

    const solution = stdout.trim();
    if (solution.startsWith('Error:')) {
      return res.status(400).json({ error: solution });
    }

    console.log(`[SOLVE SUCCESS] Output: ${solution}`);
    return res.json({
      success: true,
      solution,
      isSolved: solution === 'SOLVED'
    });
  });
});

app.listen(PORT, () => {
  console.log(`Rubik Solver Backend running on port ${PORT}`);
});