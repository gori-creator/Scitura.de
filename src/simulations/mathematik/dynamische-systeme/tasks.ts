/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Fragen wechseln mit der Aufgabennummer
 * (reproduzierbar).
 */
import { formatNumber, seededRandom, joinThousands } from '../../../sim-core';
import { L, type Lang, type Txt } from './common';
import { attractor, DOUBLINGS, FEIGENBAUM, fixedPoint, kochSegments, logistic, lvEquilibrium, similarityDimension } from './model';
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
  sketch: Sketch;
  after?: Sketch;
}

type Rand = () => number;
type Draft = Pick<Task, 'question' | 'answer' | 'solution' | 'tiles' | 'sketch'> & Partial<Task>;
type Maker = (rand: Rand, round: number) => Draft;

const int = (rand: Rand, a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));
const pick = <T>(rand: Rand, list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;
const num = (x: number, lang: Lang, d = 4) => formatNumber(x, lang, { decimals: d });
const fix = (x: number, lang: Lang, d: number) => formatNumber(x, lang, { decimals: d, fixed: true });
/** Text mit Zahlen in beiden Sprachen: n(Wert, Stellen), f(Wert, feste Stellen). */
type N = (x: number, d?: number) => string;
const t = (f: (n: N, f: N) => [string, string]): Txt => ({
  de: f((x, d) => num(x, 'de', d), (x, d = 2) => fix(x, 'de', d))[0],
  en: f((x, d) => num(x, 'en', d), (x, d = 2) => fix(x, 'en', d))[1],
});
const same = (s: string): Txt => L(s, s);
const round = (x: number, d: number): number => Math.round(x * 10 ** d) / 10 ** d;

function shuffle<T>(rand: Rand, list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/* ---------------- Grundniveau ---------------- */

/** Werte, bei denen beide Gleichgewichtswerte glatt sind. */
const LV_SETS = {
  a: [0.6, 0.8, 1, 1.2, 1.4, 1.6, 2],
  b: [0.02, 0.04, 0.05, 0.1, 0.2],
  cd: [
    [0.6, 0.03],
    [0.9, 0.03],
    [1.2, 0.04],
    [1.5, 0.05],
    [0.8, 0.02],
    [1.5, 0.075],
    [1.2, 0.1],
    [0.9, 0.06],
  ],
} as const;

const equilibrium: Maker = (rand) => {
  const a = pick(rand, LV_SETS.a);
  const b = pick(rand, LV_SETS.b);
  const [c, d] = pick(rand, LV_SETS.cd);
  const prey = rand() < 0.5;
  const [x, y] = lvEquilibrium({ a, b, c, d })!;
  const r = round(prey ? x : y, 4);
  return {
    question: prey
      ? L('Wie groß ist der Beutebestand x im Gleichgewicht, in dem beide Arten vorkommen?', 'What is the prey population x at the equilibrium in which both species exist?')
      : L('Wie groß ist der Räuberbestand y im Gleichgewicht, in dem beide Arten vorkommen?', 'What is the predator population y at the equilibrium in which both species exist?'),
    figure: [t((n) => [`x′ = ${n(a)}·x − ${n(b)}·x·y`, `x′ = ${n(a)}·x − ${n(b)}·x·y`]), t((n) => [`y′ = ${n(d, 3)}·x·y − ${n(c)}·y`, `y′ = ${n(d, 3)}·x·y − ${n(c)}·y`])],
    answer: r,
    decimals: 2,
    solution: prey
      ? t((n) => [`y′ = 0 mit y ≠ 0: ${n(d, 3)}·x = ${n(c)}, also $x = \\f{${n(c)}}{${n(d, 3)}}$ = ${n(r)}.`, `y′ = 0 with y ≠ 0: ${n(d, 3)}·x = ${n(c)}, so $x = \\f{${n(c)}}{${n(d, 3)}}$ = ${n(r)}.`])
      : t((n) => [`x′ = 0 mit x ≠ 0: ${n(b)}·y = ${n(a)}, also $y = \\f{${n(a)}}{${n(b)}}$ = ${n(r)}.`, `x′ = 0 with x ≠ 0: ${n(b)}·y = ${n(a)}, so $y = \\f{${n(a)}}{${n(b)}}$ = ${n(r)}.`]),
    sketch: { type: 'food' },
    tiles: prey ? ['schneeschuhhase', 'wiese'] : ['luchs', 'wald'],
  };
};

const secondTerm: Maker = (rand) => {
  const r = pick(rand, [2, 2.5, 3, 3.2, 3.5, 3.8, 4]);
  const x0 = pick(rand, [0.1, 0.2, 0.3, 0.4, 0.6]);
  const [, x1, x2] = logistic(r, x0, 2) as [number, number, number];
  return {
    question: t((n) => [`Berechne x₂ der logistischen Folge mit r = ${n(r)} und x₀ = ${n(x0)}. Runde erst am Ende auf vier Nachkommastellen.`, `Compute x₂ of the logistic sequence with r = ${n(r)} and x₀ = ${n(x0)}. Round only at the end, to four decimal places.`]),
    figure: [t((n) => [`$x_{n+1}$ = ${n(r)}·$x_{n}$·(1 − $x_{n}$),  $x_{0}$ = ${n(x0)}`, `$x_{n+1}$ = ${n(r)}·$x_{n}$·(1 − $x_{n}$),  $x_{0}$ = ${n(x0)}`])],
    answer: round(x2, 4),
    decimals: 4,
    solution: t((n) => [`x₁ = ${n(r)}·${n(x0)}·${n(1 - x0)} = ${n(x1, 6)}, dann x₂ = ${n(r)}·x₁·(1 − x₁) ≈ ${n(x2, 4)}.`, `x₁ = ${n(r)}·${n(x0)}·${n(1 - x0)} = ${n(x1, 6)}, then x₂ = ${n(r)}·x₁·(1 − x₁) ≈ ${n(x2, 4)}.`]),
    sketch: { type: 'parabola', r, x0 },
    tiles: ['abakus', 'notizblock'],
  };
};

const fixedValue: Maker = (rand) => {
  const r = pick(rand, [1.25, 1.5, 1.6, 2, 2.2, 2.4, 2.5, 2.8]);
  const x = fixedPoint(r);
  return {
    question: t((n) => [`Gegen welchen Wert strebt die logistische Folge für r = ${n(r)} (Startwert zwischen 0 und 1)? Runde auf drei Nachkommastellen.`, `Which value does the logistic sequence tend to for r = ${n(r)} (starting value between 0 and 1)? Round to three decimal places.`]),
    figure: [t((n) => [`$x_{n+1}$ = ${n(r)}·$x_{n}$·(1 − $x_{n}$)`, `$x_{n+1}$ = ${n(r)}·$x_{n}$·(1 − $x_{n}$)`])],
    answer: round(x, 3),
    decimals: 3,
    solution: t((n) => [`Fester Wert: x = r·x·(1 − x). Mit x ≠ 0 folgt $x = 1 − \\f{1}{r}$ = $1 − \\f{1}{${n(r)}}$ ≈ ${n(x, 3)}. Wegen |2 − r| < 1 ist er anziehend.`, `Fixed value: x = r·x·(1 − x). With x ≠ 0 this gives $x = 1 − \\f{1}{r}$ = $1 − \\f{1}{${n(r)}}$ ≈ ${n(x, 3)}. Since |2 − r| < 1 it is attracting.`]),
    sketch: { type: 'parabola', r },
    tiles: ['teich', 'petrischale'],
  };
};

const kochTask: Maker = (rand, r) => {
  if (r % 2 === 0) {
    const k = int(rand, 2, 6);
    const x = kochSegments(k);
    return {
      question: L(`Aus wie vielen Strecken besteht der Rand der Koch-Schneeflocke nach ${k} Stufen?`, `How many segments make up the border of the Koch snowflake after ${k} stages?`),
      figure: [same(`n = ${k}`)],
      answer: x,
      solution: t((n) => [`Am Anfang sind es 3 Strecken, jede Stufe macht aus jeder Strecke 4: $3·4^{${k}}$ = ${n(x)}.`, `There are 3 segments at the start, and each stage turns every segment into 4: $3·4^{${k}}$ = ${n(x)}.`]),
      sketch: { type: 'stages', id: 'koch' },
      tiles: ['schneeflocke', 'farn'],
    };
  }
  const k = int(rand, 2, 8);
  const side = pick(rand, [1, 3, 6, 9]);
  const x = 3 * side * (4 / 3) ** k;
  return {
    question: t((n) => [`Das Startdreieck der Koch-Schneeflocke hat die Seitenlänge ${n(side)} cm. Wie lang ist der Rand nach ${k} Stufen? Runde auf zwei Nachkommastellen.`, `The starting triangle of the Koch snowflake has side length ${n(side)} cm. How long is the border after ${k} stages? Round to two decimal places.`]),
    figure: [t((n) => [`Seite ${n(side)} cm,  n = ${k}`, `side ${n(side)} cm,  n = ${k}`])],
    answer: round(x, 2),
    decimals: 2,
    unit: 'cm',
    solution: t((n) => [`Jede Stufe macht den Rand $\\f{4}{3}$-mal so lang: $3·${n(side)}·(\\f{4}{3})^{${k}}$ ≈ ${n(x, 2)} cm.`, `Each stage makes the border $\\f{4}{3}$ times as long: $3·${n(side)}·(\\f{4}{3})^{${k}}$ ≈ ${n(x, 2)} cm.`]),
    sketch: { type: 'stages', id: 'koch' },
    tiles: ['schneeflocke', 'felsenkueste'],
  };
};

const sierpinskiTask: Maker = (rand, r) => {
  const k = int(rand, 3, 7);
  if (r % 3 === 0) {
    return {
      question: L(`Wie viele ausgefüllte Dreiecke hat das Sierpinski-Dreieck nach ${k} Stufen?`, `How many filled triangles does the Sierpinski triangle have after ${k} stages?`),
      figure: [same(`n = ${k}`)],
      answer: 3 ** k,
      solution: t((n) => [`Jede Stufe macht aus jedem Dreieck 3 kleinere: $3^{${k}}$ = ${n(3 ** k)}.`, `Each stage turns every triangle into 3 smaller ones: $3^{${k}}$ = ${n(3 ** k)}.`]),
      sketch: { type: 'stages', id: 'sierpinski' },
      tiles: ['koralle', 'muschel'],
    };
  }
  const cantor = r % 3 === 1;
  const x = 100 * (cantor ? 2 / 3 : 3 / 4) ** k;
  return {
    question: cantor
      ? L(`Welcher Anteil der Länge ist nach ${k} Stufen der Cantor-Menge noch übrig? Gib ihn in Prozent mit einer Nachkommastelle an.`, `What fraction of the length is left after ${k} stages of the Cantor set? Give it in percent with one decimal place.`)
      : L(`Welcher Anteil der Fläche ist beim Sierpinski-Dreieck nach ${k} Stufen noch übrig? Gib ihn in Prozent mit einer Nachkommastelle an.`, `What fraction of the area of the Sierpinski triangle is left after ${k} stages? Give it in percent with one decimal place.`),
    figure: [same(`n = ${k}`)],
    answer: round(x, 1),
    decimals: 1,
    unit: '%',
    solution: cantor
      ? t((_, f) => [`Jede Stufe lässt $\\f{2}{3}$ übrig: $(\\f{2}{3})^{${k}}$ ≈ ${f(x, 1)} %.`, `Each stage leaves $\\f{2}{3}$: $(\\f{2}{3})^{${k}}$ ≈ ${f(x, 1)} %.`])
      : t((_, f) => [`Jede Stufe lässt $\\f{3}{4}$ übrig: $(\\f{3}{4})^{${k}}$ ≈ ${f(x, 1)} %.`, `Each stage leaves $\\f{3}{4}$: $(\\f{3}{4})^{${k}}$ ≈ ${f(x, 1)} %.`]),
    sketch: { type: 'stages', id: cantor ? 'cantor' : 'sierpinski' },
    tiles: cantor ? ['lupe', 'winterbaum'] : ['koralle', 'muschel'],
  };
};

/* ---------------- Aussagen ---------------- */

export interface Fact {
  q: Txt;
  /** Erste Antwort ist richtig; die Reihenfolge wird gemischt */
  o: readonly [Txt, Txt, Txt];
  s: Txt;
  tiles: [ImageKey, ImageKey];
  sketch: Sketch;
  /** Skizze, die die Lösung zeigen würde: erst zusammen mit der Lösung. */
  after?: Sketch;
}

export const BASIC_FACTS: readonly Fact[] = [
  {
    q: L('Was passiert im Lotka-Volterra-Modell, wenn man genau im Gleichgewicht startet?', 'What happens in the Lotka-Volterra model if you start exactly at the equilibrium?'),
    o: [L('Beide Bestände bleiben immer gleich', 'Both populations stay the same for ever'), L('Beide Bestände schwingen stark', 'Both populations oscillate strongly'), L('Die Räuber sterben aus', 'The predators die out')],
    s: L('Im Gleichgewicht sind beide Änderungsraten 0.', 'At the equilibrium both rates of change are 0.'),
    tiles: ['fuchs', 'wiese'],
    sketch: { type: 'food' },
  },
  {
    q: L('Die Räuber im Modell erreichen ihr Maximum, …', 'In the model the predators reach their maximum …'),
    o: [L('… nachdem die Beute ihr Maximum hatte', '… after the prey had its maximum'), L('… genau gleichzeitig mit der Beute', '… at exactly the same time as the prey'), L('… lange bevor die Beute zunimmt', '… long before the prey increases')],
    s: L('Die Räuber wachsen, solange viel Beute da ist. Ihr Maximum kommt deshalb später als das der Beute.', 'The predators grow while there is plenty of prey, so their maximum comes later than that of the prey.'),
    tiles: ['luchs', 'schneeschuhhase'],
    sketch: { type: 'food' },
    after: { type: 'waves' },
  },
  {
    q: L('Was heißt „Chaos ist deterministisch“?', 'What does “chaos is deterministic” mean?'),
    o: [L('Gleicher Startwert und gleiche Regel ergeben exakt dieselbe Folge', 'The same starting value and rule give exactly the same sequence'), L('Jeder Wert wird zufällig gewürfelt', 'Every value is drawn at random'), L('Die Folge ist immer periodisch', 'The sequence is always periodic')],
    s: L('Die Regel legt jeden Schritt fest. Trotzdem ist die Folge schwer vorherzusagen, weil kleine Unterschiede stark wachsen.', 'The rule fixes every step. The sequence is still hard to predict because small differences grow strongly.'),
    tiles: ['wuerfel', 'muenze'],
    sketch: { type: 'orbit', r: 3.9 },
  },
  {
    q: L('Was bedeutet Selbstähnlichkeit bei Fraktalen wie der Koch-Kurve?', 'What does self-similarity mean for fractals such as the Koch curve?'),
    o: [L('Es gibt verkleinerte Kopien des Ganzen in ihnen', 'They contain reduced copies of the whole'), L('Jeder beliebige Ausschnitt sieht aus wie das Ganze', 'Every possible detail looks like the whole'), L('Sie sehen nur bei einer bestimmten Vergrößerung gleich aus', 'They look alike at one particular magnification only')],
    s: L('Die Koch-Kurve besteht aus 4 Kopien von sich selbst im Maßstab 1 : 3. Ein beliebiger Ausschnitt kann ganz anders aussehen.', 'The Koch curve consists of 4 copies of itself at scale 1 : 3. An arbitrary detail can look quite different.'),
    tiles: ['farn', 'flussdelta'],
    sketch: { type: 'stages', id: 'koch' },
  },
  {
    q: L('Was geschieht bei der Koch-Schneeflocke für immer höhere Stufen?', 'What happens to the Koch snowflake for ever higher stages?'),
    o: [L('Der Umfang wächst ohne Grenze, die Fläche bleibt beschränkt', 'The perimeter grows without bound, the area stays bounded'), L('Umfang und Fläche wachsen ohne Grenze', 'Both perimeter and area grow without bound'), L('Umfang und Fläche nähern sich festen Werten', 'Perimeter and area both approach fixed values')],
    s: L('Umfang 3·(4/3)ⁿ; die Fläche nähert sich dem 1,6-Fachen des Startdreiecks.', 'Perimeter 3·(4/3)ⁿ; the area approaches 1.6 times the starting triangle.'),
    tiles: ['schneeflocke', 'felsenkueste'],
    sketch: { type: 'stages', id: 'koch' },
  },
];

export const ADVANCED_FACTS: readonly Fact[] = [
  {
    q: L('Ist das Gleichgewicht im Lotka-Volterra-Modell anziehend?', 'Is the equilibrium in the Lotka-Volterra model attracting?'),
    o: [L('Nein: Nachbarbahnen umkreisen es, ohne näher zu kommen', 'No: nearby orbits circle around it without getting closer'), L('Ja: Alle Bahnen laufen hinein', 'Yes: all orbits run into it'), L('Nein: Alle Bahnen entfernen sich ins Unendliche', 'No: all orbits run off to infinity')],
    s: L('Die Bahnen sind geschlossen; man nennt das neutral stabil.', 'The orbits are closed; this is called neutrally stable.'),
    tiles: ['hecht', 'fisch'],
    sketch: { type: 'food' },
    after: { type: 'rings' },
  },
  {
    q: L('Die Beute wächst nur begrenzt (bis zu einem Fassungsvermögen K). Was ändert sich?', 'The prey grows only up to a carrying capacity K. What changes?'),
    o: [L('Die Bahn läuft auf das Gleichgewicht zu', 'The orbit approaches the equilibrium'), L('Die Schwingungen werden immer größer', 'The oscillations grow ever larger'), L('Nichts, die Bahnen bleiben geschlossen', 'Nothing, the orbits stay closed')],
    s: L('Die Schranke dämpft die Schwingung. Gibt es das Gleichgewicht mit beiden Arten (K > c/d), läuft die Bahn dorthin.', 'The bound damps the oscillation. If the equilibrium with both species exists (K > c/d), the orbit runs to it.'),
    tiles: ['wiese', 'marienkaefer'],
    sketch: { type: 'food' },
    after: { type: 'spiral' },
  },
  {
    q: L('Gilt für alle r oberhalb von etwa 3,57: „Die logistische Folge ist chaotisch“?', 'Is it true for all r above about 3.57 that the logistic sequence is chaotic?'),
    o: [L('Nein: Es gibt Fenster mit Perioden, etwa Periode 3', 'No: there are windows with periods, such as period 3'), L('Ja, ohne Ausnahme', 'Yes, without exception'), L('Nein: Ab 3,57 ist sie immer konstant', 'No: from 3.57 on it is always constant')],
    s: L('Ab r = 1 + √8 ≈ 3,8284 gibt es zum Beispiel ein Fenster mit Periode 3.', 'From r = 1 + √8 ≈ 3.8284 there is for example a window with period 3.'),
    tiles: ['regenwolke', 'himmel'],
    sketch: { type: 'parabola', r: 3.7 },
    after: { type: 'feigen' },
  },
  {
    q: L('Wie groß ist im Lotka-Volterra-Modell der Mittelwert des Beutebestands über eine volle Periode?', 'In the Lotka-Volterra model, what is the mean prey population over one full period?'),
    o: [L('Genau der Gleichgewichtswert c/d', 'Exactly the equilibrium value c/d'), L('Genau der Startwert', 'Exactly the starting value'), L('Genau die Mitte zwischen Minimum und Maximum', 'Exactly halfway between minimum and maximum')],
    s: L('Aus y′/y = d·x − c folgt nach einer Periode: d·(Mittelwert von x) = c.', 'From y′/y = d·x − c it follows after one period that d·(mean of x) = c.'),
    tiles: ['feldstation', 'luchs'],
    sketch: { type: 'food' },
    after: { type: 'waves' },
  },
  {
    q: L('Warum lassen sich Küstenlängen nicht einfach angeben?', 'Why can the length of a coastline not simply be stated?'),
    o: [L('Mit kürzerem Maßstab findet man mehr Buchten und misst mehr', 'With a shorter ruler you find more bays and measure more'), L('Küsten sind exakt Koch-Kurven', 'Coastlines are exactly Koch curves'), L('Kürzere Maßstäbe ergeben immer kleinere Längen', 'Shorter rulers always give smaller lengths')],
    s: L('Küsten sind nur näherungsweise und nur in einem Bereich von Maßstäben fraktal; die Länge hängt dort vom Maßstab ab.', 'Coastlines are only roughly fractal and only over a range of scales; there the length depends on the ruler.'),
    tiles: ['strand', 'felsenkueste'],
    sketch: { type: 'coast' },
  },
];

const fact =
  (list: readonly Fact[]): Maker =>
  (rand, r) => {
    const f = list[r % list.length]!;
    const order = shuffle(rand, [0, 1, 2]);
    return { question: f.q, options: order.map((i) => f.o[i]!), answer: order.indexOf(0), solution: f.s, tiles: f.tiles, sketch: f.sketch, after: f.after };
  };

/* ---------------- Erhöhtes Niveau ---------------- */

const stability: Maker = (rand, r) => {
  const rr = pick(rand, [1.4, 1.8, 2.3, 2.6, 2.9, 3.1, 3.3, 3.6]);
  const slope = Math.abs(2 - rr);
  const x = fixedPoint(rr);
  const sol = t((n) => [
    `f′(x) = r·(1 − 2x). Bei $x^{*} = 1 − \\f{1}{r}$ ≈ ${n(x, 3)} ist |f′| = |2 − r| = ${n(slope, 2)} ${slope < 1 ? '< 1: anziehend' : '> 1: abstoßend'}.`,
    `f′(x) = r·(1 − 2x). At $x^{*} = 1 − \\f{1}{r}$ ≈ ${n(x, 3)} we get |f′| = |2 − r| = ${n(slope, 2)} ${slope < 1 ? '< 1: attracting' : '> 1: repelling'}.`,
  ]);
  if (r % 2 === 0)
    return {
      question: t((n) => [`Wie groß ist |f′(x*)| beim festen Wert x* = 1 − 1/r der logistischen Funktion mit r = ${n(rr)}?`, `What is |f′(x*)| at the fixed value x* = 1 − 1/r of the logistic map with r = ${n(rr)}?`]),
      figure: [t((n) => [`f(x) = ${n(rr)}·x·(1 − x)`, `f(x) = ${n(rr)}·x·(1 − x)`])],
      answer: round(slope, 2),
      decimals: 2,
      solution: sol,
      sketch: { type: 'parabola', r: rr },
      tiles: ['abakus', 'petrischale'],
    };
  const opts = [
    L('Anziehend: Die Folge nähert sich ihm', 'Attracting: the sequence approaches it'),
    L('Abstoßend: Die Folge entfernt sich von ihm', 'Repelling: the sequence moves away from it'),
    L('Er ist gar kein fester Wert', 'It is not a fixed value at all'),
  ];
  const order = shuffle(rand, [0, 1, 2]);
  const right = slope < 1 ? 0 : 1;
  return {
    question: t((n) => [`Ist der feste Wert x* = 1 − 1/r der logistischen Folge für r = ${n(rr)} anziehend oder abstoßend?`, `Is the fixed value x* = 1 − 1/r of the logistic sequence attracting or repelling for r = ${n(rr)}?`]),
    figure: [t((n) => [`f(x) = ${n(rr)}·x·(1 − x)`, `f(x) = ${n(rr)}·x·(1 − x)`])],
    options: order.map((i) => opts[i]!),
    answer: order.indexOf(right),
    solution: sol,
    sketch: { type: 'parabola', r: rr },
    tiles: ['abakus', 'petrischale'],
  };
};

export const PERIOD_CASES: readonly { r: number; answer: 0 | 1 | 2 | 3 | 4; why: Txt }[] = [
  { r: 2.7, answer: 0, why: L('Die Werte nähern sich einem einzigen Wert: Periode 1.', 'The values approach a single value: period 1.') },
  { r: 3.3, answer: 1, why: L('Zwei Werte wechseln sich ab: Periode 2.', 'Two values alternate: period 2.') },
  { r: 3.832, answer: 2, why: L('Nach drei Schritten wiederholen sich die Werte: Periode 3.', 'The values repeat after three steps: period 3.') },
  { r: 3.5, answer: 3, why: L('Nach vier Schritten wiederholen sich die Werte: Periode 4.', 'The values repeat after four steps: period 4.') },
  { r: 3.95, answer: 4, why: L('In den gezeigten Werten wiederholt sich kein Block: kein Muster erkennbar (hier chaotisch).', 'No block repeats in the values shown: no pattern can be seen (here it is chaotic).') },
];
export const periodValues = (r: number): number[] => attractor(r, 2000, 16);

const periodTask: Maker = (rand, r) => {
  const c = PERIOD_CASES[(r + int(rand, 0, 1)) % PERIOD_CASES.length]!;
  const values = periodValues(c.r);
  return {
    question: L('Die Punkte zeigen 16 aufeinanderfolgende Werte einer logistischen Folge nach dem Einschwingen. Welche Periode erkennst du?', 'The dots show 16 successive values of a logistic sequence after settling in. Which period do you see?'),
    options: [same('1'), same('2'), same('3'), same('4'), L('kein Muster erkennbar', 'no pattern visible')],
    answer: c.answer,
    solution: c.why,
    sketch: { type: 'values', values },
    tiles: ['thermometer', 'laptop'],
  };
};

export const DIMENSION_CASES = [
  { id: 'koch', parts: 4, factor: 3, name: L('Die Koch-Kurve', 'The Koch curve') },
  { id: 'sierpinski', parts: 3, factor: 2, name: L('Das Sierpinski-Dreieck', 'The Sierpinski triangle') },
  { id: 'cantor', parts: 2, factor: 3, name: L('Die Cantor-Menge', 'The Cantor set') },
  { id: 'teppich', parts: 8, factor: 3, name: L('Der Sierpinski-Teppich', 'The Sierpinski carpet') },
  { id: 'kreuz', parts: 5, factor: 3, name: L('Das Kreuz-Fraktal (Vicsek)', 'The cross fractal (Vicsek)') },
] as const;

const dimensionTask: Maker = (rand, r) => {
  const c = DIMENSION_CASES[(r + int(rand, 0, 1)) % DIMENSION_CASES.length]!;
  const d = similarityDimension(c.parts, c.factor);
  return {
    question: {
      de: `${c.name.de} besteht aus ${c.parts} Kopien von sich selbst, jede im Maßstab 1 : ${c.factor}. Wie groß ist die Ähnlichkeitsdimension D? Runde auf drei Nachkommastellen.`,
      en: `${c.name.en} consists of ${c.parts} copies of itself, each at scale 1 : ${c.factor}. What is its similarity dimension D? Round to three decimal places.`,
    },
    figure: [same(`N = ${c.parts},  s = ${c.factor}`)],
    answer: round(d, 3),
    decimals: 3,
    solution: t((n) => [`$D = \\f{ln N}{ln s} = \\f{ln ${c.parts}}{ln ${c.factor}}$ ≈ ${n(d, 3)}.`, `$D = \\f{ln N}{ln s} = \\f{ln ${c.parts}}{ln ${c.factor}}$ ≈ ${n(d, 3)}.`]),
    sketch: { type: 'stages', id: c.id },
    tiles: ['sonnenblume', 'blatt'],
  };
};

const ratioTask: Maker = (rand, r) => {
  const k = int(rand, 0, 2);
  const [a, b, c] = [0, 1, 2].map((i) => round(DOUBLINGS[k + i]!, 5)) as [number, number, number];
  const names = `r_{${k + 1}}|r_{${k + 2}}|r_{${k + 3}}`.split('|') as [string, string, string];
  if (r % 2 === 0) {
    const q = (b - a) / (c - b);
    return {
      question: L('Bei diesen Werten von r verdoppelt sich die Periode. Berechne das Verhältnis der Abstände zweier aufeinanderfolgender Verdopplungen. Runde auf zwei Nachkommastellen.', 'At these values of r the period doubles. Compute the ratio of the distances between successive doublings. Round to two decimal places.'),
      figure: [t((n) => [`$${names[0]}$ = ${n(a, 5)},  $${names[1]}$ = ${n(b, 5)},  $${names[2]}$ = ${n(c, 5)}`, `$${names[0]}$ = ${n(a, 5)},  $${names[1]}$ = ${n(b, 5)},  $${names[2]}$ = ${n(c, 5)}`])],
      answer: round(q, 2),
      decimals: 2,
      solution: t((n) => [`$\\f{${names[1]} − ${names[0]}}{${names[2]} − ${names[1]}} = \\f{${n(b - a, 5)}}{${n(c - b, 5)}}$ ≈ ${n(q, 2)}. Die Quotienten nähern sich δ ≈ 4,6692.`, `$\\f{${names[1]} − ${names[0]}}{${names[2]} − ${names[1]}} = \\f{${n(b - a, 5)}}{${n(c - b, 5)}}$ ≈ ${n(q, 2)}. The ratios approach δ ≈ 4.6692.`]),
      sketch: { type: 'feigen' },
      tiles: ['lupe', 'laptop'],
    };
  }
  const next = b + (b - a) / FEIGENBAUM;
  return {
    question: t((n) => [`Schätze mit δ ≈ ${n(4.669, 3)} die nächste Verdopplungsstelle nach $${names[1]}$. Runde auf drei Nachkommastellen.`, `Use δ ≈ ${n(4.669, 3)} to estimate the doubling point after $${names[1]}$. Round to three decimal places.`]),
    figure: [t((n) => [`$${names[0]}$ = ${n(a, 5)},  $${names[1]}$ = ${n(b, 5)}`, `$${names[0]}$ = ${n(a, 5)},  $${names[1]}$ = ${n(b, 5)}`])],
    answer: round(next, 3),
    decimals: 3,
    solution: t((n) => [`$${names[2]} ≈ ${names[1]} + \\f{${names[1]} − ${names[0]}}{δ}$ = ${n(b, 5)} + $\\f{${n(b - a, 5)}}{4,669}$ ≈ ${n(next, 3)}.`, `$${names[2]} ≈ ${names[1]} + \\f{${names[1]} − ${names[0]}}{δ}$ = ${n(b, 5)} + $\\f{${n(b - a, 5)}}{4.669}$ ≈ ${n(next, 3)}.`]),
    sketch: { type: 'feigen' },
    tiles: ['lupe', 'laptop'],
  };
};

export const DIRECTIONS: readonly Txt[] = [
  L('Beute nimmt zu, Räuber nehmen zu', 'Prey increases, predators increase'),
  L('Beute nimmt ab, Räuber nehmen zu', 'Prey decreases, predators increase'),
  L('Beute nimmt ab, Räuber nehmen ab', 'Prey decreases, predators decrease'),
  L('Beute nimmt zu, Räuber nehmen ab', 'Prey increases, predators decrease'),
];

const direction: Maker = (rand) => {
  const [c, d] = pick(rand, LV_SETS.cd);
  const a = pick(rand, LV_SETS.a);
  const b = pick(rand, LV_SETS.b);
  const [xe, ye] = lvEquilibrium({ a, b, c, d })!;
  const right = rand() < 0.5;
  const up = rand() < 0.5;
  const x = Math.round(xe * (right ? 1.5 : 0.5));
  const y = Math.round(ye * (up ? 1.5 : 0.5));
  // x′ > 0 genau dann, wenn y < a/b; y′ > 0 genau dann, wenn x > c/d
  const answer = right ? (up ? 1 : 0) : up ? 2 : 3;
  return {
    question: t((n) => [`Gerade leben x = ${n(x)} Beutetiere und y = ${n(y)} Räuber. Wie ändern sich die Bestände in diesem Augenblick?`, `At the moment there are x = ${n(x)} prey and y = ${n(y)} predators. How are the populations changing right now?`]),
    figure: [t((n) => [`x′ = ${n(a)}·x − ${n(b)}·x·y`, `x′ = ${n(a)}·x − ${n(b)}·x·y`]), t((n) => [`y′ = ${n(d, 3)}·x·y − ${n(c)}·y`, `y′ = ${n(d, 3)}·x·y − ${n(c)}·y`])],
    options: [...DIRECTIONS],
    answer,
    solution: t((n) => [
      `x′ = x·(${n(a)} − ${n(b)}·y) ist ${up ? 'negativ' : 'positiv'}, denn y ${up ? '>' : '<'} ${n(ye)}. y′ = y·(${n(d, 3)}·x − ${n(c)}) ist ${right ? 'positiv' : 'negativ'}, denn x ${right ? '>' : '<'} ${n(xe)}.`,
      `x′ = x·(${n(a)} − ${n(b)}·y) is ${up ? 'negative' : 'positive'} because y ${up ? '>' : '<'} ${n(ye)}. y′ = y·(${n(d, 3)}·x − ${n(c)}) is ${right ? 'positive' : 'negative'} because x ${right ? '>' : '<'} ${n(xe)}.`,
    ]),
    sketch: { type: 'food' },
    tiles: ['fuchs', 'wald'],
  };
};

const MAKERS: readonly Maker[] = [equilibrium, secondTerm, fixedValue, kochTask, sierpinskiTask, fact(BASIC_FACTS), stability, periodTask, dimensionTask, ratioTask, direction, fact(ADVANCED_FACTS)];

/** Aufgabe Nr. `n` (1–999); gleiche Nummer, gleiche Aufgabe. */
export function makeTask(n: number): Task {
  const nr = Math.max(1, Math.min(MAX_TASK, Math.round(n) || 1));
  const kind = ((nr - 1) % TASK_COUNT) + 1;
  const r = Math.floor((nr - 1) / TASK_COUNT);
  const rand = seededRandom(nr * 7919 + 17);
  const draft = MAKERS[kind - 1]!(rand, r);
  return { n: nr, kind, level: kind <= BASIC ? 'basic' : 'advanced', figure: null, options: null, decimals: 0, unit: '', ...draft };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

/** Eingabe lesen: Komma oder Punkt, echtes oder getipptes Minus, Bruch a/b, Einheit erlaubt. */
export function parseNumber(input: string): number | null {
  const s = input
    .trim()
    .replace(/−/g, '-')
    .replace(/\s*(cm|%)\s*$/u, '')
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
