/**
 * Die Geschichten. Alle Mengen, Zeiten und Preise sind erfunden.
 * `sentences`: Satz für Satz; die Sätze 1 … n gehören zu den Bedingungen.
 */
import type { Constraint, Goal } from './model';
import type { ImageKey } from './tiles';

export interface Txt {
  de: string;
  en: string;
}
export const T = (de: string, en: string): Txt => ({ de, en });

export type StoryId = 'werk' | 'back' | 'fest' | 'futter' | 'eigen';
export const STORY_IDS: readonly StoryId[] = ['werk', 'back', 'fest', 'futter', 'eigen'];

export interface Story {
  id: StoryId;
  title: Txt;
  /** Bedeutung der Variablen (lang) */
  xName: Txt;
  yName: Txt;
  /** Kurz für die Achsen */
  xAxis: Txt;
  yAxis: Txt;
  cons: Constraint[];
  /** Namen der Bedingungen */
  names: Txt[];
  goal: Goal;
  p: number;
  q: number;
  /** Was z bedeutet */
  zName: Txt;
  unit: string;
  xmax: number;
  ymax: number;
  /** Einleitung, je ein Satz je Bedingung, Schlusssatz zum Ziel */
  intro: Txt;
  sentences: Txt[];
  aim: Txt;
  /** Tabelle: Spalten x, y, vorhanden */
  table: { rows: { name: Txt; x: string; y: string; limit: Txt }[]; xHead: Txt; yHead: Txt; limitHead: Txt };
  /** Ganzzahligkeit sinnvoll (Stückzahlen)? */
  whole: boolean;
  tiles: readonly ImageKey[];
  more: readonly ImageKey[];
}

export const STORIES: Record<Exclude<StoryId, 'eigen'>, Story> = {
  werk: {
    id: 'werk',
    title: T('Werkstatt: Tische und Stühle', 'Workshop: tables and chairs'),
    xName: T('Anzahl der Tische', 'number of tables'),
    yName: T('Anzahl der Stühle', 'number of chairs'),
    xAxis: T('x (Tische)', 'x (tables)'),
    yAxis: T('y (Stühle)', 'y (chairs)'),
    cons: [
      { a: 2, b: 1, c: 16 },
      { a: 1, b: 2, c: 14 },
      { a: 0, b: 1, c: 6 },
    ],
    names: [T('Holz', 'wood'), T('Arbeitszeit', 'working time'), T('Lagerplatz', 'storage')],
    goal: 'max',
    p: 30,
    q: 20,
    zName: T('Gewinn', 'profit'),
    unit: '€',
    xmax: 10,
    ymax: 10,
    intro: T('Eine Werkstatt baut x Tische und y Stühle.', 'A workshop builds x tables and y chairs.'),
    sentences: [
      T('Ein Tisch braucht 2 Bretter, ein Stuhl 1 Brett. Es gibt 16 Bretter.', 'A table needs 2 boards, a chair needs 1. There are 16 boards.'),
      T('Ein Tisch dauert 1 Stunde, ein Stuhl 2 Stunden. Die Werkstatt hat 14 Stunden.', 'A table takes 1 hour, a chair 2 hours. The workshop has 14 hours.'),
      T('Im Lager ist Platz für höchstens 6 Stühle.', 'The store has room for 6 chairs at most.'),
    ],
    aim: T('Ein Tisch bringt 30 € Gewinn, ein Stuhl 20 €. Der Gewinn soll möglichst groß sein.', 'A table earns 30 € profit, a chair 20 €. The profit should be as large as possible.'),
    table: {
      xHead: T('je Tisch', 'per table'),
      yHead: T('je Stuhl', 'per chair'),
      limitHead: T('vorhanden', 'available'),
      rows: [
        { name: T('Bretter', 'boards'), x: '2', y: '1', limit: T('16', '16') },
        { name: T('Stunden', 'hours'), x: '1', y: '2', limit: T('14', '14') },
        { name: T('Lagerplätze', 'places'), x: '0', y: '1', limit: T('6', '6') },
      ],
    },
    whole: true,
    tiles: ['tisch', 'stuhl'],
    more: ['bretter', 'hobelbank'],
  },
  back: {
    id: 'back',
    title: T('Bäckerei: Brötchen und Brote', 'Bakery: rolls and bread'),
    xName: T('Anzahl der Körbe Brötchen', 'number of baskets of rolls'),
    yName: T('Anzahl der Körbe Brote', 'number of baskets of bread'),
    xAxis: T('x (Körbe Brötchen)', 'x (baskets of rolls)'),
    yAxis: T('y (Körbe Brote)', 'y (baskets of bread)'),
    cons: [
      { a: 2, b: 3, c: 24 },
      { a: 1, b: 1, c: 10 },
      { a: 3, b: 1, c: 24 },
    ],
    names: [T('Mehl', 'flour'), T('Ofen', 'oven'), T('Arbeitszeit', 'working time')],
    goal: 'max',
    p: 8,
    q: 10,
    zName: T('Gewinn', 'profit'),
    unit: '€',
    xmax: 12,
    ymax: 12,
    intro: T('Eine Bäckerei backt x Körbe Brötchen und y Körbe Brote.', 'A bakery bakes x baskets of rolls and y baskets of bread.'),
    sentences: [
      T('Ein Korb Brötchen braucht 2 kg Mehl, ein Korb Brote 3 kg. Es gibt 24 kg Mehl.', 'A basket of rolls needs 2 kg of flour, a basket of bread 3 kg. There are 24 kg of flour.'),
      T('Jeder Korb füllt den Ofen einmal. Der Ofen schafft höchstens 10 Füllungen.', 'Each basket fills the oven once. The oven manages 10 loads at most.'),
      T('Brötchen machen Arbeit: 30 Minuten je Korb, Brote 10 Minuten. Es sind 240 Minuten.', 'Rolls take work: 30 minutes per basket, bread 10 minutes. There are 240 minutes.'),
    ],
    aim: T('Ein Korb Brötchen bringt 8 € Gewinn, ein Korb Brote 10 €. Der Gewinn soll möglichst groß sein.', 'A basket of rolls earns 8 € profit, a basket of bread 10 €. The profit should be as large as possible.'),
    table: {
      xHead: T('Brötchen', 'rolls'),
      yHead: T('Brote', 'bread'),
      limitHead: T('vorhanden', 'available'),
      rows: [
        { name: T('Mehl (kg)', 'flour (kg)'), x: '2', y: '3', limit: T('24', '24') },
        { name: T('Ofen', 'oven'), x: '1', y: '1', limit: T('10', '10') },
        { name: T('Zeit (10 min)', 'time (10 min)'), x: '3', y: '1', limit: T('24', '24') },
      ],
    },
    whole: true,
    tiles: ['broetchen', 'brot'],
    more: ['ofen', 'mehl'],
  },
  fest: {
    id: 'fest',
    title: T('Klassenfest: Muffins und Limonade', 'Class party: muffins and lemonade'),
    xName: T('Anzahl der Bleche Muffins', 'number of trays of muffins'),
    yName: T('Anzahl der Kannen Limonade', 'number of jugs of lemonade'),
    xAxis: T('x (Bleche)', 'x (trays)'),
    yAxis: T('y (Kannen)', 'y (jugs)'),
    cons: [
      { a: 4, b: 1, c: 24 },
      { a: 4, b: 3, c: 36 },
      { a: 0, b: 1, c: 10 },
    ],
    names: [T('Zeit', 'time'), T('Geld', 'money'), T('Kannen', 'jugs')],
    goal: 'max',
    p: 9,
    q: 6,
    zName: T('Gewinn', 'profit'),
    unit: '€',
    xmax: 10,
    ymax: 13,
    intro: T('Eine Klasse bäckt x Bleche Muffins und macht y Kannen Limonade.', 'A class bakes x trays of muffins and makes y jugs of lemonade.'),
    sentences: [
      T('Ein Blech dauert 40 Minuten, eine Kanne 10 Minuten. Es sind 240 Minuten.', 'A tray takes 40 minutes, a jug 10 minutes. There are 240 minutes.'),
      T('Zutaten: 4 € je Blech, 3 € je Kanne. In der Klassenkasse sind 36 €.', 'Ingredients: 4 € per tray, 3 € per jug. The class has 36 €.'),
      T('Es gibt nur 10 Kannen.', 'There are only 10 jugs.'),
    ],
    aim: T('Ein Blech bringt 9 € Gewinn, eine Kanne 6 €. Der Gewinn soll möglichst groß sein.', 'A tray earns 9 € profit, a jug 6 €. The profit should be as large as possible.'),
    table: {
      xHead: T('je Blech', 'per tray'),
      yHead: T('je Kanne', 'per jug'),
      limitHead: T('vorhanden', 'available'),
      rows: [
        { name: T('Zeit (10 min)', 'time (10 min)'), x: '4', y: '1', limit: T('24', '24') },
        { name: T('Geld (€)', 'money (€)'), x: '4', y: '3', limit: T('36', '36') },
        { name: T('Kannen', 'jugs'), x: '0', y: '1', limit: T('10', '10') },
      ],
    },
    whole: true,
    tiles: ['muffins', 'limokrug'],
    more: ['kuchen', 'muenzen'],
  },
  futter: {
    id: 'futter',
    title: T('Futtermischung: möglichst billig', 'Feed mix: as cheap as possible'),
    xName: T('Kilogramm Sorte A', 'kilograms of type A'),
    yName: T('Kilogramm Sorte B', 'kilograms of type B'),
    xAxis: T('x (kg Sorte A)', 'x (kg type A)'),
    yAxis: T('y (kg Sorte B)', 'y (kg type B)'),
    cons: [
      { a: 1, b: 1, c: 6, ge: true },
      { a: 2, b: 1, c: 8, ge: true },
      { a: 1, b: 3, c: 9, ge: true },
    ],
    names: [T('Stoff P', 'substance P'), T('Stoff Q', 'substance Q'), T('Stoff R', 'substance R')],
    goal: 'min',
    p: 3,
    q: 2,
    zName: T('Kosten', 'cost'),
    unit: '€',
    xmax: 12,
    ymax: 10,
    intro: T('Ein erfundenes Futter wird aus x kg Sorte A und y kg Sorte B gemischt.', 'A made-up feed is mixed from x kg of type A and y kg of type B.'),
    sentences: [
      T('Vom Stoff P hat A 1 Einheit je kg, B auch 1. Nötig sind mindestens 6.', 'Of substance P, A has 1 unit per kg, B also 1. At least 6 are needed.'),
      T('Vom Stoff Q hat A 2 Einheiten je kg, B 1. Nötig sind mindestens 8.', 'Of substance Q, A has 2 units per kg, B 1. At least 8 are needed.'),
      T('Vom Stoff R hat A 1 Einheit je kg, B 3. Nötig sind mindestens 9.', 'Of substance R, A has 1 unit per kg, B 3. At least 9 are needed.'),
    ],
    aim: T('1 kg Sorte A kostet 3 €, 1 kg Sorte B 2 €. Die Kosten sollen möglichst klein sein.', '1 kg of type A costs 3 €, 1 kg of type B 2 €. The cost should be as small as possible.'),
    table: {
      xHead: T('je kg A', 'per kg A'),
      yHead: T('je kg B', 'per kg B'),
      limitHead: T('mindestens', 'at least'),
      rows: [
        { name: T('Stoff P', 'substance P'), x: '1', y: '1', limit: T('6', '6') },
        { name: T('Stoff Q', 'substance Q'), x: '2', y: '1', limit: T('8', '8') },
        { name: T('Stoff R', 'substance R'), x: '1', y: '3', limit: T('9', '9') },
      ],
    },
    whole: false,
    tiles: ['futtersack', 'mehl'],
    more: ['waage', 'haferflocken'],
  },
};

export interface OwnValues {
  a1: number;
  b1: number;
  c1: number;
  r1: string;
  a2: number;
  b2: number;
  c2: number;
  r2: string;
  goal: string;
  p: number;
  q: number;
}

/** Eigene Bedingungen als Geschichte. Die Achsen richten sich nach den Ecken. */
export function ownStory(v: OwnValues): Story {
  const cons: Constraint[] = [
    { a: v.a1, b: v.b1, c: v.c1, ge: v.r1 === 'ge' },
    { a: v.a2, b: v.b2, c: v.c2, ge: v.r2 === 'ge' },
  ];
  let xm = 4;
  let ym = 4;
  for (const k of cons) {
    if (k.a > 0) xm = Math.max(xm, k.c / k.a);
    if (k.b > 0) ym = Math.max(ym, k.c / k.b);
  }
  const top = (m: number) => Math.min(32, Math.ceil(m * 1.2) + 1);
  return {
    id: 'eigen',
    title: T('Eigene Bedingungen', 'Own constraints'),
    xName: T('erste Variable', 'first variable'),
    yName: T('zweite Variable', 'second variable'),
    xAxis: T('x', 'x'),
    yAxis: T('y', 'y'),
    cons,
    names: [T('Bedingung 1', 'constraint 1'), T('Bedingung 2', 'constraint 2')],
    goal: v.goal === 'min' ? 'min' : 'max',
    p: v.p,
    q: v.q,
    zName: T('Zielwert', 'objective value'),
    unit: '',
    xmax: top(xm),
    ymax: top(ym),
    intro: T('', ''),
    sentences: [],
    aim: T('', ''),
    table: { rows: [], xHead: T('', ''), yHead: T('', ''), limitHead: T('', '') },
    whole: false,
    tiles: [],
    more: [],
  };
}

/* ---------------- Sonderfälle ---------------- */

export type CaseId = 'leer' | 'offen' | 'offenmin' | 'kante' | 'ueber';
export const CASE_IDS: readonly CaseId[] = ['leer', 'offen', 'offenmin', 'kante', 'ueber'];

export interface SpecialCase {
  title: Txt;
  cons: Constraint[];
  p: number;
  q: number;
  goal: Goal;
  xmax: number;
  ymax: number;
  text: Txt;
  /** Probe mit Zahlen für die Fälle ohne Fotos */
  check?: Txt;
  tiles: readonly ImageKey[];
}

const OPEN: Constraint[] = [
  { a: 1, b: 1, c: 4, ge: true },
  { a: -1, b: 1, c: 3 },
];
const SHOP = STORIES.werk.cons;

export const CASES: Record<CaseId, SpecialCase> = {
  leer: {
    title: T('Kein Punkt erfüllt alles', 'No point fits everything'),
    cons: [
      { a: 1, b: 1, c: 4 },
      { a: 1, b: 1, c: 7, ge: true },
    ],
    p: 2,
    q: 1,
    goal: 'max',
    xmax: 9,
    ymax: 9,
    text: T('Die Bedingungen widersprechen sich: x + y kann nicht höchstens 4 und zugleich mindestens 7 sein. Das Gebiet ist leer, es gibt kein Optimum.', 'The constraints contradict each other: x + y cannot be at most 4 and at least 7 at the same time. The region is empty, there is no optimum.'),
    check: T('Probe: (2 | 1) hat x + y = 3, das verletzt ②. (5 | 4) hat x + y = 9, das verletzt ①.', 'Check: (2 | 1) has x + y = 3, which violates ②. (5 | 4) has x + y = 9, which violates ①.'),
    tiles: [],
  },
  offen: {
    title: T('Kein Maximum', 'No maximum'),
    cons: OPEN,
    p: 2,
    q: 1,
    goal: 'max',
    xmax: 10,
    ymax: 10,
    text: T('Das Gebiet ist nach rechts offen. Zu jedem Punkt gibt es einen mit größerem z = 2x + y. Es gibt kein Maximum.', 'The region is open to the right. For every point there is one with a larger z = 2x + y. There is no maximum.'),
    check: T('Probe: (4 | 0) gibt z = 8, (10 | 0) gibt 20, (100 | 0) gibt 200. Alle drei sind erlaubt.', 'Check: (4 | 0) gives z = 8, (10 | 0) gives 20, (100 | 0) gives 200. All three are allowed.'),
    tiles: [],
  },
  offenmin: {
    title: T('Offen, aber mit Minimum', 'Open, but with a minimum'),
    cons: OPEN,
    p: 2,
    q: 3,
    goal: 'min',
    xmax: 10,
    ymax: 10,
    text: T('Dasselbe offene Gebiet: Beim Minimieren von z = 2x + 3y stört das nicht. Das Minimum liegt in der Ecke (4 | 0) und ist 8.', 'The same open region: when minimising z = 2x + 3y this does not matter. The minimum is at the vertex (4 | 0) and equals 8.'),
    check: T('Beide Ecken: (4 | 0) gibt z = 8, (0,5 | 3,5) gibt z = 11,5. Nach außen wird z größer.', 'Both vertices: (4 | 0) gives z = 8, (0.5 | 3.5) gives z = 11.5. Further out z gets larger.'),
    tiles: [],
  },
  kante: {
    title: T('Eine ganze Kante ist optimal', 'A whole edge is optimal'),
    cons: SHOP,
    p: 20,
    q: 10,
    goal: 'max',
    xmax: 10,
    ymax: 10,
    text: T('Die Zielgerade ist parallel zur Kante des Holzes. Alle Punkte zwischen (6 | 4) und (8 | 0) bringen z = 160.', 'The objective line is parallel to the wood edge. All points between (6 | 4) and (8 | 0) give z = 160.'),
    tiles: ['bretter', 'tisch'],
  },
  ueber: {
    title: T('Eine überflüssige Bedingung', 'A redundant constraint'),
    cons: [...SHOP, { a: 1, b: 1, c: 12 }],
    p: 30,
    q: 20,
    goal: 'max',
    xmax: 13,
    ymax: 13,
    text: T('Die Gerade x + y = 12 berührt das Vieleck nirgends: Schon Holz und Arbeitszeit lassen x + y höchstens 10 werden. Die Bedingung ändert nichts.', 'The line x + y = 12 touches the polygon nowhere: wood and working time already keep x + y at 10 at most. The constraint changes nothing.'),
    tiles: ['tisch', 'stuhl'],
  },
};
