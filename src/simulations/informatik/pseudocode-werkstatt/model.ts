/**
 * Ausführung eines Programms mit Aufzeichnung (rein, testbar).
 *
 * Das Programm läuft einmal vollständig mit dem Interpreter der Lehrsprache
 * (Kern `sim-core/info`). Jeder Schritt hält Variablen, Aufrufstapel, Ausgabe
 * und einen Satz fest; daraus entsteht auch die Tracetabelle (eine Zeile je
 * Zuweisung, Bedingung, Ausgabe oder Rückgabe, wie auf Papier). Die Anzeige
 * liest nur diese Schritte (docs/agenten/QUALITAET-INFORMATIK.md 2.1).
 *
 * Ein Aufruf nach dem Programm (z. B. `max_value([3, 7, 2])`) wird als
 * zusätzliche Zeile `__r = …` angehängt; `__r` erscheint nie in der Anzeige.
 */
import { errorMessage, Interpreter, LangError, parseProgram, printExpr, repr, StepRecorder, txt, UserFunc, walkStmts, type Program, type Step, type TraceEvent, type Txt, type Value } from '../../../sim-core/info';
import type { Exercise, TestCase } from './programs';

/** Schrittgrenze des Interpreters (Steckbrief). */
export const MAX_STEPS = 10000;
/** Höchstzahl aufgezeichneter Schritte für die Anzeige. */
export const MAX_RECORDED = 3000;
/** Höchstzahl der Zeilen in der Tracetabelle. */
export const MAX_TRACE_ROWS = 400;
/** Name der Hilfsvariablen für den Aufruf nach dem Programm. */
export const RESULT_VAR = '__r';

export interface VarRow {
  name: string;
  value: string;
  /** Vorheriger Wert, wenn er sich in diesem Schritt geändert hat. */
  old: string | null;
  changed: boolean;
  /** Neu angelegt in diesem Schritt. */
  created: boolean;
  /** `null` = Hauptprogramm, sonst Name der Funktion. */
  scope: string | null;
}

export interface FrameView {
  /** `null` = Hauptprogramm. */
  name: string | null;
  /** Werte der Parameter beim Aufruf, z. B. `n = 3`. */
  args: string;
  callLine: number;
}

export type StepKind = 'start' | 'assign' | 'cond' | 'else' | 'for' | 'loop-exit' | 'def' | 'call' | 'return' | 'print' | 'stmt' | 'break' | 'continue' | 'error' | 'end';

export interface PState {
  vars: VarRow[];
  stack: FrameView[];
  output: string[];
  kind: StepKind;
  /** Zahl der Zeilen der Tracetabelle bis einschließlich dieses Schritts. */
  rows: number;
  /** Diesem Schritt zugeordnete Zeile der Tracetabelle (−1: keine). */
  row: number;
}

/** Eine Zeile der Tracetabelle. */
export interface TraceRow {
  line: number;
  /** Spalte (Variablenname, ggf. mit Funktion) → neuer Wert. */
  cells: Record<string, string>;
  /** Geprüfte Bedingung mit Ergebnis, z. B. `i <= n: True`. */
  cond: string;
  out: string;
  /** Index des zugehörigen Schritts. */
  step: number;
}

export interface Trace {
  /** Spalten in der Reihenfolge des ersten Auftretens. */
  columns: string[];
  rows: TraceRow[];
  truncated: boolean;
}

export interface RunOutcome {
  program: Program | null;
  /** Schreibfehler (das Programm lief gar nicht). */
  syntax: LangError | null;
  /** Laufzeitfehler oder Grenze. */
  error: LangError | null;
  errorText: Txt | null;
  steps: Step<PState>[];
  trace: Trace;
  output: string[];
  /** Ergebnis des Aufrufs nach dem Programm (`repr`), sonst `null`. */
  result: string | null;
  /** Zeile des angehängten Aufrufs (0: keiner). */
  callLine: number;
  /** Programmzeilen für die Anzeige (Aufruf ohne `__r =`). */
  lines: string[];
  counts: {
    steps: number;
    assignments: number;
    conditions: number;
    calls: number;
    maxDepth: number;
    outputs: number;
  };
  /** Aufzeichnung wurde gekürzt (sehr lange Läufe). */
  truncated: boolean;
}

/** Programmtext ohne Leerzeilen am Ende. */
export function trimSource(source: string): string {
  return source.replace(/\r/g, '').replace(/\s+$/, '');
}

/** Programm mit angehängtem Aufruf. */
export function withCall(source: string, call: string): { source: string; callLine: number } {
  const src = trimSource(source);
  const c = call.trim();
  if (!c) return { source: src, callLine: 0 };
  const lines = src ? src.split('\n').length : 0;
  return { source: (src ? `${src}\n` : '') + `${RESULT_VAR} = ${c}`, callLine: lines + 1 };
}

/** Programmtext lesen; Schreibfehler als `error`. */
export function readProgram(source: string): { program: Program | null; error: LangError | null } {
  try {
    return { program: parseProgram(source), error: null };
  } catch (e) {
    if (e instanceof LangError) return { program: null, error: e };
    throw e;
  }
}

/** Fehlermeldung beidsprachig; Fehler im angehängten Aufruf heißen „im Aufruf“. */
export function errorText(e: LangError, callLine = 0): Txt {
  const de = errorMessage(e, 'de');
  const en = errorMessage(e, 'en');
  if (callLine && e.line === callLine) {
    return {
      de: de.replace(`In Zeile ${callLine}`, 'Im Aufruf nach dem Programm').replace(`Zeile ${callLine}`, 'Aufruf').replace(RESULT_VAR, 'Ergebnis'),
      en: en.replace(`In line ${callLine}`, 'In the call after the program').replace(`line ${callLine}`, 'call').replace(RESULT_VAR, 'result'),
    };
  }
  return { de, en };
}

/** Bedingungen und Schleifenköpfe je Zeile (für die Sätze). */
function headerTexts(program: Program): Map<number, string> {
  const map = new Map<number, string>();
  for (const s of walkStmts(program.body)) {
    if (s.k === 'if') s.branches.forEach((b) => map.set(b.line, printExpr(b.cond)));
    if (s.k === 'while') map.set(s.line, printExpr(s.cond));
    if (s.k === 'for') map.set(s.line, printExpr(s.iter));
  }
  return map;
}

/** Zeilen, in denen eine Funktion festgelegt wird (Parameter = Angaben aus dem Aufruf). */
function defLines(program: Program): Set<number> {
  const set = new Set<number>();
  for (const s of walkStmts(program.body)) if (s.k === 'def') set.add(s.line);
  return set;
}

/** Spaltenname der Tracetabelle. */
export function columnName(name: string, scope: string | null): string {
  return scope ? `${name} (${scope})` : name;
}

/** Text gekürzt auf `max` Zeichen (lange Listen in Sätzen). */
export function short(s: string, max = 40): string {
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

/**
 * Programm (mit optionalem Aufruf danach) ausführen und alle Schritte
 * aufzeichnen.
 */
export function runProgram(source: string, call = '', maxSteps = MAX_STEPS): RunOutcome {
  const { source: full, callLine } = withCall(source, call);
  const lines = full.split('\n');
  if (callLine) lines[callLine - 1] = call.trim();
  const counts = { steps: 0, assignments: 0, conditions: 0, calls: 0, maxDepth: 1, outputs: 0 };
  const empty: Trace = { columns: [], rows: [], truncated: false };
  const { program, error: syntax } = readProgram(full);
  if (!program) {
    const t = errorText(syntax!, callLine);
    return { program: null, syntax, error: null, errorText: t, steps: [], trace: empty, output: [], result: null, callLine, lines, counts, truncated: false };
  }

  const rec = new StepRecorder<PState>(['steps', 'assignments', 'conditions', 'calls'], MAX_RECORDED);
  const heads = headerTexts(program);
  const defs = defLines(program);
  const trace: Trace = { columns: [], rows: [], truncated: false };
  /** Werte beim letzten aufgezeichneten Schritt (Schlüssel: Bereich + Name). */
  let prev = new Map<string, string>();
  let it: Interpreter;

  const key = (name: string, scope: string | null, depth: number) => `${depth}:${scope ?? ''}:${name}`;

  const varRows = (): VarRow[] => {
    const rows: VarRow[] = [];
    const now = new Map<string, string>();
    const add = (vars: Map<string, Value>, scope: string | null, depth: number) => {
      for (const [name, v] of vars) {
        if (v instanceof UserFunc || name === RESULT_VAR) continue;
        const value = repr(v);
        const k = key(name, scope, depth);
        now.set(k, value);
        const before = prev.get(k);
        rows.push({ name, value, old: before !== undefined && before !== value ? before : null, changed: before !== value, created: before === undefined, scope });
      }
    };
    add(it.globals, null, 0);
    const depth = it.frames.length - 1;
    const f = it.frame;
    if (f.name !== null) add(f.vars, f.name, depth);
    // Werte äußerer Funktionsebenen bleiben gemerkt, damit beim Rücksprung nichts als „neu“ gilt
    for (let d = 1; d < depth; d++) {
      const fr = it.frames[d]!;
      for (const [name, v] of fr.vars) if (!(v instanceof UserFunc)) now.set(key(name, fr.name, d), repr(v));
    }
    prev = now;
    return rows;
  };

  const stack = (): FrameView[] =>
    it.frames.map((f) => ({
      name: f.name,
      args:
        f.name === null
          ? ''
          : [...f.vars.entries()]
              .filter(([, v]) => !(v instanceof UserFunc))
              .map(([n, v]) => `${n} = ${short(repr(v), 18)}`)
              .slice(0, 3)
              .join(', '),
      callLine: f.callLine,
    }));

  /** Neue Zeile der Tracetabelle anlegen und Index zurückgeben. */
  const addRow = (line: number, part: Partial<Pick<TraceRow, 'cells' | 'cond' | 'out'>>): number => {
    if (trace.rows.length >= MAX_TRACE_ROWS) {
      trace.truncated = true;
      return -1;
    }
    for (const c of Object.keys(part.cells ?? {})) if (!trace.columns.includes(c)) trace.columns.push(c);
    trace.rows.push({ line, cells: part.cells ?? {}, cond: part.cond ?? '', out: part.out ?? '', step: rec.steps.length });
    return trace.rows.length - 1;
  };

  const emit = (kind: StepKind, line: number, text: Txt, row = -1) => {
    rec.count('steps');
    rec.emit({ vars: varRows(), stack: stack(), output: [...it.output], kind, rows: trace.rows.length, row }, line, text);
  };

  /** Variablen, die sich seit dem letzten Schritt geändert haben (für Listen-Änderungen). */
  const changedCells = (): Record<string, string> => {
    const cells: Record<string, string> = {};
    const depth = it.frames.length - 1;
    const check = (vars: Map<string, Value>, scope: string | null, d: number) => {
      for (const [name, v] of vars) {
        if (v instanceof UserFunc || name === RESULT_VAR) continue;
        const value = repr(v);
        if (prev.get(key(name, scope, d)) !== value) cells[columnName(name, scope)] = short(value, 30);
      }
    };
    check(it.globals, null, 0);
    if (it.frame.name !== null) check(it.frame.vars, it.frame.name, depth);
    return cells;
  };

  const onEvent = (e: TraceEvent) => {
    switch (e.k) {
      case 'assign': {
        const scope = it.frame.name;
        if (e.name === RESULT_VAR) return;
        counts.assignments++;
        rec.count('assignments');
        const v = short(repr(e.value));
        const row = addRow(e.line, { cells: { [columnName(e.name, scope)]: short(repr(e.value), 30) } });
        if (defs.has(e.line)) {
          emit('assign', e.line, txt(`Parameter ${e.name} bekommt den Wert ${v} aus dem Aufruf.`, `Parameter ${e.name} gets the value ${v} from the call.`), row);
        } else if (heads.has(e.line)) {
          // Zählvariable der for-Schleife: steht im Satz des Durchlaufs
          return;
        } else if (e.old === undefined) {
          emit('assign', e.line, txt(`Neue Variable ${e.name} bekommt den Wert ${v}.`, `New variable ${e.name} gets the value ${v}.`), row);
        } else {
          const o = short(repr(e.old));
          emit(
            'assign',
            e.line,
            o === v
              ? txt(`${e.name} bekommt wieder den Wert ${v}.`, `${e.name} gets the value ${v} again.`)
              : txt(`${e.name} war ${o}, bekommt jetzt den Wert ${v}. (Zuweisung, keine Gleichung)`, `${e.name} was ${o}, now gets the value ${v}. (assignment, not an equation)`),
            row,
          );
        }
        return;
      }
      case 'setitem': {
        const cells = changedCells();
        const row = addRow(e.line, { cells });
        emit('assign', e.line, txt(`Element mit Index ${e.index} war ${short(repr(e.old))}, ist jetzt ${short(repr(e.value))}.`, `Element at index ${e.index} was ${short(repr(e.old))}, is now ${short(repr(e.value))}.`), row);
        return;
      }
      case 'cond': {
        counts.conditions++;
        rec.count('conditions');
        const c = heads.get(e.line) ?? '';
        const val = e.value ? 'True' : 'False';
        const row = addRow(e.line, { cond: `${short(c, 26)}: ${val}` });
        let de: string;
        let en: string;
        if (e.kw === 'while') {
          de = e.value ? `while ${c}: ${val} → der eingerückte Teil läuft (noch einmal).` : `while ${c}: ${val} → die Schleife endet.`;
          en = e.value ? `while ${c}: ${val} → the indented part runs (again).` : `while ${c}: ${val} → the loop ends.`;
        } else {
          de = e.value ? `${e.kw} ${c}: ${val} → dieser Zweig läuft.` : `${e.kw} ${c}: ${val} → wird übersprungen.`;
          en = e.value ? `${e.kw} ${c}: ${val} → this branch runs.` : `${e.kw} ${c}: ${val} → skipped.`;
        }
        emit('cond', e.line, txt(de, en), row);
        return;
      }
      case 'else':
        emit('else', e.line, txt('Keine Bedingung traf zu → else-Zweig.', 'No condition was true → else branch.'));
        return;
      case 'for': {
        const head = heads.get(e.line) ?? '';
        const v = short(repr(e.value));
        const row = trace.rows.length && trace.rows[trace.rows.length - 1]!.line === e.line && trace.rows[trace.rows.length - 1]!.step === rec.steps.length ? trace.rows.length - 1 : -1;
        emit('for', e.line, txt(`for ${e.var} in ${head}: Durchlauf ${e.iteration} von ${e.total}, ${e.var} = ${v}.`, `for ${e.var} in ${head}: pass ${e.iteration} of ${e.total}, ${e.var} = ${v}.`), row);
        return;
      }
      case 'loop-exit':
        if (e.kw === 'for') emit('loop-exit', e.line, txt(`Die for-Schleife ist fertig (${e.iterations} Durchl${e.iterations === 1 ? 'auf' : 'äufe'}).`, `The for loop is finished (${e.iterations} pass${e.iterations === 1 ? '' : 'es'}).`));
        return;
      case 'def':
        emit('def', e.line, txt(`Funktion ${e.name} ist jetzt festgelegt – noch nicht ausgeführt.`, `Function ${e.name} is now defined – not run yet.`));
        return;
      case 'call': {
        counts.calls++;
        rec.count('calls');
        counts.maxDepth = Math.max(counts.maxDepth, e.depth + 1);
        const args = short(e.args.map(repr).join(', '), 30);
        emit('call', e.line, txt(`Aufruf ${e.name}(${args}): Sprung in die Funktion, neue Ebene im Aufrufstapel.`, `Call ${e.name}(${args}): jump into the function, new level on the call stack.`));
        return;
      }
      case 'return': {
        const v = short(repr(e.value));
        const row = addRow(e.line, { cells: { [`→ ${e.name}`]: short(repr(e.value), 30) } });
        const back = e.callLine === callLine && callLine ? txt('zurück zum Aufruf nach dem Programm', 'back to the call after the program') : txt(`zurück zu Zeile ${e.callLine}`, `back to line ${e.callLine}`);
        emit('return', e.line, txt(`${e.name} gibt ${v} zurück, ${back.de}.`, `${e.name} returns ${v}, ${back.en}.`), row);
        return;
      }
      case 'print': {
        counts.outputs++;
        const row = addRow(e.line, { out: short(e.text, 30) });
        emit('print', e.line, txt(`print gibt „${short(e.text)}“ aus.`, `print outputs “${short(e.text)}”.`), row);
        return;
      }
      case 'break':
        emit('break', e.line, txt('break: Die Schleife wird sofort verlassen.', 'break: the loop is left at once.'));
        return;
      case 'continue':
        emit('continue', e.line, txt('continue: weiter mit dem nächsten Durchlauf.', 'continue: on with the next pass.'));
        return;
      case 'stmt': {
        const s = e.stmt;
        if (s.k !== 'expr') return;
        if (s.e.k === 'call' && s.e.fn.k === 'name' && s.e.fn.id === 'print') return;
        const cells = changedCells();
        const row = Object.keys(cells).length ? addRow(e.line, { cells }) : -1;
        emit(
          'stmt',
          e.line,
          Object.keys(cells).length
            ? txt(`Zeile ${e.line}: ${short(Object.keys(cells).join(', '))} geändert.`, `Line ${e.line}: ${short(Object.keys(cells).join(', '))} changed.`)
            : txt(`Zeile ${e.line} ausgeführt.`, `Line ${e.line} executed.`),
          row,
        );
        return;
      }
      default:
        return;
    }
  };

  it = new Interpreter(program, { maxSteps, onEvent });
  rec.emit({ vars: [], stack: [{ name: null, args: '', callLine: 0 }], output: [], kind: 'start', rows: 0, row: -1 }, 0, txt('Start: Noch keine Variable hat einen Wert.', 'Start: no variable has a value yet.'));
  const res = it.run();
  counts.steps = res.steps;
  let result: string | null = null;
  let errText: Txt | null = null;
  const final = (kind: StepKind, line: number, text: Txt) => {
    // letzter Schritt wird immer gezeigt, auch wenn die Aufzeichnung voll ist
    const state: PState = { vars: varRows(), stack: stack(), output: [...it.output], kind, rows: trace.rows.length, row: -1 };
    if (rec.steps.length >= rec.limit) rec.steps[rec.steps.length - 1] = { state, line, text, counters: rec.snapshot() };
    else rec.emit(state, line, text);
  };
  if (res.error) {
    errText = errorText(res.error, callLine);
    final('error', res.error.line, errText);
  } else {
    const done = txt(`Programm fertig nach ${res.steps} Schritten.`, `Program finished after ${res.steps} steps.`);
    if (callLine) {
      const r = it.globals.get(RESULT_VAR);
      result = repr(r === undefined ? null : r);
      const c = short(call.trim());
      final('end', callLine, txt(`Der Aufruf ${c} ergibt ${short(result)}. ${done.de}`, `The call ${c} gives ${short(result)}. ${done.en}`));
    } else final('end', 0, done);
  }
  return {
    program,
    syntax: null,
    error: res.error,
    errorText: errText,
    steps: rec.steps,
    trace,
    output: res.output,
    result,
    callLine,
    lines,
    counts,
    truncated: rec.truncated,
  };
}

/* ------------------------------------------------------------------ */
/* Testfälle                                                           */
/* ------------------------------------------------------------------ */

export type CaseStatus = 'pass' | 'fail' | 'error';

export interface CaseResult {
  test: TestCase;
  status: CaseStatus;
  /** Erhaltener Wert (`repr`) oder `null` bei Fehler. */
  got: string | null;
  /** Fehlermeldung bei Fehler. */
  message: Txt | null;
  /** Ausgaben mit print während des Falls. */
  output: string[];
  steps: number;
}

export interface TestRun {
  syntax: LangError | null;
  syntaxText: Txt | null;
  results: CaseResult[];
  passed: number;
  /** Die getestete Funktion fehlt im Programm. */
  missing: boolean;
}

/** Ist im Programm eine Funktion mit diesem Namen festgelegt? */
export function definesFunction(program: Program, name: string): boolean {
  return program.body.some((s) => s.k === 'def' && s.name === name);
}

/** Einen Testfall ausführen (frischer Interpreter, ohne Aufzeichnung). */
export function runCase(source: string, test: TestCase, maxSteps = MAX_STEPS): CaseResult {
  const { source: full, callLine } = withCall(source, test.call);
  const { program, error } = readProgram(full);
  if (!program) return { test, status: 'error', got: null, message: errorText(error!, callLine), output: [], steps: 0 };
  const it = new Interpreter(program, { maxSteps });
  const res = it.run();
  if (res.error) return { test, status: 'error', got: null, message: errorText(res.error, callLine), output: res.output, steps: res.steps };
  const v = it.globals.get(RESULT_VAR);
  const got = repr(v === undefined ? null : v);
  return { test, status: got === test.expect ? 'pass' : 'fail', got, message: null, output: res.output, steps: res.steps };
}

/** Alle Testfälle einer Übung. */
export function runTests(source: string, ex: Pick<Exercise, 'fn' | 'tests'>): TestRun {
  const src = trimSource(source);
  const { program, error } = readProgram(src);
  if (!program) return { syntax: error, syntaxText: errorText(error!), results: [], passed: 0, missing: false };
  const missing = !definesFunction(program, ex.fn);
  const results = ex.tests.map((t) => runCase(src, t));
  return { syntax: null, syntaxText: null, results, passed: results.filter((r) => r.status === 'pass').length, missing };
}

/** Erster nicht bestandener Fall (für „im Ablauf ansehen“), sonst −1. */
export function firstFailing(run: TestRun): number {
  return run.results.findIndex((r) => r.status !== 'pass');
}

/** Satz zum Ergebnis einer Testreihe. */
export function testVerdict(run: TestRun, fn: string): Txt {
  if (run.syntaxText) return run.syntaxText;
  const n = run.results.length;
  if (run.missing) return txt(`Im Programm fehlt die Funktion ${fn}. Lege sie mit def ${fn}(…): an.`, `The function ${fn} is missing. Define it with def ${fn}(…):.`);
  if (run.passed === n) return txt(`Alle ${n} Testfälle bestanden. Tests zeigen Fehler, beweisen aber nicht, dass das Programm immer stimmt.`, `All ${n} test cases passed. Tests show errors but do not prove that the program is always right.`);
  return txt(`${run.passed} von ${n} Testfällen bestanden.`, `${run.passed} of ${n} test cases passed.`);
}
