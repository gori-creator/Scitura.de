/** Rechenlogik der Ansichten: Training mit Verlauf, Vergleich mehrerer Netze, Schnitt durch die Fehlerfläche, Kurztexte. */
import { seededRandom, type Formatter } from '../../../sim-core';
import { cloneNetwork, createNetwork, hitRate, meanError, networkGradient, networkPredict, stepNetwork, type HiddenKind, type Network } from '../../../sim-core/info';
import { NOISY, scale, scaleRows, setOf, type PointSet } from './data';

export const BATCH = 5;
export const MAX_EPOCH = 1000;
/** Epochen, zu denen man springen kann. */
export const STOPS: readonly number[] = [0, 10, 30, 100, 300, 1000];
export const RATES = ['0.01', '0.1', '1', '3', '10', '30'] as const;

export interface Config {
  set: PointSet;
  /** Neuronen in der ersten und zweiten versteckten Schicht; 0 = Schicht fehlt. */
  n1: number;
  n2: number;
  kind: HiddenKind;
  rate: number;
  /** Startnummer der Gewichte. */
  seed: number;
}
export const sizesOf = (n1: number, n2: number): number[] => [2, ...[n1, n1 ? n2 : 0].filter((n) => n > 0), 1];
/** Gewähltes Neuron „Schicht.Nummer“ aus dem Link; alles außerhalb des Netzes rückt auf das nächste gültige. */
export function pickNeuron(sel: string, net: Pick<Network, 'w'>): readonly [number, number] {
  const [k = 0, j = 0] = sel.split('.').map(Number);
  const inside = (x: number, n: number) => Math.max(0, Math.min(n - 1, Number.isInteger(x) ? x : 0));
  const layer = inside(k, net.w.length);
  return [layer, inside(j, net.w[layer]!.length)];
}
export const startNetwork = (c: Pick<Config, 'n1' | 'n2' | 'kind' | 'seed'>): Network => createNetwork(sizesOf(c.n1, c.n2), c.kind, seededRandom(c.seed * 101 + 7));

/** Trainingsverlauf; rechnet nur so weit wie nötig und behält jede Epoche. */
export interface Course {
  config: Config;
  nets: Network[];
  /** Fehler auf Trainings- und Testpunkten je Epoche. */
  train: number[];
  test: number[];
}
export function startCourse(config: Config): Course {
  const net = startNetwork(config);
  return { config, nets: [net], train: [meanError(net, scaleRows(config.set.train))], test: [meanError(net, scaleRows(config.set.test))] };
}
export function trainTo(c: Course, epoch: number): Network {
  if (epoch >= c.nets.length) {
    const rows = scaleRows(c.config.set.train);
    const test = scaleRows(c.config.set.test);
    const net = cloneNetwork(c.nets.at(-1)!);
    while (c.nets.length <= epoch) {
      for (let i = 0; i < rows.length; i += BATCH) stepNetwork(net, rows.slice(i, i + BATCH), c.config.rate);
      c.nets.push(cloneNetwork(net));
      c.train.push(meanError(net, rows));
      c.test.push(meanError(net, test));
    }
  }
  return c.nets[epoch]!;
}
/** Verläufe merken, damit Zurückspringen nichts kostet. */
export function courseStore(limit = 24): (c: Config) => Course {
  const store = new Map<string, Course>();
  return (c) => {
    const key = [c.set.id, c.n1, c.n2, c.kind, c.rate, c.seed].join('|');
    let found = store.get(key);
    if (!found) {
      found = startCourse(c);
      store.set(key, found);
      if (store.size > limit) store.delete(store.keys().next().value!);
    }
    return found;
  };
}
/** Ausgabe des Netzes für Eingaben von 0 bis 1. */
export const outputAt = (n: Network, x: readonly number[]): number => networkPredict(n, scale(x));
/** Zahl der richtig eingeordneten Punkte. */
export const hits = (n: Network, rows: PointSet['train']): number => Math.round(hitRate(n, scaleRows(rows)) * rows.length);
/** Epoche mit dem kleinsten Testfehler bis `to`. */
export function bestEpoch(c: Course, to: number): number {
  trainTo(c, to);
  let best = 0;
  for (let e = 1; e <= to; e++) if (c.test[e]! < c.test[best]!) best = e;
  return best;
}
/** Nächster bzw. voriger Halt. */
export const nextStop = (epoch: number, dir: 1 | -1): number => (dir > 0 ? STOPS.find((s) => s > epoch) : [...STOPS].reverse().find((s) => s < epoch)) ?? (dir > 0 ? MAX_EPOCH : 0);

/* ------------------------------------------------------------------ */
/* Versuche                                                             */
/* ------------------------------------------------------------------ */

export type Vary = 'n1' | 'rate' | 'seed' | 'kind';
export const TRIAL_EPOCHS = 200;
/** Werte der sechs (oder weniger) Netze eines Versuchs. */
export const TRIALS: Record<Vary, readonly (number | HiddenKind)[]> = { n1: [0, 1, 2, 3, 4, 6], rate: [0.01, 0.1, 1, 3, 10, 30], seed: [1, 2, 3, 4, 5, 6], kind: ['tanh', 'relu', 'sigmoid'] };
export const TRIAL_BASE = { n1: 3, n2: 0, kind: 'tanh', rate: 1, seed: 1 } as const;
export const trialConfigs = (set: PointSet, vary: Vary): Config[] => TRIALS[vary].map((value) => ({ set, ...TRIAL_BASE, ...(vary === 'n1' ? { seed: 2 } : {}), [vary]: value }) as Config);

/* ------------------------------------------------------------------ */
/* Überanpassung                                                        */
/* ------------------------------------------------------------------ */

export const NETS_OVER: Record<string, Config> = {
  klein: { set: NOISY, n1: 3, n2: 0, kind: 'tanh', rate: 1, seed: 4 },
  gross: { set: NOISY, n1: 8, n2: 8, kind: 'tanh', rate: 1, seed: 4 },
};

/* ------------------------------------------------------------------ */
/* Ein Gewicht                                                          */
/* ------------------------------------------------------------------ */

/** Schnitt durch die Fehlerfläche: Alle Gewichte bleiben fest, nur eines ändert sich. */
export interface Slice {
  net: Network;
  rows: ReturnType<typeof scaleRows>;
  at: readonly [number, number, number];
}
export const SLICE_RANGE = 6;
/** Lernraten für diese Ansicht; die Kurve ist flacher als beim ganzen Netz, darum sind sie größer. */
export const SLICE_RATES = ['1', '10', '50', '100'] as const;
export const SLICE_STEPS = 30;
/** Das gezeigte Beispiel: Flussufer, zwei Neuronen, 60 Epochen; die Kurve hat zwei Täler. */
export const showcase = (): Slice => makeSlice({ set: setOf('ufer'), n1: 2, n2: 0, kind: 'tanh', rate: 1, seed: 1 }, [0, 1, 0], 60);
export function makeSlice(c: Config, at: Slice['at'], epochs: number): Slice {
  return { net: cloneNetwork(trainTo(startCourse(c), epochs)), rows: scaleRows(c.set.train), at };
}
export const withWeight = (s: Slice, w: number): Network => {
  const n = cloneNetwork(s.net);
  n.w[s.at[0]]![s.at[1]]![s.at[2]] = w;
  return n;
};
export const sliceError = (s: Slice, w: number): number => meanError(withWeight(s, w), s.rows);
export const sliceSlope = (s: Slice, w: number): number => networkGradient(withWeight(s, w), s.rows).w[s.at[0]]![s.at[1]]![s.at[2]]!;
/** Weg bergab: jedes Mal neues Gewicht = altes − Lernrate · Steigung. */
export function descend(s: Slice, start: number, rate: number, steps: number): number[] {
  const path = [start];
  for (let i = 0; i < steps; i++) {
    const w = path.at(-1)!;
    const next = w - rate * sliceSlope(s, w);
    path.push(Math.max(-SLICE_RANGE, Math.min(SLICE_RANGE, next)));
  }
  return path;
}
/** Täler der Kurve (lokale Minima) im gezeigten Bereich. */
export function valleys(s: Slice): number[] {
  const n = 240;
  const v = Array.from({ length: n + 1 }, (_, i) => sliceError(s, -SLICE_RANGE + (2 * SLICE_RANGE * i) / n));
  const out: number[] = [];
  for (let i = 1; i < n; i++) if (v[i]! < v[i - 1]! && v[i]! <= v[i + 1]!) out.push(-SLICE_RANGE + (2 * SLICE_RANGE * i) / n);
  return out;
}

/* ------------------------------------------------------------------ */
/* Kurztexte                                                            */
/* ------------------------------------------------------------------ */

const SUB = '₀₁₂₃₄₅₆₇₈₉';
export const sub = (n: number): string => [...String(n)].map((d) => SUB[Number(d)]).join('');
export const netName = (sizes: readonly number[]): string => sizes.join('-');
const inTerm = (x: number, fmt: Formatter, digits = 2) => (Number(x.toFixed(digits)) < 0 ? `(${fmt.num(x, digits)})` : fmt.num(x, digits));
/** „0,53 · 1,2 + (−0,8) · 0,4 + 0,1 = 0,42“ (letzter Summand: Bias) */
export function neuronSum(w: readonly number[], x: readonly number[], b: number, fmt: Formatter): string {
  const parts = w.map((q, i) => `${i ? inTerm(q, fmt) : fmt.num(q, 2)} · ${inTerm(x[i]!, fmt)}`);
  return `${parts.join(' + ')} + ${inTerm(b, fmt)}`;
}
export { setOf };
