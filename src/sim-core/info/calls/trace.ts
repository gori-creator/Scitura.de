/**
 * Führt ein Programm der Lehrsprache aus und hält jeden Aufruf fest: als
 * Baum (wer ruft wen auf) und als Folge von Schritten mit dem Aufrufstapel.
 * So zeigt die Darstellung immer genau das, was der gezeigte Code tut.
 */
import { parseProgram } from '../lang/parser';
import { Interpreter, type InterpOptions, type TraceEvent } from '../lang/interp';
import { repr, type Value } from '../lang/values';

export interface CallNode {
  id: number;
  name: string;
  args: readonly Value[];
  /** Aufruf als Text, z. B. `fib(3)`. */
  label: string;
  /** 1 = vom Hauptprogramm aufgerufen. */
  depth: number;
  /** Nummer des aufrufenden Knotens, −1 = Hauptprogramm. */
  parent: number;
  children: number[];
  /** Rückgabewert; `undefined`, solange der Aufruf nicht fertig ist. */
  value: Value | undefined;
  /** Schritt, in dem der Aufruf beginnt bzw. endet (−1 = endet nie). */
  opened: number;
  closed: number;
}

export type CallStepKind = 'start' | 'call' | 'cond' | 'print' | 'act' | 'return' | 'end' | 'limit' | 'error';

export interface CallStep {
  k: CallStepKind;
  /** Hervorgehobene Zeile (0 = keine). */
  line: number;
  /** Betroffener Aufruf, −1 = Hauptprogramm. */
  node: number;
  /** Offene Aufrufe von unten nach oben (nach diesem Schritt). */
  stack: readonly number[];
  /** Ausgegebene Zeilen bis hierher. */
  printed: number;
  /** Bei `cond`: traf die Bedingung zu? */
  yes?: boolean;
  /** Bei `act`: eingebauter Befehl mit seinen Angaben. */
  act?: { name: string; args: readonly Value[] };
}

export interface CallTrace {
  nodes: CallNode[];
  steps: CallStep[];
  output: string[];
  /** Größte Zahl gleichzeitig offener Aufrufe. */
  maxStack: number;
  /** `limit`: angehalten, weil zu viele Aufrufe offen waren oder zu viele Schritte liefen. */
  outcome: 'ok' | 'limit' | 'error';
}

export interface TraceOptions extends Pick<InterpOptions, 'builtins' | 'maxDepth' | 'maxSteps'> {
  /** Eingebaute Befehle, die als eigener Schritt (`act`) erscheinen. */
  acts?: readonly string[];
  /** Schritte für geprüfte Bedingungen aufnehmen (Standard: ja). */
  conds?: boolean;
  /** Zeigt nur die ersten n Angaben im Text des Aufrufs. */
  showArgs?: number;
}

export function traceCalls(source: string, options: TraceOptions = {}): CallTrace {
  const nodes: CallNode[] = [];
  const steps: CallStep[] = [];
  const stack: number[] = [];
  let printed = 0;
  let maxStack = 0;
  const push = (k: CallStepKind, line: number, node: number, more: Partial<CallStep> = {}) => steps.push({ k, line, node, stack: [...stack], printed, ...more });
  const top = () => stack[stack.length - 1] ?? -1;

  const onEvent = (e: TraceEvent) => {
    if (e.k === 'call') {
      const parent = top();
      const id = nodes.length;
      const shown = options.showArgs === undefined ? e.args : e.args.slice(0, options.showArgs);
      nodes.push({ id, name: e.name, args: [...e.args], label: `${e.name}(${shown.map(repr).join(', ')})`, depth: e.depth, parent, children: [], value: undefined, opened: steps.length, closed: -1 });
      if (parent >= 0) nodes[parent]!.children.push(id);
      stack.push(id);
      maxStack = Math.max(maxStack, stack.length);
      push('call', e.line, id);
    } else if (e.k === 'return') {
      const id = stack.pop()!;
      const node = nodes[id]!;
      node.value = e.value;
      node.closed = steps.length;
      push('return', e.from, id);
    } else if (e.k === 'cond' && options.conds !== false) push('cond', e.line, top(), { yes: e.value });
    else if (e.k === 'print') {
      printed++;
      push('print', e.line, top());
    } else if (e.k === 'builtin' && options.acts?.includes(e.name)) push('act', e.line, top(), { act: { name: e.name, args: [...e.args] } });
  };

  push('start', 0, -1);
  const interp = new Interpreter(parseProgram(source), { builtins: options.builtins, maxDepth: options.maxDepth, maxSteps: options.maxSteps, onEvent });
  const run = interp.run();
  const outcome = run.ok ? 'ok' : run.error?.kind === 'limit' ? 'limit' : 'error';
  push(outcome === 'ok' ? 'end' : outcome, 0, top());
  return { nodes, steps, output: [...run.output], maxStack, outcome };
}

/** Wie oft kommt jeder Aufruf (gleicher Text) vor? In der Reihenfolge des ersten Auftretens. */
export function countCalls(nodes: readonly CallNode[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const n of nodes) out.set(n.label, (out.get(n.label) ?? 0) + 1);
  return out;
}
