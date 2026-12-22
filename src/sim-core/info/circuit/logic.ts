/**
 * Schaltnetze: Datenmodell, Auswertung, Wahrheitstafel, Formel, Link-Code.
 *
 * Eine Schaltung ist eine Liste von Knoten auf einem Raster. Jeder Knoten
 * kennt die Quellen seiner Eingänge (Index in der Liste oder `null` = offen).
 * Alle Änderungen liefern eine neue Schaltung; Kreise (Rückkopplung) gibt es
 * in dieser kombinatorischen Fassung nicht, `connect` lehnt sie ab.
 */
export type GateType = 'and' | 'or' | 'not' | 'xor' | 'nand' | 'nor' | 'xnor';
export type NodeType = 'in' | 'out' | GateType;

/** Signal: 0, 1 oder offen (nicht angeschlossen bzw. nicht bestimmt). */
export type Signal = 0 | 1 | null;

export interface CircuitNode {
  type: NodeType;
  /** Linke obere Ecke in Rasterschritten. */
  x: number;
  y: number;
  /** Quellen der Eingänge (Index in `nodes`). */
  src: (number | null)[];
}

export interface Circuit {
  nodes: CircuitNode[];
}

export const GATE_TYPES: readonly GateType[] = ['and', 'or', 'not', 'xor', 'nand', 'nor', 'xnor'];

/** Größe der Arbeitsfläche in Rasterschritten. */
export const GRID_W = 24;
export const GRID_H = 16;
export const MAX_NODES = 24;
export const MAX_INPUTS = 4;
export const MAX_OUTPUTS = 3;

export const INPUT_NAMES = ['A', 'B', 'C', 'D'] as const;
export const OUTPUT_NAMES = ['X', 'Y', 'Z'] as const;

export const isGate = (t: NodeType): t is GateType => t !== 'in' && t !== 'out';

/** Gatter, deren Zahl der Eingänge (2 bis 4) man ändern kann. */
export const isMultiInput = (t: NodeType): boolean => t === 'and' || t === 'or' || t === 'nand' || t === 'nor';

export function defaultArity(t: NodeType): number {
  return t === 'in' ? 0 : t === 'out' || t === 'not' ? 1 : 2;
}

/** Breite und Höhe eines Knotens in Rasterschritten. */
export function nodeSize(n: Pick<CircuitNode, 'type' | 'src'>): { w: number; h: number } {
  if (n.type === 'in' || n.type === 'out') return { w: 2, h: 2 };
  return { w: 3, h: n.type === 'not' ? 2 : Math.max(3, n.src.length) };
}

/** Abstand des Eingangs `pin` von der Oberkante (Rasterschritte). */
export function pinOffset(n: Pick<CircuitNode, 'type' | 'src'>, pin: number): number {
  const { h } = nodeSize(n);
  const k = Math.max(1, n.src.length);
  if (k === 1) return h / 2;
  if (k === 2) return pin === 0 ? 0.5 : h - 0.5;
  return ((pin + 0.5) * h) / k;
}

/* --------------------------- Gatterfunktion --------------------------- */

/** Ausgang eines Gatters; offene Eingänge zählen nur, wenn sie das Ergebnis ändern könnten. */
export function gateValue(t: GateType, inputs: readonly Signal[]): Signal {
  const inv = (s: Signal): Signal => (s === null ? null : s === 1 ? 0 : 1);
  switch (t) {
    case 'not':
      return inv(inputs[0] ?? null);
    case 'and':
      if (inputs.some((s) => s === 0)) return 0;
      return inputs.some((s) => s === null) ? null : 1;
    case 'nand':
      return inv(gateValue('and', inputs));
    case 'or':
      if (inputs.some((s) => s === 1)) return 1;
      return inputs.some((s) => s === null) ? null : 0;
    case 'nor':
      return inv(gateValue('or', inputs));
    case 'xor':
      if (inputs.some((s) => s === null)) return null;
      return (inputs.reduce<number>((a, s) => a + s!, 0) % 2) as Signal;
    case 'xnor':
      return inv(gateValue('xor', inputs));
  }
}

/** Ergebnisspalte eines Gatters mit `n` Eingängen (Zeile k = Binärzahl k, erster Eingang vorn). */
export function gateTable(t: GateType, n = t === 'not' ? 1 : 2): (0 | 1)[] {
  return Array.from({ length: 1 << n }, (_, k) => gateValue(t, rowInputs(k, n)) as 0 | 1);
}

/** Eingangswerte der Zeile `k` bei `n` Eingängen. */
export function rowInputs(k: number, n: number): (0 | 1)[] {
  return Array.from({ length: n }, (_, i) => ((k >> (n - 1 - i)) & 1) as 0 | 1);
}

export function rowIndex(inputs: readonly number[]): number {
  return inputs.reduce((a, b) => a * 2 + (b ? 1 : 0), 0);
}

/* ------------------------------ Schaltung ----------------------------- */

export const emptyCircuit = (): Circuit => ({ nodes: [] });

export function indicesOf(c: Circuit, t: NodeType): number[] {
  return c.nodes.flatMap((n, i) => (n.type === t ? [i] : []));
}

/** Schalter in der Reihenfolge A, B, C, D (Reihenfolge in der Liste). */
export const inputsOf = (c: Circuit) => indicesOf(c, 'in');
export const outputsOf = (c: Circuit) => indicesOf(c, 'out');

export function nodeName(c: Circuit, i: number): string {
  const n = c.nodes[i];
  if (n?.type === 'in') return INPUT_NAMES[inputsOf(c).indexOf(i)] ?? '?';
  if (n?.type === 'out') return OUTPUT_NAMES[outputsOf(c).indexOf(i)] ?? '?';
  return '';
}

export function gateCount(c: Circuit): number {
  return c.nodes.filter((n) => isGate(n.type)).length;
}

export function gateCounts(c: Circuit): Partial<Record<GateType, number>> {
  const out: Partial<Record<GateType, number>> = {};
  for (const n of c.nodes) if (isGate(n.type)) out[n.type] = (out[n.type] ?? 0) + 1;
  return out;
}

/** Reihenfolge der Auswertung: jede Quelle vor ihren Zielen. */
export function evalOrder(c: Circuit): number[] {
  const done = new Set<number>();
  const order: number[] = [];
  const visit = (i: number, path: Set<number>): void => {
    if (done.has(i) || path.has(i)) return;
    path.add(i);
    for (const s of c.nodes[i]!.src) if (s !== null) visit(s, path);
    path.delete(i);
    done.add(i);
    order.push(i);
  };
  c.nodes.forEach((_, i) => visit(i, new Set()));
  return order;
}

/** Stufe jedes Knotens: 0 bei Schaltern, sonst 1 + höchste Stufe der Quellen. */
export function levelsOf(c: Circuit): number[] {
  const lv = c.nodes.map(() => 0);
  for (const i of evalOrder(c)) {
    const n = c.nodes[i]!;
    if (n.type !== 'in') lv[i] = 1 + Math.max(0, ...n.src.map((s) => (s === null ? 0 : lv[s]!)));
  }
  return lv;
}

/** Signal am Ausgang jedes Knotens bei gegebenen Schalterstellungen. */
export function evaluate(c: Circuit, inputs: readonly number[]): Signal[] {
  const v: Signal[] = c.nodes.map(() => null);
  inputsOf(c).forEach((i, k) => (v[i] = inputs[k] ? 1 : 0));
  for (const i of evalOrder(c)) {
    const n = c.nodes[i]!;
    if (n.type === 'in') continue;
    const ins = n.src.map((s) => (s === null ? null : v[s]!));
    v[i] = n.type === 'out' ? (ins[0] ?? null) : gateValue(n.type, ins);
  }
  return v;
}

export interface TruthTable {
  /** Zahl der Eingänge. */
  n: number;
  /** Zeilen: Ergebnis je Ausgang. */
  rows: Signal[][];
}

export function truthTable(c: Circuit): TruthTable {
  const n = inputsOf(c).length;
  const outs = outputsOf(c);
  return {
    n,
    rows: Array.from({ length: 1 << n }, (_, k) => {
      const v = evaluate(c, rowInputs(k, n));
      return outs.map((o) => v[o]!);
    }),
  };
}

/** Ergebnisspalte des ersten Ausgangs (oder `null`, wenn es keinen gibt). */
export function outputColumn(c: Circuit, out = 0): Signal[] | null {
  if (outputsOf(c).length <= out) return null;
  return truthTable(c).rows.map((r) => r[out]!);
}

/* ------------------------------ Formel -------------------------------- */

const OPS = { and: ' ∧ ', nand: ' ∧ ', or: ' ∨ ', nor: ' ∨ ', xor: ' ⊕ ', xnor: ' ⊕ ' } as const;

/**
 * Formel eines Knotens mit ¬, ∧, ∨, ⊕. Offene Eingänge erscheinen als „?“.
 * Sehr lange Formeln werden abgeschnitten (`max` Zeichen).
 */
export function expression(c: Circuit, i: number, max = 160): string {
  const go = (k: number | null, depth: number): { s: string; atom: boolean } => {
    if (k === null || depth > 24) return { s: '?', atom: true };
    const n = c.nodes[k]!;
    if (n.type === 'in') return { s: nodeName(c, k), atom: true };
    if (n.type === 'out') return go(n.src[0] ?? null, depth + 1);
    const parts = n.src.map((s) => go(s, depth + 1));
    const wrap = (p: { s: string; atom: boolean }) => (p.atom ? p.s : `(${p.s})`);
    if (n.type === 'not') return { s: `¬${wrap(parts[0]!)}`, atom: true };
    const body = parts.map(wrap).join(OPS[n.type]);
    if (n.type === 'nand' || n.type === 'nor' || n.type === 'xnor') return { s: `¬(${body})`, atom: true };
    return { s: body, atom: false };
  };
  const s = go(i, 0).s;
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

/* ----------------------------- Ändern --------------------------------- */

const clone = (c: Circuit): Circuit => ({ nodes: c.nodes.map((n) => ({ ...n, src: [...n.src] })) });

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Lage auf die Arbeitsfläche begrenzen und auf halbe Rasterschritte runden. */
export function snap(n: Pick<CircuitNode, 'type' | 'src'>, x: number, y: number): { x: number; y: number } {
  const { w, h } = nodeSize(n);
  return { x: clamp(Math.round(x), 0, GRID_W - w), y: clamp(Math.round(y), 0, GRID_H - h) };
}

function overlaps(c: Circuit, n: CircuitNode, skip = -1): boolean {
  const a = nodeSize(n);
  return c.nodes.some((m, i) => {
    if (i === skip) return false;
    const b = nodeSize(m);
    return n.x < m.x + b.w + 0.5 && m.x < n.x + a.w + 0.5 && n.y < m.y + b.h + 0.3 && m.y < n.y + a.h + 0.3;
  });
}

/** Freie Stelle für einen neuen Knoten, möglichst nah an der Wunschstelle. */
export function freeSpot(c: Circuit, type: NodeType, near?: { x: number; y: number }): { x: number; y: number } {
  const n: CircuitNode = { type, x: 0, y: 0, src: Array.from({ length: defaultArity(type) }, () => null) };
  const { w, h } = nodeSize(n);
  const want = near ?? (type === 'in' ? { x: 0, y: 2 } : type === 'out' ? { x: GRID_W - w, y: 6 } : { x: 8, y: 5 });
  let best = snap(n, want.x, want.y);
  let bestD = Infinity;
  for (let y = 0; y <= GRID_H - h; y++)
    for (let x = 0; x <= GRID_W - w; x++) {
      const d = Math.hypot(x - want.x, y - want.y) + (type === 'in' ? x * 4 : type === 'out' ? (GRID_W - w - x) * 4 : 0);
      if (d < bestD && !overlaps(c, { ...n, x, y })) {
        bestD = d;
        best = { x, y };
      }
    }
  return best;
}

export type AddProblem = 'full' | 'inputs' | 'outputs';

/** Knoten einsetzen; `null`-Problem = geklappt. */
export function addNode(c: Circuit, type: NodeType, near?: { x: number; y: number }): { circuit: Circuit; index: number; problem: AddProblem | null } {
  const fail = (problem: AddProblem) => ({ circuit: c, index: -1, problem });
  if (c.nodes.length >= MAX_NODES) return fail('full');
  if (type === 'in' && inputsOf(c).length >= MAX_INPUTS) return fail('inputs');
  if (type === 'out' && outputsOf(c).length >= MAX_OUTPUTS) return fail('outputs');
  const next = clone(c);
  const p = freeSpot(c, type, near);
  next.nodes.push({ type, x: p.x, y: p.y, src: Array.from({ length: defaultArity(type) }, () => null) });
  return { circuit: next, index: next.nodes.length - 1, problem: null };
}

export function removeNode(c: Circuit, i: number): Circuit {
  const re = (s: number | null) => (s === null || s === i ? null : s > i ? s - 1 : s);
  return { nodes: c.nodes.filter((_, k) => k !== i).map((n) => ({ ...n, src: n.src.map(re) })) };
}

/** Knoten verschieben; überdeckt er dort einen anderen, bleibt er stehen (`null`). */
export function moveNode(c: Circuit, i: number, x: number, y: number): Circuit | null {
  const n = c.nodes[i];
  if (!n) return null;
  const p = snap(n, x, y);
  if (p.x === n.x && p.y === n.y) return null;
  if (overlaps(c, { ...n, ...p }, i)) return null;
  const next = clone(c);
  Object.assign(next.nodes[i]!, p);
  return next;
}

/** Führt ein Weg von `from` zu `to`? */
export function reaches(c: Circuit, from: number, to: number): boolean {
  if (from === to) return true;
  const seen = new Set<number>();
  const stack = [to];
  while (stack.length) {
    const k = stack.pop()!;
    if (k === from) return true;
    if (seen.has(k)) continue;
    seen.add(k);
    for (const s of c.nodes[k]?.src ?? []) if (s !== null) stack.push(s);
  }
  return false;
}

export type ConnectProblem = 'loop' | 'invalid';

/** Ausgang von `from` mit Eingang `pin` von `to` verbinden (ersetzt eine vorhandene Leitung). */
export function connect(c: Circuit, from: number, to: number, pin: number): { circuit: Circuit; problem: ConnectProblem | null } {
  const a = c.nodes[from];
  const b = c.nodes[to];
  if (!a || !b || a.type === 'out' || pin < 0 || pin >= b.src.length) return { circuit: c, problem: 'invalid' };
  if (reaches(c, to, from)) return { circuit: c, problem: 'loop' };
  const next = clone(c);
  next.nodes[to]!.src[pin] = from;
  return { circuit: next, problem: null };
}

export function disconnect(c: Circuit, to: number, pin: number): Circuit {
  const next = clone(c);
  if (next.nodes[to] && pin < next.nodes[to]!.src.length) next.nodes[to]!.src[pin] = null;
  return next;
}

/** Zahl der Eingänge eines Gatters ändern (2 bis 4). */
export function setArity(c: Circuit, i: number, k: number): Circuit {
  const n = c.nodes[i];
  if (!n || !isMultiInput(n.type)) return c;
  const want = clamp(Math.round(k), 2, 4);
  const next = clone(c);
  const m = next.nodes[i]!;
  m.src = Array.from({ length: want }, (_, p) => m.src[p] ?? null);
  m.y = Math.min(m.y, GRID_H - nodeSize(m).h);
  return next;
}

/** Anzahl der offenen Eingänge (Gatter und Lampen). */
export function openPins(c: Circuit): number {
  return c.nodes.reduce((a, n) => a + n.src.filter((s) => s === null).length, 0);
}

/* ------------------------------ Link-Code ------------------------------ */

const CODE: Record<NodeType, string> = { in: 'i', out: 'o', and: 'a', or: 'r', not: 'n', xor: 'x', nand: 'd', nor: 'q', xnor: 'e' };
const TYPE = Object.fromEntries(Object.entries(CODE).map(([k, v]) => [v, k as NodeType]));
const b36 = (n: number) => n.toString(36);

/**
 * Kurzer Code: je Knoten Typ, x, y (Basis 36), bei änderbaren Gattern die
 * Zahl der Eingänge, dann je Eingang die Quelle (Basis 36) oder „-“.
 */
export function encodeCircuit(c: Circuit): string {
  return c.nodes.map((n) => CODE[n.type] + b36(n.x) + b36(n.y) + (isMultiInput(n.type) ? n.src.length : '') + n.src.map((s) => (s === null ? '-' : b36(s))).join('')).join('');
}

/** Code lesen und prüfen; bei jedem Fehler `null` (nie eine Ausnahme). */
export function decodeCircuit(code: string): Circuit | null {
  const nodes: CircuitNode[] = [];
  let p = 0;
  const digit = (): number | null => {
    const ch = code[p++];
    if (ch === undefined || !/[0-9a-z]/.test(ch)) return null;
    return parseInt(ch, 36);
  };
  while (p < code.length) {
    if (nodes.length >= MAX_NODES) return null;
    const type = TYPE[code[p++]!];
    if (!type) return null;
    const x = digit();
    const y = digit();
    if (x === null || y === null) return null;
    let k = defaultArity(type);
    if (isMultiInput(type)) {
      const a = digit();
      if (a === null || a < 2 || a > 4) return null;
      k = a;
    }
    const src: (number | null)[] = [];
    for (let q = 0; q < k; q++) {
      if (code[p] === '-') {
        p++;
        src.push(null);
      } else {
        const s = digit();
        if (s === null) return null;
        src.push(s);
      }
    }
    const n: CircuitNode = { type, x, y, src };
    const s = nodeSize(n);
    if (x + s.w > GRID_W || y + s.h > GRID_H) return null;
    nodes.push(n);
  }
  const c: Circuit = { nodes };
  if (inputsOf(c).length > MAX_INPUTS || outputsOf(c).length > MAX_OUTPUTS) return null;
  for (let i = 0; i < nodes.length; i++)
    for (const s of nodes[i]!.src) {
      if (s === null) continue;
      if (s >= nodes.length || nodes[s]!.type === 'out' || reaches(c, i, s)) return null;
    }
  return c;
}

/* ----------------------------- Aufbau-Hilfe --------------------------- */

/**
 * Schaltung aus einer Liste bauen: `[Typ, x, y, …Quellen]`.
 * Nützlich für Beispiele, Aufgaben und Tests.
 */
export function buildCircuit(items: readonly (readonly [NodeType, number, number, ...number[]])[]): Circuit {
  return { nodes: items.map(([type, x, y, ...src]) => ({ type, x, y, src: [...src] })) };
}
