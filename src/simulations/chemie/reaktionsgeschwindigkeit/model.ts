/**
 * Rechenlogik zur Reaktionsgeschwindigkeit:
 * - drei Schulversuche (Magnesium + Salzsäure mit Kolbenprober, Marmor +
 *   Salzsäure auf der Waage, Thiosulfat + Salzsäure über dem Kreuz),
 * - Reaktionen mit bekanntem Geschwindigkeitsgesetz für c-t-Diagramme,
 *   mittlere und momentane Geschwindigkeit,
 * - Anfangsgeschwindigkeitsmethode und lineare Auftragungen (eA).
 *
 * Alle Geschwindigkeitskonstanten der Schulversuche sind Modellwerte
 * (Steckbrief, Abschnitt Modellgrenzen). Zeiten der Versuche in s, der
 * Gesetz-Reaktionen in min.
 */
import { arrheniusFactor, checkBalance, GAS_CONSTANT, molarMass, parseEquation } from '../../../sim-core/chem';

export type Localized = { de: string; en: string };
const L = (de: string, en: string): Localized => ({ de, en });

/** Bezugstemperatur der Versuche (20 °C) in K */
export const T_REF = 293.15;
/** Normdruck (Pa) für das Gasvolumen */
export const P_STD = 101325;
/** Volumen der Säure in den Versuchen (L) */
export const V_ACID = 0.05;
/** Schwefelkonzentration, bei der das Kreuz verschwindet (mol/L, Modell) */
export const C_CROSS = 0.005;
/** Startmasse auf der Waage: Becherglas, Säure und Marmor (g, Modell) */
export const BALANCE_START = 152.3;

export const EXPERIMENTS = ['mg', 'marmor', 'thio'] as const;
export type ExpId = (typeof EXPERIMENTS)[number];
export const GRAINS = ['grob', 'mittel', 'fein'] as const;
export type Grain = (typeof GRAINS)[number];
/** Oberflächenfaktor des Zerteilungsgrads (Modell) */
export const GRAIN_FACTOR: Record<Grain, number> = { grob: 1, mittel: 3, fein: 12 };

export interface ExpInfo {
  id: ExpId;
  name: Localized;
  short: Localized;
  /** Gleichung in Kern-Schreibweise */
  equation: string;
  /** Aktivierungsenergie (kJ/mol, Modell) */
  ea: number;
  /** k bei 20 °C und grobem Feststoff: Mg in L/(mol·s), sonst 1/s */
  k20: number;
  grains: [Localized, Localized, Localized] | null;
  /** Was gemessen wird */
  measure: 'volume' | 'mass' | 'cross';
}

export const EXP: Record<ExpId, ExpInfo> = {
  mg: {
    id: 'mg',
    name: L('Magnesium + Salzsäure', 'Magnesium + hydrochloric acid'),
    short: L('Gasvolumen', 'gas volume'),
    equation: 'Mg + 2 HCl -> MgCl2 + H2',
    ea: 45,
    k20: Math.LN2 / 25,
    grains: [L('Band', 'ribbon'), L('Späne', 'turnings'), L('Pulver', 'powder')],
    measure: 'volume',
  },
  marmor: {
    id: 'marmor',
    name: L('Marmor + Salzsäure', 'Marble + hydrochloric acid'),
    short: L('Massenabnahme', 'loss of mass'),
    equation: 'CaCO3 + 2 HCl -> CaCl2 + H2O + CO2',
    ea: 50,
    k20: Math.LN2 / 150,
    grains: [L('Stücke', 'chips'), L('Körner', 'granules'), L('Pulver', 'powder')],
    measure: 'mass',
  },
  thio: {
    id: 'thio',
    name: L('Natriumthiosulfat + Salzsäure', 'Sodium thiosulfate + hydrochloric acid'),
    short: L('Zeit bis das Kreuz verschwindet', 'time until the cross disappears'),
    equation: 'Na2S2O3 + 2 HCl -> 2 NaCl + S + SO2 + H2O',
    ea: 55,
    k20: 0.0017,
    grains: null,
    measure: 'cross',
  },
};

/** Ionengleichungen (eA) */
export const ION_EQUATIONS: Record<ExpId, string> = {
  mg: 'Mg + 2 H3O+ -> Mg^2+ + H2 + 2 H2O',
  marmor: 'CaCO3 + 2 H3O+ -> Ca^2+ + CO2 + 3 H2O',
  thio: 'S2O3^2- + 2 H3O+ -> S + SO2 + 3 H2O',
};

export function equationBalanced(eq: string): boolean {
  return checkBalance(parseEquation(eq)).balanced;
}

export interface ExpSetup {
  exp: ExpId;
  /** c(HCl) bzw. c(Thiosulfat) in mol/L */
  c: number;
  /** Temperatur in °C */
  T: number;
  grain: Grain;
  /** Masse Magnesium (g) */
  m: number;
}

export const FACTORS = ['none', 'c', 'T', 'grain'] as const;
export type Factor = (typeof FACTORS)[number];

/** Molares Gasvolumen bei 20 °C und 1013 hPa (L/mol) */
export function molarVolume(T = T_REF): number {
  return (GAS_CONSTANT * T) / P_STD * 1000;
}

/** Geschwindigkeitskonstante des Versuchs bei T (°C), mit Zerteilungsgrad */
export function expK(s: ExpSetup): number {
  const info = EXP[s.exp];
  const surf = info.grains ? GRAIN_FACTOR[s.grain] : 1;
  return info.k20 * surf * arrheniusFactor(info.ea, T_REF, s.T + 273.15);
}

/** Zustand eines Versuchs: Stoffmenge Mg (mol), c(HCl) bzw. c(Thiosulfat) (mol/L) */
export interface ExpState {
  t: number;
  /** Magnesium (mol), sonst 0 */
  nMg: number;
  /** c(HCl) (mg, marmor) bzw. c(S2O3) (thio) in mol/L */
  c: number;
}

/** Anfangszustand */
export function expStart(s: ExpSetup): ExpState {
  return { t: 0, nMg: s.exp === 'mg' ? s.m / molarMass('Mg') : 0, c: s.c };
}

function deriv(s: ExpSetup, k: number, nMg: number, c: number): [number, number] {
  if (s.exp === 'mg') {
    // Oberfläche des Bandes ∝ Masse, Säure im Überschuss: dn/dt = −k·c(H⁺)·n
    const r = k * Math.max(0, c) * Math.max(0, nMg);
    return [-r, (-2 * r) / V_ACID];
  }
  // Marmor (Überschuss, Oberfläche konstant) und Thiosulfat: 1. Ordnung
  return [0, -k * Math.max(0, c)];
}

/** Ein RK4-Schritt der Länge dt (s). */
export function expStep(s: ExpSetup, st: ExpState, dt: number, k = expK(s)): ExpState {
  const a = deriv(s, k, st.nMg, st.c);
  const b = deriv(s, k, st.nMg + (a[0] * dt) / 2, st.c + (a[1] * dt) / 2);
  const c = deriv(s, k, st.nMg + (b[0] * dt) / 2, st.c + (b[1] * dt) / 2);
  const d = deriv(s, k, st.nMg + c[0] * dt, st.c + c[1] * dt);
  return {
    t: st.t + dt,
    nMg: Math.max(0, st.nMg + (dt / 6) * (a[0] + 2 * b[0] + 2 * c[0] + d[0])),
    c: Math.max(0, st.c + (dt / 6) * (a[1] + 2 * b[1] + 2 * c[1] + d[1])),
  };
}

/** Messgröße: Gasvolumen (mL), Massenabnahme (g) oder c(S) (mol/L) */
export function measured(s: ExpSetup, st: ExpState): number {
  if (s.exp === 'mg') return (expStart(s).nMg - st.nMg) * molarVolume() * 1000;
  if (s.exp === 'marmor') return ((s.c - st.c) * V_ACID * molarMass('CO2')) / 2;
  return s.c - st.c;
}

/** Endwert der Messgröße (vollständiger Umsatz) */
export function finalValue(s: ExpSetup): number {
  if (s.exp === 'mg') return expStart(s).nMg * molarVolume() * 1000;
  if (s.exp === 'marmor') return (s.c * V_ACID * molarMass('CO2')) / 2;
  return s.c;
}

/** Anfangsgeschwindigkeit der Messgröße (mL/s, g/s bzw. mol/(L·s)) */
export function initialRate(s: ExpSetup): number {
  const k = expK(s);
  const st = expStart(s);
  const [dn, dc] = deriv(s, k, st.nMg, st.c);
  if (s.exp === 'mg') return -dn * molarVolume() * 1000;
  if (s.exp === 'marmor') return (-dc * V_ACID * molarMass('CO2')) / 2;
  return -dc;
}

/** Zeit, nach der das Kreuz verschwindet (s); Infinity, wenn nie */
export function crossTime(c0: number, T: number): number {
  if (c0 <= C_CROSS) return Infinity;
  const k = expK({ exp: 'thio', c: c0, T, grain: 'grob', m: 0 });
  return -Math.log(1 - C_CROSS / c0) / k;
}

/** „Schöne“ Obergrenze für eine Zeitachse */
export function niceCeil(x: number): number {
  const steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  const e = Math.pow(10, Math.floor(Math.log10(Math.max(1e-9, x))));
  for (const s of steps) if (s * e >= x - 1e-9) return s * e;
  return 10 * e;
}

/** Zeitfenster (s), in dem der Versuch zu etwa 99 % abläuft */
export function expWindow(s: ExpSetup): number {
  if (s.exp === 'thio') return niceCeil(Math.min(600, crossTime(s.c, s.T) * 1.6));
  const k = expK(s);
  const kEff = s.exp === 'mg' ? k * s.c : k;
  return niceCeil(Math.min(3600, Math.log(100) / kEff));
}

export interface ExpSample {
  t: number;
  x: number;
  c: number;
}

/** Messkurve von 0 bis tEnd mit n Stützstellen (je 8 RK4-Teilschritte) */
export function expCurve(s: ExpSetup, tEnd: number, n = 240): ExpSample[] {
  const k = expK(s);
  let st = expStart(s);
  const out: ExpSample[] = [{ t: 0, x: measured(s, st), c: st.c }];
  const sub = 8;
  const dt = tEnd / n / sub;
  for (let i = 1; i <= n; i++) {
    for (let j = 0; j < sub; j++) st = expStep(s, st, dt, k);
    out.push({ t: (tEnd * i) / n, x: measured(s, st), c: st.c });
  }
  return out;
}

/** Wert einer Kurve zur Zeit t (linear zwischen den Stützstellen) */
export function sampleAt<T extends { t: number }>(curve: readonly T[], t: number, get: (s: T) => number): number {
  if (!curve.length) return 0;
  if (t <= curve[0]!.t) return get(curve[0]!);
  const last = curve[curve.length - 1]!;
  if (t >= last.t) return get(last);
  const dt = curve[1]!.t - curve[0]!.t;
  const i = Math.min(curve.length - 2, Math.floor((t - curve[0]!.t) / dt));
  const a = curve[i]!;
  const b = curve[i + 1]!;
  const f = (t - a.t) / (b.t - a.t);
  return get(a) + (get(b) - get(a)) * f;
}

/** Vergleichsversuch: genau ein Faktor geändert */
export function variant(base: ExpSetup, factor: Factor, value: { c: number; T: number; grain: Grain }): ExpSetup | null {
  if (factor === 'none') return null;
  if (factor === 'grain' && !EXP[base.exp].grains) return null;
  if (factor === 'c') return { ...base, c: value.c };
  if (factor === 'T') return { ...base, T: value.T };
  return { ...base, grain: value.grain };
}

/** Welche Größen sind in beiden Versuchen gleich? */
export function controlledFactors(base: ExpSetup, other: ExpSetup): ('c' | 'T' | 'grain' | 'm')[] {
  const same: ('c' | 'T' | 'grain' | 'm')[] = [];
  if (base.c === other.c) same.push('c');
  if (base.T === other.T) same.push('T');
  if (EXP[base.exp].grains && base.grain === other.grain) same.push('grain');
  if (base.exp === 'mg' && base.m === other.m) same.push('m');
  return same;
}

/** Messreihe des Kreuz-Versuchs: Konzentrationen bzw. Temperaturen */
export const CONC_SERIES = [0.03, 0.06, 0.09, 0.12, 0.15];
export const TEMP_SERIES = [10, 20, 30, 40, 50];

export interface SeriesPoint {
  c: number;
  T: number;
  t: number;
}

export function crossSeries(kind: 'c' | 'T', c: number, T: number): SeriesPoint[] {
  return kind === 'c' ? CONC_SERIES.map((cc) => ({ c: cc, T, t: crossTime(cc, T) })) : TEMP_SERIES.map((TT) => ({ c, T: TT, t: crossTime(c, TT) }));
}

/** Faktor der RGT-Regel für ΔT (K) bei der Aktivierungsenergie ea (kJ/mol), ausgehend von T1 (°C) */
export function rgtFactor(ea: number, T1: number, dT = 10): number {
  return arrheniusFactor(ea, T1 + 273.15, T1 + dT + 273.15);
}

/* ------------------------------------------------------------------ */
/* Reaktionen mit Geschwindigkeitsgesetz                               */
/* ------------------------------------------------------------------ */

export interface LawSpecies {
  /** Formel in Kern-Schreibweise */
  f: string;
  /** stöchiometrischer Koeffizient, negativ für Edukte */
  nu: number;
}

export interface LawReaction {
  id: 'n2o5' | 'ester' | 'no2' | 'tbucl' | 'nh3';
  name: Localized;
  equation: string;
  species: LawSpecies[];
  /** Reaktionsordnung je Edukt (Index in species) */
  orders: Record<number, number>;
  /** k bezogen auf −dc(Edukt 0)/dt bei T0, Zeit in min */
  k: number;
  /** Bezugstemperatur (°C) */
  T0: number;
  /** Aktivierungsenergie (kJ/mol) */
  ea: number;
  /** Startkonzentration (mol/L) */
  c0: number;
  /** Literaturwert (gerundet) oder Modellwert */
  source: 'lit' | 'model';
  note: Localized;
}

export const LAW_IDS = ['n2o5', 'ester', 'no2', 'tbucl', 'nh3'] as const;
export type LawId = (typeof LAW_IDS)[number];

export const LAWS: Record<LawId, LawReaction> = {
  n2o5: {
    id: 'n2o5',
    name: L('Zerfall von Distickstoffpentoxid', 'Decomposition of dinitrogen pentoxide'),
    equation: '2 N2O5 -> 4 NO2 + O2',
    species: [
      { f: 'N2O5', nu: -2 },
      { f: 'NO2', nu: 4 },
      { f: 'O2', nu: 1 },
    ],
    orders: { 0: 1 },
    k: 6.2e-4 * 60,
    T0: 45,
    ea: 103,
    c0: 1,
    source: 'lit',
    note: L('in Tetrachlormethan gelöst, 45 °C', 'dissolved in tetrachloromethane, 45 °C'),
  },
  ester: {
    id: 'ester',
    name: L('Verseifung von Ethylethanoat', 'Saponification of ethyl ethanoate'),
    equation: 'CH3COOC2H5 + OH- -> CH3COO- + C2H5OH',
    species: [
      { f: 'CH3COOC2H5', nu: -1 },
      { f: 'OH-', nu: -1 },
      { f: 'CH3COO-', nu: 1 },
      { f: 'C2H5OH', nu: 1 },
    ],
    orders: { 0: 1, 1: 1 },
    k: 0.11 * 60,
    T0: 25,
    ea: 47,
    c0: 0.02,
    source: 'lit',
    note: L('in Wasser, 25 °C', 'in water, 25 °C'),
  },
  no2: {
    id: 'no2',
    name: L('Zerfall von Stickstoffdioxid', 'Decomposition of nitrogen dioxide'),
    equation: '2 NO2 -> 2 NO + O2',
    species: [
      { f: 'NO2', nu: -2 },
      { f: 'NO', nu: 2 },
      { f: 'O2', nu: 1 },
    ],
    orders: { 0: 2 },
    k: 0.54 * 60,
    T0: 300,
    ea: 114,
    c0: 0.01,
    source: 'lit',
    note: L('Gasphase, 300 °C', 'gas phase, 300 °C'),
  },
  tbucl: {
    id: 'tbucl',
    name: L('Hydrolyse von tert-Butylchlorid', 'Hydrolysis of tert-butyl chloride'),
    equation: '(CH3)3CCl + OH- -> (CH3)3COH + Cl-',
    species: [
      { f: '(CH3)3CCl', nu: -1 },
      { f: 'OH-', nu: -1 },
      { f: '(CH3)3COH', nu: 1 },
      { f: 'Cl-', nu: 1 },
    ],
    orders: { 0: 1, 1: 0 },
    k: 0.0693,
    T0: 25,
    ea: 90,
    c0: 0.1,
    source: 'model',
    note: L('SN1: geschwindigkeitsbestimmend ist die Abspaltung von Cl⁻', 'SN1: the rate-determining step is the loss of Cl⁻'),
  },
  nh3: {
    id: 'nh3',
    name: L('Zerfall von Ammoniak an heißem Wolfram', 'Decomposition of ammonia on hot tungsten'),
    equation: '2 NH3 -> N2 + 3 H2',
    species: [
      { f: 'NH3', nu: -2 },
      { f: 'N2', nu: 1 },
      { f: 'H2', nu: 3 },
    ],
    orders: { 0: 0 },
    k: 0.004,
    T0: 850,
    ea: 160,
    c0: 0.1,
    source: 'model',
    note: L('Oberfläche voll besetzt: Die Geschwindigkeit hängt nicht von c ab', 'surface fully covered: the rate does not depend on c'),
  },
};

/** Indizes der Edukte */
export function reactantIndices(r: LawReaction): number[] {
  return r.species.map((s, i) => (s.nu < 0 ? i : -1)).filter((i) => i >= 0);
}

/** Gesamtordnung */
export function totalOrder(r: LawReaction): number {
  return Object.values(r.orders).reduce((a, b) => a + b, 0);
}

/** k bei T0 + dT */
export function lawK(r: LawReaction, dT = 0): number {
  return r.k * arrheniusFactor(r.ea, r.T0 + 273.15, r.T0 + dT + 273.15);
}

/** −dc(Edukt 0)/dt nach dem Geschwindigkeitsgesetz */
export function lawRate(r: LawReaction, c: readonly number[], k = r.k): number {
  // Ordnung 0: nur solange noch Edukt da ist
  if (c[0]! <= 1e-12) return 0;
  let v = k;
  for (const [i, order] of Object.entries(r.orders)) v *= Math.max(0, c[Number(i)]!) ** order;
  return v;
}

/** Startkonzentrationen: Edukte c0 (bzw. die angegebenen Werte), Produkte 0 */
export function lawStart(r: LawReaction, c0: number | readonly number[] = r.c0): number[] {
  let k = 0;
  return r.species.map((s) => (s.nu < 0 ? (typeof c0 === 'number' ? c0 : (c0[k++] ?? r.c0)) : 0));
}

export interface LawSample {
  t: number;
  c: number[];
}

/** c-t-Verlauf mit RK4 (Zeit in min) */
export function lawCurve(r: LawReaction, start: readonly number[], tEnd: number, n = 300, k = r.k): LawSample[] {
  const a0 = Math.abs(r.species[0]!.nu);
  const d = (c: readonly number[]) => {
    const v = lawRate(r, c, k);
    return r.species.map((s) => (s.nu / a0) * v);
  };
  const add = (c: readonly number[], dc: readonly number[], f: number) => c.map((x, i) => x + dc[i]! * f);
  let c = [...start];
  const out: LawSample[] = [{ t: 0, c: [...c] }];
  const sub = 10;
  const h = tEnd / n / sub;
  for (let i = 1; i <= n; i++) {
    for (let j = 0; j < sub; j++) {
      const k1 = d(c);
      const k2 = d(add(c, k1, h / 2));
      const k3 = d(add(c, k2, h / 2));
      const k4 = d(add(c, k3, h));
      c = c.map((x, m) => Math.max(0, x + (h / 6) * (k1[m]! + 2 * k2[m]! + 2 * k3[m]! + k4[m]!)));
    }
    out.push({ t: (tEnd * i) / n, c: [...c] });
  }
  return out;
}

/**
 * Halbwertszeit des ersten Edukts bei gleichen Startkonzentrationen aller Edukte
 * (Esterverseifung: 1 + 1 = 2. Ordnung; tert-Butylchlorid: 1 + 0 = 1. Ordnung).
 */
export function lawHalfLife(r: LawReaction, c0: number, k = r.k): number {
  const n = totalOrder(r);
  if (n === 0) return c0 / (2 * k);
  if (n === 1) return Math.LN2 / k;
  return 1 / (k * c0 ** (n - 1));
}

/** Zeitfenster (min) für das Diagramm: etwa vier Halbwertszeiten bzw. vollständiger Umsatz bei Ordnung 0 */
export function lawWindow(r: LawReaction, c0: number, k = r.k): number {
  const n = totalOrder(r);
  if (n === 0) return niceCeil((c0 / k) * 1.25);
  return niceCeil(lawHalfLife(r, c0, k) * 4);
}

/** Mittlere Änderungsgeschwindigkeit Δc/Δt eines Stoffes zwischen t1 und t2 */
export function meanRate(curve: readonly LawSample[], i: number, t1: number, t2: number): number {
  if (Math.abs(t2 - t1) < 1e-12) return 0;
  return (sampleAt(curve, t2, (s) => s.c[i]!) - sampleAt(curve, t1, (s) => s.c[i]!)) / (t2 - t1);
}

/** Momentane Änderungsgeschwindigkeit dc/dt eines Stoffes zur Zeit t (aus dem Gesetz) */
export function instantRate(r: LawReaction, curve: readonly LawSample[], i: number, t: number, k = r.k): number {
  const c = r.species.map((_, m) => sampleAt(curve, t, (s) => s.c[m]!));
  return (r.species[i]!.nu / Math.abs(r.species[0]!.nu)) * lawRate(r, c, k);
}

/** Reaktionsgeschwindigkeit (für alle Stoffe gleich): Δc(X)/Δt geteilt durch den Koeffizienten von X */
export function reactionRate(r: LawReaction, i: number, rateOfSpecies: number): number {
  return rateOfSpecies / r.species[i]!.nu;
}

/** Mittlere Geschwindigkeiten des ersten Edukts in gleichen Abschnitten */
export function intervalRates(curve: readonly LawSample[], tEnd: number, parts: number): { t1: number; t2: number; v: number }[] {
  const out: { t1: number; t2: number; v: number }[] = [];
  for (let k = 0; k < parts; k++) {
    const t1 = (tEnd * k) / parts;
    const t2 = (tEnd * (k + 1)) / parts;
    out.push({ t1, t2, v: -meanRate(curve, 0, t1, t2) });
  }
  return out;
}

/* ---------------- Anfangsgeschwindigkeitsmethode ---------------- */

export interface InitialRun {
  /** Startkonzentrationen der Edukte (in der Reihenfolge der Edukte) */
  c: number[];
  /** Anfangsgeschwindigkeit −dc(A)/dt in mol/(L·min) */
  v: number;
}

/** Versuchsreihe: bei einem Edukt c, 2c, 3c; bei zwei Edukten (c, c), (2c, c), (c, 2c), (2c, 2c) */
export function initialRuns(r: LawReaction, c0: number, k = r.k): InitialRun[] {
  const idx = reactantIndices(r);
  const sets = idx.length === 1 ? [[1], [2], [3]] : [[1, 1], [2, 1], [1, 2], [2, 2]];
  return sets.map((f) => {
    const c = f.map((x) => x * c0);
    const full = r.species.map(() => 0);
    idx.forEach((si, j) => (full[si] = c[j]!));
    return { c, v: lawRate(r, full, k) };
  });
}

/** Ordnung bezüglich Edukt j aus zwei Versuchen, die sich nur in diesem Edukt unterscheiden */
export function orderFromRuns(a: InitialRun, b: InitialRun, j: number): number {
  return Math.log(b.v / a.v) / Math.log(b.c[j]! / a.c[j]!);
}

/** Bestimmte Ordnungen aus der Versuchsreihe */
export function ordersFromRuns(runs: readonly InitialRun[]): number[] {
  if (runs[0]!.c.length === 1) return [orderFromRuns(runs[0]!, runs[1]!, 0)];
  return [orderFromRuns(runs[0]!, runs[1]!, 0), orderFromRuns(runs[0]!, runs[2]!, 1)];
}

/** k aus einem Versuch und den Ordnungen */
export function kFromRun(run: InitialRun, orders: readonly number[]): number {
  return run.v / run.c.reduce((p, c, j) => p * c ** Math.round(orders[j]!), 1);
}

/** Einheit von k bei Gesamtordnung n (Zeit in min) */
export function kUnit(n: number, lang: 'de' | 'en'): string {
  const per = lang === 'de' ? 'min' : 'min';
  if (n === 0) return `mol/(L·${per})`;
  if (n === 1) return `1/${per}`;
  if (n === 2) return `L/(mol·${per})`;
  return `L${n - 1 === 2 ? '²' : '³'}/(mol${n - 1 === 2 ? '²' : '³'}·${per})`;
}

/* ---------------- Lineare Auftragung ---------------- */

export const PLOTS = ['c', 'ln', 'inv'] as const;
export type PlotKind = (typeof PLOTS)[number];

/** Ordnung, bei der die Auftragung eine Gerade ergibt */
export const PLOT_ORDER: Record<PlotKind, number> = { c: 0, ln: 1, inv: 2 };

export function transform(kind: PlotKind, c: number): number {
  if (kind === 'c') return c;
  if (kind === 'ln') return Math.log(Math.max(1e-12, c));
  return 1 / Math.max(1e-12, c);
}

/** Messpunkte (Zeit, transformierter Wert) bis höchstens tMax, nur solange c > 2 % von c0 */
export function plotPoints(curve: readonly LawSample[], kind: PlotKind, count: number, tMax: number): [number, number][] {
  const c0 = curve[0]!.c[0]!;
  const out: [number, number][] = [];
  for (let k = 0; k < count; k++) {
    const t = (tMax * k) / (count - 1);
    const c = sampleAt(curve, t, (s) => s.c[0]!);
    if (c < c0 * 0.02) break;
    out.push([t, transform(kind, c)]);
  }
  return out;
}

/** Ausgleichsgerade y = a + b·x mit Bestimmtheitsmaß R² */
export function linearFit(points: readonly [number, number][]): { a: number; b: number; r2: number } {
  const n = points.length;
  if (n < 2) return { a: points[0]?.[1] ?? 0, b: 0, r2: 1 };
  let sx = 0;
  let sy = 0;
  for (const [x, y] of points) {
    sx += x;
    sy += y;
  }
  const mx = sx / n;
  const my = sy / n;
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const [x, y] of points) {
    sxx += (x - mx) ** 2;
    sxy += (x - mx) * (y - my);
    syy += (y - my) ** 2;
  }
  const b = sxx > 0 ? sxy / sxx : 0;
  const a = my - b * mx;
  const r2 = syy > 0 ? (sxy * sxy) / (sxx * syy) : 1;
  return { a, b, r2 };
}

/** k aus der Steigung der passenden Geraden */
export function kFromSlope(kind: PlotKind, slope: number): number {
  return kind === 'inv' ? slope : -slope;
}

/** Halbwertszeiten nacheinander: Zeitpunkte, an denen c auf c0/2, c0/4, … fällt */
export function halfLifeMarks(curve: readonly LawSample[], count = 3): number[] {
  const c0 = curve[0]!.c[0]!;
  const marks: number[] = [];
  let target = c0 / 2;
  for (let i = 1; i < curve.length && marks.length < count; i++) {
    const a = curve[i - 1]!;
    const b = curve[i]!;
    if (a.c[0]! >= target && b.c[0]! < target) {
      const f = (a.c[0]! - target) / (a.c[0]! - b.c[0]!);
      marks.push(a.t + f * (b.t - a.t));
      target /= 2;
    }
  }
  return marks;
}
