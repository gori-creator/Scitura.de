/** Rechenlogik: Aufrufe verfolgen, Tower of Hanoi, Schildkröten-Grafik, Schleifen. */
import { Interpreter, isNumeric, numOf, parseProgram, repr, traceCalls, type Builtin, type CallTrace, type Value } from '../../../sim-core/info';
import { figureOf, hanoiSource, pairOf, programOf, treeProgramOf, type Fault, type FigureId, type Input } from './programs';

/** So viele Aufrufe dürfen gleichzeitig offen sein; danach hält die Simulation an. */
export const STACK_LIMIT = 50;
/** Schritt „ganz am Ende“ in geteilten Links. */
export const END = 9999;

export const stackTrace = (id: string, x: Input, fault: Fault): CallTrace => {
  const p = programOf(id);
  return traceCalls(p.source(x, p.faults ? fault : 'ok'), { maxDepth: STACK_LIMIT });
};
export const treeTrace = (id: string, n: number, m: number, memo: boolean): CallTrace => traceCalls(treeProgramOf(id).source(n, m, memo), { conds: false });

/** Zahl der Aufrufe von fib(n) ohne Merken: 2 · F(n + 1) − 1; mit Merken: 2n − 1. */
export function fibCalls(n: number, memo = false): number {
  if (n < 2) return 1;
  if (memo) return 2 * n - 1;
  let [a, b] = [1, 1];
  for (let i = 2; i <= n; i++) [a, b] = [b, a + b + 1];
  return b;
}

/* ------------------------------------------------------------------ */
/* Tower of Hanoi                                                       */
/* ------------------------------------------------------------------ */

export type Peg = 0 | 1 | 2;
export const PEGS = ['A', 'B', 'C'] as const;
export interface Move {
  disc: number;
  from: Peg;
  to: Peg;
}
const pegOf = (v: Value): Peg => PEGS.indexOf(String(v) as 'A') as Peg;

export interface HanoiPlan {
  trace: CallTrace;
  moves: (Move & { /** Offene Aufrufe bei diesem Zug. */ stack: readonly number[] })[];
}
export const minMoves = (n: number): number => 2 ** n - 1;

const plans = new Map<number, HanoiPlan>();
/** Lösung aus dem gezeigten Programm. */
export function hanoiPlan(n: number): HanoiPlan {
  let plan = plans.get(n);
  if (!plan) {
    const move: Builtin = { kind: 'builtin', name: 'move', min: 3, max: 3, fn: () => null };
    const trace = traceCalls(hanoiSource(n), { builtins: [move], acts: ['move'], conds: false });
    const moves = trace.steps.filter((s) => s.act).map((s) => ({ disc: Number(s.act!.args[0]), from: pegOf(s.act!.args[1]!), to: pegOf(s.act!.args[2]!), stack: s.stack }));
    plan = { trace, moves };
    plans.set(n, plan);
  }
  return plan;
}

/** Türme von unten nach oben, größte Scheibe = n. */
export type Towers = number[][];
export const startTowers = (n: number): Towers => [Array.from({ length: n }, (_, i) => n - i), [], []];
export const topDisc = (t: Towers, peg: number): number | undefined => t[peg]![t[peg]!.length - 1];
export function legal(t: Towers, from: number, to: number): boolean {
  const d = topDisc(t, from);
  const under = topDisc(t, to);
  return from !== to && d !== undefined && (under === undefined || under > d);
}
export function applyMove(t: Towers, from: number, to: number): Towers {
  const out = t.map((p) => [...p]);
  out[to]!.push(out[from]!.pop()!);
  return out;
}
export function towersAfter(n: number, k: number): Towers {
  return hanoiPlan(n)
    .moves.slice(0, k)
    .reduce((t, m) => applyMove(t, m.from, m.to), startTowers(n));
}
/** Eigene Züge aus dem Link, z. B. `ACAB`; ungültige beenden die Folge. */
export function parseMoves(n: number, code: string): { towers: Towers; moves: Move[] } {
  let towers = startTowers(n);
  const moves: Move[] = [];
  for (let i = 0; i + 1 < code.length; i += 2) {
    const from = PEGS.indexOf(code[i] as 'A');
    const to = PEGS.indexOf(code[i + 1] as 'A');
    if (from < 0 || to < 0 || !legal(towers, from, to)) break;
    moves.push({ disc: topDisc(towers, from)!, from: from as Peg, to: to as Peg });
    towers = applyMove(towers, from, to);
  }
  return { towers, moves };
}
export const solved = (t: Towers): boolean => !t[0]!.length && !t[1]!.length;
/** Nächster Zug auf dem kürzesten Weg, bis alle Scheiben auf `target` liegen; `null` = fertig. */
export function bestMove(t: Towers, target: Peg = 2): Move | null {
  const at: Peg[] = [];
  t.forEach((peg, i) => peg.forEach((d) => (at[d] = i as Peg)));
  let goal = target;
  let next: Move | null = null;
  // Größte falsch liegende Scheibe zuerst: Alle kleineren müssen auf den dritten Stab
  for (let d = at.length - 1; d >= 1; d--) {
    if (at[d] === goal) continue;
    next = { disc: d, from: at[d]!, to: goal };
    goal = (3 - at[d]! - goal) as Peg;
  }
  return next;
}

/* ------------------------------------------------------------------ */
/* Schildkröten-Grafik                                                  */
/* ------------------------------------------------------------------ */

export interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** Tiefe des zeichnenden Aufrufs (1 = erster). */
  depth: number;
  /** Zu welchem Teilaufruf des ersten Aufrufs gehört die Strecke? 0 = keiner. */
  part: number;
}
export interface Drawing {
  segments: Segment[];
  calls: number;
  box: { x: number; y: number; w: number; h: number };
}

const drawings = new Map<string, Drawing>();
/** Führt das gezeigte Programm aus und sammelt die gezeichneten Strecken. */
export function drawFigure(id: FigureId, t: number, angle: number, factor: number): Drawing {
  const key = id === 'baum' ? `${id}${t}|${angle}|${factor}` : `${id}${t}`;
  const known = drawings.get(key);
  if (known) return known;
  const segments: Segment[] = [];
  // Der Baum wächst nach oben, alle anderen Figuren beginnen nach rechts
  let [x, y, dir] = [0, 0, id === 'baum' ? 90 : 0];
  let calls = 0;
  let part = 0;
  let depth = 0;
  const partDepth = id === 'flocke' ? 1 : 2;
  const go = (s: number, pen: boolean) => {
    const a = (dir * Math.PI) / 180;
    const [nx, ny] = [x + s * Math.cos(a), y + s * Math.sin(a)];
    if (pen) segments.push({ x1: x, y1: y, x2: nx, y2: ny, depth, part: depth >= partDepth ? part : 0 });
    [x, y] = [nx, ny];
  };
  const cmd = (name: string, run: (v: number) => void): Builtin => ({
    kind: 'builtin',
    name,
    min: 1,
    max: 1,
    fn: ([v]) => {
      run(isNumeric(v!) ? numOf(v) : 0);
      return null;
    },
  });
  const builtins = [cmd('forward', (s) => go(s, true)), cmd('back', (s) => go(-s, false)), cmd('jump', (s) => go(s, false)), cmd('left', (d) => (dir += d)), cmd('right', (d) => (dir -= d))];
  new Interpreter(parseProgram(figureOf(id).source(t, angle, factor)), {
    builtins,
    maxSteps: 60000,
    onEvent: (e) => {
      if (e.k === 'call') {
        calls++;
        depth = e.depth;
        if (e.depth === partDepth) part++;
      } else if (e.k === 'return') depth = e.depth - 1;
    },
  }).run();
  const xs = segments.flatMap((s) => [s.x1, s.x2]);
  const ys = segments.flatMap((s) => [s.y1, s.y2]);
  const min = (l: number[]) => l.reduce((a, b) => Math.min(a, b), Infinity);
  const max = (l: number[]) => l.reduce((a, b) => Math.max(a, b), -Infinity);
  const box = segments.length ? { x: min(xs), y: min(ys), w: max(xs) - min(xs), h: max(ys) - min(ys) } : { x: 0, y: 0, w: 1, h: 1 };
  const out = { segments, calls, box };
  drawings.set(key, out);
  if (drawings.size > 40) drawings.delete(drawings.keys().next().value!);
  return out;
}

/** Zahl der gezeichneten Strecken bei Tiefe t. */
export const lineCount = (id: FigureId, t: number): number => (id === 'baum' ? 2 ** t - 1 : id === 'koch' ? 4 ** t : id === 'flocke' ? 3 * 4 ** t : 3 * 3 ** t);
/** Gesamtlänge, bezogen auf die Länge der Grundfigur (Tiefe 0, beim Baum der Stamm). */
export function relativeLength(id: FigureId, t: number, factor: number): number {
  if (id === 'dreieck') return 1.5 ** t;
  if (id !== 'baum') return (4 / 3) ** t;
  let sum = 0;
  for (let k = 0; k < t; k++) sum += (2 * factor) ** k;
  return sum;
}

/* ------------------------------------------------------------------ */
/* Rekursion und Iteration                                              */
/* ------------------------------------------------------------------ */

export interface LoopTrace {
  /** Werte der gezeigten Variablen vor dem ersten und nach jedem Durchlauf. */
  rows: string[][];
  output: string;
}
export function loopTrace(id: string, n: number): LoopTrace {
  const pair = pairOf(id);
  const rows: string[][] = [];
  let current: Map<string, Value> = new Map();
  const snap = () => rows.push(pair.vars.map((name) => (current.has(name) ? repr(current.get(name)!) : '–')));
  const run = new Interpreter(parseProgram(pair.loop(n)), {
    onEvent: (e, interp) => {
      if (e.k === 'loop-exit') snap();
      else if (e.k === 'assign' && interp.depth === 1) {
        // Die Zählvariable bekommt einen neuen Wert: Der vorige Durchlauf ist fertig
        if (e.name === pair.vars[0]) snap();
        current = new Map(current).set(e.name, e.value);
      }
    },
  }).run();
  return { rows, output: run.output[0] ?? '' };
}
export const pairTrace = (id: string, n: number): CallTrace => traceCalls(pairOf(id).recursive(n), { conds: false });
/** Offene Aufrufe nach jedem Aufruf und jeder Rückkehr. */
export const stackHeights = (t: CallTrace): number[] => t.steps.filter((s) => s.k === 'start' || s.k === 'call' || s.k === 'return').map((s) => s.stack.length);
