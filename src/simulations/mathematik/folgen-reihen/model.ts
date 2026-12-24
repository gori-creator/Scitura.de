/**
 * Folgen und Reihen: die ganze Rechenlogik ohne Zeichencode.
 *
 * Zählweise überall: Das erste Folgenglied ist a₁ (n = 1, 2, 3, …). Nur die
 * Stufen der Koch-Kurve und die Jahre beim Sparen beginnen bei 0 (dort ist
 * „0“ der Ausgangszustand).
 */

/* ---------------- Zahlen ---------------- */

export const round = (x: number, d: number): number => {
  const f = 10 ** d;
  return Math.round((x + Math.sign(x) * 1e-9) * f) / f;
};

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x || 1;
}

/** Bruch in gekürzter Form; der Nenner ist positiv. */
export interface Ratio {
  num: number;
  den: number;
}

export function ratio(num: number, den: number): Ratio {
  const s = den < 0 ? -1 : 1;
  const g = gcd(num, den);
  return { num: (s * num) / g, den: (s * den) / g };
}

export const value = (r: Ratio): number => r.num / r.den;

/** Auswahlwerte für den Quotienten q. Brüche bleiben Brüche (1/3 ist genau einstellbar). */
export const Q_IDS = ['-2', '-1', '-0.75', '-2/3', '-0.5', '-1/3', '0.1', '0.25', '1/3', '0.5', '2/3', '0.75', '0.9', '1', '1.1', '1.5', '2', '3'] as const;
export type QId = (typeof Q_IDS)[number];

export function qRatio(id: string): Ratio {
  const slash = id.split('/');
  if (slash.length === 2) return ratio(Number(slash[0]), Number(slash[1]));
  const x = Number(id);
  if (!Number.isFinite(x)) return { num: 1, den: 2 };
  const den = 100;
  return ratio(Math.round(x * den), den);
}
export const qValue = (id: string): number => value(qRatio(id));

/* ---------------- Muster (Ansicht „Entdecken“) ---------------- */

export const PATTERN_IDS = ['dreieck', 'quadrat', 'rechteck', 'hoelzer', 'tische', 'doppel', 'fibonacci', 'kreis'] as const;
export type PatternId = (typeof PATTERN_IDS)[number];

/** Größtes Glied, dessen Figur noch gezeichnet wird. */
export const PATTERN_MAX: Record<PatternId, number> = {
  dreieck: 10,
  quadrat: 10,
  rechteck: 9,
  hoelzer: 10,
  tische: 10,
  doppel: 8,
  fibonacci: 10,
  kreis: 6,
};

/** Größtes Gebiet, das n Punkte auf einem Kreis durch alle Sehnen höchstens ergeben (allgemeine Lage). */
export const circleRegions = (n: number): number => binomial(n, 4) + binomial(n, 2) + 1;

export function binomial(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

export function fibonacci(n: number): number {
  let a = 1;
  let b = 1;
  for (let i = 3; i <= n; i++) [a, b] = [b, a + b];
  return n <= 2 ? 1 : b;
}

export function patternTerm(id: PatternId, n: number): number {
  switch (id) {
    case 'dreieck':
      return (n * (n + 1)) / 2;
    case 'quadrat':
      return n * n;
    case 'rechteck':
      return n * (n + 1);
    case 'hoelzer':
      return 3 * n + 1;
    case 'tische':
      return 2 * n + 2;
    case 'doppel':
      return 2 ** (n - 1);
    case 'fibonacci':
      return fibonacci(n);
    case 'kreis':
      return circleRegions(n);
  }
}

/** Die ersten `count` Glieder. */
export const patternTerms = (id: PatternId, count: number): number[] => Array.from({ length: count }, (_, i) => patternTerm(id, i + 1));

/** Rekursiv berechnete Glieder (ohne die explizite Formel); zum Vergleich und für Tests. */
export function recursiveTerms(id: PatternId, count: number): number[] | null {
  if (id === 'kreis') return null;
  const out: number[] = [];
  for (let n = 1; n <= count; n++) {
    const prev = out[n - 2] ?? 0;
    let a: number;
    switch (id) {
      case 'dreieck':
        a = n === 1 ? 1 : prev + n;
        break;
      case 'quadrat':
        a = n === 1 ? 1 : prev + 2 * n - 1;
        break;
      case 'rechteck':
        a = n === 1 ? 2 : prev + 2 * n;
        break;
      case 'hoelzer':
        a = n === 1 ? 4 : prev + 3;
        break;
      case 'tische':
        a = n === 1 ? 4 : prev + 2;
        break;
      case 'doppel':
        a = n === 1 ? 1 : 2 * prev;
        break;
      default:
        a = n <= 2 ? 1 : prev + out[n - 3]!;
    }
    out.push(a);
  }
  return out;
}

/* ---------------- Arithmetisch und geometrisch ---------------- */

export const arithTerm = (a: number, d: number, n: number): number => a + (n - 1) * d;
export const geomTerm = (a: number, q: number, n: number): number => a * q ** (n - 1);
/** Summe der ersten n Glieder: n·(a₁ + aₙ)/2. */
export const arithSum = (a: number, d: number, n: number): number => (n * (2 * a + (n - 1) * d)) / 2;
export const geomSum = (a: number, q: number, n: number): number => (q === 1 ? n * a : (a * (1 - q ** n)) / (1 - q));
/** Wert der unendlichen geometrischen Reihe, null bei Divergenz. */
export function geomLimit(a: number, q: number): number | null {
  if (a === 0) return 0;
  return Math.abs(q) < 1 ? a / (1 - q) : null;
}

/** Summe der ersten n ungeraden Zahlen. */
export const oddSum = (n: number): number => n * n;

/* ---------------- Grenzwert mit ε-Streifen ---------------- */

export const SEQ_IDS = ['inv', 'ratio', 'altinv', 'geom', 'euler', 'konst', 'zwei', 'alt', 'lin'] as const;
export type SeqId = (typeof SEQ_IDS)[number];

export const EPS_IDS = ['0.5', '0.2', '0.1', '0.05', '0.02', '0.01', '0.005', '0.001'] as const;
export type EpsId = (typeof EPS_IDS)[number];

export const CONSTANT = 2;

export function seqTerm(id: SeqId, n: number, q: number): number {
  const sign = n % 2 === 0 ? 1 : -1;
  switch (id) {
    case 'inv':
      return 1 / n;
    case 'ratio':
      return n / (n + 1);
    case 'altinv':
      return sign / n;
    case 'geom':
      return q ** n;
    case 'euler':
      return (1 + 1 / n) ** n;
    case 'konst':
      return CONSTANT;
    case 'zwei':
      return (sign * n) / (n + 1);
    case 'alt':
      return sign;
    case 'lin':
      return n / 4;
  }
}

/** Grenzwert der Folge, null wenn sie divergiert. */
export function seqLimit(id: SeqId, qid: string): number | null {
  switch (id) {
    case 'inv':
    case 'altinv':
      return 0;
    case 'ratio':
      return 1;
    case 'geom': {
      const q = qValue(qid);
      return Math.abs(q) < 1 ? 0 : q === 1 ? 1 : null;
    }
    case 'euler':
      return Math.E;
    case 'konst':
      return CONSTANT;
    default:
      return null;
  }
}

/** Glied als exakter Bruch aus ganzen Zahlen (BigInt); null bei (1 + 1/n)ⁿ. */
function exactTerm(id: SeqId, n: number, qid: string): [bigint, bigint] | null {
  const big = BigInt(n);
  const sign = n % 2 === 0 ? BigInt(1) : BigInt(-1);
  const one = BigInt(1);
  switch (id) {
    case 'inv':
      return [one, big];
    case 'ratio':
      return [big, big + one];
    case 'altinv':
      return [sign, big];
    case 'geom': {
      const q = qRatio(qid);
      return [BigInt(q.num) ** big, BigInt(q.den) ** big];
    }
    case 'konst':
      return [BigInt(CONSTANT), one];
    case 'zwei':
      return [sign * big, big + one];
    case 'alt':
      return [sign, one];
    case 'lin':
      return [big, BigInt(4)];
    case 'euler':
      return null;
  }
}

/** Zahl mit höchstens drei Nachkommastellen als Bruch mit Nenner 1000. */
const thousandth = (x: number): [bigint, bigint] => [BigInt(Math.round(x * 1000)), BigInt(1000)];

const absBig = (x: bigint): bigint => (x < BigInt(0) ? -x : x);

/**
 * Liegt aₙ im Streifen, also |aₙ − g| < ε? Für die rationalen Folgen exakt mit
 * ganzen Zahlen gerechnet, damit Rundungsfehler an der Grenze nichts ändern
 * (bei g = 1, ε = 0,1 liegt a₉ = 9/10 nicht im Streifen).
 * g ist auf Tausendstel genau oder die Zahl e.
 */
export function inside(id: SeqId, n: number, qid: string, g: number, eps: number): boolean {
  const t = exactTerm(id, n, qid);
  if (!t || Math.abs(g - Math.round(g * 1000) / 1000) > 1e-9) return Math.abs(seqTerm(id, n, qValue(qid)) - g) < eps;
  const [a, b] = t;
  const [c, d] = thousandth(g);
  const [e, f] = thousandth(eps);
  const num = absBig(a * d - c * b);
  const den = absBig(b * d);
  return num * f < e * den;
}

/** Ab diesem Index wird geprüft, wie es „am Ende“ aussieht. */
const farIndex = (id: SeqId): number => (id === 'geom' ? 400 : 1_000_000);
const SCAN = 3000;

/**
 * Kleinstes N, sodass alle Glieder ab a_N im Streifen um g liegen; null, wenn
 * es kein solches N gibt (dann liegen unendlich viele Glieder außerhalb).
 */
export function indexN(id: SeqId, qid: string, g: number, eps: number): number | null {
  const lim = seqLimit(id, qid);
  // Ohne Grenzwert liegen bei diesen Folgen (ε ≤ 0,5) stets unendlich viele außerhalb
  if (lim === null) return null;
  const far = farIndex(id);
  if (!inside(id, far, qid, g, eps) || !inside(id, far + 1, qid, g, eps)) return null;
  if (Math.abs(g - lim) < 1e-12) {
    // Abstand zum Grenzwert fällt monoton: verdoppeln, dann halbieren
    if (inside(id, 1, qid, g, eps)) return 1;
    let lo = 1;
    let hi = 2;
    while (!inside(id, hi, qid, g, eps) && hi < far) {
      lo = hi;
      hi *= 2;
    }
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);
      if (inside(id, mid, qid, g, eps)) hi = mid;
      else lo = mid;
    }
    return hi;
  }
  const scan = id === 'geom' ? 200 : SCAN;
  let last = 0;
  for (let n = 1; n <= scan; n++) if (!inside(id, n, qid, g, eps)) last = n;
  return last + 1;
}

/** Wie viele der ersten `count` Glieder liegen im Streifen? */
export function countInside(id: SeqId, qid: string, g: number, eps: number, count: number): number {
  let k = 0;
  for (let n = 1; n <= count; n++) if (inside(id, n, qid, g, eps)) k++;
  return k;
}

/** Rechtes Ende des Ausschnitts, sodass N gut zu sehen ist. */
export function windowFor(N: number | null): number {
  if (N === null || N <= 24) return 30;
  return Math.ceil((N * 1.35) / 10) * 10;
}

/* ---------------- Reihen ---------------- */

export const SERIES_IDS = ['geom', 'harm', 'quad', 'tele'] as const;
export type SeriesId = (typeof SERIES_IDS)[number];

export function harmonic(n: number): number {
  let s = 0;
  // Von hinten summieren: kleine Zahlen zuerst, weniger Rundungsfehler
  for (let k = n; k >= 1; k--) s += 1 / k;
  return s;
}

export function quadSum(n: number): number {
  let s = 0;
  for (let k = n; k >= 1; k--) s += 1 / (k * k);
  return s;
}

/** Teleskopsumme Σ 1/(k·(k+1)) = 1 − 1/(n+1). */
export const teleSum = (n: number): number => 1 - 1 / (n + 1);

export function seriesTerm(id: SeriesId, k: number, a: number, q: number): number {
  if (id === 'geom') return geomTerm(a, q, k);
  if (id === 'harm') return 1 / k;
  if (id === 'quad') return 1 / (k * k);
  return 1 / (k * (k + 1));
}

export function seriesPartial(id: SeriesId, n: number, a: number, q: number): number {
  if (id === 'geom') return geomSum(a, q, n);
  if (id === 'harm') return harmonic(n);
  if (id === 'quad') return quadSum(n);
  return teleSum(n);
}

export function seriesValue(id: SeriesId, a: number, q: number): number | null {
  if (id === 'geom') return geomLimit(a, q);
  if (id === 'harm') return null;
  if (id === 'quad') return (Math.PI * Math.PI) / 6;
  return 1;
}

/** Blöcke der harmonischen Reihe: 1, 1/2, (1/3+1/4), (1/5+…+1/8), … */
export function harmonicBlock(j: number): { from: number; to: number; sum: number } {
  const from = j <= 1 ? j + 1 : 2 ** (j - 1) + 1;
  const to = j === 0 ? 1 : 2 ** j;
  let sum = 0;
  for (let k = to; k >= from; k--) sum += 1 / k;
  return { from, to, sum };
}

/** Kleinstes n, für das Hₙ > s ist (nur für kleine s). */
export function harmonicExceeds(s: number): number {
  let sum = 0;
  let n = 0;
  while (sum <= s && n < 5_000_000) sum += 1 / ++n;
  return n;
}

/* ---------------- Sparen und Kredit ---------------- */

/** Kaufmännisch auf Cent runden. */
export const cent = (x: number): number => round(x, 2) || 0;

export interface YearRow {
  year: number;
  /** Stand am Jahresanfang */
  start: number;
  interest: number;
  /** Einzahlung bzw. Rate */
  pay: number;
  end: number;
}

/** Sparplan: jedes Jahr Rate R, am Jahresanfang (`begin`) oder am Jahresende. Zinsen jedes Jahr auf Cent gerundet. */
export function savingsLedger(rate: number, percent: number, years: number, begin: boolean): YearRow[] {
  const rows: YearRow[] = [];
  let k = 0;
  for (let year = 1; year <= years; year++) {
    const interest = cent(((begin ? k + rate : k) * percent) / 100);
    const end = cent(k + interest + rate);
    rows.push({ year, start: k, interest, pay: rate, end });
    k = end;
  }
  return rows;
}

/** Endkapital nach der Formel (geometrische Reihe), ohne Zwischenrunden. */
export function savingsFormula(rate: number, percent: number, years: number, begin: boolean): number {
  const q = 1 + percent / 100;
  if (percent === 0) return rate * years;
  const k = (rate * (q ** years - 1)) / (q - 1);
  return begin ? k * q : k;
}

/** Kredit: Restschuld S, Jahreszins, gleiche Rate am Jahresende. Die letzte Rate ist kleiner. */
export function loanLedger(sum: number, percent: number, rate: number, years: number): YearRow[] {
  const rows: YearRow[] = [];
  let debt = sum;
  for (let year = 1; year <= years && debt > 0; year++) {
    const interest = cent((debt * percent) / 100);
    const pay = Math.min(rate, cent(debt + interest));
    const end = cent(debt + interest - pay);
    rows.push({ year, start: debt, interest, pay, end });
    debt = end;
  }
  return rows;
}

/** Jahre bis zur Schuldenfreiheit; null, wenn die Rate die Zinsen nicht übersteigt. */
export function loanYears(sum: number, percent: number, rate: number): number | null {
  if (rate <= cent((sum * percent) / 100)) return null;
  const rows = loanLedger(sum, percent, rate, 2000);
  return rows.length && rows[rows.length - 1]!.end <= 0 ? rows.length : null;
}

/** Restschuld nach t Jahren nach der Formel: S·qᵗ − R·(qᵗ − 1)/(q − 1). */
export function loanFormula(sum: number, percent: number, rate: number, years: number): number {
  const q = 1 + percent / 100;
  if (percent === 0) return sum - rate * years;
  return sum * q ** years - (rate * (q ** years - 1)) / (q - 1);
}

/* ---------------- Springender Ball ---------------- */

/** Fallbeschleunigung in m/s² (üblicher Schulwert; Normwert 9,80665). */
export const G = 9.81;

/** Höhe nach dem k-ten Aufprall. */
export const bounceHeight = (h: number, q: number, k: number): number => h * q ** k;
/** Weg bis zum n-ten Aufprall (n ≥ 1): h + 2·h·(q + … + qⁿ⁻¹). */
export const bouncePath = (h: number, q: number, n: number): number => h + 2 * h * q * geomSum(1, q, n - 1);
export const bouncePathTotal = (h: number, q: number): number => (h * (1 + q)) / (1 - q);
export const fallTime = (h: number): number => Math.sqrt((2 * h) / G);
/** Zeit bis zum n-ten Aufprall. Jede Sprungdauer ist √q mal so lang wie die vorige. */
export function bounceTime(h: number, q: number, n: number): number {
  const s = Math.sqrt(q);
  return fallTime(h) * (1 + 2 * s * geomSum(1, s, n - 1));
}
export function bounceTimeTotal(h: number, q: number): number {
  const s = Math.sqrt(q);
  return (fallTime(h) * (1 + s)) / (1 - s);
}

/* ---------------- Periodische Dezimalzahlen ---------------- */

export const DEC_IDS = ['9', '3', '1', '27', '142857', '16'] as const;
export type DecId = (typeof DEC_IDS)[number];

export interface Decimal {
  /** Ziffern vor der Periode (nach dem Komma) */
  prefix: string;
  period: string;
}

export const DECIMALS: Record<DecId, Decimal> = {
  '9': { prefix: '', period: '9' },
  '3': { prefix: '', period: '3' },
  '1': { prefix: '', period: '1' },
  '27': { prefix: '', period: '27' },
  '142857': { prefix: '', period: '142857' },
  '16': { prefix: '1', period: '6' },
};

/** Bruch zur periodischen Dezimalzahl 0,prefix(period). */
export function decimalFraction(d: Decimal): Ratio {
  const m = 10 ** d.prefix.length;
  const nines = 10 ** d.period.length - 1;
  return ratio(Number(d.prefix || '0') * nines + Number(d.period), m * nines);
}

/** Ziffern nach dem Komma nach n Perioden. */
export const decimalDigits = (d: Decimal, n: number): string => d.prefix + d.period.repeat(n);

/** Rest zwischen dem Grenzwert und der Teilsumme nach n Perioden: Zahl × 10^(−Stellen). */
export function decimalGap(d: Decimal, n: number): { factor: Ratio; places: number } {
  const nines = 10 ** d.period.length - 1;
  return { factor: ratio(Number(d.period), nines), places: d.prefix.length + n * d.period.length };
}

/* ---------------- Koch-Kurve ---------------- */

/** Zahl der Seiten der Schneeflocke in Stufe n (Stufe 0 = Dreieck). */
export const kochSides = (n: number): number => 3 * 4 ** n;
/** Seitenlänge bei Ausgangsseite s. */
export const kochLength = (s: number, n: number): number => s / 3 ** n;
export const kochPerimeter = (s: number, n: number): number => kochSides(n) * kochLength(s, n);
/** Flächeninhalt als Vielfaches des Ausgangsdreiecks. */
export const kochArea = (n: number): number => 8 / 5 - (3 / 5) * (4 / 9) ** n;
export const KOCH_LIMIT = 8 / 5;

export type Point = readonly [number, number];

/** Eckpunkte der Schneeflocke in Stufe n auf einem Dreieck mit Umkreisradius 1. */
export function kochPoints(n: number): Point[] {
  let pts: Point[] = [0, 1, 2].map((i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
    return [Math.cos(a), Math.sin(a)] as Point;
  });
  const c = Math.cos(-Math.PI / 3);
  const s = Math.sin(-Math.PI / 3);
  for (let k = 0; k < n; k++) {
    const next: Point[] = [];
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length]!;
      const dx = (q[0] - p[0]) / 3;
      const dy = (q[1] - p[1]) / 3;
      const a: Point = [p[0] + dx, p[1] + dy];
      const b: Point = [p[0] + 2 * dx, p[1] + 2 * dy];
      // Spitze nach außen
      next.push(p, a, [a[0] + dx * c - dy * s, a[1] + dx * s + dy * c], b);
    });
    pts = next;
  }
  return pts;
}

/** Flächeninhalt eines Vielecks (Gaußsche Trapezformel). */
export function polygonArea(pts: readonly Point[]): number {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!;
    const q = pts[(i + 1) % pts.length]!;
    a += p[0] * q[1] - q[0] * p[1];
  }
  return Math.abs(a) / 2;
}

/** Punkte auf dem Einheitskreis in allgemeiner Lage (Winkel in Grad). */
export const CIRCLE_ANGLES: readonly number[] = [-90, -25, 28, 92, 155, 222];
