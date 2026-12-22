/**
 * Feld (Array) mit festen Plätzen: fünf kleine Programme zum Durchlaufen und das
 * Verschieben beim Einfügen und Löschen.
 *
 * Die Schritte der Programme stammen aus dem Interpreter der Lehrsprache; die
 * Ansicht zeigt also genau das, was der gezeigte Quelltext tut.
 */
import { seededRandom } from '../../../sim-core';
import { runSource, str, type LangError, type TraceEvent, type Value } from '../../../sim-core/info';

/** So viele Plätze hat das Feld. */
export const CAPACITY = 10;
export const MIN_N = 3;

/** Verschiedene zweistellige Zahlen (reproduzierbar). */
export function values(n: number, seed: number): number[] {
  const rand = seededRandom(seed * 6151 + 29);
  const out: number[] = [];
  while (out.length < n) {
    const x = 10 + Math.floor(rand() * 90);
    if (!out.includes(x)) out.push(x);
  }
  return out;
}
/** Eigene Zahlen „7, 3, 12“: höchstens zehn ganze Zahlen von 0 bis 99, sonst `null`. */
export function parseOwn(raw: string): number[] | null {
  const parts = raw
    .trim()
    .split(/[\s,;]+/)
    .filter(Boolean);
  if (parts.length < 2 || parts.length > CAPACITY || !parts.every((x) => /^\d{1,2}$/.test(x))) return null;
  return parts.map(Number);
}

/* ------------------------------------------------------------------ */
/* Programme                                                           */
/* ------------------------------------------------------------------ */

export const PROGRAMS = ['lesen', 'schreiben', 'summe', 'minimum', 'suche'] as const;
export type ProgramId = (typeof PROGRAMS)[number];
export interface ProgramInput {
  id: ProgramId;
  list: readonly number[];
  /** Index für Lesen und Schreiben. */
  i: number;
  /** Neuer bzw. gesuchter Wert. */
  w: number;
}
export function sourceOf({ id, list, i, w }: ProgramInput): string {
  const f = `f = [${list.join(', ')}]`;
  const body: Record<ProgramId, string[]> = {
    lesen: [`i = ${i}`, 'x = f[i]', 'print(x)'],
    schreiben: [`i = ${i}`, `f[i] = ${w}`, 'print(f)'],
    summe: ['s = 0', 'for i in range(len(f)):', '    s = s + f[i]', 'print(s)'],
    minimum: ['m = f[0]', 'for i in range(1, len(f)):', '    if f[i] < m:', '        m = f[i]', 'print(m)'],
    suche: [`x = ${w}`, 'p = -1', 'for i in range(len(f)):', '    if f[i] == x:', '        p = i', '        break', 'print(p)'],
  };
  return [f, ...body[id]].join('\n');
}

export type StepKind = 'start' | 'set' | 'loop' | 'read' | 'write' | 'yes' | 'no' | 'stop' | 'done' | 'print' | 'error';
export interface FieldStep {
  kind: StepKind;
  /** Hervorgehobene Zeile. */
  line: number;
  f: readonly number[];
  /** Belegung der Variablen in der Reihenfolge ihres Entstehens (ohne f). */
  vars: readonly (readonly [string, string])[];
  /** Betrachteter Platz des Felds. */
  at: number | null;
  /** Geänderte Variable oder ausgegebener Text. */
  name: string;
  value: string;
  /** Wert davor (bei Zuweisungen). */
  old: string;
  /** Bisher gezählte Vergleiche mit einem Wert des Felds. */
  compares: number;
}
export interface FieldRun {
  steps: FieldStep[];
  output: string[];
  error: LangError | null;
}

/** Führt das Programm aus und hält jeden sichtbaren Schritt fest. */
export function runField(input: ProgramInput): FieldRun {
  const steps: FieldStep[] = [];
  let f: number[] = [];
  const vars = new Map<string, string>();
  let compares = 0;
  const add = (kind: StepKind, line: number, o: Partial<FieldStep> = {}) => steps.push({ kind, line, f: [...f], vars: [...vars].map(([k, v]) => [k, v] as const), at: null, name: '', value: '', old: '', compares, ...o });
  const index = () => Number(vars.get('i') ?? 0);
  const loopLine =
    sourceOf(input)
      .split('\n')
      .findIndex((l) => l.startsWith('for ')) + 1;
  const onEvent = (e: TraceEvent) => {
    if (e.k === 'assign') {
      if (e.name === 'f') {
        f = [...input.list];
        add('start', e.line);
        return;
      }
      const old = vars.get(e.name) ?? '';
      const value = str(e.value as Value);
      vars.set(e.name, value);
      if (e.line === loopLine) add('loop', e.line, { at: index(), name: e.name, value, old });
      else if (input.id === 'minimum' && e.line === 2) add('read', e.line, { at: 0, name: e.name, value, old });
      else {
        const reads = (input.id === 'lesen' && e.name === 'x') || (input.id === 'summe' && e.line === 4) || (input.id === 'minimum' && e.line === 5);
        add(reads ? 'read' : 'set', e.line, { at: reads || (input.id === 'suche' && e.line === 6) ? index() : null, name: e.name, value, old });
      }
    } else if (e.k === 'setitem') {
      f[e.index] = Number(str(e.value));
      add('write', e.line, { at: e.index, value: str(e.value), old: str(e.old) });
    } else if (e.k === 'cond') {
      compares++;
      add(e.value ? 'yes' : 'no', e.line, { at: index() });
    } else if (e.k === 'break') add('stop', e.line, { at: index() });
    else if (e.k === 'loop-exit' && steps[steps.length - 1]?.kind !== 'stop') add('done', e.line);
    else if (e.k === 'print') add('print', e.line, { value: e.text });
  };
  const res = runSource(sourceOf(input), { onEvent });
  if (res.error) add('error', res.error.line, { at: input.i });
  return { steps, output: res.output, error: res.error };
}

/* ------------------------------------------------------------------ */
/* Einfügen und Löschen durch Verschieben                              */
/* ------------------------------------------------------------------ */

export type ShiftOp = 'ein' | 'aus';
export interface ShiftTask {
  op: ShiftOp;
  list: readonly number[];
  /** Stelle, an der eingefügt bzw. gelöscht wird. */
  p: number;
  /** Neuer Wert (nur Einfügen). */
  w: number;
}
/** Zahl der nötigen Verschiebungen. */
export const shiftsNeeded = (t: Pick<ShiftTask, 'op' | 'p'> & { n: number }): number => (t.op === 'ein' ? t.n - t.p : t.n - 1 - t.p);

export interface ShiftState {
  /** Alle Plätze; `null` = noch nie belegt. */
  cells: (number | null)[];
  /** Zahl der gültigen Werte. */
  n: number;
  moves: number;
  /** Platz, von dem als Nächstes verschoben werden muss; `null` = nichts mehr zu verschieben. */
  next: number | null;
  /** Wert, der überschrieben wurde und nirgends mehr steht. */
  lost: number | null;
  /** Zuletzt beschriebener Platz. */
  last: number | null;
  done: boolean;
}
/**
 * Spielt Züge nach. Jeder Zug ist die Nummer eines Platzes, dessen Wert auf den
 * Nachbarplatz kopiert wird (Einfügen: nach rechts, Löschen: nach links); `w`
 * schreibt den neuen Wert. Ungültige Züge und Züge nach einem Verlust zählen nicht.
 */
export function playShift(t: ShiftTask, moves: string): ShiftState {
  const cells: (number | null)[] = [...t.list, ...Array<null>(CAPACITY - t.list.length).fill(null)];
  const n0 = t.list.length;
  const dir = t.op === 'ein' ? 1 : -1;
  const s: ShiftState = { cells, n: n0, moves: 0, next: null, lost: null, last: null, done: false };
  // Einfügen: von hinten bis p. Löschen: von p + 1 bis zum Ende.
  const order = t.op === 'ein' ? Array.from({ length: n0 - t.p }, (_, k) => n0 - 1 - k) : Array.from({ length: n0 - 1 - t.p }, (_, k) => t.p + 1 + k);
  let k = 0;
  const finish = () => {
    if (t.op === 'aus' && k === order.length) {
      s.n = n0 - 1;
      s.done = true;
    }
  };
  finish();
  for (const m of moves) {
    if (s.done || s.lost !== null) break;
    if (m === 'w') {
      if (t.op !== 'ein') continue;
      const old = cells[t.p] ?? null;
      cells[t.p] = t.w;
      s.last = t.p;
      if (k === order.length) {
        s.n = n0 + 1;
        s.done = true;
      } else if (old !== null) s.lost = old;
      continue;
    }
    const from = Number(m);
    const to = from + dir;
    if (!canShift(t, from)) continue;
    const old = cells[to] ?? null;
    const right = from === order[k];
    cells[to] = cells[from]!;
    s.moves++;
    s.last = to;
    if (right) k++;
    else if (old !== null) {
      // Überschrieben: verloren, außer der Wert steht noch auf einem anderen Platz
      if (!cells.some((x) => x === old)) s.lost = old;
    }
    finish();
  }
  s.next = s.done || k >= order.length ? null : order[k]!;
  return s;
}
/** Darf der Wert dieses Platzes überhaupt verschoben werden? */
export function canShift(t: ShiftTask, from: number): boolean {
  const n = t.list.length;
  if (!Number.isInteger(from) || from < 0 || from >= n) return false;
  return t.op === 'ein' ? from >= t.p && from + 1 < CAPACITY : from > t.p;
}
/** Alle richtigen Züge als Zeichenkette. */
export function solveShift(t: ShiftTask): string {
  let moves = '';
  for (let s = playShift(t, moves); !s.done; s = playShift(t, moves)) moves += s.next === null ? 'w' : String(s.next);
  return moves;
}
/** Programm zum Verschieben (Lehrsprache); `n` zählt die gültigen Werte. */
export const SHIFT_CODE: Record<ShiftOp, readonly string[]> = {
  ein: ['i = n', 'while i > p:', '    f[i] = f[i - 1]', '    i = i - 1', 'f[p] = w', 'n = n + 1'],
  aus: ['i = p', 'while i < n - 1:', '    f[i] = f[i + 1]', '    i = i + 1', 'n = n - 1'],
};
/** Vollständiges Programm mit Startwerten (für die Gegenprobe). */
export function shiftSource(t: ShiftTask): string {
  const n = t.list.length;
  const f = [...t.list, ...Array<number>(CAPACITY - n).fill(0)];
  return [`f = [${f.join(', ')}]`, `n = ${n}`, `p = ${t.p}`, `w = ${t.w}`, ...SHIFT_CODE[t.op], 'print(f)', 'print(n)'].join('\n');
}
