/**
 * Rechenlogik der Addierer: Halb- und Volladdierer, Ripple-Carry-Addierwerk,
 * Gatternetz mit Laufzeit. Ohne Zeichencode, mit Tests in
 * `tests/addierer.test.ts`.
 *
 * Zwei Wege führen zum selben Ergebnis und werden in den Tests verglichen:
 * die Rechnung Stelle für Stelle (`ripple`) und das Gatternetz (`netlist`,
 * `simulate`), das nur XOR, UND und ODER mit zwei Eingängen kennt.
 */
import { buildCircuit, type Circuit } from '../../../sim-core/info';

export type Bit = 0 | 1;

export const bit = (v: unknown): Bit => (v ? 1 : 0);

/* ------------------------------ Bausteine ----------------------------- */

export interface HalfResult {
  s: Bit;
  c: Bit;
}

/** Halbaddierer: Summe mit XOR, Übertrag mit UND. */
export function halfAdd(a: Bit, b: Bit): HalfResult {
  return { s: (a ^ b) as Bit, c: (a & b) as Bit };
}

/**
 * Falscher Versuch: Summe mit ODER statt XOR. Nur zum Vergleich in der
 * Ansicht „Halbaddierer“; bei 1 + 1 entsteht 3 statt 2.
 */
export function orAdd(a: Bit, b: Bit): HalfResult {
  return { s: (a | b) as Bit, c: (a & b) as Bit };
}

export interface FullResult {
  /** Erster Halbaddierer: A und B. */
  first: HalfResult;
  /** Zweiter Halbaddierer: Zwischensumme und eingehender Übertrag. */
  second: HalfResult;
  s: Bit;
  c: Bit;
}

/** Volladdierer aus zwei Halbaddierern und einem ODER. */
export function fullAdd(a: Bit, b: Bit, cin: Bit): FullResult {
  const first = halfAdd(a, b);
  const second = halfAdd(first.s, cin);
  return { first, second, s: second.s, c: (first.c | second.c) as Bit };
}

/** Der Wert, den die zwei Ausgänge als Binärzahl „Ü S“ darstellen. */
export const outputValue = (r: { s: Bit; c: Bit }): number => r.c * 2 + r.s;

/** Zeile der Wahrheitstafel aus den Eingängen (erster Eingang vorn). */
export const rowOf = (inputs: readonly Bit[]): number => inputs.reduce<number>((a, b) => a * 2 + b, 0);

/** Eingänge der Zeile `k` bei `n` Eingängen. */
export const inputsOfRow = (k: number, n: number): Bit[] => Array.from({ length: n }, (_, i) => bit((k >> (n - 1 - i)) & 1));

/* ------------------------------ Addierwerk ---------------------------- */

export type Width = 4 | 8;

/** Womit Stelle 0 gebaut ist. */
export type FirstStage = 'voll' | 'halb';

export interface AdderSpec {
  n: Width;
  first: FirstStage;
}

export interface Operands {
  x: number;
  y: number;
  /** Übertrag in Stelle 0 (nur mit Volladdierer). */
  cin: Bit;
}

export const widthOf = (v: unknown): Width => (String(v) === '8' ? 8 : 4);
export const maxValue = (n: Width): number => (1 << n) - 1;

/**
 * Zahl auf die Breite begrenzen. Kaputte Links (negativ, zu groß, keine Zahl)
 * führen zu einem gültigen Wert statt zu einem Fehler.
 */
export function clampOperand(v: unknown, n: Width): number {
  const x = Math.round(Number(v));
  if (!Number.isFinite(x)) return 0;
  return Math.min(maxValue(n), Math.max(0, x));
}

/** Operanden gültig machen; mit Halbaddierer an Stelle 0 gibt es keinen Eingangsübertrag. */
export function operands(spec: AdderSpec, x: unknown, y: unknown, cin: unknown): Operands {
  return { x: clampOperand(x, spec.n), y: clampOperand(y, spec.n), cin: spec.first === 'halb' ? 0 : bit(cin) };
}

/** Bit Nr. `i` (0 = niedrigste Stelle). */
export const bitAt = (v: number, i: number): Bit => bit((v >> i) & 1);

export interface Stage {
  i: number;
  kind: FirstStage;
  a: Bit;
  b: Bit;
  /** Eingehender Übertrag. */
  cin: Bit;
  s: Bit;
  /** Ausgehender Übertrag. */
  c: Bit;
}

export interface RippleResult {
  stages: Stage[];
  /** Überträge c₀ … c_n. */
  carries: Bit[];
  /** Summenbits als Zahl (ohne den letzten Übertrag). */
  sum: number;
  /** Überlauf: c_n = 1. */
  overflow: boolean;
  /** Wahrer Wert x + y + cin. */
  total: number;
}

/** Addition Stelle für Stelle, wie im Ripple-Carry-Addierwerk. */
export function ripple(spec: AdderSpec, op: Operands): RippleResult {
  const stages: Stage[] = [];
  const carries: Bit[] = [spec.first === 'halb' ? 0 : op.cin];
  let sum = 0;
  for (let i = 0; i < spec.n; i++) {
    const a = bitAt(op.x, i);
    const b = bitAt(op.y, i);
    const cin = carries[i]!;
    const kind: FirstStage = i === 0 ? spec.first : 'voll';
    const r = kind === 'halb' ? halfAdd(a, b) : fullAdd(a, b, cin);
    stages.push({ i, kind, a, b, cin, s: r.s, c: r.c });
    carries.push(r.c);
    sum += r.s << i;
  }
  return { stages, carries, sum, overflow: carries[spec.n] === 1, total: sum + (carries[spec.n]! << spec.n) };
}

/* ------------------------------ Gatternetz ---------------------------- */

export type GateKind = 'xor' | 'and' | 'or';

export interface Gate {
  kind: GateKind;
  /** Name des Ausgangssignals. */
  out: string;
  a: string;
  b: string;
  /** Stelle im Addierwerk. */
  bit: number;
}

export interface Netlist {
  spec: AdderSpec;
  /** Gatter in der Reihenfolge, in der sie von links nach rechts liegen. */
  gates: Gate[];
  /** Alle Signalnamen: zuerst die Eingänge, dann die Gatterausgänge. */
  signals: string[];
  index: Map<string, number>;
  /** Je Gatter [Art, Eingang 1, Eingang 2, Ausgang] als Signalnummern. */
  code: Int32Array;
}

/** Name des Übertragssignals vor Stelle `i` (nach Stelle i − 1). */
export const carryName = (i: number): string => `c${i}`;
export const sumName = (i: number): string => `s${i}`;

/**
 * Gatternetz des Addierwerks. Je Stelle: x = A ⊕ B, g = A ∧ B, s = x ⊕ c,
 * t = x ∧ c, c' = g ∨ t; mit Halbaddierer an Stelle 0 nur s = A ⊕ B und
 * c' = A ∧ B.
 */
export function netlist(spec: AdderSpec): Netlist {
  const gates: Gate[] = [];
  const signals: string[] = [];
  for (let i = 0; i < spec.n; i++) signals.push(`a${i}`, `b${i}`);
  signals.push(carryName(0));
  const add = (kind: GateKind, out: string, a: string, b: string, k: number) => {
    gates.push({ kind, out, a, b, bit: k });
    signals.push(out);
  };
  for (let i = 0; i < spec.n; i++) {
    if (i === 0 && spec.first === 'halb') {
      add('xor', sumName(0), 'a0', 'b0', 0);
      add('and', carryName(1), 'a0', 'b0', 0);
      continue;
    }
    add('xor', `x${i}`, `a${i}`, `b${i}`, i);
    add('and', `g${i}`, `a${i}`, `b${i}`, i);
    add('xor', sumName(i), `x${i}`, carryName(i), i);
    add('and', `t${i}`, `x${i}`, carryName(i), i);
    add('or', carryName(i + 1), `g${i}`, `t${i}`, i);
  }
  const index = new Map(signals.map((s, i) => [s, i]));
  const KIND: Record<GateKind, number> = { xor: 0, and: 1, or: 2 };
  const code = new Int32Array(gates.length * 4);
  gates.forEach((g, i) => code.set([KIND[g.kind], index.get(g.a)!, index.get(g.b)!, index.get(g.out)!], 4 * i));
  return { spec, gates, signals, index, code };
}

/** Zahl der Gatter: Halbaddierer 2, Volladdierer 5. */
export const gateCount = (spec: AdderSpec): number => 5 * spec.n - (spec.first === 'halb' ? 3 : 0);

export const HALF_GATES = 2;
export const FULL_GATES = 5;

export interface Timeline {
  net: Netlist;
  /** Signale je Zeitschritt: frames[t][Signalnummer]; t = 0 … end. */
  frames: Uint8Array[];
  /** Letzter Zeitschritt, in dem sich etwas ändert. */
  end: number;
  /** Je Signal der Zeitpunkt der letzten Änderung (0 = nie geändert). */
  lastChange: number[];
}

/** Eingangswerte im Zustand t = 0 (alle Gatterausgänge noch 0). */
function startFrame(net: Netlist, op: Operands): Uint8Array {
  const f = new Uint8Array(net.signals.length);
  for (let i = 0; i < net.spec.n; i++) {
    f[2 * i] = bitAt(op.x, i);
    f[2 * i + 1] = bitAt(op.y, i);
  }
  f[2 * net.spec.n] = net.spec.first === 'halb' ? 0 : op.cin;
  return f;
}

/** Ein Zeitschritt: jedes Gatter rechnet mit den Werten des vorigen Schritts. */
function nextFrame(net: Netlist, prev: Uint8Array): Uint8Array {
  const f = prev.slice();
  const code = net.code;
  for (let k = 0; k < code.length; k += 4) {
    const a = prev[code[k + 1]!]!;
    const b = prev[code[k + 2]!]!;
    f[code[k + 3]!] = code[k] === 0 ? a ^ b : code[k] === 1 ? a & b : a | b;
  }
  return f;
}

/**
 * Gatternetz mit Laufzeit: Vor t = 0 liegen überall 0, bei t = 0 werden die
 * Zahlen angelegt. Jedes Gatter braucht eine Zeiteinheit.
 */
export function simulate(net: Netlist, op: Operands): Timeline {
  const frames: Uint8Array[] = [startFrame(net, op)];
  const lastChange = net.signals.map(() => 0);
  // Ein Netz ohne Rückkopplung ist spätestens nach so vielen Schritten fertig
  for (let t = 1; t <= net.gates.length + 1; t++) {
    const prev = frames[t - 1]!;
    const next = nextFrame(net, prev);
    let changed = false;
    for (let i = 0; i < next.length; i++)
      if (next[i] !== prev[i]) {
        changed = true;
        lastChange[i] = t;
      }
    if (!changed) break;
    frames.push(next);
  }
  return { net, frames, end: frames.length - 1, lastChange };
}

/** Wert eines Signals zum Zeitpunkt `t` (außerhalb wird auf den Rand begrenzt). */
export function signalAt(tl: Timeline, name: string, t: number): Bit {
  const f = tl.frames[clampTime(tl, t)]!;
  const i = tl.net.index.get(name);
  return i === undefined ? 0 : bit(f[i]);
}

export const clampTime = (tl: Timeline, t: number): number => {
  const k = Math.round(Number(t));
  return Number.isFinite(k) ? Math.min(tl.end, Math.max(0, k)) : tl.end;
};

/** Zeitpunkt, ab dem das Signal seinen Endwert behält. */
export const stableAt = (tl: Timeline, name: string): number => tl.lastChange[tl.net.index.get(name) ?? -1] ?? 0;

export interface Snapshot {
  t: number;
  /** Summenbits zum Zeitpunkt t als Zahl. */
  sum: number;
  /** Überträge c₀ … c_n zum Zeitpunkt t. */
  carries: Bit[];
  /** Je Stelle: Summe und ausgehender Übertrag sind endgültig. */
  settled: boolean[];
  /** Alle Ausgänge stimmen. */
  done: boolean;
}

/** Zustand des Addierwerks zum Zeitpunkt `t`. */
export function snapshot(tl: Timeline, t: number): Snapshot {
  const k = clampTime(tl, t);
  const { n } = tl.net.spec;
  let sum = 0;
  const carries: Bit[] = [signalAt(tl, carryName(0), k)];
  const settled: boolean[] = [];
  for (let i = 0; i < n; i++) {
    sum += signalAt(tl, sumName(i), k) << i;
    carries.push(signalAt(tl, carryName(i + 1), k));
    settled.push(k >= stableAt(tl, sumName(i)) && k >= stableAt(tl, carryName(i + 1)));
  }
  return { t: k, sum, carries, settled, done: settled.every(Boolean) };
}

/** Zeitpunkt, zu dem alle Ausgänge (Summe und letzter Übertrag) stimmen. */
export function settleTime(tl: Timeline): number {
  const { n } = tl.net.spec;
  let t = stableAt(tl, carryName(n));
  for (let i = 0; i < n; i++) t = Math.max(t, stableAt(tl, sumName(i)));
  return t;
}

export interface Depth {
  /** Längster Weg bis zum ausgehenden Übertrag der Stelle i (Index 1 … n). */
  carry: number[];
  /** Längster Weg bis zum Summenbit der Stelle i. */
  sum: number[];
  /** Längster Weg überhaupt. */
  max: number;
}

/** Längster Weg in Gatterstufen, unabhängig von den Zahlen. */
export function depthOf(spec: AdderSpec): Depth {
  const net = netlist(spec);
  const d = new Map<string, number>();
  for (const g of net.gates) d.set(g.out, 1 + Math.max(d.get(g.a) ?? 0, d.get(g.b) ?? 0));
  const carry = Array.from({ length: spec.n + 1 }, (_, i) => d.get(carryName(i)) ?? 0);
  const sum = Array.from({ length: spec.n }, (_, i) => d.get(sumName(i))!);
  return { carry, sum, max: Math.max(...carry, ...sum) };
}

/** Längster Weg als Formel: 2n + 1 mit Volladdierer an Stelle 0, sonst 2n − 1 (n = 4 bis 64). */
export const longestPath = (n: number, first: FirstStage): number => (first === 'voll' ? 2 * n + 1 : 2 * n - 1);

/** Breiten für den Vergleich in der Ansicht „Laufzeit“. */
export const COMPARE_WIDTHS = [4, 8, 16, 32, 64] as const;

/* -------------------------- Schriftliche Addition --------------------- */

export interface WrittenColumn {
  /** Stelle (0 = Einer); die linkeste Spalte ist der letzte Übertrag. */
  i: number;
  /** Bits von A und B, `null` in der Überlaufspalte. */
  a: Bit | null;
  b: Bit | null;
  /** Übertrag, der in diese Spalte hineingeht. */
  carry: Bit;
  /** Ergebnisziffer dieser Spalte. */
  digit: Bit;
}

/**
 * Spalten der schriftlichen Addition, höchste zuerst. Die erste Spalte ist der
 * letzte Übertrag; sie steht im Ergebnis, wenn er 1 ist.
 */
export function writtenColumns(spec: AdderSpec, carries: readonly Bit[], op: Operands, sum: number): WrittenColumn[] {
  const cols: WrittenColumn[] = [{ i: spec.n, a: null, b: null, carry: carries[spec.n]!, digit: carries[spec.n]! }];
  for (let i = spec.n - 1; i >= 0; i--) cols.push({ i, a: bitAt(op.x, i), b: bitAt(op.y, i), carry: carries[i]!, digit: bitAt(sum, i) });
  return cols;
}

/* ------------------------------ Schaltbilder -------------------------- */

/** Halbaddierer als Schaltbild; `useOr` zeigt den falschen Versuch mit ODER. */
export function halfCircuit(useOr = false): Circuit {
  return buildCircuit([
    ['in', 0, 0],
    ['in', 0, 6],
    [useOr ? 'or' : 'xor', 8, 0, 0, 1],
    ['and', 8, 6, 0, 1],
    ['out', 15, 0.5, 2],
    ['out', 15, 6.5, 3],
  ]);
}

/** Volladdierer als Schaltbild: zwei Halbaddierer und ein ODER. */
export function fullCircuit(): Circuit {
  return buildCircuit([
    ['in', 0, 0],
    ['in', 0, 4],
    ['in', 0, 11],
    ['xor', 5, 1, 0, 1],
    ['and', 5, 5.5, 0, 1],
    ['xor', 12, 1.5, 3, 2],
    ['and', 12, 8.5, 3, 2],
    ['or', 17, 7, 6, 4],
    ['out', 22, 2, 5],
    ['out', 22, 7.5, 7],
  ]);
}
