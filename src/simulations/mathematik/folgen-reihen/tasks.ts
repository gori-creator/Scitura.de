/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Fragen wechseln mit der Aufgabennummer
 * (reproduzierbar). Zählung: erstes Glied a₁.
 */
import { formatNumber, seededRandom, joinThousands } from '../../../sim-core';
import { L, type Lang, type Txt } from './common';
import { arithSum, arithTerm, bouncePathTotal, cent, decimalFraction, geomSum, geomTerm, patternTerm, round, savingsFormula, type Decimal, type PatternId } from './model';
import type { Sketch } from './sketch';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;
export const BASIC = 6;
export const MAX_TASK = 999;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Gegebene Größen (Formelzeilen) */
  figure: Txt[] | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl */
  answer: number;
  /** Verlangte Nachkommastellen der Zahlantwort */
  decimals: number;
  unit: string;
  solution: Txt;
  tiles: [ImageKey, ImageKey];
  /** Bild zur Aufgabe; verrät die Lösung nicht */
  sketch: Sketch | null;
}

type Rand = () => number;
type Draft = Pick<Task, 'question' | 'answer' | 'solution' | 'tiles'> & Partial<Task>;
type Maker = (rand: Rand, round: number) => Draft;

const int = (rand: Rand, a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));
const pick = <T>(rand: Rand, list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;
const num = (x: number, lang: Lang, d = 4) => formatNumber(x, lang, { decimals: d });
/** Text mit Zahlen in beiden Sprachen. */
const t = (f: (n: (x: number, d?: number) => string) => [string, string]): Txt => ({ de: f((x, d) => num(x, 'de', d))[0], en: f((x, d) => num(x, 'en', d))[1] });
const same = (s: string): Txt => L(s, s);
const par = (s: string, x: number): string => (x < 0 ? `(${s})` : s);
const plus = (n: (x: number) => string, d: number): string => (d < 0 ? `− ${n(-d)}` : `+ ${n(d)}`);
const money = (x: number, lang: Lang): string => `${formatNumber(x, lang, { decimals: 2, fixed: true })} €`;

/* ---------------- Grundniveau ---------------- */

const arithNth: Maker = (rand) => {
  const a = int(rand, -8, 12);
  const d = pick(rand, [-6, -4, -3, -2, 2, 3, 4, 5, 7]);
  const k = int(rand, 10, 40);
  const r = arithTerm(a, d, k);
  return {
    question: t((n) => [`Eine arithmetische Folge hat a₁ = ${n(a)} und die Differenz d = ${n(d)}. Wie groß ist das Glied mit dem Index ${k}?`, `An arithmetic sequence has a₁ = ${n(a)} and common difference d = ${n(d)}. What is the term with index ${k}?`]),
    figure: [t((n) => [`$a_1 = ${n(a)}$,  d = ${n(d)},  n = ${k}`, `$a_1 = ${n(a)}$,  d = ${n(d)},  n = ${k}`])],
    answer: r,
    solution: t((n) => [`$a_{${k}} = a_1 + (${k} − 1)·d$ = ${n(a)} + ${k - 1}·${par(n(d), d)} = ${n(r)}.`, `$a_{${k}} = a_1 + (${k} − 1)·d$ = ${n(a)} + ${k - 1}·${par(n(d), d)} = ${n(r)}.`]),
    sketch: { type: 'points', values: [1, 2, 3, 4].map((i) => arithTerm(a, d, i)) },
    tiles: ['treppe', 'bandmass'],
  };
};

const geomNth: Maker = (rand) => {
  const a = pick(rand, [1, 2, 3, 4, 5, 8, 10, 16]);
  const q = pick(rand, [2, 3, -2, 0.5, 4, 10]);
  const k = q === 10 ? int(rand, 4, 6) : int(rand, 5, 8);
  const r = geomTerm(a, q, k);
  const d = q === 0.5 ? 7 : 0;
  return {
    question: t((n) => [`Eine geometrische Folge hat a₁ = ${n(a)} und den Quotienten q = ${n(q, 2)}. Wie groß ist das Glied mit dem Index ${k}?${q === 0.5 ? ' Gib den Wert als Zahl oder Bruch an.' : ''}`, `A geometric sequence has a₁ = ${n(a)} and ratio q = ${n(q, 2)}. What is the term with index ${k}?${q === 0.5 ? ' Give it as a number or fraction.' : ''}`]),
    figure: [t((n) => [`$a_1 = ${n(a)}$,  q = ${n(q, 2)},  n = ${k}`, `$a_1 = ${n(a)}$,  q = ${n(q, 2)},  n = ${k}`])],
    answer: r,
    decimals: d,
    solution: t((n) => [`$a_{${k}} = a_1·q^{${k - 1}}$ = $${n(a)}·${par(n(q, 2), q)}^{${k - 1}}$ = ${n(r, 7)}.`, `$a_{${k}} = a_1·q^{${k - 1}}$ = $${n(a)}·${par(n(q, 2), q)}^{${k - 1}}$ = ${n(r, 7)}.`]),
    sketch: { type: 'points', values: [1, 2, 3, 4].map((i) => geomTerm(a, q, i)) },
    tiles: ['petrischale', 'seerose'],
  };
};

interface Figured {
  id: PatternId;
  right: string;
  wrong: readonly [string, string];
  tiles: [ImageKey, ImageKey];
}
export const FIGURED: readonly Figured[] = [
  { id: 'hoelzer', right: '$a_n = 3n + 1$', wrong: ['$a_n = n + 3$', '$a_n = 4n$'], tiles: ['hoelzer', 'bausteine'] },
  { id: 'tische', right: '$a_n = 2n + 2$', wrong: ['$a_n = n + 3$', '$a_n = 4n$'], tiles: ['tische', 'perlen'] },
  { id: 'dreieck', right: '$a_n = \\f{n(n + 1)}{2}$', wrong: ['$a_n = n^2$', '$a_n = 2n − 1$'], tiles: ['kegel', 'teller'] },
  { id: 'quadrat', right: '$a_n = n^2$', wrong: ['$a_n = 2n − 1$', '$a_n = 3n − 2$'], tiles: ['fliesen', 'schokolade'] },
  { id: 'rechteck', right: '$a_n = n(n + 1)$', wrong: ['$a_n = 4n − 2$', '$a_n = 2n^2$'], tiles: ['kino', 'ziegel'] },
];

const pattern: Maker = (rand, r) => {
  const f = FIGURED[(r + int(rand, 0, 1)) % FIGURED.length]!;
  const order = shuffle(rand, [f.right, ...f.wrong]);
  const terms = [1, 2, 3].map((i) => patternTerm(f.id, i));
  return {
    question: L(`Das Muster beginnt mit ${terms.join(', ')}, … Welche Formel passt zu allen drei Figuren und zu den folgenden?`, `The pattern starts ${terms.join(', ')}, … Which formula fits all three figures and the ones that follow?`),
    options: order.map(same),
    answer: order.indexOf(f.right),
    solution: L(`Richtig ist ${f.right}: Setze n = 1, 2, 3 ein und erhalte ${terms.join(', ')}. Die Figur zeigt, dass es so weitergeht.`, `The correct one is ${f.right}: inserting n = 1, 2, 3 gives ${terms.join(', ')}. The figure shows that it continues like this.`),
    sketch: { type: 'pattern', id: f.id, n: 3 },
    tiles: f.tiles,
  };
};

const gauss: Maker = (rand) => {
  const a = int(rand, 1, 9);
  const d = int(rand, 1, 5);
  const k = int(rand, 10, 60);
  const last = arithTerm(a, d, k);
  const r = arithSum(a, d, k);
  return {
    question: t((n) => [`Addiere die ersten ${k} Glieder der arithmetischen Folge mit a₁ = ${n(a)} und d = ${n(d)}.`, `Add the first ${k} terms of the arithmetic sequence with a₁ = ${n(a)} and d = ${n(d)}.`]),
    figure: [same(`${a} + ${a + d} + ${a + 2 * d} + … + ${last}`)],
    answer: r,
    solution: t((n) => [`$a_{${k}} = ${last}$, also $s_{${k}} = \\f{${k}·(${a} + ${last})}{2}$ = ${n(r)}.`, `$a_{${k}} = ${last}$, so $s_{${k}} = \\f{${k}·(${a} + ${last})}{2}$ = ${n(r)}.`]),
    sketch: { type: 'stairs', values: [1, 2, 3, 4, 5].map((i) => arithTerm(a, d, i)) },
    tiles: ['bausteine', 'treppe'],
  };
};

const recursive: Maker = (rand) => {
  const a = int(rand, 1, 6);
  const q = pick(rand, [2, 3]);
  const c = pick(rand, [-2, -1, 1, 2, 3, 5]);
  const k = int(rand, 4, 6);
  let x = a;
  const steps: number[] = [a];
  for (let i = 2; i <= k; i++) steps.push((x = q * x + c));
  const sign = c < 0 ? '−' : '+';
  return {
    question: t((n) => [`Die Folge ist rekursiv gegeben. Berechne das Glied mit dem Index ${k}. Start: a₁ = ${n(a)}.`, `The sequence is given recursively. Compute the term with index ${k}. Start: a₁ = ${n(a)}.`]),
    figure: [same(`$a_1 = ${a}$,  $a_n = ${q}·a_{n−1} ${sign} ${Math.abs(c)}$`)],
    answer: x,
    solution: t((n) => [`Schritt für Schritt: ${steps.map((y) => n(y)).join(' → ')}. Also ist das Glied mit Index ${k} gleich ${n(x)}.`, `Step by step: ${steps.map((y) => n(y)).join(' → ')}. So the term with index ${k} is ${n(x)}.`]),
    sketch: { type: 'points', values: steps.slice(0, 3) },
    tiles: ['notizblock', 'rechner'],
  };
};

interface Fact {
  q: Txt;
  /** Erste Antwort ist richtig; die Reihenfolge wird gemischt */
  o: readonly [Txt, Txt, Txt];
  s: Txt;
  tiles: [ImageKey, ImageKey];
  sketch: Sketch;
}

export const BASIC_FACTS: readonly Fact[] = [
  {
    q: L('Was ist der Unterschied zwischen einer Folge und einer Reihe?', 'What is the difference between a sequence and a series?'),
    o: [L('Eine Folge ist die Liste der Glieder, eine Reihe die Folge ihrer Teilsummen', 'A sequence is the list of terms, a series is the sequence of its partial sums'), L('Eine Reihe ist nur eine längere Folge', 'A series is just a longer sequence'), L('Eine Folge wird immer größer, eine Reihe nicht', 'A sequence always grows, a series does not')],
    s: L('Aus den Gliedern a₁, a₂, … entstehen die Teilsummen s₁ = a₁, s₂ = a₁ + a₂, … Die Reihe meint diese Teilsummen.', 'From the terms a₁, a₂, … we get the partial sums s₁ = a₁, s₂ = a₁ + a₂, … The series refers to these partial sums.'),
    tiles: ['perlen', 'buecher'],
    sketch: { type: 'stairs', values: [4, 2, 1, 0.5] },
  },
  {
    q: L('Woran erkennt man eine arithmetische Folge?', 'How do you recognise an arithmetic sequence?'),
    o: [L('Zwei benachbarte Glieder haben immer dieselbe Differenz', 'Neighbouring terms always have the same difference'), L('Zwei benachbarte Glieder haben immer denselben Quotienten', 'Neighbouring terms always have the same ratio'), L('Jedes Glied ist die Summe der beiden davor', 'Every term is the sum of the two before')],
    s: L('Arithmetisch: immer d dazu. Geometrisch: immer mal q. Die Fibonacci-Folge ist keines von beiden.', 'Arithmetic: always add d. Geometric: always multiply by q. The Fibonacci sequence is neither.'),
    tiles: ['treppe', 'teller'],
    sketch: { type: 'points', values: [2, 4, 6, 8] },
  },
  {
    q: L('Aus den ersten fünf Gliedern 1, 2, 4, 8, 16: Was weiß man über das sechste?', 'From the first five terms 1, 2, 4, 8, 16: what do we know about the sixth?'),
    o: [L('Ohne ein Gesetz ist es nicht festgelegt', 'Without a rule it is not determined'), L('Es ist sicher 32', 'It is certainly 32'), L('Es ist sicher 31', 'It is certainly 31')],
    s: L('Beim Zerlegen eines Kreises durch Sehnen heißt es 31. Endlich viele Glieder bestimmen keine Folge.', 'When cutting a circle with chords it is 31. Finitely many terms do not determine a sequence.'),
    tiles: ['sonnenblume', 'karten'],
    sketch: { type: 'points', values: [1, 2, 4, 8, 16] },
  },
  {
    q: L('Eine explizite Vorschrift zeigt man am besten an …', 'An explicit rule is best shown by …'),
    o: [L('a₁₀₀ lässt sich sofort berechnen, ohne die Vorgänger', 'a₁₀₀ can be computed at once, without the predecessors'), L('man braucht immer das vorige Glied', 'you always need the previous term'), L('sie gilt nur für gerade n', 'it only holds for even n')],
    s: L('Explizit: aₙ direkt aus n. Rekursiv: aus dem Vorgänger, plus Startwert.', 'Explicit: aₙ straight from n. Recursive: from the predecessor, plus a starting value.'),
    tiles: ['rechner', 'notizblock'],
    sketch: { type: 'points', values: [1, 4, 9, 16] },
  },
];

export const ADVANCED_FACTS: readonly Fact[] = [
  {
    q: L('Die Glieder einer Folge kommen einem Wert g immer wieder beliebig nahe. Ist g der Grenzwert?', 'The terms of a sequence come arbitrarily close to a value g again and again. Is g the limit?'),
    o: [L('Nicht unbedingt: Ab einem Index müssen alle Glieder nahe bei g liegen', 'Not necessarily: from some index on all terms must be close to g'), L('Ja, immer', 'Yes, always'), L('Nur wenn g = 0 ist', 'Only if g = 0')],
    s: L('Bei (−1)ⁿ · n/(n+1) liegen unendlich viele Glieder nahe 1 und unendlich viele nahe −1: kein Grenzwert.', 'For (−1)ⁿ · n/(n+1) infinitely many terms are near 1 and infinitely many near −1: no limit.'),
    tiles: ['karten', 'notizblock'],
    sketch: { type: 'points', values: [-0.5, 0.67, -0.75, 0.8, -0.83, 0.86], line: 1 },
  },
  {
    q: L('Die Glieder aₖ gehen gegen 0. Konvergiert dann die Reihe a₁ + a₂ + …?', 'The terms aₖ tend to 0. Does the series a₁ + a₂ + … then converge?'),
    o: [L('Nicht unbedingt – die harmonische Reihe wächst ohne Grenze', 'Not necessarily – the harmonic series grows without bound'), L('Ja, immer', 'Yes, always'), L('Nein, nie', 'No, never')],
    s: L('Dass aₖ → 0 geht, ist nötig, reicht aber nicht. 1 + 1/2 + 1/3 + … divergiert.', 'aₖ → 0 is necessary but not sufficient. 1 + 1/2 + 1/3 + … diverges.'),
    tiles: ['buecher', 'karten'],
    sketch: { type: 'stairs', values: [1, 0.5, 0.33, 0.25, 0.2] },
  },
  {
    q: L('Was stimmt über die Zahl 0,999… (unendlich viele Neunen)?', 'What is true about 0.999… (infinitely many nines)?'),
    o: [L('Sie ist genau gleich 1', 'It is exactly equal to 1'), L('Sie ist die größte Zahl unter 1', 'It is the largest number below 1'), L('Sie ist um 0,000…1 kleiner als 1', 'It is smaller than 1 by 0.000…1')],
    s: L('0,999… ist der Grenzwert von 1 − 10⁻ⁿ, also 1. Eine größte Zahl unter 1 gibt es nicht.', '0.999… is the limit of 1 − 10⁻ⁿ, so it is 1. There is no largest number below 1.'),
    tiles: ['rechner', 'bandmass'],
    sketch: { type: 'points', values: [0.9, 0.99, 0.999], line: 1 },
  },
  {
    q: L('Kann eine konvergente Folge ihren Grenzwert erreichen?', 'Can a convergent sequence reach its limit?'),
    o: [L('Ja, zum Beispiel die konstante Folge', 'Yes, for example a constant sequence'), L('Nein, sie darf nur beliebig nahe kommen', 'No, it may only come arbitrarily close'), L('Nur wenn sie geometrisch ist', 'Only if it is geometric')],
    s: L('Die Folge 2, 2, 2, … hat den Grenzwert 2: |aₙ − 2| = 0 < ε für alle ε > 0.', 'The sequence 2, 2, 2, … has the limit 2: |aₙ − 2| = 0 < ε for every ε > 0.'),
    tiles: ['teller', 'sandkorn'],
    sketch: { type: 'points', values: [2, 2, 2, 2], line: 2 },
  },
  {
    q: L('Für welche q hat die unendliche Reihe 1 + q + q² + … einen Wert?', 'For which q does the infinite series 1 + q + q² + … have a value?'),
    o: [L('Für |q| < 1', 'For |q| < 1'), L('Für alle q < 1', 'For all q < 1'), L('Nur für q zwischen 0 und 1', 'Only for q between 0 and 1')],
    s: L('Auch negative q mit |q| < 1 gehen; für q ≤ −1 gehen die Glieder nicht gegen 0.', 'Negative q with |q| < 1 work too; for q ≤ −1 the terms do not tend to 0.'),
    tiles: ['schokolade', 'kuchen'],
    sketch: { type: 'stairs', values: [4, 2, 1, 0.5] },
  },
  {
    q: L('Die Koch-Schneeflocke: Was geschieht mit Umfang und Fläche für immer höhere Stufen?', 'The Koch snowflake: what happens to perimeter and area for ever higher stages?'),
    o: [L('Der Umfang wächst ohne Grenze, die Fläche bleibt beschränkt', 'The perimeter grows without bound, the area stays bounded'), L('Beide wachsen ohne Grenze', 'Both grow without bound'), L('Beide nähern sich festen Werten', 'Both approach fixed values')],
    s: L('Umfang 3·(4/3)ⁿ, Fläche nähert sich 8/5 der Dreiecksfläche.', 'Perimeter 3·(4/3)ⁿ, area approaches 8/5 of the triangle area.'),
    tiles: ['schneeflocke', 'romanesco'],
    sketch: { type: 'koch', n: 2 },
  },
];

function shuffle<T>(rand: Rand, list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const fact =
  (list: readonly Fact[]): Maker =>
  (rand, r) => {
    const f = list[r % list.length]!;
    const order = shuffle(rand, [0, 1, 2]);
    return { question: f.q, options: order.map((i) => f.o[i]!), answer: order.indexOf(0), solution: f.s, tiles: f.tiles, sketch: f.sketch };
  };

/* ---------------- Erhöhtes Niveau ---------------- */

/** Index N: Abstand c/n (Grenzwert 0) oder c/(n + c) (Grenzwert 1), ε in Tausendstel. */
export function indexAnswer(type: 0 | 1, c: number, epsMilli: number): number {
  // c/n < ε  ⇔  n > 1000·c/e
  const first = Math.floor((1000 * c) / epsMilli) + 1;
  return type === 0 ? first : Math.max(1, first - c);
}

const index: Maker = (rand) => {
  const type = pick(rand, [0, 1] as const);
  const c = int(rand, 1, 12);
  const e = pick(rand, [100, 50, 20, 10, 5]);
  const r = indexAnswer(type, c, e);
  const eps = e / 1000;
  const g = type === 0 ? 0 : 1;
  const formula = type === 0 ? `$a_n = \\f{${c}}{n}$` : `$a_n = \\f{n}{n + ${c}}$`;
  const dist = type === 0 ? `\\f{${c}}{n}` : `\\f{${c}}{n + ${c}}`;
  return {
    question: t((n) => [`Ab welchem Index N liegen alle Glieder näher als ε = ${n(eps, 3)} am Grenzwert ${g}? Gib das kleinste N an.`, `From which index N on are all terms closer than ε = ${n(eps, 3)} to the limit ${g}? Give the smallest N.`]),
    figure: [same(formula)],
    answer: r,
    solution: t((n) => [`Abstand: $${dist}$ < ${n(eps, 3)} gilt für n > ${n(type === 0 ? c / eps : c / eps - c, 3)}. Kleinstes ganzes N: ${n(r)}.`, `Distance: $${dist}$ < ${n(eps, 3)} holds for n > ${n(type === 0 ? c / eps : c / eps - c, 3)}. Smallest whole N: ${n(r)}.`]),
    sketch: { type: 'points', values: Array.from({ length: 8 }, (_, i) => (type === 0 ? c / (i + 1) : (i + 1) / (i + 1 + c))), line: g },
    tiles: ['sandkorn', 'bandmass'],
  };
};

const finite: Maker = (rand) => {
  const a = int(rand, 1, 9);
  const q = pick(rand, [2, 3, 0.5, -2]);
  const k = int(rand, 5, 9);
  const r = geomSum(a, q, k);
  const decimals = q === 0.5 ? 4 : 0;
  const shown = [1, 2, 3].map((i) => geomTerm(a, q, i));
  return {
    question: t((n) => [`Berechne die Summe der ersten ${k} Glieder.${decimals ? ' Runde auf vier Nachkommastellen.' : ''}`, `Compute the sum of the first ${k} terms.${decimals ? ' Round to four decimal places.' : ''}`]),
    figure: [t((n) => {
      // Vorzeichen als Rechenzeichen schreiben (2 − 4 + 8 …), nicht „+ −4“
      const sum = shown.map((x, i) => (i ? `${x < 0 ? '−' : '+'} ${n(Math.abs(x), 3)}` : n(x, 3))).join(' ');
      const line = `${sum} ${q < 0 ? '−' : '+'} …  (a₁ = ${n(a)}, q = ${n(q, 2)})`;
      return [line, line];
    })],
    answer: round(r, 4),
    decimals,
    solution: t((n) => [`$s_{${k}} = a·\\f{q^{${k}} − 1}{q − 1}$ mit a = ${n(a)}, q = ${n(q, 2)}: ${n(round(r, 4), 4)}.`, `$s_{${k}} = a·\\f{q^{${k}} − 1}{q − 1}$ with a = ${n(a)}, q = ${n(q, 2)}: ${n(round(r, 4), 4)}.`]),
    sketch: { type: 'stairs', values: shown },
    tiles: ['reisbrett', 'muenzen'],
  };
};

const infinite: Maker = (rand, r) => {
  if (r % 2 === 0) {
    const a = int(rand, 1, 12);
    const q = pick(rand, [
      [1, 2],
      [1, 3],
      [2, 3],
      [1, 4],
      [3, 4],
      [-1, 2],
      [1, 5],
      [-1, 3],
    ] as const);
    const x = (a * q[1]) / (q[1] - q[0]);
    const qt = `\\f{${q[0] < 0 ? '−' : ''}${Math.abs(q[0])}}{${q[1]}}`;
    const exact = Math.abs(x * 1000 - Math.round(x * 1000)) < 1e-9;
    return {
      question: L(`Berechne den Wert der unendlichen geometrischen Reihe.${exact ? '' : ' Runde auf drei Nachkommastellen.'}`, `Compute the value of the infinite geometric series.${exact ? '' : ' Round to three decimal places.'}`),
      figure: [same(`$a = ${a}$,  $q = ${qt}$`)],
      answer: round(x, 3),
      decimals: 3,
      solution: t((n) => [`Wegen |q| < 1 gilt $\\f{a}{1 − q} = \\f{${a}}{1 − ${q[0] < 0 ? `(${qt})` : qt}}$ = ${n(round(x, 3), 3)}.`, `Since |q| < 1 we have $\\f{a}{1 − q} = \\f{${a}}{1 − ${q[0] < 0 ? `(${qt})` : qt}}$ = ${n(round(x, 3), 3)}.`]),
      sketch: { type: 'stairs', values: [1, 2, 3, 4].map((i) => a * (q[0] / q[1]) ** (i - 1)) },
      tiles: ['schokolade', 'kuchen'],
    };
  }
  const h = int(rand, 1, 8);
  const q = pick(rand, [0.5, 0.6, 0.75, 0.8, 0.25, 0.4]);
  const x = bouncePathTotal(h, q);
  return {
    question: t((n) => [`Ein Ball fällt aus ${n(h)} m und springt jedes Mal auf das ${n(q, 2)}-Fache der vorigen Höhe. Welchen Weg legt er insgesamt zurück? (auf zwei Nachkommastellen, ohne Luft)`, `A ball is dropped from ${n(h)} m and each time bounces to ${n(q, 2)} times the previous height. What total distance does it travel? (two decimals, no air)`]),
    answer: round(x, 2),
    decimals: 2,
    unit: 'm',
    figure: [t((n) => [`h = ${n(h)} m,  q = ${n(q, 2)}`, `h = ${n(h)} m,  q = ${n(q, 2)}`])],
    solution: t((n) => [`Hinab h, dann jede Höhe zweimal: $W = h·\\f{1 + q}{1 − q}$ = ${n(round(x, 2), 2)} m.`, `Down by h, then every height twice: $W = h·\\f{1 + q}{1 − q}$ = ${n(round(x, 2), 2)} m.`]),
    sketch: { type: 'bounce' },
    tiles: ['fussball', 'flummi'],
  };
};

export const DECIMAL_TASKS: readonly Decimal[] = [
  { prefix: '', period: '4' },
  { prefix: '', period: '7' },
  { prefix: '', period: '18' },
  { prefix: '', period: '45' },
  { prefix: '', period: '27' },
  { prefix: '', period: '123' },
  { prefix: '1', period: '6' },
  { prefix: '2', period: '3' },
  { prefix: '8', period: '3' },
];

const recurring: Maker = (rand, r) => {
  const d = DECIMAL_TASKS[(r + int(rand, 0, 2)) % DECIMAL_TASKS.length]!;
  const f = decimalFraction(d);
  const name = (lang: Lang) => `0${lang === 'en' ? '.' : ','}${d.prefix}${d.period}${d.period}${d.period}…`;
  const nines = 10 ** d.period.length - 1;
  return {
    question: L(`Schreibe die Dezimalzahl als Bruch, zum Beispiel 2/3. Die Ziffern ${d.period} wiederholen sich unendlich oft.`, `Write the decimal as a fraction, for example 2/3. The digits ${d.period} repeat for ever.`),
    figure: [L(name('de'), name('en'))],
    answer: f.num / f.den,
    decimals: 6,
    solution: L(`Als Reihe: q = 1/${nines + 1}, also ${d.prefix ? `${d.prefix}/${10 ** d.prefix.length} + ` : ''}${d.period}/${nines}${d.prefix ? `·1/${10 ** d.prefix.length}` : ''} = ${f.num}/${f.den}.`, `As a series: q = 1/${nines + 1}, so ${d.prefix ? `${d.prefix}/${10 ** d.prefix.length} + ` : ''}${d.period}/${nines}${d.prefix ? `·1/${10 ** d.prefix.length}` : ''} = ${f.num}/${f.den}.`),
    sketch: { type: 'stairs', values: [4, 2, 1, 0.5] },
    tiles: ['bandmass', 'rechner'],
  };
};

const saving: Maker = (rand) => {
  const R = pick(rand, [500, 600, 800, 1000, 1200, 1500, 2000]);
  const p = pick(rand, [2, 2.5, 3, 4, 5]);
  const k = int(rand, 3, 6);
  const begin = rand() < 0.4;
  const x = cent(savingsFormula(R, p, k, begin));
  return {
    question: t((n) => [`Du sparst jedes Jahr ${n(R)} € am ${begin ? 'Jahresanfang' : 'Jahresende'} zu ${n(p, 1)} % Zinsen. Wie viel Geld hast du nach ${k} Jahren? (Formel ohne Zwischenrunden, auf Cent, ohne Steuern und Gebühren)`, `You save ${n(R)} € every year at the ${begin ? 'start' : 'end'} of the year at ${n(p, 1)} % interest. How much do you have after ${k} years? (formula without intermediate rounding, to the cent, no taxes or fees)`]),
    figure: [t((n) => [`R = ${n(R)} €, p = ${n(p, 1)} %, n = ${k}`, `R = ${n(R)} €, p = ${n(p, 1)} %, n = ${k}`])],
    answer: x,
    decimals: 2,
    unit: '€',
    solution: { de: `q = ${num(1 + p / 100, 'de', 3)}: $K = ${begin ? 'R·q·' : 'R·'}\\f{q^{${k}} − 1}{q − 1}$ = ${money(x, 'de')}.`, en: `q = ${num(1 + p / 100, 'en', 3)}: $K = ${begin ? 'R·q·' : 'R·'}\\f{q^{${k}} − 1}{q − 1}$ = ${money(x, 'en')}.` },
    sketch: { type: 'stairs', values: [1, 2, 3, 4, 5].map((i) => i + 0.04 * i * i) },
    tiles: ['sparschwein', 'muenzglas'],
  };
};

const MAKERS: readonly Maker[] = [arithNth, geomNth, pattern, gauss, recursive, fact(BASIC_FACTS), index, finite, infinite, recurring, saving, fact(ADVANCED_FACTS)];

/** Aufgabe Nr. `n` (1–999); gleiche Nummer, gleiche Aufgabe. */
export function makeTask(n: number): Task {
  const nr = Math.max(1, Math.min(MAX_TASK, Math.round(n) || 1));
  const kind = ((nr - 1) % TASK_COUNT) + 1;
  const r = Math.floor((nr - 1) / TASK_COUNT);
  const rand = seededRandom(nr * 7919 + 17);
  const draft = MAKERS[kind - 1]!(rand, r);
  return { n: nr, kind, level: kind <= BASIC ? 'basic' : 'advanced', figure: null, options: null, sketch: null, decimals: 0, unit: '', ...draft };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

/** Eingabe lesen: Komma oder Punkt, echtes oder getipptes Minus, Bruch a/b, Einheit erlaubt. */
export function parseNumber(input: string): number | null {
  const s = input
    .trim()
    .replace(/−/g, '-')
    .replace(/\s*(€|Euro|EUR|m)\s*$/u, '')
    .replace(/\s/g, '')
    .replace(/,/g, '.');
  const dec = '-?(?:\\d+(?:\\.\\d*)?|\\.\\d+)';
  const m = new RegExp(`^(${dec})(?:/(${dec}))?$`).exec(s);
  if (!m) return null;
  const x = m[2] === undefined ? Number(m[1]) : Number(m[1]) / Number(m[2]);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: Task, input: string): Verdict {
  input = joinThousands(input, task.answer);
  const x = parseNumber(input);
  if (x === null) return 'invalid';
  if (task.options) return Number.isInteger(x) && x >= 1 && x <= task.options.length ? (x - 1 === task.answer ? 'ok' : 'wrong') : 'invalid';
  // Ganze Antworten exakt, sonst halbe Einheit der letzten verlangten Stelle
  const tol = task.decimals === 0 ? 1e-6 : 0.51 * 10 ** -task.decimals;
  return Math.abs(x - task.answer) <= tol ? 'ok' : 'wrong';
}
