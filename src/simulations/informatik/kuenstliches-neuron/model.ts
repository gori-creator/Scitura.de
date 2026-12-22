/** Rechenlogik der Ansichten: Kurztexte für Rechnungen, Lernablauf, Drei-Neuronen-Netz, eigene Einstellungen. */
import { learnNeuronFrom, neuronMistakes, neuronOutput, tidy, trainNeuron, weightedSum, type Neuron, type NeuronExample, type NeuronRun, type NeuronStep } from '../../../sim-core/info';
import type { Formatter } from '../../../sim-core';
import type { PointSet } from './data';

export const MAX_EPOCHS = 20;
export const RATES = ['0.1', '0.5', '1'] as const;
/** Feste Startwerte: alles 0 oder ein ungünstiger Start. */
export const STARTS: Record<string, Neuron> = { null: { w: [0, 0], s: 0 }, schief: { w: [-1, 0.5], s: 0.5 } };

export const neuronOf = (...v: readonly number[]): Neuron => ({ w: v.slice(0, -1).map(tidy), s: tidy(v[v.length - 1] ?? 0) });

const SUB = ['₁', '₂', '₃'];
export const weightName = (i: number) => `w${SUB[i]}`;
export const inputName = (i: number) => `x${SUB[i]}`;

/** Zahl in einer Rechnung; negative Zahlen stehen in Klammern. */
const inTerm = (x: number, fmt: Formatter) => (x < 0 ? `(${fmt.num(x, 2)})` : fmt.num(x, 2));
/** „1 · 1 + (−1) · 0 = 1“ */
export function sumText(n: Pick<Neuron, 'w'>, x: readonly number[], fmt: Formatter): string {
  return `${n.w.map((w, i) => `${i ? inTerm(w, fmt) : fmt.num(w, 2)} · ${fmt.num(x[i]!, 2)}`).join(' + ')} = ${fmt.num(weightedSum(n, x), 3)}`;
}
/** „1 ≥ 0,5“ oder „0 < 0,5“ */
export function compareText(sum: number, s: number, fmt: Formatter): string {
  return `${fmt.num(sum, 3)} ${sum >= s ? '≥' : '<'} ${fmt.num(s, 2)}`;
}
/** Trenngerade als Gleichung: „1 · x₁ + 1 · x₂ = 1,5“ */
export const lineText = (n: Neuron, fmt: Formatter): string => `${n.w.map((w, i) => `${i ? inTerm(w, fmt) : fmt.num(w, 2)} · ${inputName(i)}`).join(' + ')} = ${fmt.num(n.s, 2)}`;

/* ------------------------------------------------------------------ */
/* Lernablauf                                                           */
/* ------------------------------------------------------------------ */

/** Ein Bild des Ablaufs: Beispiel ansehen, Werte ändern oder das Ende. */
export type Phase = { kind: 'look' | 'fix'; step: NeuronStep } | { kind: 'done' | 'stuck'; step: NeuronStep };

export interface Course {
  run: NeuronRun;
  phases: Phase[];
  /** Erste Runde, die mit denselben Werten beginnt wie eine frühere: `[früher, später]`. */
  loop: [number, number] | null;
}
export function course(set: PointSet, start: Neuron, rate: number): Course {
  const run = trainNeuron(start, set.rows, rate, MAX_EPOCHS);
  const phases: Phase[] = [];
  for (const step of run.steps) {
    phases.push({ kind: 'look', step });
    if (step.error) phases.push({ kind: 'fix', step });
  }
  phases.push({ kind: run.done ? 'done' : 'stuck', step: run.steps.at(-1)! });
  return { run, phases, loop: findLoop(run) };
}
function findLoop(run: NeuronRun): [number, number] | null {
  const seen = new Map<string, number>();
  for (const s of run.steps) {
    if (s.index !== 0) continue;
    const key = [...s.before.w, s.before.s].join('|');
    const old = seen.get(key);
    // Eine fehlerfreie Runde ändert nichts und ist kein Kreis
    if (old !== undefined && run.mistakes[old - 1]) return [old, s.epoch];
    if (old === undefined) seen.set(key, s.epoch);
  }
  return null;
}
/** Neuron in dieser Phase (nach der Änderung, sobald sie gezeigt wird). */
export const neuronAt = (p: Phase): Neuron => (p.kind === 'look' ? p.step.before : p.step.after);
/** Fehler je Runde, soweit sie bis zu dieser Phase schon aufgetreten sind. */
export function mistakesUntil(phases: readonly Phase[], at: number): number[] {
  const out: number[] = [];
  for (const p of phases.slice(0, at + 1)) {
    if (p.kind !== 'look') continue;
    out[p.step.epoch - 1] = (out[p.step.epoch - 1] ?? 0) + (p.step.error ? 1 : 0);
  }
  return out;
}
/** Nächste Phase mit einem Fehler bzw. Anfang der nächsten Runde; sonst das Ende. */
export function jump(phases: readonly Phase[], at: number, to: 'error' | 'epoch'): number {
  const now = phases[at]!.step.epoch;
  const k = phases.findIndex((p, i) => i > at && p.kind === 'look' && (to === 'error' ? p.step.error !== 0 : p.step.epoch > now));
  return k < 0 ? phases.length - 1 : k;
}

/* ------------------------------------------------------------------ */
/* Drei Neuronen                                                        */
/* ------------------------------------------------------------------ */

export interface Net {
  id: string;
  /** Erste Schicht: ODER und UND. */
  hidden: readonly [Neuron, Neuron];
  last: Neuron;
  want: readonly [0 | 1, 0 | 1, 0 | 1, 0 | 1];
}
const OR: Neuron = { w: [1, 1], s: 0.5 };
const AND: Neuron = { w: [1, 1], s: 1.5 };
export const NETS: Record<string, Net> = {
  xor: { id: 'xor', hidden: [OR, AND], last: { w: [1, -1], s: 0.5 }, want: [0, 1, 1, 0] },
  gleich: { id: 'gleich', hidden: [OR, AND], last: { w: [-1, 1], s: -0.5 }, want: [1, 0, 0, 1] },
};
export interface NetValues {
  hidden: [0 | 1, 0 | 1];
  out: 0 | 1;
}
export function runNet(net: Net, x: readonly number[]): NetValues {
  const hidden: [0 | 1, 0 | 1] = [neuronOutput(net.hidden[0], x), neuronOutput(net.hidden[1], x)];
  return { hidden, out: neuronOutput(net.last, hidden) };
}

/* ------------------------------------------------------------------ */
/* Eigene Einstellungen als Kurztext                                    */
/* ------------------------------------------------------------------ */

/** „1 1 -1 2“: Gewichte, zuletzt der Schwellenwert; Kommazahlen mit Komma oder Punkt. */
export function parseSetting(text: string, inputs: number): Neuron | null {
  const parts = text
    .trim()
    .replace(/−/g, '-')
    .split(/[\s;]+/)
    .filter(Boolean);
  if (parts.length !== inputs + 1) return null;
  const nums = parts.map((p) => (/^-?\d{1,2}([.,]\d{1,2})?$/.test(p) ? Number(p.replace(',', '.')) : NaN));
  return nums.some((x) => Number.isNaN(x) || Math.abs(x) > 20) ? null : neuronOf(...nums);
}
export const settingText = (n: Neuron): string => [...n.w, n.s].map((x) => String(tidy(x))).join(' ');

/** Fälle, in denen die Ausgabe nicht stimmt. */
export const wrongCases = (n: Neuron, rows: readonly NeuronExample[]): NeuronExample[] => rows.filter((r) => neuronOutput(n, r.x) !== r.t);

export { learnNeuronFrom, neuronMistakes, neuronOutput, weightedSum };
