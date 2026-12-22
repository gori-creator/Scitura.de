/** Ablauf eines Algorithmus als Liste von Schritten mit der Belegung der Variablen. */
import { repr, runSource, type Value } from '../../../sim-core/info';
import { runnable } from './programs';

export type StepKind = 'input' | 'set' | 'cond' | 'print' | 'end' | 'limit';
export interface TraceStep {
  kind: StepKind;
  /** Zeile im Pseudocode (= Teil in den Diagrammen), 0 am Ende. */
  line: number;
  /** Belegung nach diesem Schritt in der Reihenfolge des ersten Auftretens. */
  vars: Readonly<Record<string, string>>;
  changed: readonly string[];
  /** Bedingung: Ergebnis der Prüfung. */
  value?: boolean;
  loop?: boolean;
  /** Ausgegebener Text. */
  out?: string;
}
export interface Trace {
  steps: TraceStep[];
  names: string[];
  output: string[];
  /** Fertig ohne Fehler und ohne Schrittgrenze. */
  ok: boolean;
  /** Abbruch wegen eines Fehlers, zum Beispiel beim Teilen durch 0 (sonst: zu viele Schritte). */
  fault: boolean;
  /** Schleifendurchläufe und Prüfungen von Schleifenbedingungen. */
  rounds: number;
  checks: number;
}
export const MAX_STEPS = 1000;

const cache = new Map<string, Trace>();
export function traceOf(shown: string, values: readonly number[]): Trace {
  const source = runnable(shown, values);
  const old = cache.get(source);
  if (old) return old;
  const steps: TraceStep[] = [];
  const names: string[] = [];
  let vars: Record<string, string> = {};
  let changed: string[] = [];
  let rounds = 0;
  let checks = 0;
  const push = (s: Omit<TraceStep, 'vars' | 'changed'>) => {
    steps.push({ ...s, vars, changed });
    changed = [];
  };
  const set = (name: string, value: Value) => {
    if (!names.includes(name)) names.push(name);
    vars = { ...vars, [name]: repr(value) };
    changed.push(name);
  };
  const run = runSource(source, {
    maxSteps: MAX_STEPS,
    onEvent: (e) => {
      if (e.k === 'assign') set(e.name, e.value);
      else if (e.k === 'print') push({ kind: 'print', line: e.line, out: e.text });
      else if (e.k === 'stmt' && changed.length) push({ kind: e.line === 1 ? 'input' : 'set', line: e.line });
      else if (e.k === 'cond') {
        const loop = e.kw === 'while';
        if (loop) checks++;
        if (loop && e.value) rounds++;
        push({ kind: 'cond', line: e.line, value: e.value, loop });
      } else if (e.k === 'for') {
        checks++;
        rounds++;
        // Die Zählvariable kommt je nach Reihenfolge der Ereignisse erst danach
        if (!changed.includes(e.var)) set(e.var, e.value);
        push({ kind: 'cond', line: e.line, value: true, loop: true });
      } else if (e.k === 'loop-exit' && e.kw === 'for') {
        checks++;
        push({ kind: 'cond', line: e.line, value: false, loop: true });
      }
    },
  });
  const ok = run.ok;
  push({ kind: ok ? 'end' : 'limit', line: 0 });
  const trace: Trace = { steps, names, output: run.output, ok, fault: !ok && run.error?.kind !== 'limit', rounds, checks };
  if (cache.size > 300) cache.clear();
  cache.set(source, trace);
  return trace;
}
