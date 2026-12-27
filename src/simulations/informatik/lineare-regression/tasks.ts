/**
 * Übungsaufgaben: 12 Arten, 1 bis 6 auf dem Grundniveau, 7 bis 12 auf erhöhtem
 * Niveau. Die Werte wechseln mit der Aufgabennummer (reproduzierbar); alle
 * Lösungen werden aus den gezeigten Werten berechnet.
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from './data';

export const TASK_COUNT = 12;

export interface TaskTable {
  head: Txt[];
  rows: Txt[][];
}
export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  table: TaskTable | null;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
  photo: string;
}

type Rand = () => number;
/** Zahl mit Dezimalkomma (deutsch) und echtem Minuszeichen. */
export const num = (x: number): Txt => {
  const r = Math.round(x * 100) / 100 || 0;
  const s = String(r).replace('-', '−');
  return txt(s.replace('.', ','), s);
};
const int = (rand: Rand, lo: number, hi: number): number => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;
const both = (f: (l: 'de' | 'en') => string): Txt => txt(f('de'), f('en'));

function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}

/** Geteiltzeichen der Sprache. */
const colon = (l: 'de' | 'en'): string => (l === 'de' ? ':' : '÷');

type Body = Omit<Task, 'n' | 'kind' | 'level'>;

/** Gerade als Text, Minus und Komma sprachrichtig. */
const eq = (m: number, b: number): Txt => both((l) => `y = ${num(m)[l]} · x ${b < 0 ? '−' : '+'} ${num(Math.abs(b))[l]}`);
const paren = (x: number, l: 'de' | 'en'): string => (x < 0 ? `(${num(x)[l]})` : num(x)[l]);
const sumText = (values: readonly number[], l: 'de' | 'en'): string => values.map((x, i) => (i && x < 0 ? paren(x, l) : num(x)[l])).join(' + ');

const pointTable = (rows: readonly number[][], head: Txt[]): TaskTable => ({ head, rows: rows.map((r) => r.map(num)) });
const xyHead = (third?: Txt): Txt[] => [txt('x', 'x'), txt('y', 'y'), ...(third ? [third] : [])];

/** n verschiedene x-Werte, aufsteigend. */
function xs(rand: Rand, n: number): number[] {
  const set = new Set<number>();
  while (set.size < n) set.add(int(rand, 1, 12));
  return [...set].sort((a, b) => a - b);
}

/* 1: Vorhersage aus der Geradengleichung */
function prediction(rand: Rand): Body {
  const m = int(rand, 2, 9);
  const b = int(rand, -15, 30);
  const x = int(rand, 3, 14);
  const y = m * x + b;
  return {
    question: both((l) => (l === 'de' ? `Ein Modell sagt Eiskugeln mit ${eq(m, b).de} vorher (x: Temperatur in °C). Wie viele Kugeln sagt es bei x = ${x} vorher?` : `A model predicts scoops with ${eq(m, b).en} (x: temperature in °C). How many scoops does it predict at x = ${x}?`)),
    table: null,
    options: null,
    answer: y,
    solution: both((l) => `y = ${num(m)[l]} · ${x} ${b < 0 ? '−' : '+'} ${num(Math.abs(b))[l]} = ${num(y)[l]}`),
    photo: 'eisbecher',
  };
}

/* 2: Abweichung eines Punktes */
function deviation(rand: Rand): Body {
  const m = int(rand, 2, 6);
  const b = int(rand, 1, 20);
  const x = int(rand, 3, 12);
  const d = pick([-7, -5, -3, -2, 2, 4, 6, 8], rand);
  const yl = m * x + b;
  const y = yl + d;
  return {
    question: both((l) => (l === 'de' ? `Gerade: ${eq(m, b).de}. Gemessen wurde bei x = ${x} der Wert y = ${num(y).de}. Wie groß ist die Abweichung y − ŷ (mit Vorzeichen)?` : `Line: ${eq(m, b).en}. At x = ${x} the value y = ${num(y).en} was measured. What is the deviation y − ŷ (with sign)?`)),
    table: null,
    options: null,
    answer: d,
    solution: both((l) => `ŷ = ${num(m)[l]} · ${x} + ${b} = ${num(yl)[l]}; y − ŷ = ${num(y)[l]} − ${num(yl)[l]} = ${num(d)[l]}`),
    photo: 'thermometer',
  };
}

/* 3: Summe der Fehlerquadrate */
function squareSum(rand: Rand): Body {
  const m = int(rand, 2, 5);
  const b = int(rand, 0, 10);
  const d = [pick([-4, -3, -2, 2, 3, 4], rand), pick([-3, -2, -1, 1, 2, 3], rand), pick([-5, -2, -1, 1, 2, 5], rand)];
  const x = xs(rand, 3);
  const rows = x.map((v, i) => [v, m * v + b + d[i]!]);
  const sum = d.reduce((s, q) => s + q * q, 0);
  return {
    question: both((l) => (l === 'de' ? `Gerade: ${eq(m, b).de}. Berechne die Summe der Fehlerquadrate für diese drei Punkte.` : `Line: ${eq(m, b).en}. Calculate the sum of squared errors for these three points.`)),
    table: pointTable(rows, xyHead()),
    options: null,
    answer: sum,
    solution: both((l) => {
      const list = rows.map((r) => r[1]! - (m * r[0]! + b));
      return `${l === 'de' ? 'Abweichungen' : 'Deviations'}: ${list.map((q) => num(q)[l]).join('; ')}. ${list.map((q) => `${paren(q, l)}²`).join(' + ')} = ${num(sum)[l]}`;
    }),
    photo: 'lineal',
  };
}

/* 4: Welche Gerade ist besser? */
function compare(rand: Rand): Body {
  for (;;) {
    const m = int(rand, 2, 5);
    const b = int(rand, 0, 8);
    const x = xs(rand, 4);
    const y = x.map((v) => m * v + b + int(rand, -2, 2));
    const other = { m: m + pick([-1, 1], rand), b: b + pick([-3, 3, 4], rand) };
    const err = (mm: number, bb: number) => x.reduce((s, v, i) => s + (y[i]! - mm * v - bb) ** 2, 0);
    const a = err(m, b);
    const c = err(other.m, other.b);
    if (c < a * 2 + 4) continue;
    const swap = rand() < 0.5;
    const first = swap ? other : { m, b };
    const second = swap ? { m, b } : other;
    const sums = [err(first.m, first.b), err(second.m, second.b)];
    const good = txt(`Gerade ${swap ? 'B' : 'A'}`, `line ${swap ? 'B' : 'A'}`);
    const bad = txt(`Gerade ${swap ? 'A' : 'B'}`, `line ${swap ? 'A' : 'B'}`);
    const same = txt('Beide sind gleich gut', 'Both are equally good');
    return {
      question: both((l) => (l === 'de' ? `A: ${eq(first.m, first.b).de} · B: ${eq(second.m, second.b).de}. Welche Gerade hat die kleinere Summe der Fehlerquadrate?` : `A: ${eq(first.m, first.b).en} · B: ${eq(second.m, second.b).en}. Which line has the smaller sum of squared errors?`)),
      table: pointTable(x.map((v, i) => [v, y[i]!]), xyHead()),
      ...choice([good, bad, same], rand),
      solution: both((l) => (l === 'de' ? `Summe der Quadrate: A ${num(sums[0]!)[l]}, B ${num(sums[1]!)[l]}. Kleiner ist besser.` : `Sum of squares: A ${num(sums[0]!)[l]}, B ${num(sums[1]!)[l]}. Smaller is better.`)),
      photo: 'taschenrechner',
    };
  }
}

const SLOPES = [
  { q: txt('Eiskugeln y je Temperatur x in °C', 'scoops y per temperature x in °C'), dx: txt('Pro 1 °C mehr', 'For each extra °C'), dy: txt('Kugeln', 'scoops'), photo: 'eisbecher', sign: 1 },
  { q: txt('Höhe y in cm je Alter x in Tagen', 'height y in cm per age x in days'), dx: txt('Pro Tag', 'For each day'), dy: txt('cm', 'cm'), photo: 'sonnenblume', sign: 1 },
  { q: txt('Fahrzeit y in min je Strecke x in km', 'time y in min per distance x in km'), dx: txt('Pro Kilometer', 'For each kilometre'), dy: txt('Minuten', 'minutes'), photo: 'fahrrad', sign: 1 },
  { q: txt('Heizenergie y in kWh je Außentemperatur x in °C', 'heating energy y in kWh per outdoor temperature x in °C'), dx: txt('Pro 1 °C mehr', 'For each extra °C'), dy: txt('kWh', 'kWh'), photo: 'heizkoerper', sign: -1 },
] as const;

/* 5: Steigung deuten */
function slope(rand: Rand, n: number): Body {
  const s = SLOPES[Math.floor(n / TASK_COUNT) % SLOPES.length]!;
  const m = int(rand, 2, 8) * s.sign;
  const a = Math.abs(m);
  const more = s.sign > 0 ? txt('mehr', 'more') : txt('weniger', 'less');
  const good = both((l) => (l === 'de' ? `${s.dx.de} sagt das Modell im Mittel ${a} ${s.dy.de} ${more.de} vorher.` : `${s.dx.en} the model predicts on average ${a} ${s.dy.en} ${more.en}.`));
  const wrong1 = both((l) => (l === 'de' ? `Bei x = 0 ist y genau ${num(m).de}.` : `At x = 0, y is exactly ${num(m).en}.`));
  const wrong2 = both((l) => (l === 'de' ? `Jeder Punkt weicht höchstens ${a} ${s.dy.de} von der Geraden ab.` : `Every point deviates at most ${a} ${s.dy.en} from the line.`));
  return {
    question: both((l) => (l === 'de' ? `Modell: ${s.q.de}. Die Steigung ist m = ${num(m).de}. Was bedeutet das?` : `Model: ${s.q.en}. The slope is m = ${num(m).en}. What does this mean?`)),
    table: null,
    ...choice([good, wrong1, wrong2], rand),
    solution: both((l) => (l === 'de' ? 'Die Steigung sagt, wie sich die Vorhersage ändert, wenn x um 1 wächst. Den Wert bei x = 0 gibt der Achsenabschnitt an.' : 'The slope says how the prediction changes when x grows by 1. The value at x = 0 is given by the intercept.')),
    photo: s.photo,
  };
}

const CAUSES = [
  { s: txt('Je mehr Sonnenbrillen verkauft werden, desto mehr Eiskugeln werden verkauft.', 'the more sunglasses are sold, the more scoops of ice cream are sold.'), c: txt('Das warme, sonnige Wetter erhöht beides.', 'Warm, sunny weather raises both.'), photo: 'sonnenbrille' },
  { s: txt('Je größer die Schuhe von Kindern sind, desto schneller lesen sie.', 'the bigger children’s shoes are, the faster they read.'), c: txt('Das Alter: Ältere Kinder haben größere Füße und lesen schneller.', 'Age: older children have bigger feet and read faster.'), photo: 'turnschuh' },
  { s: txt('Je höher die Heizkosten sind, desto mehr Handschuhe werden verkauft.', 'the higher the heating costs are, the more gloves are sold.'), c: txt('Kalte Tage erhöhen beides.', 'Cold days raise both.'), photo: 'heizkoerper' },
  { s: txt('Je mehr Sonnenschirme verkauft werden, desto mehr Wasser wird im Garten verbraucht.', 'the more parasols are sold, the more water is used in gardens.'), c: txt('Trockenes, heißes Wetter erhöht beides.', 'Dry, hot weather raises both.'), photo: 'giesskanne' },
] as const;

/* 6: Datenbereich oder Ursache */
function limits(rand: Rand, n: number): Body {
  if (Math.floor(n / TASK_COUNT) % 2 === 0) {
    const lo = int(rand, 12, 16);
    const hi = lo + int(rand, 10, 14);
    const inside = lo + int(rand, 2, hi - lo - 2);
    const good = both(() => `x = ${inside} °C`);
    const above = both(() => `x = ${hi + int(rand, 15, 25)} °C`);
    const below = both(() => `x = ${num(lo - int(rand, 20, 30)).de} °C`);
    return {
      question: both((l) => (l === 'de' ? `Die Gerade wurde aus Messungen zwischen ${lo} °C und ${hi} °C bestimmt. Welche Vorhersage ist am ehesten brauchbar?` : `The line was found from measurements between ${lo} °C and ${hi} °C. Which prediction is most likely to be usable?`)),
      table: null,
      ...choice([good, above, below], rand),
      solution: both((l) => (l === 'de' ? `Nur ${good.de} liegt im Datenbereich. Außerhalb weiß das Modell nichts.` : `Only ${good.en} lies inside the data range. Outside it the model knows nothing.`)),
      photo: 'thermometer',
    };
  }
  const c = pick(CAUSES, rand);
  const wrong1 = both((l) => (l === 'de' ? 'Das eine verursacht sicher das andere.' : 'One certainly causes the other.'));
  const wrong2 = both((l) => (l === 'de' ? 'Ein Zusammenhang ohne Ursache kann nur ein Rechenfehler sein.' : 'A relation without cause can only be a calculation error.'));
  return {
    question: both((l) => (l === 'de' ? `In den Daten gilt: ${c.s.de} Was ist die beste Erklärung?` : `In the data: ${c.s.en} What is the best explanation?`)),
    table: null,
    ...choice([c.c, wrong1, wrong2], rand),
    solution: both((l) => (l === 'de' ? `${c.c.de} Zusammenhang ist nicht Ursache.` : `${c.c.en} Correlation is not causation.`)),
    photo: c.photo,
  };
}

/* 7: Mittlerer quadratischer Fehler */
function meanSquare(rand: Rand): Body {
  const m = int(rand, 2, 5);
  const b = int(rand, 0, 12);
  const x = xs(rand, 4);
  const d = x.map(() => pick([-4, -3, -2, -1, 1, 2, 3, 4], rand));
  const rows = x.map((v, i) => [v, m * v + b + d[i]!]);
  const sum = d.reduce((s, q) => s + q * q, 0);
  return {
    question: both((l) => (l === 'de' ? `Gerade: ${eq(m, b).de}. Berechne den mittleren quadratischen Fehler (MSE).` : `Line: ${eq(m, b).en}. Calculate the mean squared error (MSE).`)),
    table: pointTable(rows, xyHead()),
    options: null,
    answer: sum / 4,
    solution: both((l) => `MSE = (${d.map((q) => num(q * q)[l]).join(' + ')}) ${colon(l)} 4 = ${num(sum)[l]} ${colon(l)} 4 = ${num(sum / 4)[l]}`),
    photo: 'taschenrechner',
  };
}

/* 8: Ableitung nach c */
function gradientC(rand: Rand): Body {
  let d: number[];
  do d = [int(rand, -8, 8), int(rand, -8, 8), int(rand, -8, 8), int(rand, -8, 8)];
  while (d.reduce((s, q) => s + q, 0) === 0);
  const sum = d.reduce((s, q) => s + q, 0);
  return {
    question: both((l) => (l === 'de' ? 'Für vier Punkte stehen die Werte ŷ − y in der Tabelle. Berechne den Anstieg g in c: g = 2 : n · Summe(ŷ − y).' : 'For four points the values ŷ − y are in the table. Calculate the rise g in c: g = 2 ÷ n · sum(ŷ − y).')),
    table: pointTable(d.map((q, i) => [i + 1, q]), [txt('Punkt', 'point'), txt('ŷ − y', 'ŷ − y')]),
    options: null,
    answer: sum / 2,
    solution: both((l) => `g = 2 ${colon(l)} 4 · (${sumText(d, l)}) = 0${l === 'de' ? ',' : '.'}5 · ${paren(sum, l)} = ${num(sum / 2)[l]}`),
    photo: 'berg',
  };
}

/* 9: Ein Schritt bergab */
function step(rand: Rand): Body {
  const c = int(rand, 10, 90);
  const g = pick([-24, -16, -12, -8, -6, 6, 8, 12, 16, 24], rand);
  const rate = pick([0.1, 0.25, 0.5], rand);
  const next = Math.round((c - rate * g) * 100) / 100;
  return {
    question: both((l) => (l === 'de' ? `Gradientenabstieg: c = ${c}, Anstieg in c: g = ${num(g).de}, Lernrate η = ${num(rate).de}. Wie groß ist c nach einem Schritt?` : `Gradient descent: c = ${c}, rise in c: g = ${num(g).en}, learning rate η = ${num(rate).en}. What is c after one step?`)),
    table: null,
    options: null,
    answer: next,
    solution: both((l) => `c ${l === 'de' ? 'neu' : 'new'} = c − η · g = ${c} − ${num(rate)[l]} · ${paren(g, l)} = ${num(next)[l]}`),
    photo: 'kompass',
  };
}

/* 10: Steigung der besten Geraden */
function bestSlope(rand: Rand): Body {
  const mid = int(rand, 4, 8);
  const d = pick([1, 2, 3], rand);
  const y1 = int(rand, 5, 20);
  const rise = pick([2, 3, 4, 5, 6], rand) * d;
  const y3 = y1 + 2 * rise;
  const y2 = y1 + rise + pick([-3, 0, 3], rand);
  const x = [mid - d, mid, mid + d];
  const y = [y1, y2, y3];
  const my = (y1 + y2 + y3) / 3;
  const m = rise / d;
  return {
    question: both((l) => (l === 'de' ? 'Berechne die Steigung der besten Geraden: m = Summe((x − x̄) · (y − ȳ)) : Summe((x − x̄)²).' : 'Calculate the slope of the best line: m = sum((x − x̄) · (y − ȳ)) ÷ sum((x − x̄)²).')),
    table: pointTable(x.map((v, i) => [v, y[i]!]), xyHead()),
    options: null,
    answer: m,
    solution: both((l) => `x̄ = ${num(mid)[l]}, ȳ = ${num(my)[l]}. ${l === 'de' ? 'Zähler' : 'Numerator'}: ${num(2 * rise * d)[l]}, ${l === 'de' ? 'Nenner' : 'denominator'}: ${num(2 * d * d)[l]}, m = ${num(m)[l]}`),
    photo: 'sonnenblume',
  };
}

/* 11: Lernraten an den Fehlern erkennen */
function rates(rand: Rand): Body {
  const min = int(rand, 2, 8);
  const excess = int(rand, 8, 12) * 10;
  const seq = (factor: number) => [0, 1, 2, 3].map((k) => Math.round(min + excess * factor ** (2 * k)));
  const kinds = [seq(0.9), seq(0.3), seq(1.4)];
  const order = shuffle([0, 1, 2], rand);
  const letters = ['A', 'B', 'C'];
  const ask = int(rand, 0, 1) === 0 ? 2 : 0;
  const good = order.indexOf(ask);
  const name = (i: number) => txt(`Lauf ${letters[i]}`, `run ${letters[i]}`);
  const options = [name(0), name(1), name(2)];
  return {
    question: both((l) =>
      l === 'de'
        ? `Dreimal Gradientenabstieg mit verschiedener Lernrate. Die Tabelle zeigt den Fehler nach den Schritten. Bei welchem Lauf ist die Lernrate ${ask === 2 ? 'zu groß' : 'zu klein'}?`
        : `Gradient descent three times with different learning rates. The table shows the error after the steps. In which run is the learning rate ${ask === 2 ? 'too large' : 'too small'}?`,
    ),
    table: {
      head: [txt('Schritt', 'step'), ...letters.map((c) => txt(c, c))],
      rows: [0, 1, 2, 3].map((k) => [num(k), ...order.map((o) => num(kinds[o]![k]!))]),
    },
    options,
    answer: good,
    solution: both((l) =>
      l === 'de'
        ? ask === 2
          ? `Bei ${name(good).de} wächst der Fehler: Jeder Schritt schießt über das Ziel hinaus.`
          : `Bei ${name(good).de} sinkt der Fehler nur langsam: Die Schritte sind zu klein.`
        : ask === 2
          ? `In ${name(good).en} the error grows: every step overshoots the target.`
          : `In ${name(good).en} the error falls only slowly: the steps are too small.`,
    ),
    photo: 'turnschuh',
  };
}

/* 12: Grad mit dem kleinsten Testfehler */
function degree(rand: Rand): Body {
  const best = int(rand, 2, 4);
  const train: number[] = [];
  let t = int(rand, 34, 44); // bleibt immer über 0, damit der Trainingsfehler wirklich sinkt
  for (let d = 1; d <= 5; d++) {
    train.push(t);
    t = Math.max(0, t - (d === 1 ? int(rand, 18, 24) : int(rand, 1, 3)));
  }
  // Der Testfehler liegt beim besten Grad knapp über dem Trainingsfehler
  const low = train[best - 1]! + int(rand, 1, 4);
  const test = [1, 2, 3, 4, 5].map((d) => (d < best ? Math.max(train[d - 1]!, low) + (best - d) * int(rand, 2, 8) : low + (d - best) * (d - best) * int(rand, 3, 5)));
  test[best - 1] = low;
  return {
    question: both((l) => (l === 'de' ? 'Fünf Polynome wurden angepasst. Welchen Grad würdest du für neue Daten wählen?' : 'Five polynomials were fitted. Which degree would you choose for new data?')),
    table: {
      head: [txt('Grad', 'degree'), txt('Fehler Training', 'training error'), txt('Fehler Test', 'test error')],
      rows: test.map((e, i) => [num(i + 1), num(train[i]!), num(e)]),
    },
    options: null,
    answer: best,
    solution: both((l) =>
      l === 'de'
        ? `Grad ${best} hat den kleinsten Testfehler (${low}). Ein höherer Grad hat zwar weniger Trainingsfehler, sagt neue Daten aber schlechter voraus.`
        : `Degree ${best} has the smallest test error (${low}). A higher degree has less training error but predicts new data worse.`,
    ),
    photo: 'laptop',
  };
}

const MAKERS: readonly ((rand: Rand, n: number) => Body)[] = [prediction, deviation, squareSum, compare, slope, limits, meanSquare, gradientC, step, bestSlope, rates, degree];

export function makeTask(n: number): Task {
  const nr = Number.isInteger(n) && n >= 1 && n <= 999 ? n : 1;
  const kind = ((nr - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(5171 * nr + 17);
  return { n: nr, kind, level: kind <= 6 ? 'basic' : 'advanced', ...MAKERS[kind - 1]!(rand, nr - 1) };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

export function parseNumber(s: string): number | null {
  const t = s.trim().replace(/[−–]/g, '-').replace(',', '.').replace(/^([+-])\s+/, '$1');
  return /^[+-]?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}

export function checkTask(task: Task, answer: string): Verdict {
  const x = parseNumber(answer);
  if (x === null) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(x) || x < 1 || x > task.options.length) return 'invalid';
    return x - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(x - task.answer) < 0.005 ? 'ok' : 'wrong';
}
