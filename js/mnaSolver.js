/**
 * Numerical Modified Nodal Analysis (MNA) Circuit Solver
 * - Supports complex phasor voltages (Re, Im) so 3-phase AC (220V L-N / 381V L-L)
 *   and DC / 1-phase AC solve physically in the exact same linear system.
 * - Computes nodal voltages V[node] and branch currents I = (Va - Vb) / R via Ohm's law.
 * - Includes SPICE-style GMIN (1e-9 S) grounding for numerical stability on floating subcircuits.
 * - Provides a dedicated 1V test-source resistance solver for the Ohmmeter / Continuity Buzzer.
 */

export function cAdd(a, b) { return { re: a.re + b.re, im: a.im + b.im }; }
export function cSub(a, b) { return { re: a.re - b.re, im: a.im - b.im }; }
export function cMul(a, b) { return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }; }
export function cDiv(a, b) {
  const denom = b.re * b.re + b.im * b.im;
  if (denom < 1e-24) return { re: 0, im: 0 };
  return { re: (a.re * b.re + a.im * b.im) / denom, im: (a.im * b.re - a.re * b.im) / denom };
}
export function cScale(a, s) { return { re: a.re * s, im: a.im * s }; }
export function cAbs(a) { return Math.hypot(a.re, a.im); }

/**
 * Solves complex linear system A * x = b using Gaussian elimination with partial pivoting.
 * A is n x n array of {re, im}, b is length n array of {re, im}.
 */
export function solveComplexLinearSystem(A, b) {
  const n = b.length;
  if (n === 0) return [];

  // Deep copy augmented matrix
  const M = new Array(n);
  for (let i = 0; i < n; i++) {
    M[i] = new Array(n + 1);
    for (let j = 0; j < n; j++) {
      M[i][j] = { re: A[i][j].re, im: A[i][j].im };
    }
    M[i][n] = { re: b[i].re, im: b[i].im };
  }

  for (let col = 0; col < n; col++) {
    // Partial pivot by largest magnitude
    let pivotRow = col;
    let maxMag = cAbs(M[col][col]);
    for (let row = col + 1; row < n; row++) {
      const mag = cAbs(M[row][col]);
      if (mag > maxMag) {
        maxMag = mag;
        pivotRow = row;
      }
    }

    if (maxMag < 1e-18) continue;

    if (pivotRow !== col) {
      const tmp = M[col];
      M[col] = M[pivotRow];
      M[pivotRow] = tmp;
    }

    const pivot = M[col][col];
    for (let row = col + 1; row < n; row++) {
      const factor = cDiv(M[row][col], pivot);
      if (cAbs(factor) < 1e-18) continue;
      M[row][col] = { re: 0, im: 0 };
      for (let k = col + 1; k <= n; k++) {
        M[row][k] = cSub(M[row][k], cMul(factor, M[col][k]));
      }
    }
  }

  // Back substitution
  const x = new Array(n).fill(null).map(() => ({ re: 0, im: 0 }));
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i][n];
    for (let j = i + 1; j < n; j++) {
      sum = cSub(sum, cMul(M[i][j], x[j]));
    }
    const diag = M[i][i];
    x[i] = cAbs(diag) > 1e-18 ? cDiv(sum, diag) : { re: 0, im: 0 };
  }
  return x;
}

/**
 * MNA Network Builder
 * Nodes are string keys (e.g. "net_0", "net_1"). Reference ground is always key "GND_REF" (voltage = 0+0j).
 */
export class MNANetwork {
  constructor() {
    this.nodeIndex = new Map(); // key -> 0..N-1 (excluding GND_REF)
    this.resistors = [];        // { a, b, g }
    this.currentSources = [];   // { a, b, I: {re, im} } current flows a -> b
    this.voltageSources = [];   // { id, pos, neg, V: {re, im} } V(pos) - V(neg) = V
  }

  _ensureNode(key) {
    if (key === 'GND_REF') return -1;
    if (!this.nodeIndex.has(key)) {
      this.nodeIndex.set(key, this.nodeIndex.size);
    }
    return this.nodeIndex.get(key);
  }

  addResistor(a, b, resistanceOhms) {
    if (a === b) return;
    const R = Math.max(1e-4, resistanceOhms);
    this._ensureNode(a);
    this._ensureNode(b);
    this.resistors.push({ a, b, g: 1 / R });
  }

  addCurrentSource(fromNode, toNode, currentComplex) {
    if (fromNode === toNode) return;
    this._ensureNode(fromNode);
    this._ensureNode(toNode);
    this.currentSources.push({ a: fromNode, b: toNode, I: currentComplex });
  }

  addVoltageSource(id, posNode, negNode, voltageComplex) {
    if (posNode === negNode) return;
    this._ensureNode(posNode);
    this._ensureNode(negNode);
    this.voltageSources.push({ id, pos: posNode, neg: negNode, V: voltageComplex });
  }

  solve() {
    const N = this.nodeIndex.size;
    const M = this.voltageSources.length;
    const dim = N + M;
    if (dim === 0) {
      return { voltages: new Map([['GND_REF', { re: 0, im: 0 }]]), sourceCurrents: new Map() };
    }

    const A = Array.from({ length: dim }, () =>
      Array.from({ length: dim }, () => ({ re: 0, im: 0 }))
    );
    const rhs = Array.from({ length: dim }, () => ({ re: 0, im: 0 }));

    // Tiny GMIN shunt to GND_REF on every node so floating islands never become singular
    const GMIN = 1e-9;
    for (let i = 0; i < N; i++) {
      A[i][i].re += GMIN;
    }

    // Stamp conductances
    for (const r of this.resistors) {
      const ia = this._ensureNode(r.a);
      const ib = this._ensureNode(r.b);
      if (ia >= 0) A[ia][ia].re += r.g;
      if (ib >= 0) A[ib][ib].re += r.g;
      if (ia >= 0 && ib >= 0) {
        A[ia][ib].re -= r.g;
        A[ib][ia].re -= r.g;
      }
    }

    // Stamp current sources (I flows from a -> b)
    for (const cs of this.currentSources) {
      const ia = this._ensureNode(cs.a);
      const ib = this._ensureNode(cs.b);
      if (ia >= 0) {
        rhs[ia].re -= cs.I.re;
        rhs[ia].im -= cs.I.im;
      }
      if (ib >= 0) {
        rhs[ib].re += cs.I.re;
        rhs[ib].im += cs.I.im;
      }
    }

    // Stamp independent voltage sources
    for (let k = 0; k < M; k++) {
      const vs = this.voltageSources[k];
      const row = N + k;
      const ip = this._ensureNode(vs.pos);
      const ineg = this._ensureNode(vs.neg);
      if (ip >= 0) {
        A[ip][row].re += 1;
        A[row][ip].re += 1;
      }
      if (ineg >= 0) {
        A[ineg][row].re -= 1;
        A[row][ineg].re -= 1;
      }
      rhs[row].re += vs.V.re;
      rhs[row].im += vs.V.im;
    }

    const sol = solveComplexLinearSystem(A, rhs);
    const voltages = new Map([['GND_REF', { re: 0, im: 0 }]]);
    for (const [key, idx] of this.nodeIndex.entries()) {
      voltages.set(key, sol[idx] || { re: 0, im: 0 });
    }

    const sourceCurrents = new Map();
    for (let k = 0; k < M; k++) {
      // Convention: positive current leaves the positive terminal
      const cur = sol[N + k] || { re: 0, im: 0 };
      sourceCurrents.set(this.voltageSources[k].id, { re: -cur.re, im: -cur.im });
    }

    return { voltages, sourceCurrents };
  }
}
