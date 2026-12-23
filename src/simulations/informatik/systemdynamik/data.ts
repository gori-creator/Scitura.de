/** Messreihen der Ansicht „Modell bauen“ (erfunden: Modellwerte mit kleinen Abweichungen). */
import { txt, type Txt } from '../../../sim-core/info';
import { IN_KINDS, OUT_KINDS, run, type Flow, type FlowKind, type System } from './model';

export type InKind = (typeof IN_KINDS)[number];
export type OutKind = (typeof OUT_KINDS)[number];
export interface DataSet {
  id: string;
  name: Txt;
  story: Txt;
  unit: Txt;
  /** Zeiteinheit. */
  time: Txt;
  start: number;
  k: number;
  steps: number;
  /** Zahlenwerte, falls diese Art von Fluss gewählt wird. */
  c: { inFest: number; inAnteil: number; outFest: number; outAnteil: number; abstand: number; enge: number };
  /** Passende Flüsse. */
  is: { in: InKind; out: OutKind };
}
export const SETS: readonly DataSet[] = [
  {
    id: 'wanne',
    name: txt('Wanne', 'Tub'),
    story: txt('Der Hahn ist offen, der Stöpsel steckt.', 'The tap is on, the plug is in.'),
    unit: txt('Liter', 'litres'),
    time: txt('Minuten', 'minutes'),
    start: 20,
    k: 200,
    steps: 12,
    c: { inFest: 10, inAnteil: 0.2, outFest: 5, outAnteil: 0.1, abstand: 0.1, enge: 0.1 },
    is: { in: 'fest', out: 'kein' },
  },
  {
    id: 'tee',
    name: txt('Tee', 'Tea'),
    story: txt('Heißer Tee steht in einem Raum mit 20 °C.', 'Hot tea stands in a room at 20 °C.'),
    unit: txt('°C', '°C'),
    time: txt('Minuten', 'minutes'),
    start: 90,
    k: 20,
    steps: 20,
    c: { inFest: 8, inAnteil: 0.05, outFest: 4, outAnteil: 0.12, abstand: 0.12, enge: 0.05 },
    is: { in: 'kein', out: 'abstand' },
  },
  {
    id: 'bakterien',
    name: txt('Bakterien', 'Bacteria'),
    story: txt('Auf frischem Nährboden ist noch viel Platz.', 'There is still plenty of room on fresh growth medium.'),
    unit: txt('Tausend', 'thousand'),
    time: txt('Stunden', 'hours'),
    start: 10,
    k: 500,
    steps: 10,
    c: { inFest: 8, inAnteil: 0.3, outFest: 3, outAnteil: 0.1, abstand: 0.1, enge: 0.3 },
    is: { in: 'anteil', out: 'kein' },
  },
  {
    id: 'fische',
    name: txt('Fische', 'Fish'),
    story: txt('In einem Teich ist das Futter begrenzt.', 'The food in a pond is limited.'),
    unit: txt('Fische', 'fish'),
    time: txt('Monate', 'months'),
    start: 20,
    k: 300,
    steps: 24,
    c: { inFest: 15, inAnteil: 0.3, outFest: 5, outAnteil: 0.1, abstand: 0.1, enge: 0.3 },
    is: { in: 'anteil', out: 'enge' },
  },
  {
    id: 'stausee',
    name: txt('Stausee', 'Reservoir'),
    story: txt('Ein Bach fließt gleichmäßig hinein. Je voller, desto mehr läuft ab.', 'A stream flows in steadily. The fuller it is, the more runs off.'),
    unit: txt('Mio. m³', 'million m³'),
    time: txt('Wochen', 'weeks'),
    start: 10,
    k: 200,
    steps: 24,
    c: { inFest: 12, inAnteil: 0.15, outFest: 6, outAnteil: 0.15, abstand: 0.1, enge: 0.15 },
    is: { in: 'fest', out: 'anteil' },
  },
];
export const setOf = (id: unknown): DataSet => SETS.find((s) => s.id === id) ?? SETS[0]!;

export function inFlow(d: DataSet, kind: InKind): Flow {
  return { kind, c: kind === 'fest' ? d.c.inFest : kind === 'anteil' ? d.c.inAnteil : 0 };
}
export function outFlow(d: DataSet, kind: OutKind): Flow {
  const c: Partial<Record<FlowKind, number>> = { fest: d.c.outFest, anteil: d.c.outAnteil, abstand: d.c.abstand, enge: d.c.enge };
  return { kind, c: c[kind] ?? 0 };
}
export const built = (d: DataSet, a: InKind, b: OutKind): System => ({ start: d.start, inflow: inFlow(d, a), outflow: outFlow(d, b), k: d.k });

/** Kleine Messabweichungen in Prozent, der Reihe nach. */
const NOISE = [0, 1.2, -0.9, 0.6, -1.4, 0.8, 1.1, -0.7, -1.1, 0.5, 1.3, -0.6];
/** Messwerte als [Zeit, Wert], höchstens dreizehn Punkte. */
export function measured(d: DataSet): [number, number][] {
  const every = d.steps > 12 ? 2 : 1;
  return run(built(d, d.is.in, d.is.out), 1, d.steps)
    .map((b, t): [number, number] => [t, b])
    .filter(([t]) => t % every === 0)
    .map(([t, b], i) => [t, b * (1 + NOISE[i % NOISE.length]! / 100)]);
}
/** Mittlere Abweichung in Prozent der Spannweite der Messwerte. */
export function deviation(d: DataSet, a: InKind, b: OutKind): number {
  const model = run(built(d, a, b), 1, d.steps);
  const list = measured(d);
  const values = list.map(([, y]) => y);
  const span = Math.max(...values) - Math.min(...values);
  return ((list.reduce((sum, [t, y]) => sum + Math.abs(model[t]! - y), 0) / list.length) * 100) / span;
}
/** Bis zu dieser Abweichung gilt ein Modell als passend. */
export const FITS = 4;
