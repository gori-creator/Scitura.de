/**
 * Beispiele: vier Alltagsfälle mit drei Ja-Nein-Eingaben für die Ansicht „Ein
 * Neuron“ und sieben Punktmengen mit zwei Eingaben für Trenngerade und
 * Lernregel. Alle Messwerte sind erfunden.
 */
import type { NeuronExample } from '../../../sim-core/info';
import type { ImageKey } from './tiles';

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

/** Alltagsfall mit drei Eingaben. */
export interface Scene {
  id: string;
  label: Txt;
  /** Was soll das Neuron tun? */
  goal: Txt;
  inputs: readonly [Txt, Txt, Txt];
  /** Ausgabe 1 und Ausgabe 0 in Worten. */
  on: Txt;
  off: Txt;
  /** Gewünschte Ausgabe. */
  want: (a: number, b: number, c: number) => boolean;
  /** Eine passende Einstellung: Gewichte und Schwellenwert. */
  model: readonly [number, number, number, number];
  image: { on: ImageKey; off: ImageKey };
}

export const SCENES: readonly Scene[] = [
  {
    id: 'licht',
    label: txt('Flurlicht', 'Hall light'),
    goal: txt('Das Licht soll angehen, wenn es dunkel ist und sich jemand bewegt. Steht der Schalter auf „aus“, bleibt es aus.', 'The light should go on when it is dark and someone moves. If the switch is set to “off”, it stays off.'),
    inputs: [txt('Es ist dunkel', 'It is dark'), txt('Jemand bewegt sich', 'Someone moves'), txt('Schalter auf „aus“', 'Switch set to “off”')],
    on: txt('Licht an', 'light on'),
    off: txt('Licht aus', 'light off'),
    want: (a, b, c) => Boolean(a && b && !c),
    model: [1, 1, -1, 2],
    image: { on: 'lampeAn', off: 'lampeAus' },
  },
  {
    id: 'schirm',
    label: txt('Regenschirm', 'Umbrella'),
    goal: txt('Nimm den Schirm mit, wenn es regnet oder dunkle Wolken da sind. Wer mit dem Auto fährt, braucht keinen.', 'Take the umbrella if it rains or there are dark clouds. If you go by car, you do not need one.'),
    inputs: [txt('Es regnet', 'It rains'), txt('Dunkle Wolken', 'Dark clouds'), txt('Fahrt mit dem Auto', 'Going by car')],
    on: txt('Schirm mitnehmen', 'take the umbrella'),
    off: txt('Schirm bleibt da', 'leave the umbrella'),
    want: (a, b, c) => Boolean((a || b) && !c),
    model: [1, 1, -2, 1],
    image: { on: 'schirm', off: 'schirmZu' },
  },
  {
    id: 'stimmen',
    label: txt('Abstimmung', 'Vote'),
    goal: txt('Drei Personen stimmen ab. Der Ausflug findet statt, wenn mindestens zwei dafür sind.', 'Three people vote. The trip takes place if at least two are in favour.'),
    inputs: [txt('Person A dafür', 'Person A in favour'), txt('Person B dafür', 'Person B in favour'), txt('Person C dafür', 'Person C in favour')],
    on: txt('Ausflug findet statt', 'trip takes place'),
    off: txt('kein Ausflug', 'no trip'),
    want: (a, b, c) => a + b + c >= 2,
    model: [1, 1, 1, 2],
    image: { on: 'rucksack', off: 'stimmzettel' },
  },
  {
    id: 'alarm',
    label: txt('Türalarm', 'Door alarm'),
    goal: txt('Der Alarm geht los, wenn die Anlage scharf ist und Tür oder Fenster offen steht.', 'The alarm goes off when the system is armed and the door or the window is open.'),
    inputs: [txt('Anlage ist scharf', 'System is armed'), txt('Tür offen', 'Door open'), txt('Fenster offen', 'Window open')],
    on: txt('Alarm', 'alarm'),
    off: txt('Ruhe', 'quiet'),
    want: (a, b, c) => Boolean(a && (b || c)),
    model: [2, 1, 1, 3],
    image: { on: 'sirene', off: 'tuer' },
  },
];
export const sceneOf = (id: string): Scene => SCENES.find((s) => s.id === id) ?? SCENES[0]!;
/** Alle acht Fälle mit der gewünschten Ausgabe. */
export const casesOf = (s: Scene): NeuronExample[] =>
  Array.from({ length: 8 }, (_, i) => {
    const x = [(i >> 2) & 1, (i >> 1) & 1, i & 1];
    return { id: x.join(''), x, t: s.want(x[0]!, x[1]!, x[2]!) ? 1 : 0 };
  });

/** Punktmenge mit zwei Eingaben. */
export interface PointSet {
  id: string;
  label: Txt;
  goal: Txt;
  inputs: readonly [Txt, Txt];
  /** Kurze Namen für Achsen und Rechnungen. */
  one: Txt;
  zero: Txt;
  rows: readonly NeuronExample[];
  /** Nur 0 und 1 (Logik) oder Messwerte von 0 bis 1. */
  logic: boolean;
  image: { one: ImageKey; zero: ImageKey } | null;
}

const logic = (id: string, label: Txt, goal: Txt, out: readonly [0 | 1, 0 | 1, 0 | 1, 0 | 1], image: PointSet['image'] = null): PointSet => ({
  id,
  label,
  goal,
  inputs: [txt('x₁', 'x₁'), txt('x₂', 'x₂')],
  one: txt('1', '1'),
  zero: txt('0', '0'),
  rows: out.map((t, i) => ({ id: `${i >> 1}${i & 1}`, x: [i >> 1, i & 1], t })),
  logic: true,
  image,
});
const points = (yes: readonly (readonly [number, number])[], no: readonly (readonly [number, number])[]): NeuronExample[] => {
  // Abwechselnd, damit beide Gruppen von Anfang an vorkommen
  const rows: NeuronExample[] = [];
  for (let i = 0; i < Math.max(yes.length, no.length); i++) {
    if (yes[i]) rows.push({ id: `P${rows.length + 1}`, x: yes[i]!, t: 1 });
    if (no[i]) rows.push({ id: `P${rows.length + 1}`, x: no[i]!, t: 0 });
  }
  return rows;
};
const RIPE = [
  [0.8, 0.6],
  [0.9, 0.4],
  [0.6, 0.8],
  [0.7, 0.7],
  [0.9, 0.8],
  [1, 0.6],
] as const;
const UNRIPE = [
  [0.2, 0.3],
  [0.4, 0.2],
  [0.1, 0.5],
  [0.3, 0.4],
  [0.5, 0.3],
  [0.2, 0.1],
] as const;
const tomato = { inputs: [txt('Röte', 'redness'), txt('Weichheit', 'softness')], one: txt('reif', 'ripe'), zero: txt('unreif', 'unripe'), logic: false, image: { one: 'tomateReif', zero: 'tomateGruen' } } as const;

export const SETS: readonly PointSet[] = [
  logic('und', txt('UND', 'AND'), txt('Ausgabe 1 nur, wenn beide Eingaben 1 sind.', 'Output 1 only if both inputs are 1.'), [0, 0, 0, 1]),
  logic('oder', txt('ODER', 'OR'), txt('Ausgabe 1, wenn mindestens eine Eingabe 1 ist.', 'Output 1 if at least one input is 1.'), [0, 1, 1, 1]),
  logic('nund', txt('NICHT-UND', 'NAND'), txt('Ausgabe 0 nur, wenn beide Eingaben 1 sind.', 'Output 0 only if both inputs are 1.'), [1, 1, 1, 0]),
  logic('xor', txt('XOR (entweder – oder)', 'XOR (either – or)'), txt('Ausgabe 1, wenn genau eine Eingabe 1 ist.', 'Output 1 if exactly one input is 1.'), [0, 1, 1, 0], { one: 'lampeAn', zero: 'lampeAus' }),
  { id: 'tomaten', label: txt('Tomaten', 'Tomatoes'), goal: txt('Reife und unreife Tomaten an Röte und Weichheit unterscheiden.', 'Tell ripe and unripe tomatoes apart by redness and softness.'), rows: points(RIPE, UNRIPE), ...tomato },
  {
    id: 'pflanze',
    label: txt('Pflanze gießen', 'Watering a plant'),
    goal: txt('Gießen, wenn die Erde trocken ist und viel Sonne scheint.', 'Water the plant when the soil is dry and there is a lot of sun.'),
    inputs: [txt('Feuchte', 'moisture'), txt('Sonne', 'sun')],
    one: txt('gießen', 'water it'),
    zero: txt('nicht gießen', 'do not water'),
    rows: points(
      [
        [0.1, 0.5],
        [0.3, 0.8],
        [0.2, 0.9],
        [0.4, 1],
        [0.1, 0.7],
      ],
      [
        [0.7, 0.4],
        [0.5, 0.3],
        [0.9, 0.8],
        [0.6, 0.6],
        [0.8, 0.9],
      ],
    ),
    logic: false,
    image: { one: 'giesskanne', zero: 'pflanze' },
  },
  {
    id: 'ausreisser',
    label: txt('Tomaten mit Ausreißern', 'Tomatoes with outliers'),
    goal: txt('Zwei Tomaten passen nicht zur Regel. Keine Gerade trennt alles.', 'Two tomatoes do not fit the rule. No line separates everything.'),
    rows: points([...RIPE.slice(0, 5), [0.3, 0.2]], [...UNRIPE.slice(0, 5), [0.8, 0.7]]),
    ...tomato,
  },
];
export const setOf = (id: string): PointSet => SETS.find((s) => s.id === id) ?? SETS[0]!;
