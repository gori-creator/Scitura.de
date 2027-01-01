/** Die drei rechnerischen Verfahren in je vier Schritten; alles wird mit Brüchen gerechnet. */
import { frac, fracText, generalText, normalOf, normalText, pointText, solve, value, type Frac, type Lang, type Line, type Solution } from './model';

export const METHODS = ['equate', 'insert', 'add'] as const;
export type Method = (typeof METHODS)[number];

export const SYSTEMS: readonly { a: Line; b: Line }[] = [
  { a: { a: 2, b: 1, c: 7 }, b: { a: 1, b: -1, c: -1 } },
  { a: { a: 3, b: 2, c: 8 }, b: { a: 1, b: -2, c: 0 } },
  { a: { a: 1, b: 2, c: 4 }, b: { a: 3, b: -4, c: 2 } },
  { a: { a: 2, b: 4, c: 4 }, b: { a: 3, b: -2, c: -10 } },
  { a: { a: 2, b: 1, c: 3 }, b: { a: 4, b: -1, c: 2 } },
  { a: { a: 2, b: 1, c: 4 }, b: { a: 4, b: 2, c: -2 } },
  { a: { a: 1, b: -2, c: -2 }, b: { a: -2, b: 4, c: 4 } },
];

export const sub = (x: Frac, y: Frac): Frac => frac(x.num * y.den - y.num * x.den, x.den * y.den);
export const mulF = (x: Frac, y: Frac): Frac => frac(x.num * y.num, x.den * y.den);
export const scale = (l: Line, k: number): Line => ({ a: l.a * k, b: l.b * k, c: l.c * k });
export const addLines = (p: Line, q: Line): Line => ({ a: p.a + q.a, b: p.b + q.b, c: p.c + q.c });

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

/** Faktoren, mit denen y beim Addieren wegfällt. */
export function factors(p: Line, q: Line): [number, number] {
  const m = Math.abs(p.b * q.b) / gcd(p.b, q.b);
  const k1 = m / Math.abs(p.b);
  const k2 = (m / Math.abs(q.b)) * (Math.sign(p.b) === Math.sign(q.b) ? -1 : 1);
  return [k1, k2];
}

export interface Step {
  title: [string, string];
  /** Rechenzeilen; `spoil`: gehört schon zur Lösung und wird verdeckt. */
  lines: { text: string; spoil?: boolean }[];
  /** Was der Schritt im Bild bedeutet. */
  picture: [string, string];
}

/** Zahl in Klammern, wenn sie negativ ist. */
const par = (f: Frac, l: Lang) => (f.num < 0 ? `(${fracText(f, l)})` : fracText(f, l));

/** „−3x“, „x“, „1/2 x“. */
function times(f: Frac, l: Lang): string {
  if (f.num === 0) return '0';
  const s = f.num < 0 ? '−' : '';
  const a = { num: Math.abs(f.num), den: f.den };
  return `${s}${a.num === a.den ? '' : fracText(a, l)}${fracText(a, l).includes('/') ? ' ' : ''}x`;
}

/** „k · x = r“ bis zur Lösung; ohne x bleibt eine wahre oder falsche Aussage. */
function finish(k: Frac, r: Frac, l: Lang): { text: string; spoil: boolean }[] {
  const say = (de: string, en: string) => (l === 'en' ? en : de);
  if (k.num === 0) return [{ text: `0 = ${fracText(r, l)} ${r.num === 0 ? say('✓ immer wahr', '✓ always true') : say('✗ falsch', '✗ false')}`, spoil: true }];
  const out = [{ text: `${times(k, l)} = ${fracText(r, l)}`, spoil: true }];
  if (k.num !== k.den) out.push({ text: `x = ${fracText(frac(r.num * k.den, r.den * k.num), l)}`, spoil: true });
  return out;
}

/** Term „mx + t“ der Normalform. */
const rhs = (g: Line, l: Lang) => normalText(g, l).replace(/^y = /, '');

export function steps(p: Line, q: Line, method: Method, l: Lang): Step[] {
  const say = (de: string, en: string) => (l === 'en' ? en : de);
  const sol: Solution = solve(p, q);
  const np = normalOf(p);
  const nq = normalOf(q);
  if (np.kind !== 'normal' || nq.kind !== 'normal') return [];
  const dot = l === 'en' ? '×' : '·';
  const end: Step =
    sol.kind === 'unique'
      ? {
          title: ['y berechnen', 'Find y'],
          lines: [
            { text: `y = ${rhsAt(np.m, np.t, sol.x, l, dot)} = ${fracText(sol.y, l)}`, spoil: true },
            { text: `${say('L', 'S')} = {${pointText(sol.x, sol.y, l)}}`, spoil: true },
          ],
          picture: ['x und y zusammen sind der Schnittpunkt S.', 'x and y together are the intersection S.'],
        }
      : {
          title: ['Deuten', 'Interpret'],
          lines: [{ text: sol.kind === 'parallel' ? `${say('L', 'S')} = { }` : say('L: alle Punkte der Geraden', 'S: all points on the line'), spoil: true }],
          picture: sol.kind === 'parallel' ? ['Die Geraden sind parallel: kein gemeinsamer Punkt.', 'The lines are parallel: no common point.'] : ['Beide Gleichungen beschreiben dieselbe Gerade.', 'Both equations describe the same line.'],
        };
  const solvedPic: [string, string] = sol.kind === 'unique' ? ['Die Gleichung ohne y ist eine senkrechte Gerade durch S.', 'The equation without y is a vertical line through S.'] : ['Kein x mehr da: Die Geraden haben dieselbe Steigung.', 'No x left: the lines have the same slope.'];
  const same: [string, string] = ['Umformen ändert die Geraden nicht.', 'Rearranging does not change the lines.'];
  if (method === 'equate')
    return [
      { title: ['Beide nach y auflösen', 'Solve both for y'], lines: [{ text: `I: ${normalText(p, l)}` }, { text: `II: ${normalText(q, l)}` }], picture: same },
      { title: ['Gleichsetzen', 'Equate'], lines: [{ text: `${rhs(p, l)} = ${rhs(q, l)}` }], picture: ['Gesucht ist das x, bei dem beide Geraden gleich hoch sind.', 'We want the x where both lines have the same height.'] },
      { title: ['Nach x auflösen', 'Solve for x'], lines: finish(sub(np.m, nq.m), sub(nq.t, np.t), l), picture: solvedPic },
      end,
    ];
  if (method === 'insert') {
    const sx = q.a === 0 ? '' : `${times(frac(q.a), l)} `;
    const k = Math.abs(q.b) === 1 ? '' : `${Math.abs(q.b)} ${dot} `;
    return [
      { title: ['I nach y auflösen', 'Solve I for y'], lines: [{ text: `I: ${normalText(p, l)}` }], picture: same },
      { title: ['In II einsetzen', 'Substitute into II'], lines: [{ text: `${sx}${q.b < 0 ? '−' : sx ? '+' : ''} ${k}(${rhs(p, l)}) = ${fracText(frac(q.c), l)}` }], picture: ['Jetzt gilt: Der Punkt liegt auf I und auf II.', 'Now the point lies on I and on II.'] },
      { title: ['Nach x auflösen', 'Solve for x'], lines: finish(frac(q.a * np.m.den + q.b * np.m.num, np.m.den), frac(q.c * np.t.den - q.b * np.t.num, np.t.den), l), picture: solvedPic },
      end,
    ];
  }
  const [k1, k2] = factors(p, q);
  const sum = addLines(scale(p, k1), scale(q, k2));
  const row = (name: string, g: Line, k: number) => ({ text: k === 1 ? `${name}: ${generalText(g, l)}` : `${name} ${dot} ${k < 0 ? `(−${Math.abs(k)})` : k}: ${generalText(scale(g, k), l)}` });
  return [
    { title: ['Gegenzahlen vor y', 'Opposite numbers before y'], lines: [row('I', p, k1), row('II', q, k2)], picture: k1 === 1 && k2 === 1 ? ['Vor y stehen schon Gegenzahlen.', 'The numbers before y are already opposites.'] : ['Malnehmen ändert die Geraden nicht.', 'Multiplying does not change the lines.'] },
    { title: ['Addieren: y fällt weg', 'Add: y disappears'], lines: [finish(frac(sum.a), frac(sum.c), l)[0]!], picture: solvedPic },
    { title: ['Nach x auflösen', 'Solve for x'], lines: sum.a === 0 ? [{ text: say('kein x mehr da', 'no x left'), spoil: true }] : [{ text: `x = ${fracText(frac(sum.c, sum.a), l)}`, spoil: true }], picture: solvedPic },
    end,
  ];
}

function rhsAt(m: Frac, t: Frac, x: Frac, l: Lang, dot: string): string {
  const mx = m.num === m.den ? fracText(x, l) : m.num === -m.den ? `−${par(x, l)}` : `${fracText(m, l)} ${dot} ${par(x, l)}`;
  if (t.num === 0) return mx;
  return `${mx} ${t.num < 0 ? '−' : '+'} ${fracText({ num: Math.abs(t.num), den: t.den }, l)}`;
}

/* ───── Einkauf: zwei Tüten Obst, gesucht die Einzelpreise (in Cent) ───── */

export interface Bag {
  apples: number;
  bananas: number;
}
export interface Shopping {
  one: Bag;
  two: Bag;
  /** Preise in Cent. */
  apple: number;
  banana: number;
}

export const SHOPPING: readonly Shopping[] = [
  { one: { apples: 3, bananas: 2 }, two: { apples: 1, bananas: 2 }, apple: 50, banana: 40 },
  { one: { apples: 2, bananas: 3 }, two: { apples: 2, bananas: 1 }, apple: 60, banana: 35 },
  { one: { apples: 1, bananas: 2 }, two: { apples: 3, bananas: 4 }, apple: 45, banana: 30 },
  { one: { apples: 2, bananas: 1 }, two: { apples: 1, bananas: 3 }, apple: 55, banana: 40 },
  { one: { apples: 1, bananas: 2 }, two: { apples: 2, bananas: 4 }, apple: 40, banana: 40 },
];

export const cost = (b: Bag, s: Pick<Shopping, 'apple' | 'banana'>): number => b.apples * s.apple + b.bananas * s.banana;

export interface Plan {
  /** So oft wird Einkauf I genommen, damit eine Sorte gleich oft vorkommt. */
  k: number;
  /** Diese Sorte fällt beim Vergleichen weg. */
  gone: 'apples' | 'bananas';
  /** Größerer minus kleinerer Einkauf. */
  big: 1 | 2;
  rest: Bag;
  /** Keine neue Auskunft: Es bleibt nichts übrig. */
  useless: boolean;
}

export function plan(s: Shopping): Plan {
  let k = 1;
  let gone: Plan['gone'] = 'bananas';
  if (s.one.bananas === s.two.bananas) gone = 'bananas';
  else if (s.one.apples === s.two.apples) gone = 'apples';
  else k = s.two.bananas / s.one.bananas;
  const one = { apples: s.one.apples * k, bananas: s.one.bananas * k };
  const d = { apples: one.apples - s.two.apples, bananas: one.bananas - s.two.bananas };
  const big = d.apples + d.bananas >= 0 ? 1 : 2;
  const rest = { apples: Math.abs(d.apples), bananas: Math.abs(d.bananas) };
  return { k, gone, big, rest, useless: rest.apples + rest.bananas === 0 };
}

/* ───── Treffpunkt von Fahrrad und Auto (Zeit in Stunden, Weg in Kilometern) ───── */

export interface Trip {
  /** Auto fährt hinterher oder kommt entgegen. */
  toward: boolean;
  bike: number;
  car: number;
  gap: number;
}

export const bikeAt = (t: Trip, h: number): number => (t.toward ? 0 : t.gap) + t.bike * h;
export const carAt = (t: Trip, h: number): number => (t.toward ? t.gap - t.car * h : t.car * h);

/** Zeit bis zum Treffen in Stunden als Bruch (null: das Auto ist nicht schneller). */
export function meeting(t: Trip): { h: Frac; km: Frac } | null {
  const v = t.toward ? t.bike + t.car : t.car - t.bike;
  if (v <= 0) return null;
  return { h: frac(t.gap, v), km: frac(t.toward ? t.bike * t.gap : t.car * t.gap, v) };
}

/** Dargestellte Zeit in Stunden. */
export function tripSpan(t: Trip): number {
  if (t.toward) return t.gap / t.car;
  const m = meeting(t);
  const raw = m ? value(m.h) * 1.35 : 1;
  return [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 5].find((x) => x >= raw - 1e-9) ?? 5;
}
