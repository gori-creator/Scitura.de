/** Modell „Hormone und Stress“: zwei Wege, Verlauf im Blut, Regelkreis, Organe, Empfänger, Tagesverlauf. */

/* ---------- zwei Wege ---------- */
export const WAYS = ['nerv', 'hormon'] as const;
export type Way = (typeof WAYS)[number];
export const STEP_COUNT: Record<Way, number> = { nerv: 4, hormon: 5 };

/* ---------- Verlauf im Blut ---------- */
export const CAUSES = ['schreck', 'referat', 'spiel'] as const;
export type Cause = (typeof CAUSES)[number];
/** Dauer der Situation in Minuten (Modell) */
export const LASTS: Record<Cause, number> = { schreck: 1, referat: 10, spiel: 30 };
/** Halbwertszeiten im Blut in Minuten */
export const HALF_A = 2;
export const HALF_C = 66;
export const T_END = 120;
const DT = 0.25;
const TAU_CRH = 3;
const TAU_ACTH = 7;
/** Bremsung durch Cortisol (Modell) */
const BRAKE = 2.2;
const K = 0.0868;
/** Höchstwert bei einem Referat von 10 Minuten; er wird als 100 % gezeigt */
export const REF = 0.498;

export interface Course {
  /** je Schritt von 0,25 min: Adrenalin, CRH, ACTH, Cortisol über dem Ruhewert */
  a: Float64Array;
  r: Float64Array;
  h: Float64Array;
  c: Float64Array;
}
const cache = new Map<string, Course>();
/** Verlauf für eine Situation der Dauer d; brake: mit Rückkopplung */
export function course(d: number, brake = true): Course {
  const key = `${d}|${brake}`;
  const old = cache.get(key);
  if (old) return old;
  const n = T_END / DT + 1;
  const o: Course = { a: new Float64Array(n), r: new Float64Array(n), h: new Float64Array(n), c: new Float64Array(n) };
  const ka = Math.LN2 / HALF_A;
  const kc = Math.LN2 / HALF_C;
  for (let i = 1; i < n; i++) {
    const on = (i - 1) * DT < d ? 1 : 0;
    const [a, r, h, c] = [o.a[i - 1]!, o.r[i - 1]!, o.h[i - 1]!, o.c[i - 1]!];
    const g = brake ? 1 / (1 + BRAKE * c) : 1;
    // Adrenalin steigt schnell auf seinen Höchstwert und fällt mit seiner Halbwertszeit
    o.a[i] = on ? a + ((1 - a) * DT) / 0.5 : a * Math.exp(-ka * DT);
    o.r[i] = r + ((on * g - r) * DT) / TAU_CRH;
    o.h[i] = h + ((r * g - h) * DT) / TAU_ACTH;
    o.c[i] = c + (K * h - kc * c) * DT;
  }
  cache.set(key, o);
  if (cache.size > 60) cache.delete(cache.keys().next().value!);
  return o;
}
export const valueAt = (x: Float64Array, t: number): number => {
  const i = Math.max(0, Math.min(x.length - 1, t / DT));
  const j = Math.floor(i);
  return x[j]! + (x[Math.min(x.length - 1, j + 1)]! - x[j]!) * (i - j);
};
export const peakTime = (x: Float64Array): number => x.indexOf(Math.max(...x)) * DT;

/* ---------- Organe ---------- */
export const ORGANS = ['herz', 'bronchien', 'pupille', 'leber', 'muskel', 'verdauung'] as const;
export type Organ = (typeof ORGANS)[number];
/** Wert in Ruhe und bei voller Alarmreaktion (Modellwerte) */
export const RANGE: Record<Organ, readonly [number, number]> = { herz: [70, 140], bronchien: [100, 130], pupille: [3, 6], leber: [1, 3], muskel: [1, 3], verdauung: [100, 30] };
export const organ = (o: Organ, s: number): number => RANGE[o][0] + ((RANGE[o][1] - RANGE[o][0]) * s) / 100;

/* ---------- Empfänger ---------- */
export const HORMONES = ['adrenalin', 'cortisol', 'acth', 'tsh'] as const;
export type Hormone = (typeof HORMONES)[number];
export const CELLS = ['herzzelle', 'leberzelle', 'rindenzelle', 'schilddruese'] as const;
export type Cell = (typeof CELLS)[number];
/** stark vereinfacht: nur die im Unterricht üblichen Hauptziele */
export const TARGETS: Record<Hormone, readonly Cell[]> = {
  adrenalin: ['herzzelle', 'leberzelle'],
  cortisol: ['herzzelle', 'leberzelle', 'rindenzelle', 'schilddruese'],
  acth: ['rindenzelle'],
  tsh: ['schilddruese'],
};

/* ---------- Tagesverlauf ---------- */
const DAY: readonly (readonly [number, number])[] = [[0, 60], [3, 120], [6, 360], [7.5, 440], [9, 380], [12, 260], [16, 180], [20, 100], [24, 60]];
/** Cortisol im Blut in nmol/l, Modellkurve innerhalb der Referenzbereiche */
export function daily(h: number): number {
  const x = Math.max(0, Math.min(24, h));
  const i = Math.max(1, DAY.findIndex((p) => p[0] >= x));
  const [a, b] = [DAY[i - 1]!, DAY[i]!];
  const u = (x - a[0]) / (b[0] - a[0]);
  // Kubische Hermite-Kurve mit mittleren Steigungen, an den Enden flach
  const m = (k: number): number => {
    if (k === 0 || k === DAY.length - 1 || k === 3) return 0;
    return (DAY[k + 1]![1] - DAY[k - 1]![1]) / (DAY[k + 1]![0] - DAY[k - 1]![0]);
  };
  const w = b[0] - a[0];
  const [u2, u3] = [u * u, u * u * u];
  return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * w * m(i - 1) + (3 * u2 - 2 * u3) * b[1] + (u3 - u2) * w * m(i);
}
/** Referenzbereiche für Erwachsene: von, bis (Uhr), kleinster und größter Wert in nmol/l */
export const REFERENCE: readonly (readonly [number, number, number, number])[] = [
  [6, 10, 140, 600],
  [20, 24, 20, 170],
];
