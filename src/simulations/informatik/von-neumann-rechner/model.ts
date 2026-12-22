/**
 * Rechenlogik der Ansichten: Beispielprogramme, Zustand nach jedem Schritt,
 * Bearbeiten einzelner Programmzeilen und Lesarten einer Speicherzelle.
 * Übersetzer, Befehlszyklus und Zeitleiste stammen aus dem Informatik-Kern.
 */
import {
  assemble,
  busUse,
  CELLS,
  decodeWord,
  disassemble,
  isJump,
  MAX_NUMBER,
  MIN_NUMBER,
  OP_NAMES,
  runMachine,
  splitAsm,
  startState,
  timeline,
  toNumber,
  wordBits,
  wordHex,
  type AsmError,
  type AsmLine,
  type AsmProgram,
  type MachineCycle,
  type MachineState,
  type MicroStep,
  type OpName,
  type Timeline,
} from '../../../sim-core/info';

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

/** So viele Befehle führt die Simulation höchstens aus, dann gilt: Endlosschleife. */
export const MAX_CYCLES = 150;

/* ------------------------------------------------------------------ */
/* Beispielprogramme                                                   */
/* ------------------------------------------------------------------ */

export interface Sample {
  id: string;
  label: Txt;
  source: Txt;
  input: number[];
}
/** Deutsche Marken → englische Marken. */
const MARKS: [RegExp, string][] = [
  [/\bschleife\b/g, 'loop'],
  [/\bende\b/g, 'end'],
  [/\bliste\b/g, 'list'],
  [/\blies\b/g, 'read'],
  [/\bsumme\b/g, 'sum'],
  [/\bprodukt\b/g, 'product'],
  [/\bersteZahl\b/g, 'firstNumber'],
  [/\bzahl\b/g, 'number'],
  [/\bgross\b/g, 'big'],
];
export const markText = (s: string): Txt =>
  txt(
    s,
    MARKS.reduce((t, [re, en]) => t.replace(re, en), s),
  );
const sample = (id: string, label: Txt, source: string, input: number[] = []): Sample => ({ id, label, source: markText(source), input });

export const SAMPLES: readonly Sample[] = [
  sample('p1', txt('Zwei Zahlen addieren', 'Add two numbers'), 'LOAD a / ADD b / STORE c / OUT / HALT / a: DAT 23 / b: DAT 17 / c: DAT 0'),
  sample('p2', txt('Rückwärts zählen', 'Count down'), 'LOAD #5 / schleife: OUT / SUB #1 / JZ ende / JMP schleife / ende: HALT'),
  sample('p3', txt('Die größere von zwei Eingaben', 'The larger of two inputs'), 'IN / STORE a / IN / STORE b / SUB a / JN ersteZahl / LOAD b / OUT / HALT / ersteZahl: LOAD a / OUT / HALT / a: DAT 0 / b: DAT 0', [23, 17]),
  sample('p4', txt('Summe 1 bis 5', 'Sum of 1 to 5'), 'schleife: LOAD summe / ADD n / STORE summe / LOAD n / SUB #1 / STORE n / JZ ende / JMP schleife / ende: LOAD summe / OUT / HALT / n: DAT 5 / summe: DAT 0'),
  sample('p5', txt('Malnehmen: 6 · 7', 'Multiply: 6 · 7'), 'schleife: LOAD b / JZ ende / SUB #1 / STORE b / LOAD produkt / ADD a / STORE produkt / JMP schleife / ende: LOAD produkt / OUT / HALT / a: DAT 6 / b: DAT 7 / produkt: DAT 0'),
  sample('p6', txt('HALT vergessen', 'HALT forgotten'), 'LOAD zahl / ADD #1 / OUT / zahl: DAT 1281'),
  sample('p7', txt('Programm ändert sich selbst', 'Program changes itself'), 'lies: LOAD liste / JZ ende / OUT / LOAD lies / ADD #1 / STORE lies / JMP lies / ende: HALT / liste: DAT 3 / DAT 8 / DAT 5 / DAT 0'),
  sample('p8', txt('Zu groß: Überlauf', 'Too large: overflow'), 'LOAD gross / ADD #1 / OUT / HALT / gross: DAT 2047'),
];
export const sampleOf = (id: string): Sample => SAMPLES.find((s) => s.id === id) ?? SAMPLES[0]!;

/** Eingabefeld „23, 17“ → Zahlen; Unlesbares wird übergangen, zu Großes auf den Zahlenbereich begrenzt. */
export function parseInputs(s: string): number[] {
  return (s.replace(/−/g, '-').match(/-?\d+/g) ?? []).slice(0, 8).map((x) => Math.max(MIN_NUMBER, Math.min(MAX_NUMBER, Number(x))));
}

/* ------------------------------------------------------------------ */
/* Programmlauf                                                        */
/* ------------------------------------------------------------------ */

export interface Run {
  source: string;
  program: AsmProgram;
  cycles: MachineCycle[];
  start: MachineState;
  end: MachineState;
  /** Abgebrochen, weil das Programm nicht aufhört. */
  endless: boolean;
  /** Alle Teilschritte hintereinander. */
  micro: { step: MicroStep; cycle: number; index: number }[];
}
let cached: { key: string; run: Run | { error: AsmError } } | null = null;

export function runProgram(source: string, input: readonly number[]): Run | { error: AsmError } {
  const key = `${source}|${input.join()}`;
  if (cached?.key === key) return cached.run;
  const program = assemble(source);
  let run: Run | { error: AsmError };
  if ('error' in program) run = program;
  else {
    const start = startState(program.memory, input);
    const { cycles, end } = runMachine(start, MAX_CYCLES);
    run = { source, program, cycles, start, end, endless: !end.stop, micro: cycles.flatMap((c, cycle) => c.steps.map((step, index) => ({ step, cycle, index }))) };
  }
  cached = { key, run };
  return run;
}
/** Lauf eines Programms, das sicher fehlerfrei ist. */
export function mustRun(source: string, input: readonly number[] = []): Run {
  const r = runProgram(source, input);
  if ('error' in r) throw new Error(`Programmfehler in „${source}“: ${r.error.code}`);
  return r;
}

/** Zustand nach `k` Befehlen (0 = Start). */
export const stateAfter = (run: Run, k: number): MachineState => (k <= 0 ? run.start : run.cycles[Math.min(k, run.cycles.length) - 1]!.after);
/** Zeile des Programms, die in der Zelle `address` steht. */
export const lineAt = (run: Run, address: number): AsmLine | null => run.program.lines.find((l) => l.address === address) ?? null;
/** Zellen mit Zahlen: alle DAT-Zeilen und alles, was das Programm beschreibt. */
export function dataCells(run: Run): number[] {
  const set = new Set(run.program.lines.filter((l) => l.op === 'DAT').map((l) => l.address!));
  for (const c of run.cycles) for (const s of c.steps) if (s.kind === 'write') set.add(s.cell!);
  return [...set].sort((a, b) => a - b);
}
/** Marke einer Zelle oder leer. */
export const markOf = (run: Run, address: number): string => run.program.lines.find((l) => l.address === address)?.label ?? '';

/* ------------------------------------------------------------------ */
/* Programm bearbeiten                                                 */
/* ------------------------------------------------------------------ */

export const EDIT_OPS: readonly (OpName | 'DAT')[] = [...OP_NAMES, 'DAT'];
/** Programm als Text in einer Zeile. */
export const joinSource = (lines: readonly string[]): string => lines.join(' / ');
export const MAX_SOURCE = 420;

interface Parts {
  label: string;
  op: string;
  operand: string;
}
function partsOf(line: string): Parts {
  const colon = line.indexOf(':');
  const label = colon < 0 ? '' : line.slice(0, colon).trim();
  const [op = '', operand = ''] = line
    .slice(colon + 1)
    .replace(/;.*/, '')
    .replace(/#\s+/g, '#')
    .trim()
    .split(/\s+/);
  return { label, op: op.toUpperCase(), operand };
}
const textOf = (p: Parts): string => [p.label ? `${p.label}:` : '', p.op, p.operand].filter(Boolean).join(' ');
const bare = (op: string) => op === 'IN' || op === 'OUT' || op === 'HALT';
const canHash = (op: string) => op === 'LOAD' || op === 'ADD' || op === 'SUB';

/** Befehl einer Zeile austauschen; der Operand bleibt, soweit er noch passt. */
export function setLineOp(source: string, line: number, op: OpName | 'DAT'): string {
  const lines = splitAsm(source);
  const p = partsOf(lines[line] ?? '');
  let operand = p.operand || (op === 'DAT' ? '0' : '#1');
  if (bare(op)) operand = '';
  else if (op === 'DAT') operand = /^[-−]?\d+$/.test(operand) ? operand : '0';
  else if (!canHash(op) && operand.startsWith('#')) operand = '0';
  // Aus einer Zahl (DAT 1281) wird eine Adresse: höchstens die letzte Zelle
  else if (/^[-−]?\d+$/.test(operand)) operand = String(Math.max(0, Math.min(CELLS - 1, Number(operand.replace('−', '-')))));
  lines[line] = textOf({ ...p, op, operand });
  return joinSource(lines);
}
/** `#` vor dem Operanden an- oder ausschalten. */
export function toggleHash(source: string, line: number): string {
  const lines = splitAsm(source);
  const p = partsOf(lines[line] ?? '');
  if (!canHash(p.op)) return source;
  const hash = p.operand.startsWith('#');
  const n = hash ? p.operand.slice(1) : p.operand;
  // Aus einer Marke wird die Zahl 1, aus einer zu großen Zahl die letzte Zelle
  lines[line] = textOf({ ...p, operand: hash ? String(Math.min(CELLS - 1, Number(n) || 0)) : `#${/^\d+$/.test(n) ? n : 1}` });
  return joinSource(lines);
}
/** Operand um eins weiter: bei Zahlen ±1, bei Marken und Sprüngen die nächste Marke. */
export function stepOperand(source: string, line: number, dir: 1 | -1): string {
  const lines = splitAsm(source);
  const p = partsOf(lines[line] ?? '');
  if (bare(p.op) || !p.op) return source;
  const marks = lines.map((l) => partsOf(l).label).filter(Boolean);
  const hash = p.operand.startsWith('#');
  const raw = (hash ? p.operand.slice(1) : p.operand).replace('−', '-');
  const number = /^-?\d+$/.test(raw) ? Number(raw) : null;
  if (!hash && p.op !== 'DAT' && marks.length && (number === null || isJump(p.op as OpName))) {
    const at = marks.findIndex((m) => m.toLowerCase() === raw.toLowerCase());
    p.operand = marks[at < 0 ? 0 : (at + dir + marks.length) % marks.length]!;
  } else {
    const [lo, hi] = p.op === 'DAT' ? [-2048, 2047] : hash ? [0, 255] : [0, CELLS - 1];
    p.operand = `${hash ? '#' : ''}${Math.max(lo, Math.min(hi, (number ?? 0) + dir))}`;
  }
  lines[line] = textOf(p);
  return joinSource(lines);
}
/** Neue Zeile hinter `line`. */
export function insertLine(source: string, line: number): string {
  const lines = splitAsm(source);
  if (lines.length >= CELLS) return source;
  lines.splice(line + 1, 0, 'OUT');
  return joinSource(lines);
}
/** Zeile löschen; ihre Marke geht auf die nächste Zeile über, wenn dort keine steht. */
export function removeLine(source: string, line: number): string {
  const lines = splitAsm(source);
  if (lines.length <= 1) return source;
  const { label } = partsOf(lines[line] ?? '');
  lines.splice(line, 1);
  const at = Math.min(line, lines.length - 1);
  if (label && !partsOf(lines[at]!).label) lines[at] = `${label}: ${lines[at]}`;
  return joinSource(lines);
}

/* ------------------------------------------------------------------ */
/* Speicherzelle lesen                                                 */
/* ------------------------------------------------------------------ */

export interface CellReading {
  word: number;
  number: number;
  hex: string;
  bits: string;
  /** Als Befehl gelesen; `null`, wenn es den Befehlscode nicht gibt. */
  instruction: string | null;
  code: number;
  operand: number;
}
export function readCell(word: number): CellReading {
  const d = decodeWord(word);
  return { word, number: toNumber(word), hex: wordHex(word), bits: wordBits(word), instruction: disassemble(word), code: word >> 8, operand: d.operand };
}

/* ------------------------------------------------------------------ */
/* Flaschenhals                                                        */
/* ------------------------------------------------------------------ */

/** Speicherzugriffe eines ganzen Laufs. */
export function busCount(cycles: readonly MachineCycle[]): { fetch: number; data: number } {
  return cycles.reduce((s, c) => ({ fetch: s.fetch + busUse(c).fetch, data: s.data + busUse(c).data }), { fetch: 0, data: 0 });
}

export interface Race {
  neumann: Timeline;
  harvard: Timeline;
  /** Zeitersparnis der Harvard-Architektur in Prozent. */
  saved: number;
}
export function race(cycles: readonly MachineCycle[], memoryTime: number, workTime: number): Race {
  const neumann = timeline(cycles, 'neumann', memoryTime, workTime);
  const harvard = timeline(cycles, 'harvard', memoryTime, workTime);
  return { neumann, harvard, saved: (1 - harvard.total / neumann.total) * 100 };
}
