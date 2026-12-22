/**
 * Beispiele: vier Punktmengen mit zwei Eingaben (erfunden, fest berechnet) und
 * eine kleine Menge mit falsch beschrifteten Punkten für die Überanpassung.
 */
import { seededRandom } from '../../../sim-core';
import type { NeuronExample } from '../../../sim-core/info';
import type { ImageKey } from './tiles';

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

export interface PointSet {
  id: string;
  label: Txt;
  goal: Txt;
  inputs: readonly [Txt, Txt];
  one: Txt;
  zero: Txt;
  train: readonly NeuronExample[];
  test: readonly NeuronExample[];
  image: { one: ImageKey; zero: ImageKey };
}

/** Eingabe 0 … 1 auf −2 … 2 umrechnen; so bekommt das Netz sie. */
export const scale = (x: readonly number[]): number[] => x.map((v) => v * 4 - 2);
export const scaleRows = (rows: readonly NeuronExample[]): NeuronExample[] => rows.map((r) => ({ ...r, x: scale(r.x) }));

/** Zufällige, aber feste Punkte: je zur Hälfte aus beiden Gruppen, mit Abstand zur Grenze. */
function sample(side: (x: number, y: number) => number, seed: number, n: number, gap: number): NeuronExample[] {
  const rand = seededRandom(seed);
  const rows: NeuronExample[] = [];
  const count = [0, 0];
  while (rows.length < n) {
    const x = [Math.round(rand() * 100) / 100, Math.round(rand() * 100) / 100];
    const d = side(x[0]!, x[1]!);
    const t = d > 0 ? 1 : 0;
    if (Math.abs(d) < gap || count[t]! >= n / 2 || rows.some((r) => Math.hypot(r.x[0]! - x[0]!, r.x[1]! - x[1]!) < 0.03)) continue;
    count[t]!++;
    rows.push({ id: `P${rows.length + 1}`, x, t });
  }
  return rows;
}
const cookie = (x: number, y: number) => 0.3 - Math.hypot(x - 0.5, y - 0.5);
const socks = (x: number, y: number) => (Math.abs(x - 0.5) < 0.06 || Math.abs(y - 0.5) < 0.06 ? 0 : x > 0.5 === y > 0.5 ? 1 : -1);
const COOKIE = {
  inputs: [txt('Backzeit', 'baking time'), txt('Hitze', 'heat')],
  one: txt('gelungen', 'good'),
  zero: txt('misslungen', 'spoiled'),
  image: { one: 'keks', zero: 'keksVerbrannt' },
} as const;

export const SETS: readonly PointSet[] = [
  {
    id: 'tomaten',
    label: txt('Tomaten', 'Tomatoes'),
    goal: txt('Reife und unreife Tomaten an Röte und Weichheit unterscheiden.', 'Tell ripe and unripe tomatoes apart by redness and softness.'),
    inputs: [txt('Röte', 'redness'), txt('Weichheit', 'softness')],
    one: txt('reif', 'ripe'),
    zero: txt('unreif', 'unripe'),
    train: sample((x, y) => 0.6 * x + 0.4 * y - 0.5, 3, 40, 0.04),
    test: sample((x, y) => 0.6 * x + 0.4 * y - 0.5, 77, 40, 0.04),
    image: { one: 'tomateReif', zero: 'tomateGruen' },
  },
  {
    id: 'kekse',
    label: txt('Kekse', 'Cookies'),
    goal: txt('Zu kurz oder zu lang, zu kühl oder zu heiß: Dann misslingen die Kekse.', 'Too short or too long, too cool or too hot: then the cookies are spoiled.'),
    train: sample(cookie, 3, 40, 0.04),
    test: sample(cookie, 77, 40, 0.04),
    ...COOKIE,
  },
  {
    id: 'socken',
    label: txt('Sockenpaar', 'Pair of socks'),
    goal: txt('Zwei Socken passen zusammen, wenn beide hell oder beide dunkel sind.', 'Two socks match if both are light or both are dark.'),
    inputs: [txt('Helligkeit links', 'brightness left'), txt('Helligkeit rechts', 'brightness right')],
    one: txt('passt', 'match'),
    zero: txt('passt nicht', 'no match'),
    train: sample(socks, 3, 40, 0.04),
    test: sample(socks, 77, 40, 0.04),
    image: { one: 'sockenGleich', zero: 'sockenVerschieden' },
  },
  {
    id: 'ufer',
    label: txt('Flussufer', 'River bank'),
    goal: txt('Auf einer Karte trennt ein kurviges Ufer Wiese und Wasser.', 'On a map a winding bank separates meadow and water.'),
    inputs: [txt('Ost', 'east'), txt('Nord', 'north')],
    one: txt('Wiese', 'meadow'),
    zero: txt('Wasser', 'water'),
    train: sample((x, y) => y - 0.5 - 0.33 * Math.sin(9 * x), 3, 40, 0.05),
    test: sample((x, y) => y - 0.5 - 0.33 * Math.sin(9 * x), 77, 40, 0.05),
    image: { one: 'wiese', zero: 'wasser' },
  },
];
export const setOf = (id: string): PointSet => SETS.find((s) => s.id === id) ?? SETS[1]!;

/** Nummern der falsch beschrifteten Punkte in {@link NOISY}. */
export const FLIPPED: readonly number[] = [2, 9, 17, 23];
/** Kekse mit wenigen Trainingspunkten, davon vier falsch beschriftet. */
export const NOISY: PointSet = {
  id: 'kekse-fehler',
  label: txt('Kekse mit Fehlern in den Daten', 'Cookies with errors in the data'),
  goal: txt('30 Trainingspunkte, 4 davon sind falsch beschriftet. Die 40 Testpunkte stimmen.', '30 training points, 4 of them are labelled wrongly. The 40 test points are correct.'),
  train: sample(cookie, 6, 30, 0.04).map((r, i) => (FLIPPED.includes(i) ? { ...r, t: r.t ? 0 : 1 } : r)),
  test: sample(cookie, 77, 40, 0.04),
  ...COOKIE,
};
