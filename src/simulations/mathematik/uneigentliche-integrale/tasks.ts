/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Fragen wechseln mit der Aufgabennummer
 * (reproduzierbar).
 */
import { formatNumber, seededRandom, joinThousands } from '../../../sim-core';
import { L, type Lang, type Txt } from './common';
import { round } from './model';
import type { ImageKey } from './tiles';
import type { Sketch } from './sketch';

export const TASK_COUNT = 12;
export const BASIC = 6;
export const MAX_TASK = 999;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Gegebene Größen in Festbreitenschrift */
  figure: Txt[] | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl */
  answer: number;
  /** Verlangte Nachkommastellen der Zahlantwort */
  decimals: number;
  unit: string;
  solution: Txt;
  tiles: [ImageKey, ImageKey];
  /** Graph oder Körper zur Aufgabe; verrät die Lösung nicht */
  sketch: Sketch | null;
}

type Rand = () => number;
type Draft = Pick<Task, 'question' | 'answer' | 'solution' | 'tiles'> & Partial<Task>;
type Maker = (rand: Rand, round: number) => Draft;

const int = (rand: Rand, a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));
const pick = <T>(rand: Rand, list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;

const num = (x: number, lang: Lang, d = 4) => formatNumber(x, lang, { decimals: d });
/** Text mit Zahlen in beiden Sprachen. */
const t = (f: (n: (x: number, d?: number) => string) => [string, string]): Txt => {
  const de = f((x, d) => num(x, 'de', d))[0];
  const en = f((x, d) => num(x, 'en', d))[1];
  return { de, en };
};
const same = (s: string): Txt => L(s, s);
const round4 = (x: number) => round(x, 4);
const times = (c: number) => (c === 1 ? '' : `${c}·`);
/** Skizze einer Funktion: sichtbarer Bereich, getönte Fläche, Marken. */
const area = (fn: Sketch['fn'], x: [number, number], fill: [number, number], marks: number[], more: Partial<Sketch> = {}): Sketch => ({ fn, x, fill, marks, ...more });
/** x^k ohne überflüssige Einsen. */
const power = (x: number | string, k: number | string): string => (k === 1 ? `${x}` : `${x}^{${k}}`);
/** Bruch c/(k·x^k) ohne überflüssige Einsen. */
const over = (c: number | string, k: number, x: number | string): string => {
  const d = k === 1 ? `${x}` : `${k}·${power(x, k)}`;
  return `\\f{${c}}{${d}}`;
};

const ask = (d: number, lang: 'de' | 'en') => (lang === 'de' ? `(auf ${d === 1 ? 'eine Nachkommastelle' : `${d} Nachkommastellen`})` : `(to ${d === 1 ? 'one decimal place' : `${d} decimal places`})`);

/* ---------------- Grundniveau ---------------- */
/** Allgemeine Skizzen zu den Begriffsfragen. */
const FALLING = { fn: { id: 'pow', c: 1, p: 1.3 }, x: [0, 6], fill: [1, Infinity], marks: [1] } as const satisfies Sketch;
const AT_POLE = { fn: { id: 'pow', c: 1, p: 0.7 }, x: [0, 1.3], fill: [0, 1], marks: [0, 1] } as const satisfies Sketch;
const tail: Maker = (rand) => {
  const c = int(rand, 1, 9);
  const p = pick(rand, [2, 3, 4, 5]);
  const r = round(c / (p - 1), 3);
  return {
    question: L(`Berechne das uneigentliche Integral von 1 bis ∞ der Funktion f ${ask(3, 'de')}.`, `Compute the improper integral of f from 1 to ∞ ${ask(3, 'en')}.`),
    figure: [same(`$f(x) = ${times(c)}x^{−${p}}$`)],
    answer: r,
    decimals: 3,
    sketch: area({ id: 'pow', c, p }, [0, 5], [1, Infinity], [1]),
    solution: t((n) => [
      `Stammfunktion: $−${over(c, p - 1, 'x')}$. Bis b: $${p === 2 ? c : `\\f{${c}}{${p - 1}}`} − ${over(c, p - 1, 'b')}$; für b → ∞ bleibt $${p === 2 ? c : `\\f{${c}}{${p - 1}}`}$ ≈ ${n(r, 3)}.`,
      `Antiderivative: $−${over(c, p - 1, 'x')}$. Up to b: $${p === 2 ? c : `\\f{${c}}{${p - 1}}`} − ${over(c, p - 1, 'b')}$; for b → ∞ only $${p === 2 ? c : `\\f{${c}}{${p - 1}}`}$ ≈ ${n(r, 3)} remains.`,
    ]),
    tiles: ['strasse', 'matroschka'],
  };
};

const pole: Maker = (rand) => {
  const c = int(rand, 1, 8);
  const p = pick(rand, [0.5, 0.25, 0.75, 0.2, 0.6, 0.8]);
  const r = round(c / (1 - p), 2);
  return {
    question: L(`Die Funktion hat bei x = 0 eine Polstelle. Berechne das Integral von 0 bis 1 ${ask(2, 'de')}.`, `The function has a pole at x = 0. Compute the integral from 0 to 1 ${ask(2, 'en')}.`),
    figure: [t((n) => [`$f(x) = ${times(c)}x^{−${n(p, 2)}}$`, `$f(x) = ${times(c)}x^{−${n(p, 2)}}$`])],
    answer: r,
    decimals: 2,
    sketch: area({ id: 'pow', c, p }, [0, 1.3], [0, 1], [0, 1]),
    solution: t((n) => [
      `Stammfunktion: $\\f{${times(c)}x^{${n(1 - p, 2)}}}{${n(1 - p, 2)}}$. Von ε bis 1: $${n(c / (1 - p), 4)}·(1 − ε^{${n(1 - p, 2)}})$; für ε → 0 bleibt ${n(r, 2)}.`,
      `Antiderivative: $\\f{${times(c)}x^{${n(1 - p, 2)}}}{${n(1 - p, 2)}}$. From ε to 1: $${n(c / (1 - p), 4)}·(1 − ε^{${n(1 - p, 2)}})$; for ε → 0 the value is ${n(r, 2)}.`,
    ]),
    tiles: ['stecknadel', 'lupe'],
  };
};

interface Case {
  expr: string;
  conv: boolean;
  why: Txt;
  sketch: Sketch;
}
export const CASES: readonly Case[] = [
  { expr: '$\\i{1}{∞} x^{−1,5} \\t{d}x$', conv: true, why: L('Exponent 1,5 > 1: Der Wert bis b nähert sich 2.', 'Exponent 1.5 > 1: the value up to b approaches 2.'), sketch: area({ id: 'pow', c: 1, p: 1.5 }, [0, 6], [1, Infinity], [1]) },
  { expr: '$\\i{1}{∞} x^{−1} \\t{d}x$', conv: false, why: L('Der Wert bis b ist ln b und wächst ohne Ende.', 'The value up to b is ln b and grows without end.'), sketch: area({ id: 'pow', c: 1, p: 1 }, [0, 6], [1, Infinity], [1]) },
  { expr: '$\\i{1}{∞} x^{−0,5} \\t{d}x$', conv: false, why: L('Der Wert bis b ist $2·\\r{b} − 2$ und wächst ohne Ende.', 'The value up to b is $2·\\r{b} − 2$ and grows without end.'), sketch: area({ id: 'pow', c: 1, p: 0.5 }, [0, 6], [1, Infinity], [1]) },
  { expr: '$\\i{1}{∞} x^{−3} \\t{d}x$', conv: true, why: L('Exponent 3 > 1: Der Wert ist 0,5.', 'Exponent 3 > 1: the value is 0.5.'), sketch: area({ id: 'pow', c: 1, p: 3 }, [0, 6], [1, Infinity], [1]) },
  { expr: '$\\i{0}{1} x^{−0,5} \\t{d}x$', conv: true, why: L('Am Pol zählt p < 1: Der Wert ist 2.', 'At the pole p < 1 counts: the value is 2.'), sketch: area({ id: 'pow', c: 1, p: 0.5 }, [0, 1.3], [0, 1], [0, 1]) },
  { expr: '$\\i{0}{1} x^{−1} \\t{d}x$', conv: false, why: L('Das Integral von ε bis 1 ist −ln ε und wächst ohne Ende.', 'The integral from ε to 1 is −ln ε and grows without end.'), sketch: area({ id: 'pow', c: 1, p: 1 }, [0, 1.3], [0, 1], [0, 1]) },
  { expr: '$\\i{0}{1} x^{−2} \\t{d}x$', conv: false, why: L('Das Integral von ε bis 1 ist $\\f{1}{ε} − 1$ und wächst ohne Ende.', 'The integral from ε to 1 is $\\f{1}{ε} − 1$ and grows without end.'), sketch: area({ id: 'pow', c: 1, p: 2 }, [0, 1.3], [0, 1], [0, 1]) },
  { expr: '$\\i{0}{1} x^{−0,9} \\t{d}x$', conv: true, why: L('Am Pol zählt p < 1: Der Wert ist 10.', 'At the pole p < 1 counts: the value is 10.'), sketch: area({ id: 'pow', c: 1, p: 0.9 }, [0, 1.3], [0, 1], [0, 1]) },
  { expr: '$\\i{0}{∞} e^{−x} \\t{d}x$', conv: true, why: L('Der Wert bis b ist $1 − e^{−b}$ und nähert sich 1.', 'The value up to b is $1 − e^{−b}$ and approaches 1.'), sketch: area({ id: 'exp', c: 1, k: 1 }, [0, 6], [0, Infinity], [0]) },
  { expr: '$\\i{0}{∞} \\f{1}{1 + x^2} \\t{d}x$', conv: true, why: L('Der Wert bis b ist arctan b und nähert sich $\\f{π}{2}$.', 'The value up to b is arctan b and approaches $\\f{π}{2}$.'), sketch: area({ id: 'lor', c: 1 }, [0, 6], [0, Infinity], [0]) },
  { expr: '$\\i{1}{∞} \\f{1}{x + 5} \\t{d}x$', conv: false, why: L('Der Wert bis b ist ln(b + 5) − ln 6 und wächst ohne Ende.', 'The value up to b is ln(b + 5) − ln 6 and grows without end.'), sketch: area({ id: 'shift' }, [0, 8], [1, Infinity], [1]) },
  { expr: '$\\i{0}{∞} x \\t{d}x$', conv: false, why: L('Der Wert bis b ist $\\f{b^2}{2}$ und wächst ohne Ende.', 'The value up to b is $\\f{b^2}{2}$ and grows without end.'), sketch: area({ id: 'line' }, [0, 5], [0, Infinity], [0]) },
];

const decide: Maker = (rand, r) => {
  const k = (r * 5 + int(rand, 0, 1)) % CASES.length;
  const c = CASES[k]!;
  const lang = (s: string, l: Lang) => (l === 'en' ? s.replace(/(\d),(\d)/g, '$1.$2') : s);
  return {
    question: L('Konvergiert das Integral?', 'Does the integral converge?'),
    figure: [L(c.expr, lang(c.expr, 'en'))],
    options: [L('Ja, es konvergiert', 'Yes, it converges'), L('Nein, es divergiert', 'No, it diverges')],
    answer: c.conv ? 0 : 1,
    sketch: c.sketch,
    solution: L(`${c.conv ? 'Es konvergiert.' : 'Es divergiert.'} ${c.why.de}`, `${c.conv ? 'It converges.' : 'It diverges.'} ${c.why.en}`),
    tiles: ['waage', 'notizblock'],
  };
};

const expo: Maker = (rand) => {
  const c = int(rand, 1, 12);
  const k = pick(rand, [0.5, 1, 2, 4, 5, 0.25, 3, 8]);
  const r = round(c / k, 3);
  return {
    question: L(`Berechne das Integral von 0 bis ∞ ${ask(3, 'de')}.`, `Compute the integral from 0 to ∞ ${ask(3, 'en')}.`),
    figure: [t((n) => [`$f(x) = ${times(c)}e^{−${n(k, 2)}·x}$`, `$f(x) = ${times(c)}e^{−${n(k, 2)}·x}$`])],
    answer: r,
    decimals: 3,
    sketch: area({ id: 'exp', c, k }, [0, 5 / k], [0, Infinity], [0]),
    solution: t((n) => [`Bis b: $\\f{${c}}{${n(k, 2)}}·(1 − e^{−${n(k, 2)}·b})$. Der Exponentialterm geht gegen 0, es bleibt ${n(r, 3)}.`, `Up to b: $\\f{${c}}{${n(k, 2)}}·(1 − e^{−${n(k, 2)}·b})$. The exponential term tends to 0, leaving ${n(r, 3)}.`]),
    tiles: ['sanduhr', 'matroschka'],
  };
};

const upto: Maker = (rand) => {
  const c = int(rand, 2, 12);
  const b = pick(rand, [2, 4, 5, 8, 10, 16, 20, 25, 50, 100]);
  const r = round(c * (1 - 1 / b), 3);
  return {
    question: t((n) => [`Wie groß ist das Integral von 1 bis b = ${n(b)} ${ask(3, 'de')}?`, `What is the integral from 1 to b = ${n(b)} ${ask(3, 'en')}?`]),
    figure: [same(`$f(x) = \\f{${c}}{x^2}$`)],
    sketch: area({ id: 'pow', c, p: 2 }, [0, Math.min(b, 10) * 1.25], [1, Math.min(b, 10)], [1, Math.min(b, 10)], b > 10 ? { labels: { 10: `b = ${b}` } } : {}),
    answer: r,
    decimals: 3,
    solution: t((n) => [`Stammfunktion $−\\f{${c}}{x}$, also $${c} − \\f{${c}}{${b}}$ = ${n(r, 3)}. Für b → ∞ käme ${c} heraus.`, `Antiderivative $−\\f{${c}}{x}$, so $${c} − \\f{${c}}{${b}}$ = ${n(r, 3)}. For b → ∞ we would get ${c}.`]),
    tiles: ['gleise', 'laptop'],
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
    q: L('Was bedeutet: Das Integral von 1 bis ∞ über f konvergiert?', 'What does it mean that the integral of f from 1 to ∞ converges?'),
    o: [L('Das Integral von 1 bis b hat für b → ∞ einen endlichen Grenzwert', 'The integral from 1 to b has a finite limit for b → ∞'), L('f(x) geht für x → ∞ gegen 0', 'f(x) tends to 0 for x → ∞'), L('f(x) ist für große x kleiner als 1', 'f(x) is smaller than 1 for large x')],
    s: L('Gemeint ist der Grenzwert der Teilintegrale. Dass f gegen 0 geht, reicht nicht: $\\f{1}{x}$.', 'It is the limit of the partial integrals. Tending to 0 is not enough: $\\f{1}{x}$.'),
    tiles: ['strasse', 'notizblock'],
    sketch: FALLING,
  },
  {
    q: L('Warum ist $\\i{0}{1} x^{−0,5} \\t{d}x$ ein uneigentliches Integral?', 'Why is $\\i{0}{1} x^{−0.5} \\t{d}x$ improper?'),
    o: [L('Die Funktion ist bei 0 unbeschränkt', 'The function is unbounded at 0'), L('Die Grenzen sind keine ganzen Zahlen', 'The limits are not whole numbers'), L('Der Exponent ist eine Kommazahl', 'The exponent is a decimal')],
    s: L('Bei x = 0 wächst die Funktion über alle Grenzen. Man beginnt bei ε und lässt ε → 0 gehen.', 'At x = 0 the function grows without bound. One starts at ε and lets ε → 0.'),
    tiles: ['stecknadel', 'sendemast'],
    sketch: AT_POLE,
  },
  {
    q: L('Die Werte bis b = 10, 100 und 1000 unterscheiden sich nur wenig. Was folgt daraus?', 'The values up to b = 10, 100 and 1000 differ only slightly. What follows?'),
    o: [L('Noch nichts – man braucht die Stammfunktion oder eine Abschätzung', 'Nothing yet – you need the antiderivative or an estimate'), L('Das Integral konvergiert', 'The integral converges'), L('Das Integral divergiert', 'The integral diverges')],
    s: L('ln b ist bei 10, 100, 1000 auch nur 2,3, 4,6, 6,9 – und wächst trotzdem ohne Ende.', 'ln b at 10, 100, 1000 is only 2.3, 4.6, 6.9 – and still grows without end.'),
    tiles: ['schnecke', 'laptop'],
    sketch: { ...FALLING, fn: { id: 'pow', c: 1, p: 1 } },
  },
  {
    q: L('Welche Fläche ist endlich, obwohl sie unendlich hoch ist?', 'Which area is finite although it is infinitely high?'),
    o: [L('Unter $\\f{1}{\\r{x}}$ von 0 bis 1', 'Under $\\f{1}{\\r{x}}$ from 0 to 1'), L('Unter $\\f{1}{x}$ von 0 bis 1', 'Under $\\f{1}{x}$ from 0 to 1'), L('Unter $\\f{1}{x^2}$ von 0 bis 1', 'Under $\\f{1}{x^2}$ from 0 to 1')],
    s: L('$2·\\r{x}$ geht für x → 0 gegen 0, das Integral ist 2. Bei $\\f{1}{x}$ und $\\f{1}{x^2}$ wächst es ohne Ende.', '$2·\\r{x}$ tends to 0 for x → 0, the integral is 2. For $\\f{1}{x}$ and $\\f{1}{x^2}$ it grows without end.'),
    tiles: ['sendemast', 'lupe'],
    sketch: AT_POLE,
  },
  {
    q: L('Wie schreibt man $\\i{1}{∞} f(x) \\t{d}x$ richtig als Grenzwert?', 'How do you write $\\i{1}{∞} f(x) \\t{d}x$ correctly as a limit?'),
    o: [L('lim für b → ∞ von $\\i{1}{b} f(x) \\t{d}x$', 'the limit for b → ∞ of $\\i{1}{b} f(x) \\t{d}x$'), L('$\\i{1}{1 000 000} f(x) \\t{d}x$', '$\\i{1}{1,000,000} f(x) \\t{d}x$'), L('F(∞) einsetzen wie eine Zahl', 'inserting F(∞) like a number')],
    s: L('∞ ist keine Zahl. Man rechnet mit b und nimmt erst danach den Grenzwert.', '∞ is not a number. You compute with b and take the limit afterwards.'),
    tiles: ['gleise', 'notizblock'],
    sketch: { ...FALLING, marks: [1] },
  },
  {
    q: L('Wie verhält sich $\\i{1}{b} \\f{1}{x} \\t{d}x$, wenn man b verzehnfacht?', 'How does $\\i{1}{b} \\f{1}{x} \\t{d}x$ change when b is multiplied by ten?'),
    o: [L('Es wächst um ln 10 ≈ 2,3', 'It grows by ln 10 ≈ 2.3'), L('Es verzehnfacht sich', 'It becomes ten times as large'), L('Es bleibt fast gleich', 'It stays almost the same')],
    s: L('ln(10·b) = ln b + ln 10. Jeder Zehnerschritt bringt denselben Zuwachs, deshalb wächst es ohne Ende.', 'ln(10·b) = ln b + ln 10. Every factor of ten adds the same, so it grows without end.'),
    tiles: ['buecher', 'matroschka'],
    sketch: { ...FALLING, fn: { id: 'pow', c: 1, p: 1 } },
  },
];

export const ADVANCED_FACTS: readonly Fact[] = [
  {
    q: L('Jemand rechnet: $\\i{−1}{1} \\f{1}{x^2} \\t{d}x = [−\\f{1}{x}] = −2$. Was stimmt?', 'Someone computes: $\\i{−1}{1} \\f{1}{x^2} \\t{d}x = [−\\f{1}{x}] = −2$. What is true?'),
    o: [L('Falsch: Bei x = 0 liegt ein Pol, jedes Stück divergiert', 'Wrong: there is a pole at x = 0 and each part diverges'), L('Richtig, denn die Stammfunktion stimmt', 'Right, because the antiderivative is correct'), L('Falsch, richtig ist +2', 'Wrong, the correct value is +2')],
    s: L('Der Integrand ist positiv, also kann nichts Negatives herauskommen. Das Integral muss bei 0 geteilt werden.', 'The integrand is positive, so no negative value can arise. The integral has to be split at 0.'),
    tiles: ['stecknadel', 'waage'],
    sketch: { fn: { id: 'pow', c: 1, p: 2 }, x: [-1.3, 1.3], fill: [-1, 1], marks: [-1, 1] },
  },
  {
    q: L('Jemand rechnet: $\\i{−a}{a} x \\t{d}x = 0$, also ist $\\i{−∞}{∞} x \\t{d}x = 0$. Was stimmt?', 'Someone argues: $\\i{−a}{a} x \\t{d}x = 0$, so $\\i{−∞}{∞} x \\t{d}x = 0$. What is true?'),
    o: [L('Falsch: Beide Hälften divergieren einzeln, das Integral existiert nicht', 'Wrong: both halves diverge, the integral does not exist'), L('Richtig, denn die Flächen heben sich auf', 'Right, the areas cancel'), L('Falsch: Das Integral ist ∞', 'Wrong: the integral is ∞')],
    s: L('Mit den Grenzen −a und 2a käme ein anderer Wert heraus. Beide Grenzen müssen unabhängig gegen ∞ gehen.', 'With limits −a and 2a another value would come out. Both limits must go to ∞ independently.'),
    tiles: ['wippe', 'waage'],
    sketch: { fn: { id: 'line' }, x: [-5, 5], fill: [-Infinity, Infinity], marks: [] },
  },
  {
    q: L('Gabriels Horn hat das Volumen π. Was folgt für die Mantelfläche?', 'Gabriel’s horn has volume π. What follows for the lateral surface?'),
    o: [L('Nichts Endliches: Sie wächst über alle Grenzen', 'Nothing finite: it grows without bound'), L('Sie ist auch endlich', 'It is also finite'), L('Sie ist genau 2π', 'It is exactly 2π')],
    s: L('Die Mantelfläche ist größer als 2π·ln b und damit unbeschränkt.', 'The surface exceeds 2π·ln b and is therefore unbounded.'),
    tiles: ['waldhorn', 'farbeimer'],
    sketch: { fn: { id: 'pow', c: 1, p: 1 }, x: [1, 6], fill: [1, Infinity], marks: [1], body: true },
  },
  {
    q: L('Für welche p konvergiert $\\i{1}{∞} x^{−p} \\t{d}x$, für welche $\\i{0}{1} x^{−p} \\t{d}x$?', 'For which p does $\\i{1}{∞} x^{−p} \\t{d}x$ converge, and for which $\\i{0}{1} x^{−p} \\t{d}x$?'),
    o: [L('Im Unendlichen p > 1, am Pol p < 1', 'At infinity p > 1, at the pole p < 1'), L('Beide Male p > 1', 'p > 1 both times'), L('Im Unendlichen p < 1, am Pol p > 1', 'At infinity p < 1, at the pole p > 1')],
    s: L('Bei p = 1 divergieren beide.', 'For p = 1 both diverge.'),
    tiles: ['lupe', 'strasse'],
    sketch: FALLING,
  },
  {
    q: L('f(x) ≥ 0 und $f(x) ≤ \\f{1}{x^2}$ für x ≥ 1. Was weiß man über $\\i{1}{∞} f(x) \\t{d}x$?', 'f(x) ≥ 0 and $f(x) ≤ \\f{1}{x^2}$ for x ≥ 1. What do we know about $\\i{1}{∞} f(x) \\t{d}x$?'),
    o: [L('Es konvergiert, sein Wert ist höchstens 1', 'It converges, its value is at most 1'), L('Es konvergiert gegen genau 1', 'It converges to exactly 1'), L('Man kann nichts sagen', 'Nothing can be said')],
    s: L('Vergleichskriterium: Die Teilintegrale wachsen und bleiben unter 1.', 'Comparison test: the partial integrals increase and stay below 1.'),
    tiles: ['waage', 'matroschka'],
    sketch: { fn: { id: 'under' }, x: [0, 5], fill: [1, Infinity], marks: [1] },
  },
  {
    q: L('Ein Zahlenprogramm liefert bis b = 10⁶ den Wert 13,8 für $\\i{1}{b} \\f{1}{x} \\t{d}x$. Was stimmt?', 'A program gives 13.8 up to b = 10⁶ for $\\i{1}{b} \\f{1}{x} \\t{d}x$. What is true?'),
    o: [L('13,8 ist nur ein Teilwert – das Integral bis ∞ divergiert', '13.8 is only a partial value – the integral up to ∞ diverges'), L('Das Integral bis ∞ ist etwa 13,8', 'The integral up to ∞ is about 13.8'), L('Bis ∞ kommt höchstens 20 heraus', 'Up to ∞ it is at most 20')],
    s: L('Zahlen für ein festes b beweisen nie einen Grenzwert. Für $\\f{1}{x}$ ist der Teilwert ln b.', 'Numbers for a fixed b never prove a limit. For $\\f{1}{x}$ the partial value is ln b.'),
    tiles: ['laptop', 'schnecke'],
    sketch: { ...FALLING, fn: { id: 'pow', c: 1, p: 1 } },
  },
];

function choice(facts: Fact, rand: Rand): { options: Txt[]; answer: number } {
  const order = [0, 1, 2];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return { options: order.map((i) => facts.o[i]!), answer: order.indexOf(0) };
}

const fact =
  (list: readonly Fact[]): Maker =>
  (rand, r) => {
    const f = list[r % list.length]!;
    const c = choice(f, rand);
    return { question: f.q, ...c, solution: f.s, tiles: f.tiles, sketch: f.sketch };
  };

/* ---------------- Erhöhtes Niveau ---------------- */
const shifted: Maker = (rand) => {
  const c = int(rand, 1, 12);
  const a = pick(rand, [2, 3, 4, 5, 10]);
  const p = pick(rand, [2, 3, 4]);
  const r = round4(c / ((p - 1) * a ** (p - 1)));
  return {
    question: t((n) => [`Berechne das Integral von a = ${n(a)} bis ∞ ${ask(4, 'de')}.`, `Compute the integral from a = ${n(a)} to ∞ ${ask(4, 'en')}.`]),
    figure: [same(`$f(x) = ${times(c)}x^{−${p}}$`)],
    answer: r,
    decimals: 4,
    sketch: area({ id: 'pow', c, p }, [0, a * 2.2], [a, Infinity], [a]),
    solution: t((n) => [`Bis b: $${over(c, p - 1, 'a')} − ${over(c, p - 1, 'b')}$; für b → ∞ bleibt $${over(c, p - 1, a)}$ ≈ ${n(r, 4)}.`, `Up to b: $${over(c, p - 1, 'a')} − ${over(c, p - 1, 'b')}$; for b → ∞ remains $${over(c, p - 1, a)}$ ≈ ${n(r, 4)}.`]),
    tiles: ['strasse', 'satellit'],
  };
};

const twoSides: Maker = (rand, rnd) => {
  const c = int(rand, 1, 9);
  if (rnd % 2 === 0) {
    const r = round(c * Math.PI, 2);
    return {
      question: L(`Berechne das Integral über die ganze x-Achse ${ask(2, 'de')}.`, `Compute the integral over the whole x-axis ${ask(2, 'en')}.`),
      figure: [same(`$f(x) = \\f{${c}}{1 + x^2}$`)],
      sketch: area({ id: 'lor', c }, [-5, 5], [-Infinity, Infinity], [0]),
      answer: r,
      decimals: 2,
      solution: t((n) => [`Jede Hälfte: ${c}·arctan b → $\\f{${c}·π}{2}$. Beide Hälften konvergieren, zusammen ${c}·π ≈ ${n(r, 2)}.`, `Each half: ${c}·arctan b → $\\f{${c}·π}{2}$. Both halves converge, together ${c}·π ≈ ${n(r, 2)}.`]),
      tiles: ['glocke', 'waage'],
    };
  }
  const m = pick(rand, [2, 3, 4, 5, 10]);
  const r = round(2 * c * m, 2);
  return {
    question: L(`Berechne das Integral über die ganze x-Achse ${ask(2, 'de')}.`, `Compute the integral over the whole x-axis ${ask(2, 'en')}.`),
    figure: [same(`$f(x) = ${times(c)}e^{−|x|/${m}}$`)],
    sketch: area({ id: 'eabs', c, m }, [-4 * m, 4 * m], [-Infinity, Infinity], [0]),
    answer: r,
    decimals: 2,
    solution: t((n) => [`Jede Hälfte ist ${c}·${m} = ${n(c * m)}. Zusammen ${n(r, 2)}.`, `Each half is ${c}·${m} = ${n(c * m)}. Together ${n(r, 2)}.`]),
    tiles: ['glocke', 'wippe'],
  };
};

const volume: Maker = (rand) => {
  const c = int(rand, 1, 4);
  const q = pick(rand, [1, 2, 3]);
  const a = pick(rand, [1, 2]);
  const r = round((Math.PI * c * c) / ((2 * q - 1) * a ** (2 * q - 1)), 3);
  return {
    question: t((n) => [`Der Graph von f dreht sich für x ≥ ${n(a)} um die x-Achse. Wie groß ist das Volumen ${ask(3, 'de')}?`, `The graph of f rotates about the x-axis for x ≥ ${n(a)}. How large is the volume ${ask(3, 'en')}?`]),
    figure: [same(`$f(x) = ${times(c)}x^{−${q}}$`)],
    sketch: { ...area({ id: 'pow', c, p: q }, [a, a + 5], [a, Infinity], [a]), body: true },
    answer: r,
    decimals: 3,
    solution: t((n) => [`$V = π\\i{${a}}{∞} f(x)^2 \\t{d}x = π\\i{${a}}{∞} ${times(c * c)}x^{−${2 * q}} \\t{d}x$ $= ${over(`${c * c === 1 ? '' : `${c * c}·`}π`, 2 * q - 1, a)}$ ≈ ${n(r, 3)}.`, `$V = π\\i{${a}}{∞} f(x)^2 \\t{d}x = π\\i{${a}}{∞} ${times(c * c)}x^{−${2 * q}} \\t{d}x$ $= ${over(`${c * c === 1 ? '' : `${c * c}·`}π`, 2 * q - 1, a)}$ ≈ ${n(r, 3)}.`]),
    tiles: ['trompete', 'waldhorn'],
  };
};

const waiting: Maker = (rand) => {
  const tau = pick(rand, [2, 4, 5, 8, 10, 20]);
  const T = int(rand, 1, 30);
  const r = round(100 * (1 - Math.exp(-T / tau)), 1);
  return {
    question: t((n) => [`Die Wartezeit hat die Dichte $f(t) = \\f{1}{τ} e^{−t/τ}$ mit τ = ${n(tau)} s. Wie wahrscheinlich ist eine Wartezeit von höchstens ${n(T)} s, in Prozent ${ask(1, 'de')}?`, `The waiting time has the density $f(t) = \\f{1}{τ} e^{−t/τ}$ with τ = ${n(tau)} s. How likely is a wait of at most ${n(T)} s, in percent ${ask(1, 'en')}?`]),
    figure: [same(`τ = ${tau} s,  t ≤ ${T} s`)],
    answer: r,
    decimals: 1,
    unit: '%',
    sketch: area({ id: 'exp', c: 1 / tau, k: 1 / tau }, [0, Math.max(5 * tau, T * 1.2)], [0, T], [0, T], { axis: 't' }),
    solution: t((n) => [`$P = \\i{0}{${T}} f(t) \\t{d}t = 1 − e^{−${T}/${tau}}$ ≈ ${n(r, 1)} %.`, `$P = \\i{0}{${T}} f(t) \\t{d}t = 1 − e^{−${T}/${tau}}$ ≈ ${n(r, 1)} %.`]),
    tiles: ['telefon', 'stoppuhr'],
  };
};

/** Körper mit gerundeten Werten für die Aufgaben zur Fluchtenergie. */
const PLANETS = [
  { de: 'Erde', en: 'Earth', gm: 3.986, e: 14, r: 6371, tile: 'erde' },
  { de: 'Mond', en: 'Moon', gm: 4.905, e: 12, r: 1737, tile: 'mond' },
  { de: 'Mars', en: 'Mars', gm: 4.283, e: 13, r: 3390, tile: 'mars' },
] as const;

const escape: Maker = (rand, rnd) => {
  if (rnd % 2 === 0) {
    const c0 = pick(rand, [5, 8, 10, 12, 20, 25]);
    const half = pick(rand, [2, 3, 4, 6, 8]);
    const r = round((c0 * half) / Math.LN2, 1);
    return {
      question: t((n) => [`Ein Wirkstoff hat $c(t) = c_{0}·e^{−k·t}$ mit c₀ = ${n(c0)} mg/L und der Halbwertszeit ${n(half)} h (Rechenbeispiel). Wie groß ist die ganze Fläche unter der Kurve ${ask(1, 'de')}?`, `A drug follows $c(t) = c_{0}·e^{−k·t}$ with c₀ = ${n(c0)} mg/L and half-life ${n(half)} h (example). How large is the whole area under the curve ${ask(1, 'en')}?`]),
      figure: [t((n) => [`c₀ = ${n(c0)} mg/L, T½ = ${n(half)} h`, `c₀ = ${n(c0)} mg/L, T½ = ${n(half)} h`])],
      answer: r,
      decimals: 1,
      unit: 'mg·h/L',
      sketch: area({ id: 'exp', c: c0, k: Math.LN2 / half }, [0, 5 * half], [0, Infinity], [0], { axis: 't' }),
      solution: t((n) => [`$k = \\f{ln 2}{T_{½}}$, Fläche $= \\f{c_{0}}{k} = \\f{c_{0}·T_{½}}{ln 2} = \\f{${n(c0)}·${n(half)}}{0,6931}$ ≈ ${n(r, 1)} mg·h/L.`, `$k = \\f{ln 2}{T_{½}}$, area $= \\f{c_{0}}{k} = \\f{c_{0}·T_{½}}{ln 2} = \\f{${n(c0)}·${n(half)}}{0.6931}$ ≈ ${n(r, 1)} mg·h/L.`]),
      tiles: ['tablette', 'blutprobe'],
    };
  }
  const p = pick(rand, PLANETS);
  const m = int(rand, 1, 40) * 50;
  const gm = p.gm * 10 ** p.e;
  const r = round((gm * m) / (p.r * 1000) / 1e6, 0);
  return {
    question: t((n) => [`${p.de}: Welche Arbeit ist nötig, um eine Sonde von ${n(m)} kg von der Oberfläche bis unendlich weit weg zu heben (ohne Luft), in MJ auf ganze Zahlen?`, `${p.en}: how much work is needed to lift a probe of ${n(m)} kg from the surface to infinitely far away (no air), in MJ as a whole number?`]),
    figure: [t((n) => [`$G·M = ${n(p.gm, 3)}·10^{${p.e}}$ m³/s²`, `$G·M = ${n(p.gm, 3)}·10^{${p.e}}$ m³/s²`]), t((n) => [`R = ${n(p.r)} km, m = ${n(m)} kg`, `R = ${n(p.r)} km, m = ${n(m)} kg`])],
    answer: r,
    decimals: 0,
    unit: 'MJ',
    sketch: area({ id: 'pow', c: 1, p: 2 }, [0, 6], [1, Infinity], [1], { axis: 'r', labels: { 1: 'R' } }),
    solution: t((n) => [`$W = \\i{R}{∞} \\f{G·M·m}{r^2} \\t{d}r = \\f{G·M·m}{R}$ ≈ ${n(r, 0)} MJ.`, `$W = \\i{R}{∞} \\f{G·M·m}{r^2} \\t{d}r = \\f{G·M·m}{R}$ ≈ ${n(r, 0)} MJ.`]),
    tiles: [p.tile, 'rakete'],
  };
};

const MAKERS: readonly Maker[] = [tail, pole, decide, expo, upto, fact(BASIC_FACTS), shifted, twoSides, volume, waiting, escape, fact(ADVANCED_FACTS)];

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
    .replace(/\s*(mg·h\/L|mg\*h\/L|MJ|%)\s*$/u, '')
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
  // Halbe Einheit der letzten verlangten Stelle (mit etwas Spielraum)
  return Math.abs(x - task.answer) <= 0.51 * 10 ** -task.decimals ? 'ok' : 'wrong';
}
