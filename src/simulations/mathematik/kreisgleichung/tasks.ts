/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Fragen wechseln mit der Aufgabennummer
 * (reproduzierbar). Die Antwort wird immer aus den Daten der Aufgabe berechnet.
 */
import { formatNumber, seededRandom } from '../../../sim-core';
import { L, type Lang, type Txt } from './common';
import { arch, gcd, lineCircle, pointPosition, round, twoCircles, type Circle, type TwoKind } from './model';
import type { ImageKey } from './tiles';
import type { SketchId } from './sketch';

export const TASK_COUNT = 12;
export const BASIC = 6;
export const MAX_TASK = 999;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Gegebene Größen (Formelsatz) */
  figure: Txt[] | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl */
  answer: number;
  /** Verlangte Nachkommastellen der Zahlantwort */
  decimals: number;
  unit: string;
  solution: Txt;
  tiles: [ImageKey, ImageKey];
  /** Schemazeichnung; verrät die Lösung nicht */
  sketch: SketchId;
  /** Daten der Aufgabe, für Prüfungen */
  data: Record<string, number>;
}

type Rand = () => number;
type Draft = Pick<Task, 'question' | 'answer' | 'solution' | 'tiles' | 'sketch'> & Partial<Task>;
type Maker = (rand: Rand, round: number) => Draft;

const int = (rand: Rand, a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));
const pick = <T>(rand: Rand, list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;
/** Ganze Zahl in [−n, n] ohne 0. */
const nonzero = (rand: Rand, n: number): number => (rand() < 0.5 ? -1 : 1) * int(rand, 1, n);

const num = (x: number, lang: Lang, d = 4) => formatNumber(x, lang, { decimals: d });
/** Text mit Zahlen in beiden Sprachen. */
const t = (f: (n: (x: number, d?: number) => string) => [string, string]): Txt => ({
  de: f((x, d) => num(x, 'de', d))[0],
  en: f((x, d) => num(x, 'en', d))[1],
});
const same = (s: string): Txt => L(s, s);

/** „(x − 3)^2“ bzw. „x^2“ */
const sq = (n: (x: number) => string, name: string, c: number): string => (c === 0 ? `${name}^2` : `(${name} ${c > 0 ? '−' : '+'} ${n(Math.abs(c))})^2`);
const eq = (n: (x: number) => string, c: Circle, q = c.r * c.r): string => `${sq(n, 'x', c.a)} + ${sq(n, 'y', c.b)} = ${n(round(q, 4))}`;
const paren = (n: (x: number) => string, x: number) => (x < 0 ? `(${n(x)})` : n(x));
const signed = (n: (x: number) => string, x: number, name: string): string => (x === 0 ? '' : ` ${x < 0 ? '−' : '+'} ${Math.abs(x) === 1 && name ? '' : n(Math.abs(x))}${name}`);
const general = (n: (x: number) => string, D: number, E: number, F: number): string => `x^2 + y^2${signed(n, D, 'x')}${signed(n, E, 'y')}${signed(n, F, '')} = 0`;
/** „y = m·x + n“ */
const straight = (n: (x: number) => string, m: number, c: number): string => (m === 0 ? `y = ${n(c)}` : `y = ${m < 0 ? '−' : ''}${Math.abs(m) === 1 ? '' : n(Math.abs(m))}x${signed(n, c, '')}`);
const ask = (d: number, lang: Lang) => (lang === 'de' ? `(auf ${d === 1 ? 'eine Nachkommastelle' : `${d} Nachkommastellen`})` : `(to ${d === 1 ? 'one decimal place' : `${d} decimal places`})`);

/** Gesuchte Wurzel: ganz, wenn möglich, sonst auf zwei Stellen. */
const rootAsk = (q: number): { answer: number; decimals: number } => {
  const s = Math.sqrt(q);
  return Math.abs(s - Math.round(s)) < 1e-9 ? { answer: Math.round(s), decimals: 0 } : { answer: round(s, 2), decimals: 2 };
};

/* ---------------- Grundniveau ---------------- */
const centre: Maker = (rand) => {
  const c = { a: nonzero(rand, 7), b: nonzero(rand, 7), r: int(rand, 2, 9) };
  const ofX = rand() < 0.5;
  const value = ofX ? c.a : c.b;
  const v = ofX ? 'x' : 'y';
  return {
    question: L(`Welche ${v}-Koordinate hat der Mittelpunkt des Kreises?`, `What is the ${v} coordinate of the centre of the circle?`),
    figure: [t((n) => [`$${eq(n, c)}$`, `$${eq(n, c)}$`])],
    answer: value,
    decimals: 0,
    sketch: 'centre',
    data: { a: c.a, b: c.b, r: c.r, x: ofX ? 1 : 0 },
    solution: t((n) => [
      `In $${sq(n, v, value)}$ steht das Vorzeichen umgekehrt: Die ${v}-Koordinate ist ${n(value)}. Der Mittelpunkt ist M(${n(c.a)} | ${n(c.b)}).`,
      `In $${sq(n, v, value)}$ the sign is reversed: the ${v} coordinate is ${n(value)}. The centre is M(${n(c.a)} | ${n(c.b)}).`,
    ]),
    tiles: ['zirkel', 'uhr'],
  };
};

const radius: Maker = (rand) => {
  const c = { a: nonzero(rand, 6), b: nonzero(rand, 6), r: 1 };
  const q = pick(rand, [4, 9, 16, 25, 36, 49, 64, 81, 121, 10, 20, 29, 45, 50, 72]);
  const r = rootAsk(q);
  const exactly = r.decimals === 0;
  return {
    question: exactly ? L('Wie groß ist der Radius des Kreises?', 'What is the radius of the circle?') : L(`Wie groß ist der Radius ${ask(2, 'de')}?`, `What is the radius ${ask(2, 'en')}?`),
    figure: [t((n) => [`$${eq(n, c, q)}$`, `$${eq(n, c, q)}$`])],
    answer: r.answer,
    decimals: r.decimals,
    sketch: 'radius',
    data: { a: c.a, b: c.b, q },
    solution: t((n) => [
      `Rechts steht $r^2$ = ${n(q)}, also $r = \\r{${n(q)}}$ ${exactly ? '=' : '≈'} ${n(r.answer, 2)}. Nicht ${n(q)}!`,
      `The right side is $r^2$ = ${n(q)}, so $r = \\r{${n(q)}}$ ${exactly ? '=' : '≈'} ${n(r.answer, 2)}. Not ${n(q)}!`,
    ]),
    tiles: ['rad', 'pizza'],
  };
};

const PLACE: readonly Txt[] = [L('Innerhalb des Kreises', 'Inside the circle'), L('Auf dem Kreis', 'On the circle'), L('Außerhalb des Kreises', 'Outside the circle')];
const position: Maker = (rand, turn) => {
  const want = (turn + int(rand, 0, 2)) % 3;
  const r = pick(rand, [5, 10, 13]);
  const c = { a: int(rand, -4, 4), b: int(rand, -4, 4), r };
  const onTable: Record<number, [number, number]> = { 5: [3, 4], 10: [6, 8], 13: [5, 12] };
  const base = onTable[r]!;
  const sx = rand() < 0.5 ? -1 : 1;
  const sy = rand() < 0.5 ? -1 : 1;
  const off = want === 0 ? -int(rand, 1, 2) : want === 2 ? int(rand, 1, 2) : 0;
  const swap = rand() < 0.5;
  const dx = sx * (swap ? base[1] : base[0]) + off * sx;
  const dy = sy * (swap ? base[0] : base[1]);
  const px = c.a + dx;
  const py = c.b + dy;
  const info = pointPosition(c, px, py);
  const answer = info.pos === 'in' ? 0 : info.pos === 'on' ? 1 : 2;
  return {
    question: L('Wo liegt der Punkt P?', 'Where does the point P lie?'),
    figure: [t((n) => [`$${eq(n, c)}$`, `$${eq(n, c)}$`]), t((n) => [`P(${n(px)} | ${n(py)})`, `P(${n(px)} | ${n(py)})`])],
    options: [...PLACE],
    answer,
    sketch: 'point',
    data: { a: c.a, b: c.b, r, px, py },
    solution: t((n) => {
      const rel = answer === 0 ? '<' : answer === 1 ? '=' : '>';
      const s = `$${paren(n, dx)}^2 + ${paren(n, dy)}^2 = ${n(info.value)} ${rel} ${n(r * r)}$`;
      return [`Einsetzen: ${s}. ${PLACE[answer]!.de}.`, `Substituting: ${s}. ${PLACE[answer]!.en}.`];
    }),
    tiles: ['dartscheibe', 'teller'],
  };
};

const equationChoice: Maker = (rand) => {
  const c = { a: nonzero(rand, 6), b: nonzero(rand, 6), r: int(rand, 2, 8) };
  const variants: { eqs: (n: (x: number) => string) => string; ok: boolean }[] = [
    { eqs: (n) => eq(n, c), ok: true },
    { eqs: (n) => eq(n, { ...c, a: -c.a, b: -c.b }), ok: false },
    { eqs: (n) => eq(n, c, c.r), ok: false },
  ];
  const order = pick(rand, [[0, 1, 2], [1, 0, 2], [2, 1, 0], [1, 2, 0], [2, 0, 1], [0, 2, 1]] as const);
  return {
    question: t((n) => [`Welche Gleichung hat der Kreis um M(${n(c.a)} | ${n(c.b)}) mit r = ${n(c.r)}?`, `Which equation has the circle about M(${n(c.a)} | ${n(c.b)}) with r = ${n(c.r)}?`]),
    options: order.map((i) => t((n) => [`$${variants[i]!.eqs(n)}$`, `$${variants[i]!.eqs(n)}$`])),
    answer: order.findIndex((i) => variants[i]!.ok),
    sketch: 'centre',
    data: { a: c.a, b: c.b, r: c.r },
    solution: t((n) => [
      `$${eq(n, c)}$. Die Mittelpunktskoordinaten stehen mit umgekehrtem Vorzeichen, rechts steht $r^2$ = ${n(c.r * c.r)}.`,
      `$${eq(n, c)}$. The centre coordinates appear with reversed sign; the right side is $r^2$ = ${n(c.r * c.r)}.`,
    ]),
    tiles: ['dartscheibe', 'reifen'],
  };
};

const upperY: Maker = (rand) => {
  const [r, triple] = pick(rand, [
    [5, [3, 4]],
    [10, [6, 8]],
    [13, [5, 12]],
    [15, [9, 12]],
  ] as const);
  const [u, w] = rand() < 0.5 ? triple : [triple[1], triple[0]];
  const c = { a: int(rand, -4, 4), b: int(rand, -4, 4), r };
  const x = c.a + (rand() < 0.5 ? -u : u);
  const upper = rand() < 0.5;
  const y = c.b + (upper ? w : -w);
  return {
    question: t((n) => [
      `Der Punkt P(${n(x)} | y) liegt auf dem ${upper ? 'oberen' : 'unteren'} Halbkreis. Bestimme y.`,
      `The point P(${n(x)} | y) lies on the ${upper ? 'upper' : 'lower'} semicircle. Find y.`,
    ]),
    figure: [t((n) => [`$${eq(n, c)}$`, `$${eq(n, c)}$`])],
    answer: y,
    decimals: 0,
    sketch: 'half',
    data: { a: c.a, b: c.b, r, x, upper: upper ? 1 : 0 },
    solution: t((n) => [
      `$${paren(n, x - c.a)}^2 + (y ${c.b >= 0 ? '−' : '+'} ${n(Math.abs(c.b))})^2 = ${n(r * r)}$, also $y ${c.b >= 0 ? '−' : '+'} ${n(Math.abs(c.b))}$ = ±${n(w)}. ${upper ? 'Oben' : 'Unten'} ist y = ${n(y)}.`,
      `$${paren(n, x - c.a)}^2 + (y ${c.b >= 0 ? '−' : '+'} ${n(Math.abs(c.b))})^2 = ${n(r * r)}$, so $y ${c.b >= 0 ? '−' : '+'} ${n(Math.abs(c.b))}$ = ±${n(w)}. On the ${upper ? 'upper' : 'lower'} half y = ${n(y)}.`,
    ]),
    tiles: ['brunnen', 'tunnel'],
  };
};

interface Fact {
  q: Txt;
  /** Erste Antwort ist richtig; die Reihenfolge wird gemischt */
  o: readonly [Txt, Txt, Txt];
  s: Txt;
  tiles: [ImageKey, ImageKey];
  sketch: SketchId;
}

export const BASIC_FACTS: readonly Fact[] = [
  {
    q: L('Welche Punkte bilden einen Kreis?', 'Which points form a circle?'),
    o: [L('Alle Punkte der Ebene mit demselben Abstand r von M', 'All points of the plane at the same distance r from M'), L('Alle Punkte, deren Abstand von M höchstens r ist', 'All points whose distance from M is at most r'), L('Alle Punkte, die gleich weit von zwei Punkten entfernt sind', 'All points equally far from two points')],
    s: L('Der Kreis ist die Linie mit Abstand genau r. „Höchstens r“ beschreibt die Kreisscheibe, „gleich weit von zwei Punkten“ die Mittelsenkrechte.', 'The circle is the line at distance exactly r. “At most r” describes the disc, “equally far from two points” the perpendicular bisector.'),
    tiles: ['zirkel', 'reifen'],
    sketch: 'radius',
  },
  {
    q: L('Woraus folgt die Kreisgleichung?', 'What does the circle equation follow from?'),
    o: [L('Aus dem Satz des Pythagoras', 'From Pythagoras’ theorem'), L('Aus dem Strahlensatz', 'From the intercept theorem'), L('Aus der Winkelsumme im Dreieck', 'From the angle sum of a triangle')],
    s: L('Δx und Δy sind die Katheten, der Radius ist die Hypotenuse: Δx² + Δy² = r².', 'Δx and Δy are the legs, the radius is the hypotenuse: Δx² + Δy² = r².'),
    tiles: ['geodreieck', 'uhr'],
    sketch: 'half',
  },
  {
    q: L('Warum ist ein Kreis kein Funktionsgraph?', 'Why is a circle not the graph of a function?'),
    o: [L('Zu vielen x-Werten gehören zwei y-Werte', 'Many x values have two y values'), L('Seine Gleichung enthält Quadrate', 'Its equation contains squares'), L('Er ist nach unten beschränkt', 'It is bounded below')],
    s: L('Eine Funktion ordnet jedem x genau ein y zu. Erst der obere und der untere Halbkreis sind je eine Funktion.', 'A function assigns exactly one y to each x. Only the upper and lower semicircle are functions.'),
    tiles: ['ball', 'windrad'],
    sketch: 'half',
  },
  {
    q: L('Was beschreibt x² + y² = 0?', 'What does x² + y² = 0 describe?'),
    o: [L('Nur den Ursprung', 'Only the origin'), L('Einen Kreis mit Radius 0, also alle Punkte', 'A circle of radius 0, that is all points'), L('Nichts, die Menge ist leer', 'Nothing, the set is empty')],
    s: L('Eine Summe von Quadraten ist nur dann 0, wenn x = 0 und y = 0 ist.', 'A sum of squares is 0 only if x = 0 and y = 0.'),
    tiles: ['dartscheibe', 'wellen'],
    sketch: 'centre',
  },
  {
    q: L('Welche Lagen kann eine Gerade zu einem Kreis haben?', 'Which positions can a line have relative to a circle?'),
    o: [L('Sekante, Tangente oder Passante', 'Secant, tangent or passant line'), L('Sehne, Sektor oder Segment', 'Chord, sector or segment'), L('Parallel, senkrecht oder windschief', 'Parallel, perpendicular or skew')],
    s: L('Sekante: zwei Schnittpunkte, Tangente: ein Berührpunkt, Passante: kein gemeinsamer Punkt.', 'Secant: two intersection points, tangent: one point of contact, passant line: no common point.'),
    tiles: ['wagenrad', 'riesenrad'],
    sketch: 'line',
  },
];

export const ADVANCED_FACTS: readonly Fact[] = [
  {
    q: L('Die quadratische Ergänzung ergibt rechts eine negative Zahl. Was folgt?', 'Completing the square gives a negative number on the right. What follows?'),
    o: [L('Kein Punkt erfüllt die Gleichung', 'No point satisfies the equation'), L('Der Radius ist die positive Wurzel des Betrags', 'The radius is the positive root of the absolute value'), L('Der Mittelpunkt wird gespiegelt', 'The centre is reflected')],
    s: L('Links steht eine Summe von Quadraten, die nie negativ ist.', 'The left side is a sum of squares and never negative.'),
    tiles: ['cd', 'teller'],
    sketch: 'complete',
  },
  {
    q: L('Die Diskriminante beim Schnitt von Gerade und Kreis ist 0. Was gilt?', 'The discriminant for line and circle is 0. What holds?'),
    o: [L('Die Gerade ist Tangente, d = r', 'The line is a tangent, d = r'), L('Die Gerade geht durch den Mittelpunkt', 'The line passes through the centre'), L('Es gibt keinen gemeinsamen Punkt', 'There is no common point')],
    s: L('Die quadratische Gleichung hat genau eine (doppelte) Lösung: ein Berührpunkt.', 'The quadratic has exactly one (double) solution: one point of contact.'),
    tiles: ['schleifer', 'hammer'],
    sketch: 'line',
  },
  {
    q: L('Warum liegen die Berührpunkte der Tangenten von P auf dem Thaleskreis über MP?', 'Why do the points of contact from P lie on the Thales circle over MP?'),
    o: [L('Weil der Winkel MBP ein rechter ist', 'Because the angle MBP is a right angle'), L('Weil |PB| gleich dem Radius ist', 'Because |PB| equals the radius'), L('Weil B die Mitte von MP ist', 'Because B is the midpoint of MP')],
    s: L('Die Tangente steht senkrecht auf dem Radius MB; über MP ist der Winkel also 90°.', 'The tangent is perpendicular to the radius MB; the angle over MP is 90°.'),
    tiles: ['geodreieck', 'leuchtturm'],
    sketch: 'tangent',
  },
  {
    q: L('Wie erhält man die Gerade durch die zwei Schnittpunkte zweier Kreise?', 'How do you get the line through the two intersection points of two circles?'),
    o: [L('Indem man die beiden Kreisgleichungen subtrahiert', 'By subtracting the two circle equations'), L('Indem man die Radien addiert', 'By adding the radii'), L('Indem man die Mittelpunkte verbindet', 'By joining the centres')],
    s: L('x² und y² fallen weg, übrig bleibt eine lineare Gleichung: die Potenzgerade. Sie steht senkrecht auf der Verbindung der Mittelpunkte.', 'x² and y² cancel and a linear equation remains: the radical line. It is perpendicular to the line of centres.'),
    tiles: ['reifen', 'wellen'],
    sketch: 'two',
  },
];

const fact =
  (bank: readonly Fact[]): Maker =>
  (rand, turn) => {
    const f = bank[turn % bank.length]!;
    const order = pick(rand, [[0, 1, 2], [1, 0, 2], [2, 1, 0], [1, 2, 0], [2, 0, 1], [0, 2, 1]] as const);
    return {
      question: f.q,
      options: order.map((i) => f.o[i]!),
      answer: order.indexOf(0),
      sketch: f.sketch,
      data: {},
      solution: f.s,
      tiles: f.tiles,
    };
  };

/* ---------------- Erhöhtes Niveau ---------------- */
const completion: Maker = (rand) => {
  const a = nonzero(rand, 5);
  const b = nonzero(rand, 5);
  const q = pick(rand, [4, 9, 16, 25, 36, 49, 10, 13, 20, 45]);
  const D = -2 * a;
  const E = -2 * b;
  const F = a * a + b * b - q;
  const r = rootAsk(q);
  const exactly = r.decimals === 0;
  return {
    question: exactly ? L('Bestimme den Radius des Kreises.', 'Find the radius of the circle.') : L(`Bestimme den Radius ${ask(2, 'de')}.`, `Find the radius ${ask(2, 'en')}.`),
    figure: [t((n) => [`$${general(n, D, E, F)}$`, `$${general(n, D, E, F)}$`])],
    answer: r.answer,
    decimals: r.decimals,
    sketch: 'complete',
    data: { D, E, F },
    solution: t((n) => [
      `Ergänzen: $${sq(n, 'x', a)} + ${sq(n, 'y', b)} = ${n(a * a)} + ${n(b * b)} − ${paren(n, F)} = ${n(q)}$. M(${n(a)} | ${n(b)}), $r = \\r{${n(q)}}$ ${exactly ? '=' : '≈'} ${n(r.answer, 2)}.`,
      `Completing: $${sq(n, 'x', a)} + ${sq(n, 'y', b)} = ${n(a * a)} + ${n(b * b)} − ${paren(n, F)} = ${n(q)}$. M(${n(a)} | ${n(b)}), $r = \\r{${n(q)}}$ ${exactly ? '=' : '≈'} ${n(r.answer, 2)}.`,
    ]),
    tiles: ['cd', 'geodreieck'],
  };
};

const LINE_OPTIONS: readonly Txt[] = [L('Sekante (zwei Schnittpunkte)', 'Secant (two points)'), L('Tangente (ein Berührpunkt)', 'Tangent (one point)'), L('Passante (kein Punkt)', 'Passant line (no point)')];
const lineTask: Maker = (rand, turn) => {
  const want = (turn + int(rand, 0, 2)) % 3;
  const c = { a: int(rand, -4, 4), b: int(rand, -4, 4), r: 5 };
  const side = rand() < 0.5 ? 1 : -1;
  const tx = c.a + side * 3;
  const ty = c.b + 4;
  const m = -0.75 * side;
  const tangentN = ty - m * tx;
  const n0 = round(tangentN + (want === 0 ? -int(rand, 2, 4) : want === 2 ? int(rand, 2, 4) : 0), 4);
  const q = lineCircle(c, { vertical: false, m, n: n0 });
  const answer = q.kind === 'secant' ? 0 : q.kind === 'tangent' ? 1 : 2;
  return {
    question: L('Welche Lage hat die Gerade g zum Kreis?', 'How is the line g positioned relative to the circle?'),
    figure: [t((n) => [`$${eq(n, c)}$`, `$${eq(n, c)}$`]), t((n) => [`g: $${straight(n, m, n0)}$`, `g: $${straight(n, m, n0)}$`])],
    options: [...LINE_OPTIONS],
    answer,
    sketch: 'line',
    data: { a: c.a, b: c.b, m, n: n0 },
    solution: t((n) => [
      `Abstand von M: $d$ = |${n(m)}·${paren(n, c.a)} − ${paren(n, c.b)} + ${paren(n, n0)}| : $\\r{1 + ${n(m * m, 4)}}$ = ${n(round(q.d, 2), 2)}. Vergleich mit r = 5: ${LINE_OPTIONS[answer]!.de}.`,
      `Distance from M: $d$ = |${n(m)}·${paren(n, c.a)} − ${paren(n, c.b)} + ${paren(n, n0)}| : $\\r{1 + ${n(m * m, 4)}}$ = ${n(round(q.d, 2), 2)}. Compared with r = 5: ${LINE_OPTIONS[answer]!.en}.`,
    ]),
    tiles: ['wagenrad', 'pizza'],
  };
};

const slope: Maker = (rand) => {
  const [r, triple] = pick(rand, [
    [5, [3, 4]],
    [10, [6, 8]],
    [13, [5, 12]],
  ] as const);
  const [u0, w0] = rand() < 0.5 ? triple : [triple[1], triple[0]];
  const u = (rand() < 0.5 ? -1 : 1) * u0;
  const w = (rand() < 0.5 ? -1 : 1) * w0;
  const c = { a: int(rand, -4, 4), b: int(rand, -4, 4), r };
  const tx = c.a + u;
  const ty = c.b + w;
  const m = round(-u / w, 2);
  const g = gcd(u, w);
  const den = w / g;
  const numr = -u / g;
  const frac = den === 1 || den === -1 ? `${numr / den}` : `${(numr < 0) !== (den < 0) ? '−' : ''}\\f{${Math.abs(numr)}}{${Math.abs(den)}}`;
  return {
    question: L(`Welche Steigung hat die Tangente im Punkt T? Gib einen Bruch oder eine Dezimalzahl an ${ask(2, 'de')}.`, `What is the slope of the tangent at T? Give a fraction or a decimal ${ask(2, 'en')}.`),
    figure: [t((n) => [`$${eq(n, c)}$`, `$${eq(n, c)}$`]), t((n) => [`T(${n(tx)} | ${n(ty)})`, `T(${n(tx)} | ${n(ty)})`])],
    answer: -u / w,
    decimals: 2,
    sketch: 'tangent',
    data: { a: c.a, b: c.b, tx, ty },
    solution: t((n) => [
      `Steigung des Radius MT: ${n(w)} : ${paren(n, u)}. Die Tangente steht senkrecht darauf: m = ${frac.replace('-', '−')} ≈ ${n(m, 2)}.`,
      `Slope of the radius MT: ${n(w)} : ${paren(n, u)}. The tangent is perpendicular: m = ${frac.replace('-', '−')} ≈ ${n(m, 2)}.`,
    ]),
    tiles: ['hammer', 'schleifer'],
  };
};

const tangentLength: Maker = (rand) => {
  const r = int(rand, 2, 9);
  const d = r + int(rand, 2, 9);
  const t2 = d * d - r * r;
  const res = rootAsk(t2);
  return {
    question: t((n) => [
      `Ein rundes Beet hat den Radius ${n(r)} m. Vom Punkt P, ${n(d)} m vom Mittelpunkt entfernt, führt ein gerader Weg als Tangente zum Beet. Wie lang ist er bis zum Berührpunkt, in m ${res.decimals ? ask(2, 'de') : ''}?`,
      `A round flower bed has radius ${n(r)} m. From point P, ${n(d)} m from the centre, a straight path touches the bed as a tangent. How long is it up to the point of contact, in m ${res.decimals ? ask(2, 'en') : ''}?`,
    ]),
    answer: res.answer,
    decimals: res.decimals,
    unit: 'm',
    sketch: 'length',
    data: { r, d },
    solution: t((n) => [
      `Rechter Winkel bei B: $t^2 = ${n(d)}^2 − ${n(r)}^2 = ${n(t2)}$, also t ${res.decimals ? '≈' : '='} ${n(res.answer, 2)} m.`,
      `Right angle at B: $t^2 = ${n(d)}^2 − ${n(r)}^2 = ${n(t2)}$, so t ${res.decimals ? '≈' : '='} ${n(res.answer, 2)} m.`,
    ]),
    tiles: ['teich', 'brunnen'],
  };
};

const CASE_TEXT: readonly Txt[] = [L('Sie liegen getrennt', 'They are separate'), L('Sie berühren sich von außen', 'They touch from outside'), L('Sie schneiden sich in zwei Punkten', 'They intersect in two points'), L('Sie berühren sich von innen', 'They touch from inside'), L('Einer liegt im anderen', 'One lies inside the other')];
export const CASE_KINDS: readonly TwoKind[] = ['apart', 'touchOut', 'cut', 'touchIn', 'inside'];
const twoTask: Maker = (rand, turn) => {
  const want = (turn * 3 + int(rand, 0, 4)) % 5;
  const r1 = int(rand, 4, 8);
  const r2 = int(rand, 2, r1 - 1);
  // Mittelpunktsabstand über ein pythagoreisches Vielfaches von 5
  const sum = r1 + r2;
  const diff = r1 - r2;
  const D = want === 0 ? sum + int(rand, 1, 4) : want === 1 ? sum : want === 2 ? int(rand, diff + 1, sum - 1) : want === 3 ? diff : int(rand, 0, diff - 1);
  const flip = rand() < 0.5 ? -1 : 1;
  const k1 = { a: int(rand, -3, 3), b: int(rand, -3, 3), r: r1 };
  const k2 = { a: k1.a + flip * (D % 5 === 0 && D > 0 ? (3 * D) / 5 : D), b: k1.b + (D % 5 === 0 && D > 0 ? (4 * D) / 5 : 0), r: r2 };
  const q = twoCircles(k1, k2);
  // konzentrische Kreise mit verschiedenen Radien: einer liegt im anderen
  const answer = CASE_KINDS.indexOf(q.kind === 'concentric' ? 'inside' : q.kind);
  return {
    question: L('Wie liegen die beiden Kreise zueinander?', 'How do the two circles lie relative to each other?'),
    figure: [t((n) => [`$k_1: ${eq(n, k1)}$`, `$k_1: ${eq(n, k1)}$`]), t((n) => [`$k_2: ${eq(n, k2)}$`, `$k_2: ${eq(n, k2)}$`])],
    options: [...CASE_TEXT],
    answer,
    sketch: 'two',
    data: { a1: k1.a, b1: k1.b, r1, a2: k2.a, b2: k2.b, r2 },
    solution: t((n) => [
      `Abstand der Mittelpunkte D = ${n(q.D, 2)}, $r_1 + r_2 = ${n(sum)}$, $r_1 − r_2 = ${n(diff)}$. ${CASE_TEXT[answer]!.de}.`,
      `Distance of the centres D = ${n(q.D, 2)}, $r_1 + r_2 = ${n(sum)}$, $r_1 − r_2 = ${n(diff)}$. ${CASE_TEXT[answer]!.en}.`,
    ]),
    tiles: ['ring', 'reifen'],
  };
};

const bridge: Maker = (rand) => {
  const [s, h] = pick(rand, [
    [12, 4],
    [8, 2],
    [16, 4],
    [20, 5],
    [24, 8],
    [10, 5],
    [18, 3],
    [30, 9],
    [6, 1],
    [14, 7],
    [12, 3],
  ] as const);
  const a = arch(s, h);
  const answer = round(a.r, 2);
  const decimals = Math.abs(answer - Math.round(answer)) < 1e-9 ? 0 : 2;
  return {
    question: t((n) => [
      `Ein Brückenbogen ist ein Kreisbogen mit der Spannweite ${n(s)} m und der Pfeilhöhe ${n(h)} m. Wie groß ist sein Radius in m${decimals ? ` ${ask(2, 'de')}` : ''}?`,
      `A bridge arch is a circular arc with span ${n(s)} m and rise ${n(h)} m. What is its radius in m${decimals ? ` ${ask(2, 'en')}` : ''}?`,
    ]),
    answer,
    decimals,
    unit: 'm',
    sketch: 'bridge',
    data: { s, h },
    solution: t((n) => [
      `Im rechtwinkligen Dreieck: $r^2 = (s/2)^2 + (r − h)^2$, also $r = \\f{${n(s / 2)}^2 + ${n(h)}^2}{2·${n(h)}}$ ${decimals ? '≈' : '='} ${n(answer, 2)} m.`,
      `In the right triangle: $r^2 = (s/2)^2 + (r − h)^2$, so $r = \\f{${n(s / 2)}^2 + ${n(h)}^2}{2·${n(h)}}$ ${decimals ? '≈' : '='} ${n(answer, 2)} m.`,
    ]),
    tiles: ['steinbruecke', 'tunnel'],
  };
};

const mast: Maker = (rand) => {
  const c = { a: int(rand, -5, 5), b: int(rand, -5, 5), r: int(rand, 3, 8) };
  const px = c.a + nonzero(rand, 9);
  const py = c.b + nonzero(rand, 9);
  const d = Math.hypot(px - c.a, py - c.b);
  const res = rootAsk(d * d);
  return {
    question: t((n) => [
      `Ein Mast steht bei M(${n(c.a)} | ${n(c.b)}), ein Haus bei H(${n(px)} | ${n(py)}), alle Werte in km. Wie weit ist das Haus vom Mast entfernt${res.decimals ? ` ${ask(2, 'de')}` : ''}?`,
      `A mast stands at M(${n(c.a)} | ${n(c.b)}), a house at H(${n(px)} | ${n(py)}), all values in km. How far is the house from the mast${res.decimals ? ` ${ask(2, 'en')}` : ''}?`,
    ]),
    answer: res.answer,
    decimals: res.decimals,
    unit: 'km',
    sketch: 'mast',
    data: { a: c.a, b: c.b, px, py },
    solution: t((n) => [
      `$d = \\r{${paren(n, px - c.a)}^2 + ${paren(n, py - c.b)}^2} = \\r{${n(d * d, 0)}}$ ${res.decimals ? '≈' : '='} ${n(res.answer, 2)} km.`,
      `$d = \\r{${paren(n, px - c.a)}^2 + ${paren(n, py - c.b)}^2} = \\r{${n(d * d, 0)}}$ ${res.decimals ? '≈' : '='} ${n(res.answer, 2)} km.`,
    ]),
    tiles: ['funkmast', 'handy'],
  };
};

const applied: Maker = (rand, turn) => {
  const which = turn % 3;
  if (which === 0) return bridge(rand, turn);
  if (which === 1) return mast(rand, turn);
  return fact(ADVANCED_FACTS)(rand, Math.floor(turn / 3));
};

const MAKERS: readonly Maker[] = [centre, radius, position, equationChoice, upperY, fact(BASIC_FACTS), completion, lineTask, slope, tangentLength, twoTask, applied];

/** Aufgabe Nr. `n` (1–999); gleiche Nummer, gleiche Aufgabe. */
export function makeTask(n: number): Task {
  const nr = Math.max(1, Math.min(MAX_TASK, Math.round(n) || 1));
  const kind = ((nr - 1) % TASK_COUNT) + 1;
  const turn = Math.floor((nr - 1) / TASK_COUNT);
  const rand = seededRandom(nr * 7919 + 17);
  const draft = MAKERS[kind - 1]!(rand, turn);
  return { n: nr, kind, level: kind <= BASIC ? 'basic' : 'advanced', figure: null, options: null, decimals: 0, unit: '', data: {}, ...draft };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

/** Eingabe lesen: Komma oder Punkt, echtes oder getipptes Minus, Bruch a/b, Einheit erlaubt. */
export function parseNumber(input: string): number | null {
  const s = input
    .trim()
    .replace(/−/g, '-')
    .replace(/\s*(km|cm|m)\s*$/u, '')
    .replace(/\s/g, '')
    .replace(/,/g, '.');
  const dec = '-?(?:\\d+(?:\\.\\d*)?|\\.\\d+)';
  const m = new RegExp(`^(${dec})(?:/(${dec}))?$`).exec(s);
  if (!m) return null;
  const x = m[2] === undefined ? Number(m[1]) : Number(m[1]) / Number(m[2]);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: Task, input: string): Verdict {
  const x = parseNumber(input);
  if (x === null) return 'invalid';
  if (task.options) return Number.isInteger(x) && x >= 1 && x <= task.options.length ? (x - 1 === task.answer ? 'ok' : 'wrong') : 'invalid';
  // Halbe Einheit der letzten verlangten Stelle (mit etwas Spielraum); ganze Zahlen genau
  const tol = task.decimals === 0 ? 1e-9 : 0.51 * 10 ** -task.decimals;
  return Math.abs(x - task.answer) <= tol ? 'ok' : 'wrong';
}
