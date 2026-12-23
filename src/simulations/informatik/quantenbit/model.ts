/**
 * Lernmodell für ein und zwei Qubits mit **reellen** Amplituden (Vorzeichen erlaubt).
 *
 * Ein Qubit: a·|0⟩ + b·|1⟩ mit a² + b² = 1, dargestellt als Pfeil auf dem Einheitskreis.
 * Zwei Qubits: Amplituden [c00, c01, c10, c11]; das erste Bit gehört zu Qubit 1 („Alice“),
 * das zweite zu Qubit 2 („Bob“). Die vollständige Quantenmechanik braucht komplexe Zahlen –
 * dieses Modell zeigt nur den reellen Teil davon.
 *
 * Alles sind reine Funktionen; Zufall kommt aus `seededRandom`.
 */
import { seededRandom } from '../../../sim-core';

export type Qubit = readonly [number, number];
export type Pair = readonly [number, number, number, number];

export const SQRT_HALF = Math.SQRT1_2;

/** Rundungsreste entfernen (|x| < 10⁻¹² ist 0, ±1/√2 und ±1 exakt). */
export function snap(x: number): number {
  if (Math.abs(x) < 1e-12) return 0;
  for (const exact of [1, 0.5, SQRT_HALF]) if (Math.abs(Math.abs(x) - exact) < 1e-12) return Math.sign(x) * exact;
  return x;
}

export const fromAngle = (deg: number): Qubit => {
  const t = (deg * Math.PI) / 180;
  return [snap(Math.cos(t)), snap(Math.sin(t))];
};

/** Winkel des Pfeils gegen die |0⟩-Achse in Grad, von −180 (ausgeschlossen) bis 180. */
export const angleOf = (s: Qubit): number => {
  const d = (Math.atan2(s[1], s[0]) * 180) / Math.PI;
  return Math.abs(d) < 1e-9 ? 0 : d;
};

/** Messwahrscheinlichkeiten [P(0), P(1)] = [a², b²]. */
export const probabilities = (s: Qubit): [number, number] => [snap(s[0] * s[0]), snap(s[1] * s[1])];

export const norm = (s: readonly number[]): number => s.reduce((sum, x) => sum + x * x, 0);

/* ---------------- Gatter auf einem Qubit ---------------- */

export type Gate = 'X' | 'Z' | 'H';
export const GATES: readonly Gate[] = ['X', 'Z', 'H'];
export const MAX_GATES = 4;

export function applyGate(g: Gate, s: Qubit): Qubit {
  const [a, b] = s;
  if (g === 'X') return [b, a];
  if (g === 'Z') return [a, snap(-b)];
  return [snap((a + b) * SQRT_HALF), snap((a - b) * SQRT_HALF)];
}

/** Alle drei Gatter spiegeln den Pfeil; der Winkel der Spiegelachse in Grad. */
export const mirrorAngle = (g: Gate): number => (g === 'X' ? 45 : g === 'Z' ? 0 : 22.5);

/** Liest eine Schaltung wie „HZH“; fremde Zeichen werden übergangen, höchstens 4 Gatter. */
export function parseCircuit(text: string): Gate[] {
  const out: Gate[] = [];
  for (const c of String(text).toUpperCase()) {
    if (out.length >= MAX_GATES) break;
    if (c === 'X' || c === 'Z' || c === 'H') out.push(c);
  }
  return out;
}

/** Zustände vor dem ersten und nach jedem Gatter. */
export function runCircuit(start: Qubit, gates: readonly Gate[]): Qubit[] {
  const out: Qubit[] = [start];
  for (const g of gates) out.push(applyGate(g, out[out.length - 1]!));
  return out;
}

export const finalState = (start: Qubit, gates: readonly Gate[]): Qubit => runCircuit(start, gates)[gates.length]!;

/**
 * Vergleich mit einer Münze: Jedes H wird durch einen fairen Münzwurf ersetzt, X dreht die
 * Münze um, Z tut nichts. Ergebnis: Wahrscheinlichkeit für „1“.
 */
export function coinProbability(startP1: number, gates: readonly Gate[]): number {
  let p = startP1;
  for (const g of gates) {
    if (g === 'H') p = 0.5;
    else if (g === 'X') p = 1 - p;
  }
  return p;
}

/* ---------------- Messen ---------------- */

/** Wirft mit dem Zufallswert r (0 ≤ r < 1) das Messergebnis aus. */
export const outcomeFor = (s: Qubit, r: number): 0 | 1 => (r < probabilities(s)[1] ? 1 : 0);

export const collapsed = (bit: 0 | 1): Qubit => (bit === 1 ? [0, 1] : [1, 0]);

/** Zufallsfolge zu einer Startnummer (die ersten Werte sind weggeworfen). */
export function randomFor(seed: number): () => number {
  const r = seededRandom(Math.trunc(seed) * 7919 + 271);
  r();
  r();
  return r;
}

/**
 * Ergebnisse von `count` Messungen **desselben** Qubits nacheinander: die erste ist zufällig,
 * danach ist der Zustand der gemessene und jede weitere Messung liefert dasselbe.
 */
export function repeatMeasure(s: Qubit, seed: number, count: number): (0 | 1)[] {
  const rand = randomFor(seed);
  const out: (0 | 1)[] = [];
  let state = s;
  for (let i = 0; i < count; i++) {
    const bit = outcomeFor(state, rand());
    out.push(bit);
    state = collapsed(bit);
  }
  return out;
}

/** `n` gleich vorbereitete Qubits, jedes einmal gemessen. */
export function sampleBits(s: Qubit, seed: number, n: number): Uint8Array {
  const rand = randomFor(seed);
  const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) out[i] = outcomeFor(s, rand());
  return out;
}

/** Laufende relative Häufigkeit der 1 nach 1, 2, …, n Messungen. */
export function runningShare(bits: Uint8Array): Float64Array {
  const out = new Float64Array(bits.length);
  let ones = 0;
  for (let i = 0; i < bits.length; i++) {
    ones += bits[i]!;
    out[i] = ones / (i + 1);
  }
  return out;
}

export const countOnes = (bits: Uint8Array, upTo = bits.length): number => {
  let ones = 0;
  for (let i = 0; i < Math.min(upTo, bits.length); i++) ones += bits[i]!;
  return ones;
};

/* ---------------- Zwei Qubits ---------------- */

export type PairOp = 'H1' | 'H2' | 'X1' | 'X2' | 'Z1' | 'Z2' | 'CN';
export const PAIR_OPS: readonly PairOp[] = ['H1', 'X1', 'Z1', 'H2', 'X2', 'Z2', 'CN'];
export const MAX_PAIR_OPS = 6;
export const BASIS = ['00', '01', '10', '11'] as const;
export const START_PAIR: Pair = [1, 0, 0, 0];

/** Kurzschreibweise im Link: H, X, Z für Qubit 1, klein für Qubit 2, C für CNOT. */
const LETTERS: Record<string, PairOp> = { H: 'H1', X: 'X1', Z: 'Z1', h: 'H2', x: 'X2', z: 'Z2', C: 'CN', c: 'CN' };
export const letterOf = (op: PairOp): string => (op === 'CN' ? 'C' : op[1] === '1' ? op[0]! : op[0]!.toLowerCase());

export function parsePairCircuit(text: string): PairOp[] {
  const out: PairOp[] = [];
  for (const c of String(text)) {
    if (out.length >= MAX_PAIR_OPS) break;
    const op = LETTERS[c];
    if (op) out.push(op);
  }
  return out;
}
export const formatPairCircuit = (ops: readonly PairOp[]): string => ops.map(letterOf).join('');

export function applyPairOp(op: PairOp, s: Pair): Pair {
  const out: [number, number, number, number] = [...s];
  if (op === 'CN') {
    // Steuerqubit ist Qubit 1: Nur wenn es 1 ist, wird Qubit 2 umgedreht
    out[2] = s[3];
    out[3] = s[2];
    return out;
  }
  const gate = op[0] as Gate;
  // Paare von Grundzuständen, die sich nur im betroffenen Qubit unterscheiden
  const pairs: readonly (readonly [number, number])[] = op[1] === '1' ? [[0, 2], [1, 3]] : [[0, 1], [2, 3]];
  for (const [i, j] of pairs) {
    const [a, b] = applyGate(gate, [s[i]!, s[j]!]);
    out[i] = a;
    out[j] = b;
  }
  return out;
}

export function runPair(ops: readonly PairOp[], start: Pair = START_PAIR): Pair[] {
  const out: Pair[] = [start];
  for (const op of ops) out.push(applyPairOp(op, out[out.length - 1]!));
  return out;
}
export const finalPair = (ops: readonly PairOp[], start: Pair = START_PAIR): Pair => runPair(ops, start)[ops.length]!;

export const pairProbabilities = (s: Pair): [number, number, number, number] => [snap(s[0] * s[0]), snap(s[1] * s[1]), snap(s[2] * s[2]), snap(s[3] * s[3])];

/** Wahrscheinlichkeit, dass Qubit `which` (1 oder 2) einzeln die 1 liefert. */
export const marginalOne = (s: Pair, which: 1 | 2): number => snap(which === 1 ? s[2] ** 2 + s[3] ** 2 : s[1] ** 2 + s[3] ** 2);

/** a·d − b·c; bei reellen Amplituden ist der Zustand genau dann ein Produkt, wenn das 0 ist. */
export const determinant = (s: Pair): number => snap(s[0] * s[3] - s[1] * s[2]);
export const isEntangled = (s: Pair): boolean => Math.abs(determinant(s)) > 1e-9;

export const product = (a: Qubit, b: Qubit): Pair => [snap(a[0] * b[0]), snap(a[0] * b[1]), snap(a[1] * b[0]), snap(a[1] * b[1])];

/** Messung beider Qubits mit dem Zufallswert r: Index 0 bis 3. */
export function pairOutcome(s: Pair, r: number): number {
  const p = pairProbabilities(s);
  let sum = 0;
  let last = 0;
  for (let i = 0; i < 4; i++) {
    if (p[i]! <= 0) continue;
    sum += p[i]!;
    last = i;
    if (r < sum) return i;
  }
  return last;
}

export const collapsedPair = (i: number): Pair => [0, 1, 2, 3].map((k) => (k === i ? 1 : 0)) as unknown as Pair;

/** Häufigkeiten der vier Ergebnisse bei `n` gleich vorbereiteten Paaren. */
export function samplePairs(s: Pair, seed: number, n: number): [number, number, number, number] {
  const rand = randomFor(seed);
  const out: [number, number, number, number] = [0, 0, 0, 0];
  for (let i = 0; i < n; i++) out[pairOutcome(s, rand())]! += 1;
  return out;
}

/** Was Alice mit ihrem Qubit macht, bevor Bob seines misst. */
export type AliceAction = 'nothing' | 'X' | 'Z' | 'H' | 'measure';
export const ALICE: readonly AliceAction[] = ['nothing', 'X', 'Z', 'H', 'measure'];

/** Bobs Wahrscheinlichkeit für 1, wenn Alice vorher `act` tut (bei „messen“ über beide Ergebnisse gemittelt). */
export function bobAfter(s: Pair, act: AliceAction): number {
  if (act === 'nothing') return marginalOne(s, 2);
  if (act === 'X' || act === 'Z' || act === 'H') return marginalOne(applyPairOp(`${act}1` as PairOp, s), 2);
  let total = 0;
  for (const bit of [0, 1]) {
    const c = [s[bit * 2]!, s[bit * 2 + 1]!] as const;
    const p = c[0] ** 2 + c[1] ** 2;
    if (p < 1e-12) continue;
    total += p * (c[1] ** 2 / p);
  }
  return snap(total);
}

/* ---------------- n Qubits, Suche, Störungen ---------------- */

export const MAX_QUBITS = 300;
export const amplitudeCount = (n: number): bigint => 1n << BigInt(Math.max(0, Math.min(MAX_QUBITS, Math.trunc(n))));

/** Speicher in Byte, wenn jede (komplexe) Amplitude zwei Zahlen zu je 8 Byte braucht. */
export const amplitudeBytes = (n: number): bigint => amplitudeCount(n) * 16n;

export interface SizeUnit {
  value: number;
  unit: string;
}
const UNITS = ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB', 'EiB'] as const;
/** Größte passende Zweierpotenz-Einheit; jenseits von EiB bleibt der Wert groß (EiB). */
export function inUnits(bytes: bigint): SizeUnit {
  let i = 0;
  let v = bytes;
  while (i < UNITS.length - 1 && v >= 1024n) {
    v /= 1024n;
    i++;
  }
  return { value: Number(v), unit: UNITS[i]! };
}

/** Klassisch durchprobieren: im Mittel (N + 1) / 2, schlimmstenfalls N Versuche. */
export const classicalAverage = (n: number): number => (n + 1) / 2;
/** Grover-Verfahren: etwa (π/4)·√N Aufrufe (ideal, ohne Störungen). */
export const groverCalls = (n: number): number => Math.max(1, Math.floor((Math.PI / 4) * Math.sqrt(n)));

/** Anteil der Durchläufe ohne einen einzigen Fehler, wenn jedes Gatter mit Wahrscheinlichkeit p schiefgeht. */
export const cleanShare = (p: number, gates: number): number => Math.pow(1 - p, gates);
/** Höchste Zahl von Gattern, bei der noch mindestens die Hälfte der Durchläufe fehlerfrei ist. */
export const halfLife = (p: number): number => Math.floor(Math.log(0.5) / Math.log(1 - p));
