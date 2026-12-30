/**
 * Genregulation bei Bakterien: Lac-Operon, Trp-Operon, Mutanten, Zeitverlauf
 * (mRNA und Enzym) und Diauxie. Alle Prozentwerte sind Größenordnungen aus dem
 * Steckbrief (Modell), keine Messwerte.
 */

export type Mutation = 'keine' | 'i' | 'is' | 'o' | 'p' | 'z';
export const MUTATIONS: readonly Mutation[] = ['keine', 'i', 'is', 'o', 'p', 'z'];

export type Part = 'regulator' | 'promotor' | 'operator' | 'gene' | 'repressor' | 'polymerase';
export const PARTS: readonly Part[] = ['regulator', 'promotor', 'operator', 'gene', 'repressor', 'polymerase'];

/** Abschnitte auf der DNA in ihrer Reihenfolge; lacI hat einen eigenen Promotor */
export const LAC_ORDER = ['lacI', 'promotor', 'operator', 'lacZ', 'lacY', 'lacA'] as const;

/** mRNA-Menge in Prozent des Höchstwerts */
export const MRNA = { off: 0.1, glucose: 5, full: 100 } as const;
export const TRP_MRNA = { off: 100, on: 1.5 } as const;

export interface LacInput {
  lac: boolean;
  glu: boolean;
  mut?: Mutation;
}

export interface LacState {
  /** Repressor sitzt auf dem Operator */
  bound: boolean;
  /** Allolactose bindet an den Repressor */
  inducer: boolean;
  /** viel cAMP (ohne Glucose); dann bindet CAP */
  camp: boolean;
  /** mRNA in Prozent */
  mrna: number;
  /** wirksame β-Galactosidase wird in nennenswerter Menge gebildet */
  betaGal: boolean;
  /** Permease und Transacetylase werden in nennenswerter Menge gebildet */
  others: boolean;
}

/**
 * Zustand des Lac-Operons. Mutanten sind Homozygote mit einer Kopie (Bakterien);
 * sie werden ohne Glucose betrachtet.
 */
export function lacState({ lac, glu, mut = 'keine' }: LacInput): LacState {
  const inducer = lac && mut !== 'is' && mut !== 'i';
  const bound = mut === 'i' || mut === 'o' ? false : mut === 'is' ? true : !lac;
  const camp = !glu;
  const mrna = mut === 'p' || bound ? MRNA.off : glu ? MRNA.glucose : MRNA.full;
  const made = mrna > 1;
  return { bound, inducer, camp, mrna, betaGal: made && mut !== 'z', others: made };
}

export interface TrpState {
  /** Tryptophan sitzt im Repressor, der dadurch aktiv ist */
  bound: boolean;
  mrna: number;
}

export function trpState(trp: boolean): TrpState {
  return { bound: trp, mrna: trp ? TRP_MRNA.on : TRP_MRNA.off };
}

/* ---------- Zeitverlauf ---------- */

export const TAU_M = 3;
export const TAU_E = 40;
/** Dauer der Zeitachse in min */
export const T_MAX = 300;
/** Zielwert der mRNA in Prozent ohne und mit Lactose (ohne Glucose) */
const BASAL = MRNA.off;

/** mRNA und Enzym nach `s` Minuten bei konstantem Ziel `a`, Start (m0, e0) */
function relax(a: number, m0: number, e0: number, s: number): { m: number; e: number } {
  const fm = Math.exp(-s / TAU_M);
  const fe = Math.exp(-s / TAU_E);
  const c = ((m0 - a) * TAU_M) / (TAU_M - TAU_E);
  return { m: a + (m0 - a) * fm, e: a + (e0 - a) * fe + c * (fm - fe) };
}

/** Entnahme nie vor der Zugabe */
export const removal = (zu: number, weg: number): number => Math.max(weg, zu + 5);

/**
 * dm/dt = (a − m)/τm, dE/dt = (m − E)/τE mit a = 100 % bei Lactose, sonst
 * Grundmenge; vor der Zugabe im Gleichgewicht. Analytisch, stückweise.
 */
export function timeCourse(t: number, zu: number, weg: number): { m: number; e: number; lactose: boolean } {
  const w = removal(zu, weg);
  const lactose = t >= zu && t < w;
  if (t <= zu) return { m: BASAL, e: BASAL, lactose };
  const on = relax(MRNA.full, BASAL, BASAL, Math.min(t, w) - zu);
  if (t <= w) return { ...on, lactose };
  return { ...relax(BASAL, on.m, on.e, t - w), lactose };
}

/* ---------- Diauxie ---------- */

export const DOUBLING_GLC = 30;
export const PAUSE = 30;
export const DOUBLING_LAC = 45;
/** Ende des Wachstums mit Glucose (4 Verdopplungen), Ende der Pause, Ende mit Lactose (2 Verdopplungen) */
export const T_GLC = 4 * DOUBLING_GLC;
export const T_LAC_START = T_GLC + PAUSE;
export const T_LAC_END = T_LAC_START + 2 * DOUBLING_LAC;
export const N_MID = 2 ** (T_GLC / DOUBLING_GLC);
export const N_END = N_MID * 2 ** ((T_LAC_END - T_LAC_START) / DOUBLING_LAC);

export type Phase = 'glucose' | 'pause' | 'lactose' | 'ende';

export interface Diauxie {
  /** Zellzahl relativ zum Start */
  n: number;
  /** Glucose, Lactose und Enzym (β-Galactosidase) in Prozent */
  glc: number;
  lac: number;
  enzyme: number;
  phase: Phase;
}

export function diauxie(t: number): Diauxie {
  const phase: Phase = t < T_GLC ? 'glucose' : t < T_LAC_START ? 'pause' : t < T_LAC_END ? 'lactose' : 'ende';
  const n = t < T_GLC ? 2 ** (Math.max(0, t) / DOUBLING_GLC) : t < T_LAC_START ? N_MID : N_MID * 2 ** ((Math.min(t, T_LAC_END) - T_LAC_START) / DOUBLING_LAC);
  const glc = t < T_GLC ? 100 * (1 - (n - 1) / (N_MID - 1)) : 0;
  const lac = t < T_LAC_START ? 100 : 100 * Math.max(0, 1 - (n - N_MID) / (N_END - N_MID));
  const rise = (s: number) => 1 - Math.exp(-s / 8);
  const enzyme = t < T_GLC ? MRNA.off : t < T_LAC_START ? Math.max(MRNA.off, (100 * rise(t - T_GLC)) / rise(PAUSE)) : 100;
  return { n, glc, lac, enzyme, phase };
}
