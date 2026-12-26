/**
 * Aufgaben der Ansicht „Üben“: 12 Arten in zwei Niveaus. Aufgabennummer und
 * Art hängen fest zusammen (Nr. 1 → Art 1, Nr. 13 wieder Art 1 mit anderen
 * Zahlen). Jede Lösung wird aus denselben Werten berechnet, die in der Aufgabe
 * stehen; die Skizze zeigt nur diese Werte.
 */
import { seededRandom } from '../../../sim-core';
import { deviation, fibonacci, INV, PHI } from './model';
import type { ImageKey } from './tiles';

export interface Txt {
  de: string;
  en: string;
}
export type Level = 'basic' | 'adv';
export type Verdict = 'ok' | 'no' | 'invalid';

/** Was die Skizze zeigt; Beschriftungen sind genau die Werte der Aufgabe. */
export type Sketch =
  | { kind: 'segment'; share: number; major: string; minor: string; whole: string }
  | { kind: 'rect'; ratio: number; long: string; short: string; golden: boolean }
  | { kind: 'pentagon'; side: string; diagonal: string }
  | { kind: 'sequence'; cells: string[] }
  | { kind: 'triangle'; ab: string; bc: string; ac: string }
  | { kind: 'circle'; small: string; large: string }
  | { kind: 'picture'; image: ImageKey };

export interface Task {
  /** Art 0 … 11 */
  type: number;
  level: Level;
  question: Txt;
  /** Zahlenfeld: Sollwert in der angezeigten Einheit, erlaubte Abweichung */
  answer: number;
  tolerance: number;
  /** Nachkommastellen der gesuchten Zahl */
  places: number;
  /** Einheit hinter dem Eingabefeld */
  unit: Txt;
  /** Antippbare Antworten (dann ist `answer` die Nummer ab 1) */
  options?: Txt[];
  solution: Txt;
  tiles: [ImageKey, ImageKey];
  sketch: Sketch;
}

export const MAX_TASK = 999;
export const TASK_TYPES = 12;
/** Arten im Grundniveau (die übrigen sind erhöht). */
export const BASIC_TYPES: readonly number[] = [0, 1, 2, 3, 4, 5];

const T = (de: string, en: string): Txt => ({ de, en });

export const num = (x: number, d: number, lang: 'de' | 'en'): string => {
  let s = x.toFixed(d);
  if (lang === 'de') s = s.replace('.', ',');
  return s.replace('-', '−');
};
const both = (x: number, d: number): [string, string] => [num(x, d, 'de'), num(x, d, 'en')];

type Rnd = () => number;
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;
const int = (r: Rnd, lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
const round = (x: number, d: number): number => Math.round(x * 10 ** d) / 10 ** d;

const numeric = (value: number, places: number, unit: Txt) => ({ answer: round(value, places), places, tolerance: places === 0 ? 0 : 1.01 * 10 ** -places, unit });
const CM = T('cm', 'cm');

/** Antworten mischen; die richtige steht danach an Stelle `answer` (ab 1). */
function choice(r: Rnd, right: Txt, wrong: readonly Txt[]) {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { options: all, answer: all.indexOf(right) + 1, tolerance: 0, places: 0, unit: T('', '') };
}

/* ---------------- Sachzusammenhänge ---------------- */

interface Thing {
  one: Txt;
  tiles: [ImageKey, ImageKey];
  /** größte sinnvolle gegebene Länge in cm (sonst 60) */
  max?: number;
}
const THINGS: readonly Thing[] = [
  { one: T('eine Holzleiste', 'a wooden strip'), tiles: ['lineal', 'bleistift'] },
  { one: T('ein Holzbrett', 'a wooden board'), tiles: ['lineal', 'karopapier'] },
  { one: T('ein Geschenkband', 'a ribbon'), tiles: ['bleistift', 'lineal'] },
  { one: T('die Höhe eines Turms in einer Zeichnung', 'the height of a tower in a drawing'), tiles: ['kirchturm', 'zirkel'] },
  { one: T('eine Kante auf einem Blatt', 'an edge on a sheet'), tiles: ['karopapier', 'bleistift'] },
];
const RECT_THINGS: readonly Thing[] = [
  { one: T('ein Bilderrahmen', 'a picture frame'), tiles: ['rahmen', 'lineal'] },
  { one: T('eine Fensterscheibe', 'a window pane'), tiles: ['haus', 'lineal'] },
  { one: T('eine Buchseite', 'a book page'), tiles: ['buch', 'bleistift'], max: 20 },
  { one: T('ein Plakat', 'a poster'), tiles: ['karopapier', 'rahmen'] },
];

/* ---------------- die zwölf Arten ---------------- */

type Builder = (r: Rnd) => Omit<Task, 'type' | 'level'>;

const seg = (share: number, major: string, minor: string, whole: string): Sketch => ({ kind: 'segment', share, major, minor, whole });

const goldenMajor: Builder = (r) => {
  const t = pick(r, THINGS);
  const L = int(r, 12, 180);
  const x = L * INV;
  const [a, ae] = both(x, 1);
  return {
    question: T(`${cap(t.one.de)} ist ${L} cm lang und wird im goldenen Schnitt geteilt. Wie lang ist der größere Teil a? Runde auf eine Nachkommastelle.`, `${cap(t.one.en)} is ${L} cm long and is divided in the golden ratio. How long is the larger part a? Round to one decimal place.`),
    ...numeric(x, 1, CM),
    solution: T(`a = ${L} cm : φ ≈ ${L} cm · 0,618 ≈ ${a} cm.`, `a = ${L} cm : φ ≈ ${L} cm · 0.618 ≈ ${ae} cm.`),
    tiles: t.tiles,
    sketch: seg(INV, 'a = ?', 'b', `${L} cm`),
  };
};

const goldenMinor: Builder = (r) => {
  const t = pick(r, THINGS);
  const L = int(r, 15, 200);
  const x = L * (1 - INV);
  const [a, ae] = both(x, 1);
  const [maj, majE] = both(L * INV, 2);
  return {
    question: T(`${cap(t.one.de)} ist ${L} cm lang und wird im goldenen Schnitt geteilt. Wie lang ist der kleinere Teil b? Runde auf eine Nachkommastelle.`, `${cap(t.one.en)} is ${L} cm long and is divided in the golden ratio. How long is the smaller part b? Round to one decimal place.`),
    ...numeric(x, 1, CM),
    solution: T(`a ≈ ${L} cm · 0,618 ≈ ${maj} cm, dann b = ${L} cm − a ≈ ${a} cm (auch ${L} cm · 0,382).`, `a ≈ ${L} cm · 0.618 ≈ ${majE} cm, then b = ${L} cm − a ≈ ${ae} cm (also ${L} cm · 0.382).`),
    tiles: t.tiles,
    sketch: seg(INV, 'a', 'b = ?', `${L} cm`),
  };
};

const goldenWhole: Builder = (r) => {
  const A = int(r, 5, 90);
  const x = A * PHI;
  const [w, we] = both(x, 1);
  return {
    question: T(`Eine Strecke ist golden geteilt. Der größere Teil a ist ${A} cm lang. Wie lang ist die ganze Strecke? Runde auf eine Nachkommastelle.`, `A segment is divided in the golden ratio. The larger part a is ${A} cm long. How long is the whole segment? Round to one decimal place.`),
    ...numeric(x, 1, CM),
    solution: T(`Ganzes : a = φ, also Ganzes = ${A} cm · 1,618 ≈ ${w} cm.`, `whole : a = φ, so whole = ${A} cm · 1.618 ≈ ${we} cm.`),
    tiles: ['lineal', 'bleistift'],
    sketch: seg(INV, `a = ${A} cm`, 'b', '?'),
  };
};

const checkRatio: Builder = (r) => {
  const b = int(r, 10, 40);
  const kind = pick(r, ['gold', 'short', 'long'] as const);
  const q = kind === 'gold' ? PHI : kind === 'short' ? pick(r, [1.2, 1.3, 1.4, 1.5]) : pick(r, [1.8, 2, 2.2, 2.5]);
  const a = round(b * q, 1);
  const real = a / b;
  const [qs, qe] = both(real, 2);
  const [as, ae] = both(a, 1);
  const opts = [
    T('Ja, ziemlich genau goldener Schnitt', 'Yes, quite exactly the golden ratio'),
    T('Nein, a ist dafür zu kurz', 'No, a is too short for that'),
    T('Nein, a ist dafür zu lang', 'No, a is too long for that'),
  ];
  const answer = kind === 'gold' ? 1 : kind === 'short' ? 2 : 3;
  return {
    question: T(`Eine Strecke ist in a = ${as} cm und b = ${b} cm geteilt. Ist sie (ungefähr) im goldenen Schnitt geteilt?`, `A segment is split into a = ${ae} cm and b = ${b} cm. Is it (roughly) divided in the golden ratio?`),
    options: opts,
    answer,
    tolerance: 0,
    places: 0,
    unit: T('', ''),
    solution: T(`a : b = ${as} : ${b} ≈ ${qs}. Zum Vergleich: φ ≈ 1,62. ${opts[answer - 1]!.de}.`, `a : b = ${ae} : ${b} ≈ ${qe}. Compare: φ ≈ 1.62. ${opts[answer - 1]!.en}.`),
    tiles: ['lineal', 'karopapier'],
    sketch: seg(a / (a + b), `a = ${as} cm`, `b = ${b} cm`, ''),
  };
};

const goldenRect: Builder = (r) => {
  const t = pick(r, RECT_THINGS);
  const given = int(r, 8, t.max ?? 60);
  const askLong = r() < 0.5;
  const x = askLong ? given * PHI : given * INV;
  const [w, we] = both(x, 1);
  return {
    question: askLong
      ? T(`${cap(t.one.de)} soll ein goldenes Rechteck sein. Die kurze Seite ist ${given} cm lang. Wie lang ist die lange Seite? Runde auf eine Nachkommastelle.`, `${cap(t.one.en)} should be a golden rectangle. The short side is ${given} cm. How long is the long side? Round to one decimal place.`)
      : T(`${cap(t.one.de)} soll ein goldenes Rechteck sein. Die lange Seite ist ${given} cm lang. Wie lang ist die kurze Seite? Runde auf eine Nachkommastelle.`, `${cap(t.one.en)} should be a golden rectangle. The long side is ${given} cm. How long is the short side? Round to one decimal place.`),
    ...numeric(x, 1, CM),
    solution: askLong ? T(`Lange Seite = ${given} cm · 1,618 ≈ ${w} cm.`, `Long side = ${given} cm · 1.618 ≈ ${we} cm.`) : T(`Kurze Seite = ${given} cm · 0,618 ≈ ${w} cm.`, `Short side = ${given} cm · 0.618 ≈ ${we} cm.`),
    tiles: t.tiles,
    sketch: { kind: 'rect', ratio: PHI, long: askLong ? '?' : `${given} cm`, short: askLong ? `${given} cm` : '?', golden: true },
  };
};

const fibNext: Builder = (r) => {
  const [a1, a2] = pick(r, [[1, 1], [1, 3], [2, 2], [2, 5], [3, 4], [1, 4], [2, 3]] as const);
  const n = int(r, 6, 8);
  const f = fibonacci(n + 1, a1, a2);
  const shown = f.slice(0, n);
  return {
    question: T(`Bei dieser Folge ist jede Zahl die Summe der beiden davor: ${shown.join(', ')}, … Wie heißt die nächste Zahl?`, `In this sequence each number is the sum of the two before it: ${shown.join(', ')}, … What is the next number?`),
    ...numeric(f[n]!, 0, T('', '')),
    solution: T(`${f[n - 2]} + ${f[n - 1]} = ${f[n]}.`, `${f[n - 2]} + ${f[n - 1]} = ${f[n]}.`),
    tiles: ['sonnenblume', 'ananas'],
    sketch: { kind: 'sequence', cells: [...shown.map(String), '?'] },
  };
};

const fibQuot: Builder = (r) => {
  const a1 = int(r, 1, 6);
  const a2 = int(r, 1, 9);
  const n = int(r, 7, 9);
  const f = fibonacci(n, a1, a2);
  const q = f[n - 1]! / f[n - 2]!;
  const [s, se] = both(q, 3);
  return {
    question: T(`Die Folge beginnt mit ${a1} und ${a2}, jede weitere Zahl ist die Summe der beiden davor. Bestimme den Quotienten aus der ${n}. und der ${n - 1}. Zahl auf drei Nachkommastellen.`, `The sequence starts with ${a1} and ${a2}; each further number is the sum of the two before it. Find the ratio of number ${n} to number ${n - 1} to three decimal places.`),
    ...numeric(q, 3, T('', '')),
    solution: T(`Die Zahlen: ${f.join(', ')}. Quotient ${f[n - 1]} : ${f[n - 2]} ≈ ${s} (φ ≈ 1,618).`, `The numbers: ${f.join(', ')}. Ratio ${f[n - 1]} : ${f[n - 2]} ≈ ${se} (φ ≈ 1.618).`),
    tiles: ['zapfen', 'ananas'],
    sketch: { kind: 'sequence', cells: [String(a1), String(a2), ...Array.from({ length: n - 2 }, () => '?')] },
  };
};

const pentagonTask: Builder = (r) => {
  const given = int(r, 3, 40);
  const askDiag = r() < 0.6;
  const x = askDiag ? given * PHI : given * INV;
  const [s, se] = both(x, 1);
  return {
    question: askDiag
      ? T(`Ein regelmäßiges Fünfeck hat die Seitenlänge ${given} cm. Wie lang ist eine Diagonale? Runde auf eine Nachkommastelle.`, `A regular pentagon has side length ${given} cm. How long is a diagonal? Round to one decimal place.`)
      : T(`Eine Diagonale eines regelmäßigen Fünfecks ist ${given} cm lang. Wie lang ist eine Seite? Runde auf eine Nachkommastelle.`, `A diagonal of a regular pentagon is ${given} cm long. How long is a side? Round to one decimal place.`),
    ...numeric(x, 1, CM),
    solution: askDiag ? T(`d : a = φ, also d = ${given} cm · 1,618 ≈ ${s} cm.`, `d : a = φ, so d = ${given} cm · 1.618 ≈ ${se} cm.`) : T(`d : a = φ, also a = ${given} cm : 1,618 ≈ ${s} cm.`, `d : a = φ, so a = ${given} cm : 1.618 ≈ ${se} cm.`),
    tiles: ['seestern', 'apfelquer'],
    sketch: { kind: 'pentagon', side: askDiag ? `${given} cm` : '?', diagonal: askDiag ? '?' : `${given} cm` },
  };
};

const SHAPES: readonly { one: Txt; long: number; short: number; unit: Txt; tiles: [ImageKey, ImageKey] }[] = [
  { one: T('eine Bankkarte', 'a bank card'), long: 85.6, short: 53.98, unit: T('mm', 'mm'), tiles: ['chipkarte', 'lineal'] },
  { one: T('ein DIN-A4-Blatt', 'an A4 sheet'), long: 297, short: 210, unit: T('mm', 'mm'), tiles: ['a4', 'lineal'] },
  { one: T('ein Fernseher im Format 16 : 9', 'a 16 : 9 television'), long: 160, short: 90, unit: CM, tiles: ['fernseher', 'lineal'] },
  { one: T('ein Bildschirm im Format 16 : 10', 'a 16 : 10 screen'), long: 48, short: 30, unit: CM, tiles: ['monitor', 'lineal'] },
  { one: T('ein Foto', 'a photo'), long: 150, short: 100, unit: T('mm', 'mm'), tiles: ['kamera', 'rahmen'] },
  { one: T('ein Handy-Display', 'a phone display'), long: 150, short: 70, unit: T('mm', 'mm'), tiles: ['handy', 'lineal'] },
  { one: T('ein Buch', 'a book'), long: 24, short: 15, unit: CM, tiles: ['buch', 'lineal'] },
];

const deviationTask: Builder = (r) => {
  const s = pick(r, SHAPES);
  const long = s.long;
  const short = s.short;
  const q = long / short;
  const d = Math.abs(deviation(q));
  const lang = (x: number) => both(x, x % 1 ? 2 : 0);
  const [l, le] = lang(long);
  const [k, ke] = lang(short);
  const [qs, qe] = both(q, 3);
  const [ds, de] = both(d, 1);
  return {
    question: T(`${cap(s.one.de)} ist ${l} ${s.unit.de} lang und ${k} ${s.unit.de} breit. Um wie viel Prozent von φ weicht das Verhältnis lang : breit ab? Gib nur den Betrag an, auf eine Nachkommastelle.`, `${cap(s.one.en)} is ${le} ${s.unit.en} long and ${ke} ${s.unit.en} wide. By what percentage of φ does the ratio long : wide differ? Give the size only, to one decimal place.`),
    ...numeric(d, 1, T('%', '%')),
    solution: T(`Verhältnis ${l} : ${k} ≈ ${qs}. Abweichung: |${qs} − 1,618| : 1,618 · 100 % ≈ ${ds} % (mit ungerundeten Zahlen).`, `Ratio ${le} : ${ke} ≈ ${qe}. Deviation: |${qe} − 1.618| : 1.618 · 100 % ≈ ${de} % (with unrounded numbers).`),
    tiles: s.tiles,
    sketch: { kind: 'rect', ratio: q, long: `${l} ${s.unit.de}`, short: `${k} ${s.unit.de}`, golden: false },
  };
};

export const ALGEBRA: readonly { ask: string; right: string; value: number; wrong: readonly [string, number][]; why: Txt }[] = [
  { ask: 'φ²', right: 'φ + 1', value: PHI * PHI, wrong: [['2φ', 2 * PHI], ['φ + 2', PHI + 2], ['φ − 1', PHI - 1]], why: T('φ erfüllt x² = x + 1.', 'φ satisfies x² = x + 1.') },
  { ask: '1 : φ', right: 'φ − 1', value: 1 / PHI, wrong: [['φ + 1', PHI + 1], ['2 − φ', 2 - PHI], ['1 − φ', 1 - PHI]], why: T('Teile φ² = φ + 1 durch φ: φ = 1 + 1 : φ.', 'Divide φ² = φ + 1 by φ: φ = 1 + 1 : φ.') },
  { ask: 'φ³', right: '2φ + 1', value: PHI ** 3, wrong: [['3φ', 3 * PHI], ['φ + 3', PHI + 3], ['2φ + 2', 2 * PHI + 2]], why: T('φ³ = φ · φ² = φ² + φ = 2φ + 1.', 'φ³ = φ · φ² = φ² + φ = 2φ + 1.') },
  { ask: 'φ − 1 : φ', right: '1', value: PHI - 1 / PHI, wrong: [['φ', PHI], ['0', 0], ['2', 2]], why: T('1 : φ = φ − 1, also φ − (φ − 1) = 1.', '1 : φ = φ − 1, so φ − (φ − 1) = 1.') },
  { ask: 'φ² − φ', right: '1', value: PHI * PHI - PHI, wrong: [['φ', PHI], ['0', 0], ['2', 2]], why: T('Aus φ² = φ + 1 folgt φ² − φ = 1.', 'From φ² = φ + 1 follows φ² − φ = 1.') },
];

const algebraTask: Builder = (r) => {
  const a = pick(r, ALGEBRA);
  const wrong = a.wrong.map(([s]) => T(s, s));
  return {
    question: T(`φ ist die goldene Zahl (φ² = φ + 1). Was ergibt ${a.ask} genau?`, `φ is the golden ratio (φ² = φ + 1). What is ${a.ask} exactly?`),
    ...choice(r, T(a.right, a.right), wrong),
    solution: T(`${a.ask} = ${a.right}. ${a.why.de}`, `${a.ask} = ${a.right}. ${a.why.en}`),
    tiles: ['buch', 'bleistift'],
    sketch: { kind: 'rect', ratio: PHI, long: 'φ', short: '1', golden: false },
  };
};

const buildTask: Builder = (r) => {
  if (r() < 0.6) {
    const L = int(r, 4, 24);
    const ac = (L * Math.sqrt(5)) / 2;
    const [s, se] = both(ac, 2);
    return {
      question: T(`Bei der inneren Konstruktion ist AB = ${L} cm und BC = AB : 2 (rechter Winkel in B). Wie lang ist AC? Runde auf zwei Nachkommastellen.`, `In the inner construction AB = ${L} cm and BC = AB : 2 (right angle at B). How long is AC? Round to two decimal places.`),
      ...numeric(ac, 2, CM),
      solution: T(`Pythagoras: AC² = AB² + BC² = ${L}² + ${num(L / 2, L % 2 ? 1 : 0, 'de')}², also AC ≈ ${s} cm.`, `Pythagoras: AC² = AB² + BC² = ${L}² + ${num(L / 2, L % 2 ? 1 : 0, 'en')}², so AC ≈ ${se} cm.`),
      tiles: ['zirkel', 'lineal'],
      sketch: { kind: 'triangle', ab: `${L} cm`, bc: `${num(L / 2, L % 2 ? 1 : 0, 'de')} cm`, ac: '?' },
    };
  }
  const askSmall = r() < 0.5;
  const small = 360 * (1 - INV);
  const x = askSmall ? small : 360 - small;
  const [s, se] = both(x, 1);
  return {
    question: askSmall
      ? T('Der Vollwinkel von 360° wird im goldenen Schnitt geteilt. Wie groß ist der kleinere Winkel (der „goldene Winkel“)? Eine Nachkommastelle.', 'The full angle of 360° is divided in the golden ratio. How large is the smaller angle (the “golden angle”)? One decimal place.')
      : T('Der Vollwinkel von 360° wird im goldenen Schnitt geteilt. Wie groß ist der größere Winkel? Eine Nachkommastelle.', 'The full angle of 360° is divided in the golden ratio. How large is the larger angle? One decimal place.'),
    ...numeric(x, 1, T('°', '°')),
    solution: askSmall ? T(`360° · (1 − 1 : φ) = 360° · 0,382 ≈ ${s}°.`, `360° · (1 − 1 : φ) = 360° · 0.382 ≈ ${se}°.`) : T(`360° : φ = 360° · 0,618 ≈ ${s}°.`, `360° : φ = 360° · 0.618 ≈ ${se}°.`),
    tiles: ['sukkulente', 'sonnenblume'],
    sketch: { kind: 'circle', small: askSmall ? '?' : '', large: askSmall ? '' : '?' },
  };
};

export const MYTHS: readonly { q: Txt; right: Txt; wrong: readonly Txt[]; why: Txt; image: ImageKey; sketch?: Sketch; tiles: [ImageKey, ImageKey] }[] = [
  {
    q: T('Ist ein DIN-A4-Blatt ein goldenes Rechteck?', 'Is an A4 sheet a golden rectangle?'),
    right: T('Nein, sein Verhältnis ist etwa √2', 'No, its ratio is about √2'),
    wrong: [T('Ja, genau', 'Yes, exactly'), T('Ja, das ist eine Norm für φ', 'Yes, it is a standard for φ')],
    why: T('297 : 210 ≈ 1,414, φ ≈ 1,618.', '297 : 210 ≈ 1.414, φ ≈ 1.618.'),
    image: 'a4',
    tiles: ['bleistift', 'karopapier'],
  },
  {
    q: T('Das Haus des Nautilus ist eine logarithmische Spirale. Ist sie eine goldene Spirale?', 'The nautilus shell is a logarithmic spiral. Is it a golden spiral?'),
    right: T('In der Regel nicht', 'Usually not'),
    wrong: [T('Ja, immer', 'Yes, always'), T('Ja, weil jede logarithmische Spirale golden ist', 'Yes, every logarithmic spiral is golden')],
    why: T('Eine goldene Spirale wächst je Umdrehung um φ⁴ ≈ 6,9, der Nautilus nur etwa um 3 (Literaturwert, Entwurf).', 'A golden spiral grows by φ⁴ ≈ 6.9 per turn, the nautilus only by about 3 (literature value, draft).'),
    image: 'nautilus',
    tiles: ['bleistift', 'schnecke'],
  },
  {
    q: T('Die Spirale aus Viertelkreisen im goldenen Rechteck ist …', 'The spiral of quarter circles in the golden rectangle is …'),
    right: T('eine Näherung an die goldene Spirale', 'an approximation of the golden spiral'),
    wrong: [T('genau die goldene Spirale', 'exactly the golden spiral'), T('ein Teil eines einzigen Kreises', 'part of a single circle')],
    why: T('Die Krümmung springt bei jedem Viertelkreis; die echte logarithmische Spirale ändert sie stetig.', 'The curvature jumps at each quarter circle; the true logarithmic spiral changes it continuously.'),
    image: 'schnecke',
    tiles: ['zirkel', 'nautilus'],
  },
  {
    q: T('Jedes berühmte Bauwerk ist nach dem goldenen Schnitt gebaut. Stimmt das?', 'Every famous building was designed with the golden ratio. Is that true?'),
    right: T('Nein, oft hängt der Wert davon ab, wo man misst', 'No, often the value depends on where you measure'),
    wrong: [T('Ja, der Parthenon beweist es', 'Yes, the Parthenon proves it'), T('Ja, alle Baumeister kannten φ', 'Yes, all builders knew φ')],
    why: T('Beim Parthenon passt je nach Messpunkten ganz Verschiedenes; eine Absicht ist nicht belegt.', 'At the Parthenon quite different values fit depending on the points measured; intention is not proven.'),
    image: 'tempel',
    tiles: ['bleistift', 'pyramide'],
  },
  {
    q: T('Haben Sonnenblumen immer eine Fibonacci-Zahl von Spiralen?', 'Do sunflowers always have a Fibonacci number of spirals?'),
    right: T('Häufig, aber nicht immer', 'Often, but not always'),
    wrong: [T('Immer, ohne Ausnahme', 'Always, without exception'), T('Nie, das ist erfunden', 'Never, that is made up')],
    why: T('Viele Blüten folgen ungefähr dem goldenen Winkel, manche zeigen andere Zahlen.', 'Many flower heads follow the golden angle roughly; some show other numbers.'),
    image: 'sonnenblume',
    tiles: ['bleistift', 'gaense'],
  },
  {
    q: T('Wie ändern sich die Quotienten aufeinanderfolgender Fibonacci-Zahlen?', 'How do the ratios of successive Fibonacci numbers behave?'),
    right: T('Sie springen um φ hin und her und kommen näher', 'They jump around φ and get closer'),
    wrong: [T('Sie steigen immer weiter', 'They keep increasing'), T('Sie erreichen φ genau nach einigen Schritten', 'They reach φ exactly after a few steps')],
    why: T('φ ist irrational, ein Bruch kann es nie genau treffen.', 'φ is irrational; no fraction equals it.'),
    image: 'zapfen',
    tiles: ['bleistift', 'ananas'],
  },
  {
    q: T('Teilt man eine Strecke in der Mitte, ist das dann der goldene Schnitt?', 'Is halving a segment the golden section?'),
    right: T('Nein, dabei gilt a : b = 1, aber Ganzes : a = 2', 'No, then a : b = 1 but whole : a = 2'),
    wrong: [T('Ja, das ist die schönste Teilung', 'Yes, it is the most beautiful division'), T('Ja, weil beide Teile gleich sind', 'Yes, because both parts are equal')],
    why: T('Beim goldenen Schnitt liegt der Teilpunkt bei rund 61,8 %.', 'In the golden section the point lies at about 61.8 %.'),
    image: 'lineal',
    sketch: { kind: 'segment', share: 0.5, major: 'a', minor: 'b', whole: '' },
    tiles: ['lineal', 'bleistift'],
  },
  {
    q: T('Ist das goldene Rechteck nachweislich das schönste?', 'Is the golden rectangle proven to be the most beautiful?'),
    right: T('Nein, das ist umstritten', 'No, that is disputed'),
    wrong: [T('Ja, das ist bewiesen', 'Yes, that is proven'), T('Ja, die Mathematik beweist Schönheit', 'Yes, mathematics proves beauty')],
    why: T('Schönheit lässt sich nicht beweisen; Befragungen fallen unterschiedlich aus.', 'Beauty cannot be proven; surveys give different results.'),
    image: 'rahmen',
    tiles: ['bleistift', 'kamera'],
  },
];

const mythTask: Builder = (r) => {
  const m = pick(r, MYTHS);
  return {
    question: m.q,
    ...choice(r, m.right, m.wrong),
    solution: T(`${m.right.de}. ${m.why.de}`, `${m.right.en}. ${m.why.en}`),
    tiles: m.tiles,
    sketch: m.sketch ?? { kind: 'picture', image: m.image },
  };
};

const BUILDERS: readonly Builder[] = [goldenMajor, goldenMinor, goldenWhole, checkRatio, goldenRect, fibNext, fibQuot, pentagonTask, deviationTask, algebraTask, buildTask, mythTask];

export function cap(s: string): string {
  return s[0]!.toUpperCase() + s.slice(1);
}

export function makeTask(n: number): Task {
  const nr = Math.max(1, Math.min(MAX_TASK, Math.round(n) || 1));
  const type = (nr - 1) % TASK_TYPES;
  const r = seededRandom(nr * 104729 + 31);
  r();
  return { type, level: BASIC_TYPES.includes(type) ? 'basic' : 'adv', ...BUILDERS[type]!(r) };
}

/** Eingabe mit Komma oder Punkt, auch mit „%“, „°“, Einheit und Minuszeichen. */
export function parseAnswer(s: string): number | null {
  const t = s.replace(/%|°|cm|mm/g, '').replace(/−/g, '-').replace(',', '.').trim();
  if (!/^-?(\d+(\.\d*)?|\.\d+)$/.test(t)) return null;
  return Number(t);
}

export function checkTask(task: Task, input: string): Verdict {
  const x = parseAnswer(input);
  if (x === null) return 'invalid';
  if (task.options) return x === task.answer ? 'ok' : 'no';
  return Math.abs(x - task.answer) <= task.tolerance + 1e-9 ? 'ok' : 'no';
}
