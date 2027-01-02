/** Rechenlogik „Stammzellen und Entwicklung“: Zellstammbaum, Potenz, zwei Schaltergene, iPS, Nachwachsen. */

export const clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));

/* ---------- Frühe Entwicklung ---------- */

export type Stage = 'zygote' | 'zwei' | 'vier' | 'acht' | 'morula' | 'blasto' | 'einnistung' | 'blaetter';
export const T_MAX = 21;

/** Stadium am Tag t (gerundete Lehrbuchangaben beim Menschen) */
export function stageAt(t: number): Stage {
  const early: Stage[] = ['zygote', 'zwei', 'vier', 'acht', 'morula', 'blasto'];
  if (t < 6) return early[Math.max(0, Math.floor(t))]!;
  return t < 15 ? 'einnistung' : 'blaetter';
}

/** Teilungen bis zum Stadium (Modell); `null` ab der Einnistung, dort wird nicht mehr gezählt */
export function generation(s: Stage): number | null {
  const i = (['zygote', 'zwei', 'vier', 'acht', 'morula', 'blasto'] as Stage[]).indexOf(s);
  return i < 0 ? null : i;
}

/** höchstens 2ⁿ Zellen nach n Teilungen */
export const cellsAfter = (n: number): number => 2 ** n;

/** kleinste Zahl der Teilungen, mit der mindestens `cells` Zellen möglich sind */
export function divisionsFor(cells: number): number {
  let n = 0;
  while (2 ** n < cells) n++;
  return n;
}

/*
 * Zellstammbaum: Zelle 1 ist die Zygote, die Töchter der Zelle k sind 2k und 2k + 1.
 * Die frühe Blastozyste hat im Modell die Zellen 32 bis 63.
 */
export const MARK_MAX = 63;

/** stammt `cell` von `mark` ab (oder ist selbst markiert)? */
export function descends(cell: number, mark: number): boolean {
  if (mark < 1) return false;
  let c = cell;
  while (c > mark) c = Math.floor(c / 2);
  return c === mark;
}

/** innere Zellmasse der Modell-Blastozyste: jede vierte Zelle (Zuordnung ausgedacht) */
export const isInner = (cell: number): boolean => cell >= 32 && cell % 4 === 1;

/** Nachkommen einer Zelle unter den 32 Zellen der Modell-Blastozyste: innen und außen */
export function offspring(mark: number): { inner: number; outer: number } {
  let inner = 0;
  let outer = 0;
  for (let c = 32; c < 64; c++)
    if (descends(c, mark)) {
      if (isInner(c)) inner++;
      else outer++;
    }
  return { inner, outer };
}

/* ---------- Potenz ---------- */

export const GOALS = ['mutterkuchen', 'nerv', 'muskel', 'darm', 'rot', 'weiss', 'platt', 'haut'] as const;
export type Goal = (typeof GOALS)[number];
export const STARTS = ['zygote', 'es', 'blut', 'hautsz', 'koerper'] as const;
export type Start = (typeof STARTS)[number];
export type Potency = 'toti' | 'pluri' | 'multi' | 'uni' | 'spez';

export const POTENCY: Record<Start, Potency> = { zygote: 'toti', es: 'pluri', blut: 'multi', hautsz: 'uni', koerper: 'spez' };

/** Zelltypen, die aus der Startzelle natürlicherweise entstehen (Auswahl); `koerper` ist eine Nervenzelle und bleibt eine */
export const REACH: Record<Start, readonly Goal[]> = {
  zygote: GOALS,
  es: ['nerv', 'muskel', 'darm', 'rot', 'weiss', 'platt', 'haut'],
  blut: ['rot', 'weiss', 'platt'],
  hautsz: ['haut'],
  koerper: ['nerv'],
};

export const reaches = (z: Start, ziel: Goal): boolean => REACH[z].includes(ziel);

/* ---------- Zwei Schaltergene ---------- */

export const HEMM = 9;
export interface Genes {
  a: number;
  b: number;
}

/** Startwerte: das Signal von −10 (stößt B an) bis +10 (stößt A an) */
export const startOf = (sig: number): Genes => ({ a: 0.45 + sig / 200, b: 0.45 - sig / 200 });

/** Änderung je Zeit: dA/dt = 1/(1 + 9·B²) − A; ein abgeschaltetes Gen liefert nichts */
export function slope(x: Genes, onA = true, onB = true): Genes {
  return { a: (onA ? 1 / (1 + HEMM * x.b * x.b) : 0) - x.a, b: (onB ? 1 / (1 + HEMM * x.a * x.a) : 0) - x.b };
}

export const DT = 0.05;
export const T_END = 40;

/** Verlauf in Schritten von `DT` bis `T_END` (Runge-Kutta 4. Ordnung) */
export function course(start: Genes, onA = true, onB = true): Genes[] {
  let x: Genes = { a: onA ? start.a : 0, b: onB ? start.b : 0 };
  const out = [x];
  const add = (p: Genes, k: Genes, h: number): Genes => ({ a: p.a + h * k.a, b: p.b + h * k.b });
  for (let i = 1; i <= T_END / DT; i++) {
    const k1 = slope(x, onA, onB);
    const k2 = slope(add(x, k1, DT / 2), onA, onB);
    const k3 = slope(add(x, k2, DT / 2), onA, onB);
    const k4 = slope(add(x, k3, DT), onA, onB);
    x = { a: x.a + (DT / 6) * (k1.a + 2 * k2.a + 2 * k3.a + k4.a), b: x.b + (DT / 6) * (k1.b + 2 * k2.b + 2 * k3.b + k4.b) };
    out.push(x);
  }
  return out;
}

export type Fate = 'A' | 'B' | 'offen';
export function fate(x: Genes): Fate {
  return Math.abs(x.a - x.b) < 0.05 ? 'offen' : x.a > x.b ? 'A' : 'B';
}

/** labiler Punkt A = B: Nullstelle von A·(1 + 9·A²) = 1 */
export function unstable(): number {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 50; i++) {
    const m = (lo + hi) / 2;
    if (m * (1 + HEMM * m * m) > 1) hi = m;
    else lo = m;
  }
  return (lo + hi) / 2;
}

/* ---------- Zurück auf Anfang (iPS) ---------- */

export const FACTORS = ['Oct4', 'Sox2', 'Klf4', 'c-Myc'] as const;
export const ALL_FACTORS = '1111';

/** Zeichenkette aus vier 0/1 säubern */
export const factorBits = (f: string): string => FACTORS.map((_, i) => (f[i] === '1' ? '1' : '0')).join('');
export const toggle = (f: string, i: number): string => {
  const b = factorBits(f);
  return b.slice(0, i) + (b[i] === '1' ? '0' : '1') + b.slice(i + 1);
};
/** `alle`: klassische Mischung; `ohneMyc`: in Versuchen teils möglich, viel seltener; sonst keine iPS-Zellen im Modell */
export type IpsResult = 'alle' | 'ohneMyc' | 'keine';
export function ipsResult(f: string): IpsResult {
  const b = factorBits(f);
  return b === ALL_FACTORS ? 'alle' : b === '1110' ? 'ohneMyc' : 'keine';
}

/** iPS-Zellen aus `cells` Hautzellen bei Ausbeute 1 : 10 000 bis 1 : 1000 */
export const ipsRange = (cells: number): [number, number] => [cells / 10_000, cells / 1000];

/* ---------- Nachwachsen ---------- */

export const ANIMALS = ['planarie', 'axolotl', 'haut'] as const;
export type Animal = (typeof ANIMALS)[number];
export const CUTS = ['quer', 'laengs', 'drei'] as const;
export type Cut = (typeof CUTS)[number];

export const pieces = (c: Cut): number => (c === 'drei' ? 3 : 2);

/** Fortschritt 0 bis 100 bei der Planarie als Tag 0 bis 14 (neuer Kopf nach 1 bis 2 Wochen) */
export const dayOf = (w: number): number => Math.round((clamp(w, 0, 100) * 14) / 100);

export type RegenPhase = 'schnitt' | 'verschluss' | 'blastem' | 'wachstum' | 'fertig';
export function regenPhase(w: number): RegenPhase {
  return w <= 0 ? 'schnitt' : w < 25 ? 'verschluss' : w < 50 ? 'blastem' : w < 100 ? 'wachstum' : 'fertig';
}

/* ---------- Abwägen ---------- */

export const VALUES = ['schutz', 'helfen', 'freiheit', 'ehrlich'] as const;
export type Value = (typeof VALUES)[number];
export const CARDS = 6;

/** Zuordnungen säubern: je Karte '1' bis '4' oder '-' */
export const assignments = (o: string): string => Array.from({ length: CARDS }, (_, i) => (/[1-4]/.test(o[i] ?? '') ? o[i]! : '-')).join('');
export const assign = (o: string, card: number, value: number): string => {
  const a = assignments(o);
  return a.slice(0, card) + String(value + 1) + a.slice(card + 1);
};
export const countValue = (o: string, value: number): number => [...assignments(o)].filter((c) => c === String(value + 1)).length;
