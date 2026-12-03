const cornerFacelet = [
  [8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11],
  [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51]
];

const edgeFacelet = [
  [5, 10], [7, 19], [3, 37], [1, 46],
  [32, 16], [28, 25], [30, 43], [34, 52],
  [23, 12], [21, 41], [50, 39], [48, 14]
];

const cornerColor = [
  ['U', 'R', 'F'], ['U', 'F', 'L'], ['U', 'L', 'B'], ['U', 'B', 'R'],
  ['D', 'F', 'R'], ['D', 'L', 'F'], ['D', 'B', 'L'], ['D', 'R', 'B']
];

const edgeColor = [
  ['U', 'R'], ['U', 'F'], ['U', 'L'], ['U', 'B'],
  ['D', 'R'], ['D', 'F'], ['D', 'L'], ['D', 'B'],
  ['F', 'R'], ['F', 'L'], ['B', 'L'], ['B', 'R']
];

const MOVE_NAMES = [
  'U', 'U2', "U'", 'D', 'D2', "D'",
  'R', 'R2', "R'", 'L', 'L2', "L'",
  'F', 'F2', "F'", 'B', 'B2', "B'"
];

const SOLVED_STR = 'UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB';

class RubiksCubeSolver {
  constructor(initialState) {
    this.state = initialState.split('');
    this.cp = new Int8Array(8);
    this.co = new Int8Array(8);
    this.ep = new Int8Array(12);
    this.eo = new Int8Array(12);
  }

  parseToCubie() {
    for (let i = 0; i < 8; i++) {
      for (let ori = 0; ori < 3; ori++) {
        const c0 = this.state[cornerFacelet[i][ori]];
        if (c0 === 'U' || c0 === 'D') {
          this.co[i] = ori;
          const col1 = this.state[cornerFacelet[i][(ori + 1) % 3]];
          const col2 = this.state[cornerFacelet[i][(ori + 2) % 3]];
          for (let j = 0; j < 8; j++) {
            if (c0 === cornerColor[j][0] && col1 === cornerColor[j][1] && col2 === cornerColor[j][2]) {
              this.cp[i] = j;
              break;
            }
          }
          break;
        }
      }
    }

    for (let i = 0; i < 12; i++) {
      const e0 = this.state[edgeFacelet[i][0]];
      const e1 = this.state[edgeFacelet[i][1]];
      for (let j = 0; j < 12; j++) {
        if (e0 === edgeColor[j][0] && e1 === edgeColor[j][1]) {
          this.ep[i] = j;
          this.eo[i] = 0;
          break;
        }
        if (e0 === edgeColor[j][1] && e1 === edgeColor[j][0]) {
          this.ep[i] = j;
          this.eo[i] = 1;
          break;
        }
      }
    }
  }

  validateCube() {
    if (
      this.state[4] !== 'U' || this.state[13] !== 'R' || this.state[22] !== 'F' ||
      this.state[31] !== 'D' || this.state[40] !== 'L' || this.state[49] !== 'B'
    ) {
      return false;
    }

    this.cp.fill(-1);
    this.co.fill(-1);
    this.ep.fill(-1);
    this.eo.fill(-1);
    this.parseToCubie();

    const seenC = new Array(8).fill(false);
    let coSum = 0;
    for (let i = 0; i < 8; i++) {
      if (this.cp[i] < 0 || this.cp[i] >= 8 || seenC[this.cp[i]]) return false;
      seenC[this.cp[i]] = true;
      coSum += this.co[i];
    }
    if (coSum % 3 !== 0) return false;

    const seenE = new Array(12).fill(false);
    let eoSum = 0;
    for (let i = 0; i < 12; i++) {
      if (this.ep[i] < 0 || this.ep[i] >= 12 || seenE[this.ep[i]]) return false;
      seenE[this.ep[i]] = true;
      eoSum += this.eo[i];
    }
    if (eoSum % 2 !== 0) return false;

    let cPar = 0, ePar = 0;
    for (let i = 0; i < 8; i++)
      for (let j = i + 1; j < 8; j++)
        if (this.cp[i] > this.cp[j]) cPar ^= 1;

    for (let i = 0; i < 12; i++)
      for (let j = i + 1; j < 12; j++)
        if (this.ep[i] > this.ep[j]) ePar ^= 1;

    return cPar === ePar;
  }

  rotateFace(offset) {
    const s = this.state;
    const t0 = s[offset], t1 = s[offset + 1], t2 = s[offset + 2],
          t3 = s[offset + 3], t4 = s[offset + 4], t5 = s[offset + 5],
          t6 = s[offset + 6], t7 = s[offset + 7], t8 = s[offset + 8];
    s[offset] = t6; s[offset + 1] = t3; s[offset + 2] = t0;
    s[offset + 3] = t7; s[offset + 4] = t4; s[offset + 5] = t1;
    s[offset + 6] = t8; s[offset + 7] = t5; s[offset + 8] = t2;
  }

  turnU() {
    this.rotateFace(0);
    const s = this.state;
    for (let i = 0; i < 3; i++) {
      const temp = s[45 + i];
      s[45 + i] = s[36 + i];
      s[36 + i] = s[18 + i];
      s[18 + i] = s[9 + i];
      s[9 + i] = temp;
    }
  }

  turnD() {
    this.rotateFace(27);
    const s = this.state;
    for (let i = 0; i < 3; i++) {
      const temp = s[24 + i];
      s[24 + i] = s[42 + i];
      s[42 + i] = s[51 + i];
      s[51 + i] = s[15 + i];
      s[15 + i] = temp;
    }
  }

  turnR() {
    this.rotateFace(9);
    const s = this.state;
    const t1 = s[8], t2 = s[5], t3 = s[2];
    s[8] = s[26]; s[5] = s[23]; s[2] = s[20];
    s[26] = s[35]; s[23] = s[32]; s[20] = s[29];
    s[35] = s[45]; s[32] = s[48]; s[29] = s[51];
    s[45] = t1; s[48] = t2; s[51] = t3;
  }

  turnL() {
    this.rotateFace(36);
    const s = this.state;
    const t1 = s[0], t2 = s[3], t3 = s[6];
    s[0] = s[53]; s[3] = s[50]; s[6] = s[47];
    s[53] = s[33]; s[50] = s[30]; s[47] = s[27];
    s[33] = s[24]; s[30] = s[21]; s[27] = s[18];
    s[24] = t1; s[21] = t2; s[18] = t3;
  }

  turnF() {
    this.rotateFace(18);
    const s = this.state;
    const t1 = s[6], t2 = s[7], t3 = s[8];
    s[6] = s[44]; s[7] = s[41]; s[8] = s[38];
    s[44] = s[29]; s[41] = s[28]; s[38] = s[27];
    s[29] = s[9]; s[28] = s[12]; s[27] = s[15];
    s[9] = t1; s[12] = t2; s[15] = t3;
  }

  turnB() {
    this.rotateFace(45);
    const s = this.state;
    const t1 = s[2], t2 = s[1], t3 = s[0];
    s[2] = s[11]; s[1] = s[14]; s[0] = s[17];
    s[11] = s[35]; s[14] = s[34]; s[17] = s[33];
    s[35] = s[42]; s[34] = s[39]; s[33] = s[36];
    s[42] = t1; s[39] = t2; s[36] = t3;
  }

  isSolved() {
    return this.state.join('') === SOLVED_STR;
  }

  getHeuristic() {
    this.parseToCubie();
    let cornerMisplaced = 0, edgeMisplaced = 0;
    for (let i = 0; i < 8; i++) {
      if (this.cp[i] !== i || this.co[i] !== 0) cornerMisplaced++;
    }
    for (let i = 0; i < 12; i++) {
      if (this.ep[i] !== i || this.eo[i] !== 0) edgeMisplaced++;
    }
    return Math.max(Math.floor(cornerMisplaced / 4), Math.floor(edgeMisplaced / 4));
  }

  applyMove(moveIdx) {
    const face = Math.floor(moveIdx / 3);
    const times = (moveIdx % 3) + 1;
    for (let i = 0; i < times; i++) {
      if (face === 0) this.turnU();
      else if (face === 1) this.turnD();
      else if (face === 2) this.turnR();
      else if (face === 3) this.turnL();
      else if (face === 4) this.turnF();
      else if (face === 5) this.turnB();
    }
  }

  dfs(g, bound, lastFace, path) {
    const f = g + this.getHeuristic();
    if (f > bound) return false;
    if (this.isSolved()) return true;

    const invOffsets = [2, 1, 0];
    for (let i = 0; i < 18; i++) {
      const currentFace = Math.floor(i / 3);
      if (currentFace === lastFace) continue;
      if (currentFace === 3 && lastFace === 2) continue;
      if (currentFace === 1 && lastFace === 0) continue;
      if (currentFace === 5 && lastFace === 4) continue;

      this.applyMove(i);
      path.push(MOVE_NAMES[i]);

      if (this.dfs(g + 1, bound, currentFace, path)) return true;

      path.pop();
      this.applyMove(currentFace * 3 + invOffsets[i % 3]);
    }
    return false;
  }

  solve() {
    if (!this.validateCube()) {
      throw new Error('Physically unsolvable cube state (check centers, twisted corners, or flipped edges).');
    }
    if (this.isSolved()) return 'SOLVED';

    const path = [];
    let bound = this.getHeuristic();

    while (bound <= 10) {
      if (this.dfs(0, bound, -1, path)) {
        return path.join(' ');
      }
      bound++;
    }
    throw new Error('Scramble too deep for browser IDA* solver (try up to 10 moves).');
  }
}

export function solveCubeState(stateString) {
  const clean = stateString.trim().toUpperCase();
  if (clean.length !== 54 || !/^[URFDLB]{54}$/.test(clean)) {
    throw new Error('Invalid cube state. Must be 54 characters using U, R, F, D, L, B.');
  }
  const counts = { U: 0, R: 0, F: 0, D: 0, L: 0, B: 0 };
  for (const ch of clean) counts[ch]++;
  for (const [color, count] of Object.entries(counts)) {
    if (count !== 9) {
      throw new Error(`Invalid cube: expected 9 "${color}" stickers, found ${count}.`);
    }
  }
  const solver = new RubiksCubeSolver(clean);
  return solver.solve();
}