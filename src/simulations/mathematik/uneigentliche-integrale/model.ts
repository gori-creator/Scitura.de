/**
 * Rechenlogik zu uneigentlichen Integralen. Alle Integrale werden mit
 * Stammfunktionen exakt ausgewertet (kein Näherungsverfahren). Ein Grenzwert
 * steht immer als eigene Zahl oder als null („existiert nicht“) daneben; er
 * wird nie aus Teilwerten geschätzt.
 */

export const round = (x: number, d: number): number => {
  const f = 10 ** d;
  const r = Math.round(x * f + Math.sign(x) * 1e-9) / f;
  return r === 0 ? 0 : r;
};

/* ---------------- Offene Grenze ---------------- */
export type GrenzeId = 'invq' | 'inv' | 'exp' | 'lor' | 'xexp' | 'wurzel';

export interface Grenze {
  id: GrenzeId;
  /** Feste untere Grenze */
  a: number;
  f: (x: number) => number;
  F: (x: number) => number;
  /** Grenzwert für b → ∞ oder null, wenn er nicht existiert */
  limit: number | null;
}

export const GRENZEN: Record<GrenzeId, Grenze> = {
  invq: { id: 'invq', a: 1, f: (x) => 1 / (x * x), F: (x) => -1 / x, limit: 1 },
  inv: { id: 'inv', a: 1, f: (x) => 1 / x, F: (x) => Math.log(x), limit: null },
  wurzel: { id: 'wurzel', a: 1, f: (x) => 1 / Math.sqrt(x), F: (x) => 2 * Math.sqrt(x), limit: null },
  exp: { id: 'exp', a: 0, f: (x) => Math.exp(-x), F: (x) => -Math.exp(-x), limit: 1 },
  lor: { id: 'lor', a: 0, f: (x) => 1 / (1 + x * x), F: (x) => Math.atan(x), limit: Math.PI / 2 },
  xexp: { id: 'xexp', a: 0, f: (x) => x * Math.exp(-x), F: (x) => -(1 + x) * Math.exp(-x), limit: 1 },
};
export const GRENZE_IDS: readonly GrenzeId[] = ['invq', 'inv', 'wurzel', 'exp', 'lor', 'xexp'];

/** Obere Grenzen, die der Regler anbietet (ausgewählte runde Zahlen). */
export const B_LIST: readonly number[] = [2, 3, 5, 10, 20, 50, 100, 1000, 10000, 1000000];
/** Grenzen, die die Tabelle nennt. */
export const TABLE_B: readonly number[] = [10, 100, 1000, 10000, 1000000];

export const grenzeValue = (id: GrenzeId, b: number): number => {
  const g = GRENZEN[id];
  return g.F(b) - g.F(g.a);
};

/* ---------------- Potenzfunktionen x^(−p) ---------------- */
const isOne = (p: number) => Math.abs(p - 1) < 1e-9;

/** ∫ von a bis b über x^(−p), 0 < a ≤ b. */
export function powerIntegral(p: number, a: number, b: number): number {
  if (isOne(p)) return Math.log(b / a);
  return (Math.pow(b, 1 - p) - Math.pow(a, 1 - p)) / (1 - p);
}

/** ∫₁^∞ x^(−p) dx oder null (Divergenz für p ≤ 1). */
export const tailLimit = (p: number): number | null => (p > 1 + 1e-9 ? 1 / (p - 1) : null);
/** ∫₀¹ x^(−p) dx oder null (Divergenz für p ≥ 1). */
export const poleLimit = (p: number): number | null => (p < 1 - 1e-9 ? 1 / (1 - p) : null);

/** Beitrag des Zehnerabschnitts [10^k, 10^(k+1)] zu ∫ x^(−p) dx. */
export const decadeTail = (p: number, k: number): number => powerIntegral(p, 10 ** k, 10 ** (k + 1));
/** Beitrag des Zehnerabschnitts [10^(−k−1), 10^(−k)] zum Integral am Pol. */
export const decadePole = (p: number, k: number): number => powerIntegral(p, 10 ** (-k - 1), 10 ** -k);
/** Verhältnis zweier benachbarter Beiträge: unbeschränktes Intervall bzw. Pol. */
export const tailRatio = (p: number): number => 10 ** (1 - p);
export const poleRatio = (p: number): number => 10 ** (p - 1);

/* ---------------- Pole ---------------- */
/** Untere Grenzen ε am Pol. */
export const EPS_LIST: readonly number[] = [0.5, 0.2, 0.1, 0.05, 0.01, 0.001, 0.0001, 0.000001];

/** ∫ von ε bis 1 über x^(−p). */
export const poleValue = (p: number, eps: number): number => powerIntegral(p, eps, 1);

export type InnerId = 'quad' | 'inv' | 'wurzel';
export interface Inner {
  id: InnerId;
  f: (x: number) => number;
  /** Linkes Stück ∫ von −1 bis −ε und rechtes Stück ∫ von ε bis 1 */
  left: (eps: number) => number;
  right: (eps: number) => number;
  limitLeft: number | null;
  limitRight: number | null;
  /** Ergebnis, wenn man die Stammfunktion einfach einsetzt und den Pol übergeht */
  naive: number;
}

export const INNER: Record<InnerId, Inner> = {
  quad: {
    id: 'quad',
    f: (x) => 1 / (x * x),
    left: (e) => 1 / e - 1,
    right: (e) => 1 / e - 1,
    limitLeft: null,
    limitRight: null,
    naive: -2,
  },
  inv: {
    id: 'inv',
    f: (x) => 1 / x,
    left: (e) => Math.log(e),
    right: (e) => -Math.log(e),
    limitLeft: null,
    limitRight: null,
    naive: 0,
  },
  wurzel: {
    id: 'wurzel',
    f: (x) => 1 / Math.sqrt(Math.abs(x)),
    left: (e) => 2 - 2 * Math.sqrt(e),
    right: (e) => 2 - 2 * Math.sqrt(e),
    limitLeft: 2,
    limitRight: 2,
    naive: 4,
  },
};
export const INNER_IDS: readonly InnerId[] = ['quad', 'inv', 'wurzel'];

/** Gesamtwert des Integrals über [−1; 1] oder null, wenn er nicht existiert. */
export function innerLimit(id: InnerId): number | null {
  const s = INNER[id];
  return s.limitLeft === null || s.limitRight === null ? null : s.limitLeft + s.limitRight;
}

/* ---------------- Beide Seiten offen ---------------- */
export type BothId = 'lor' | 'betrag' | 'glocke' | 'linear' | 'bruch';
export interface Both {
  id: BothId;
  f: (x: number) => number;
  F: (x: number) => number;
  /** Grenzwerte beider Hälften (null: divergiert) */
  limitLeft: number | null;
  limitRight: number | null;
  /** Ungerade Funktion: symmetrische Grenzen liefern immer 0 */
  odd: boolean;
}

export const BOTH: Record<BothId, Both> = {
  lor: { id: 'lor', f: (x) => 1 / (1 + x * x), F: (x) => Math.atan(x), limitLeft: Math.PI / 2, limitRight: Math.PI / 2, odd: false },
  betrag: { id: 'betrag', f: (x) => Math.exp(-Math.abs(x)), F: (x) => Math.sign(x) * (1 - Math.exp(-Math.abs(x))), limitLeft: 1, limitRight: 1, odd: false },
  glocke: { id: 'glocke', f: (x) => x * Math.exp(-x * x), F: (x) => -0.5 * Math.exp(-x * x), limitLeft: -0.5, limitRight: 0.5, odd: true },
  linear: { id: 'linear', f: (x) => x, F: (x) => (x * x) / 2, limitLeft: null, limitRight: null, odd: true },
  bruch: { id: 'bruch', f: (x) => x / (1 + x * x), F: (x) => 0.5 * Math.log(1 + x * x), limitLeft: null, limitRight: null, odd: true },
};
export const BOTH_IDS: readonly BothId[] = ['lor', 'betrag', 'glocke', 'linear', 'bruch'];

export const bothLeft = (id: BothId, a: number): number => BOTH[id].F(0) - BOTH[id].F(-a);
export const bothRight = (id: BothId, b: number): number => BOTH[id].F(b) - BOTH[id].F(0);
export function bothLimit(id: BothId): number | null {
  const s = BOTH[id];
  return s.limitLeft === null || s.limitRight === null ? null : s.limitLeft + s.limitRight;
}
/** Grenzwert von ∫ von −a bis 2a für a → ∞ (nur bei den drei divergenten Fällen verschieden). */
export function doubledLimit(id: BothId): number | null {
  if (id === 'bruch') return Math.log(2);
  if (id === 'linear') return null;
  return bothLimit(id);
}

/* ---------------- Gabriels Horn ---------------- */
export const HORN_B: readonly number[] = [2, 3, 5, 10, 20, 50, 100, 1000, 10000];

/** Volumen für y = 1/x auf [1; b] (Längeneinheit 1 dm → Liter). */
export const hornVolume = (b: number): number => Math.PI * (1 - 1 / b);
/**
 * Mantelfläche 2π∫(1/x)·√(1 + 1/x⁴) dx auf [1; b]. Mit u = x² folgt die
 * Stammfunktion π·(arsinh u − √(u² + 1)/u).
 */
export function hornSurface(b: number): number {
  const G = (u: number) => Math.asinh(u) - Math.sqrt(u * u + 1) / u;
  return Math.PI * (G(b * b) - G(1));
}
/** Untere Schranke der Mantelfläche, weil √(1 + 1/x⁴) > 1 ist. */
export const hornBound = (b: number): number => 2 * Math.PI * Math.log(b);

/* ---------------- Anwendungen ---------------- */
export type AppId = 'warte' | 'flucht' | 'dosis';

/** Mittlere Wartezeit zwischen zwei Impulsen in s (Beispielwert). */
export const TAU = 2;
/** Wahrscheinlichkeit, dass der nächste Impuls bis t kommt (Exponentialverteilung). */
export const waitProbability = (t: number, tau = TAU): number => 1 - Math.exp(-t / tau);
export const waitDensity = (t: number, tau = TAU): number => Math.exp(-t / tau) / tau;
/** Teilintegral ∫₀^t s·f(s) ds des Erwartungswerts; Grenzwert τ. */
export const waitMean = (t: number, tau = TAU): number => tau - (t + tau) * Math.exp(-t / tau);

export type BodyId = 'erde' | 'mond' | 'mars';
/** GM in m³/s² und mittlerer Radius in m (IAU/NASA-Werte, gerundet). */
export const BODIES: Record<BodyId, { gm: number; r: number }> = {
  erde: { gm: 3.986004e14, r: 6371e3 },
  mond: { gm: 4.9049e12, r: 1737.4e3 },
  mars: { gm: 4.282837e13, r: 3389.5e3 },
};
export const BODY_IDS: readonly BodyId[] = ['erde', 'mond', 'mars'];
/** Abstand vom Mittelpunkt in Vielfachen des Radius, die der Regler anbietet. */
export const R_LIST: readonly number[] = [1, 1.5, 2, 3, 5, 10, 20, 50, 100, 1000];
/** Arbeit je kg von der Oberfläche bis zum k-fachen Radius in J/kg. */
export const liftWork = (b: BodyId, k: number): number => (BODIES[b].gm / BODIES[b].r) * (1 - 1 / k);
export const liftLimit = (b: BodyId): number => BODIES[b].gm / BODIES[b].r;
/** Fluchtgeschwindigkeit in m/s aus ½·v² = Grenzwert der Arbeit je kg. */
export const escapeSpeed = (b: BodyId): number => Math.sqrt(2 * liftLimit(b));

/** Rechenwerte des Konzentrationsbeispiels: 500 mg in 40 L. */
export const DOSE_MG = 500;
export const VOLUME_L = 40;
export const C0 = DOSE_MG / VOLUME_L;
export const HALF_LIVES: readonly number[] = [2, 4, 8];
/** Zeiten in Stunden, die der Regler anbietet. */
export const T_LIST: readonly number[] = [1, 2, 4, 8, 12, 24, 48, 96];
export const rate = (half: number): number => Math.LN2 / half;
export const concentration = (t: number, half: number): number => C0 * Math.exp(-rate(half) * t);
/** Fläche unter der Konzentrationskurve bis t in mg·h/L. */
export const areaUnder = (t: number, half: number): number => (C0 / rate(half)) * (1 - Math.exp(-rate(half) * t));
export const areaLimit = (half: number): number => C0 / rate(half);

/* ---------------- Rundung für die Anzeige ---------------- */
/** Zwei Hälften so runden, dass die angezeigte Summe zur angezeigten Zahl passt. */
export function roundedSum(left: number, right: number, d: number): { left: number; right: number; sum: number } {
  const l = round(left, d);
  const r = round(right, d);
  return { left: l, right: r, sum: round(l + r, d) };
}
