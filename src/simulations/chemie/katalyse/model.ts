/**
 * Rechenmodell der Simulation „Katalyse“: Zersetzung von Wasserstoffperoxid
 * mit verschiedenen Katalysatoren (Gasvolumen im Kolbenprober), Energiewege
 * mit und ohne Katalysator, heterogene Katalyse am Platin (Abgaskatalysator),
 * Enzymkinetik (Michaelis-Menten, Temperatur- und pH-Optimum, Hemmung) und
 * ein Gleichgewicht, das mit Katalysator nur schneller erreicht wird.
 *
 * Aktivierungsenergien der H₂O₂-Zersetzung sind gerundete Lehrbuchwerte;
 * Geschwindigkeitskonstanten, Oberflächen- und Enzymgrößen sind Modellwerte.
 */
import {
  arrhenius,
  arrheniusFactor,
  diagramActivationEnergy,
  fractionAbove,
  GAS_CONSTANT,
  integrate,
  molarMass,
  parseEquation,
  reactionEnergetics,
  type EnergyStage,
  type KineticStep,
} from '../../../sim-core/chem';

export type Localized = { de: string; en: string };
const L = (de: string, en: string): Localized => ({ de, en });

/** °C → K */
export const K0 = 273.15;
/** Bezugstemperatur 20 °C (K) */
export const T_REF = 293.15;
/** Luftdruck (Pa) */
export const P_AIR = 101325;

/** Δ_rH aus der Kern-Tabelle (kJ/mol Formelumsatz) */
export function tableEnthalpy(eq: string): number {
  return reactionEnergetics(parseEquation(eq)).dH;
}

/** Molares Volumen eines idealen Gases (L/mol) */
export function molarVolume(T = T_REF, p = P_AIR): number {
  return (GAS_CONSTANT * T) / p * 1000;
}

/* ------------------------------------------------------------------ */
/* Versuch: Zersetzung von Wasserstoffperoxid                          */
/* ------------------------------------------------------------------ */

export const H2O2_EQUATION = '2 H2O2(l) -> 2 H2O(l) + O2(g)';
/** Massenanteil der Lösung */
export const H2O2_W = 0.03;
/** Dichte der verdünnten Lösung (g/mL, gerundet) */
export const H2O2_RHO = 1.0;

export const CATALYSTS = ['none', 'mno2', 'ki', 'katalase'] as const;
export type CatalystId = (typeof CATALYSTS)[number];

export interface Catalyst {
  id: CatalystId;
  name: Localized;
  /** Art der Katalyse */
  kind: 'none' | 'hetero' | 'homo' | 'enzyme';
  /** Aktivierungsenergie (kJ/mol) */
  ea: number;
  /** Herkunft von E_A */
  eaSource: 'lit' | 'model';
  /** Geschwindigkeitskonstante bei 20 °C für eine Portion Katalysator (1/s, Modell) */
  k20: number;
  /** Einheit der Menge */
  unit: Localized;
  /** Masse einer Portion (g), wenn sie gewogen wird */
  mass?: number;
}

export const CATALYST: Record<CatalystId, Catalyst> = {
  none: {
    id: 'none',
    name: L('ohne Katalysator', 'no catalyst'),
    kind: 'none',
    ea: 75,
    eaSource: 'lit',
    // Halbwertszeit von Wochen: im Versuch entsteht praktisch nichts
    k20: 2e-7,
    unit: L('–', '–'),
  },
  mno2: {
    id: 'mno2',
    name: L('Braunstein (MnO₂)', 'Manganese dioxide (MnO₂)'),
    kind: 'hetero',
    ea: 58,
    eaSource: 'model',
    k20: 0.03,
    unit: L('Spatelspitze', 'spatula tip'),
    mass: 0.2,
  },
  ki: {
    id: 'ki',
    name: L('Kaliumiodid-Lösung', 'Potassium iodide solution'),
    kind: 'homo',
    ea: 56,
    eaSource: 'lit',
    k20: 0.008,
    unit: L('mL', 'mL'),
  },
  katalase: {
    id: 'katalase',
    name: L('Kartoffel (Katalase)', 'Potato (catalase)'),
    kind: 'enzyme',
    ea: 23,
    eaSource: 'lit',
    k20: 0.05,
    unit: L('Stück', 'piece'),
  },
};

/** Stoffmenge H₂O₂ in V mL Lösung (mol) */
export function peroxideMoles(volumeML: number): number {
  return (volumeML * H2O2_RHO * H2O2_W) / molarMass('H2O2');
}

/** Sauerstoffvolumen bei vollständiger Zersetzung (mL, 20 °C) */
export function oxygenFinal(volumeML: number): number {
  return (peroxideMoles(volumeML) / 2) * molarVolume() * 1000;
}

/** Anteil aktiver Enzyme (Zwei-Zustands-Modell der Denaturierung) */
export function nativeFraction(T: number, tm = ENZYME.tm, dHd = ENZYME.dHd): number {
  const x = ((dHd * 1000) / GAS_CONSTANT) * (1 / tm - 1 / T);
  return 1 / (1 + Math.exp(x));
}

/** Geschwindigkeitskonstante der Zersetzung (1/s) bei T (K) mit amount Portionen */
export function peroxideK(cat: CatalystId, amount: number, T: number): number {
  const c = CATALYST[cat];
  const kT = c.k20 * arrheniusFactor(c.ea, T_REF, T);
  if (cat === 'none') return kT;
  const k = kT * amount;
  return cat === 'katalase' ? k * nativeFraction(T) : k;
}

export interface PeroxideSetup {
  cat: CatalystId;
  amount: number;
  /** Temperatur (°C) */
  T: number;
  /** Volumen der Lösung (mL) */
  vol: number;
}

/** Sauerstoffvolumen (mL) nach t Sekunden; Reaktion erster Ordnung in H₂O₂ */
export function oxygenAt(s: PeroxideSetup, t: number): number {
  const k = peroxideK(s.cat, s.amount, s.T + K0);
  return oxygenFinal(s.vol) * (1 - Math.exp(-k * Math.max(0, t)));
}

/** Geschwindigkeit dV/dt (mL/s) */
export function oxygenRate(s: PeroxideSetup, t: number): number {
  const k = peroxideK(s.cat, s.amount, s.T + K0);
  return oxygenFinal(s.vol) * k * Math.exp(-k * Math.max(0, t));
}

/** Halbwertszeit (s) */
export function peroxideHalfLife(s: PeroxideSetup): number {
  return Math.LN2 / peroxideK(s.cat, s.amount, s.T + K0);
}

/** Messkurve: Punkte (t, V) bis tEnd */
export function oxygenCurve(s: PeroxideSetup, tEnd: number, n = 240): [number, number][] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (tEnd * i) / n;
    return [t, oxygenAt(s, t)] as [number, number];
  });
}

/** Zeitachse, die zum schnellsten Ansatz passt (s): bis 97 % oder höchstens 600 s */
export function timeWindow(...setups: PeroxideSetup[]): number {
  const fastest = Math.max(...setups.filter((s) => s.cat !== 'none').map((s) => peroxideK(s.cat, s.amount, s.T + K0)), 0);
  if (fastest <= 0) return 600;
  const t = Math.log(1 / 0.03) / fastest;
  for (const w of [30, 60, 120, 180, 300, 600]) if (t <= w) return w;
  return 600;
}

/* ------------------------------------------------------------------ */
/* Energie: Reaktionswege mit und ohne Katalysator                     */
/* ------------------------------------------------------------------ */

export const PATHS = ['iodid', 'katalase', 'platin', 'ester'] as const;
export type PathId = (typeof PATHS)[number];

export interface CatalysedPath {
  id: PathId;
  name: Localized;
  /** Gleichung, auf die sich die Energien beziehen */
  equation: string;
  /** Δ_rH aus der Tabelle (kJ/mol für die gezeigte Gleichung) */
  dH: number;
  /** ohne Katalysator */
  stages: EnergyStage[];
  /** mit Katalysator */
  catalyzed: EnergyStage[];
  /** Teilschritte mit Katalysator (Gleichungen) */
  steps: string[];
  /** Was ist der Katalysator, was die Zwischenstufe? */
  catalyst: Localized;
  intermediate: Localized;
  kind: 'homo' | 'hetero' | 'enzyme' | 'acid';
  /** Werte gerundet aus der Literatur oder Modell */
  source: 'lit' | 'model';
}

const st = (energy: number): EnergyStage => ({ kind: 'state', energy });
const ts = (energy: number): EnergyStage => ({ kind: 'ts', energy });

export const PATH: Record<PathId, CatalysedPath> = {
  iodid: {
    id: 'iodid',
    name: L('H₂O₂ mit Iodid (homogen)', 'H₂O₂ with iodide (homogeneous)'),
    equation: '2 H2O2 -> 2 H2O + O2',
    dH: 0,
    stages: [],
    catalyzed: [],
    steps: ['H2O2 + I- -> H2O + IO-', 'H2O2 + IO- -> H2O + O2 + I-'],
    catalyst: L('Iodid-Ion I⁻', 'iodide ion I⁻'),
    intermediate: L('Hypoiodit-Ion IO⁻', 'hypoiodite ion IO⁻'),
    kind: 'homo',
    source: 'lit',
  },
  katalase: {
    id: 'katalase',
    name: L('H₂O₂ mit Katalase (Enzym)', 'H₂O₂ with catalase (enzyme)'),
    equation: '2 H2O2 -> 2 H2O + O2',
    dH: 0,
    stages: [],
    catalyzed: [],
    steps: ['E + 2 H2O2 -> E·(H2O2)2', 'E·(H2O2)2 -> E + 2 H2O + O2'],
    catalyst: L('Enzym Katalase (E)', 'enzyme catalase (E)'),
    intermediate: L('Enzym-Substrat-Komplex', 'enzyme–substrate complex'),
    kind: 'enzyme',
    source: 'lit',
  },
  platin: {
    id: 'platin',
    name: L('CO + O₂ am Platin (heterogen)', 'CO + O₂ on platinum (heterogeneous)'),
    equation: '2 CO + O2 -> 2 CO2',
    dH: 0,
    stages: [],
    catalyzed: [],
    steps: ['2 CO + O2 + Pt -> 2 CO(ads) + 2 O(ads)', '2 CO(ads) + 2 O(ads) -> 2 CO2 + Pt'],
    catalyst: L('Platin-Oberfläche', 'platinum surface'),
    intermediate: L('adsorbierte Teilchen CO(ads), O(ads)', 'adsorbed particles CO(ads), O(ads)'),
    kind: 'hetero',
    source: 'model',
  },
  ester: {
    id: 'ester',
    name: L('Veresterung mit H⁺ (Säure)', 'Esterification with H⁺ (acid)'),
    equation: 'CH3COOH + C2H5OH -> CH3COOC2H5 + H2O',
    dH: 0,
    stages: [],
    catalyzed: [],
    steps: ['CH3COOH + H+ -> CH3C(OH)2+', 'CH3C(OH)2+ + C2H5OH -> CH3COOC2H5 + H2O + H+'],
    catalyst: L('Oxonium-Ion H⁺ (H₃O⁺)', 'oxonium ion H⁺ (H₃O⁺)'),
    intermediate: L('protonierte Säure', 'protonated acid'),
    kind: 'acid',
    source: 'model',
  },
};

// Energien je Formelumsatz der gezeigten Gleichung; Δ_rH aus der Tabelle
{
  const dH2o2 = tableEnthalpy(H2O2_EQUATION);
  const dCo = tableEnthalpy('2 CO(g) + O2(g) -> 2 CO2(g)');
  const dEster = tableEnthalpy('CH3COOH(l) + C2H5OH(l) -> CH3COOC2H5(l) + H2O(l)');
  Object.assign(PATH.iodid, {
    dH: dH2o2,
    stages: [st(0), ts(75), st(dH2o2)],
    // Zwischenstufe H₂O + IO⁻ + H₂O₂ (Modellhöhe)
    catalyzed: [st(0), ts(56), st(-60), ts(-10), st(dH2o2)],
  });
  Object.assign(PATH.katalase, {
    dH: dH2o2,
    stages: [st(0), ts(75), st(dH2o2)],
    catalyzed: [st(0), ts(8), st(-12), ts(23), st(dH2o2)],
  });
  Object.assign(PATH.platin, {
    dH: dCo,
    stages: [st(0), ts(200), st(dCo)],
    // adsorbierte Teilchen tiefer als die Edukte; Oberflächenreaktion mit 100 kJ/mol
    catalyzed: [st(0), ts(15), st(-40), ts(60), st(dCo)],
  });
  Object.assign(PATH.ester, {
    dH: dEster,
    stages: [st(0), ts(90), st(dEster)],
    catalyzed: [st(0), ts(20), st(10), ts(62), st(dEster)],
  });
}

/** Aktivierungsenergie mit und ohne Katalysator (vom Edukt bis zum höchsten Übergangszustand) */
export function pathEa(p: CatalysedPath): { ea: number; eaCat: number } {
  return { ea: diagramActivationEnergy(p.stages), eaCat: diagramActivationEnergy(p.catalyzed) };
}

/** Beschleunigungsfaktor bei gleichem Vorfaktor: e^(ΔE_A/(RT)) */
export function speedUp(ea: number, eaCat: number, T: number): number {
  return Math.exp(((ea - eaCat) * 1000) / (GAS_CONSTANT * T));
}

/** Senkung von E_A (kJ/mol), die einen Faktor f bei T bewirkt */
export function eaDrop(f: number, T: number): number {
  return (GAS_CONSTANT * T * Math.log(f)) / 1000;
}

/** Aktivierungsenergie der Rückreaktion */
export function reverseEa(ea: number, dH: number): number {
  return ea - dH;
}

/** Anteil der Teilchen mit E ≥ E_A (Maxwell-Boltzmann, Kern) */
export function aboveEa(ea: number, T: number): number {
  return fractionAbove(ea, T);
}

/* ------------------------------------------------------------------ */
/* Oberfläche: heterogene Katalyse im Abgaskatalysator                 */
/* ------------------------------------------------------------------ */

/** CO-Oxidation: ohne Katalysator (Gasphase) und am Platin (Modellwerte) */
export const SURFACE = {
  /** Vorfaktor × Verweilzeit, ohne Katalysator */
  aGas: 3e11,
  eaGas: 200,
  /** am Platin für die Standard-Oberfläche */
  aCat: 6e9,
  eaCat: 100,
};

/** Zahl der Plätze je Oberfläche (Zerteilung im Wabenkörper) */
export const SITE_FACTOR = { klein: 0.3, mittel: 1, gross: 3 } as const;
export type SiteSize = keyof typeof SITE_FACTOR;

/** Umsatz von CO im Katalysator (0…1) bei T (K): X = 1 − e^(−k·τ) */
export function coConversion(T: number, o: { catalyst: boolean; poison: number; sites: SiteSize }): number {
  let kt = arrhenius(SURFACE.aGas, SURFACE.eaGas, T);
  if (o.catalyst) kt += arrhenius(SURFACE.aCat, SURFACE.eaCat, T) * SITE_FACTOR[o.sites] * Math.max(0, 1 - o.poison);
  return 1 - Math.exp(-kt);
}

/** Anspringtemperatur: Temperatur (K), bei der der Umsatz 50 % erreicht (Bisektion) */
export function lightOff(o: { catalyst: boolean; poison: number; sites: SiteSize }, lo = 250, hi = 1600): number | null {
  if (coConversion(hi, o) < 0.5) return null;
  if (coConversion(lo, o) >= 0.5) return lo;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (coConversion(m, o) < 0.5) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

/** Umsätze pro Platz und Sekunde im Teilchenbild (Modell, für die Animation) */
export function turnover(T: number): number {
  return Math.min(3, arrhenius(SURFACE.aCat, SURFACE.eaCat, T) * 0.5);
}

/** Schritt im Zyklus eines Platzes: 0 frei, 1 CO und O adsorbiert, 2 Reaktion, 3 CO₂ geht weg */
export function cycleStage(phase: number): 0 | 1 | 2 | 3 {
  const f = phase - Math.floor(phase);
  if (f < 0.25) return 0;
  if (f < 0.6) return 1;
  if (f < 0.8) return 2;
  return 3;
}

/** Plätze einer Oberfläche: welche sind vergiftet? (gleichmäßig verteilt, reproduzierbar) */
export function poisonedSites(n: number, poison: number): boolean[] {
  const k = Math.round(n * Math.max(0, Math.min(1, poison)));
  const out = new Array<boolean>(n).fill(false);
  // Plätze in fester, gemischter Reihenfolge belegen (Schrittweite teilerfremd zu n)
  let step = Math.max(1, Math.round(n * 0.618));
  while (gcd(step, n) !== 1) step++;
  for (let i = 0; i < k; i++) out[(i * step) % n] = true;
  return out;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/* ------------------------------------------------------------------ */
/* Enzym: Michaelis-Menten, Temperatur, pH, Hemmung                    */
/* ------------------------------------------------------------------ */

export const ENZYME = {
  /** Michaelis-Konstante (mmol/L, Modell) */
  km: 25,
  /** E_A des katalysierten Schritts (kJ/mol) */
  ea: 23,
  /** Temperatur, bei der die Hälfte denaturiert ist (K, Modell) */
  tm: 50 + K0,
  /** Denaturierungsenthalpie (kJ/mol, Modell) */
  dHd: 400,
  /** pKs-Werte der Glockenkurve (Modell) */
  pka1: 5,
  pka2: 9,
  /** Hemmstoff: [I]/K_i */
  inhib: 2,
};

/** Anteil der Enzyme in der aktiven Form bei pH (Glockenkurve, Maximum 1 nach Normierung) */
export function phFactor(pH: number): number {
  const f = (x: number) => 1 / (1 + Math.pow(10, ENZYME.pka1 - x) + Math.pow(10, x - ENZYME.pka2));
  return f(pH) / f((ENZYME.pka1 + ENZYME.pka2) / 2);
}

/** Maximalgeschwindigkeit relativ zu 20 °C, pH 7 (ohne Denaturierung = Arrhenius) */
export function vmaxRel(T: number, pH: number): number {
  return arrheniusFactor(ENZYME.ea, T_REF, T) * nativeFraction(T) / nativeFraction(T_REF) * phFactor(pH);
}

/** Michaelis-Menten-Geschwindigkeit (relativ, v_max bei 20 °C, pH 7 = 1) */
export function enzymeRate(S: number, T: number, pH: number, inhibitor: boolean): number {
  const km = ENZYME.km * (inhibitor ? 1 + ENZYME.inhib : 1);
  return (vmaxRel(T, pH) * S) / (km + S);
}

/** Anteil der Enzyme mit gebundenem Substrat */
export function boundFraction(S: number, inhibitor: boolean): number {
  const km = ENZYME.km * (inhibitor ? 1 + ENZYME.inhib : 1);
  return S / (km + S);
}

/** Temperatur des Maximums (K), numerisch */
let optimumCache: number | null = null;
export function optimumTemperature(): number {
  if (optimumCache !== null) return optimumCache;
  let best = T_REF;
  let vb = 0;
  for (let T = K0; T <= K0 + 90; T += 0.05) {
    const v = vmaxRel(T, 7);
    if (v > vb) {
      vb = v;
      best = T;
    }
  }
  optimumCache = best;
  return best;
}

/* ------------------------------------------------------------------ */
/* Gleichgewicht: Veresterung mit und ohne Säure                       */
/* ------------------------------------------------------------------ */

/** Gleichgewichtskonstante der Veresterung (Lehrbuchwert) */
export const K_ESTER = 4;
/** Geschwindigkeitskonstante der Hinreaktion ohne Katalysator (L/(mol·min), Modell) */
export const K_HIN = 0.004;
/** Faktor durch den Katalysator im Modell */
export const CAT_FACTOR = 6;
/** Zeitachse (min) */
export const EQ_TIME = 900;

/** Schritte A + B ⇌ C + D (Arten: Säure, Alkohol, Ester, Wasser) */
export function esterSteps(catalyst: boolean): KineticStep[] {
  const k1 = K_HIN * (catalyst ? CAT_FACTOR : 1);
  return [
    { reactants: { 0: 1, 1: 1 }, products: { 2: 1, 3: 1 }, k: k1 },
    { reactants: { 2: 1, 3: 1 }, products: { 0: 1, 1: 1 }, k: k1 / K_ESTER },
  ];
}

/** Konzentrationsverlauf (c in mol/L, t in min) */
export function esterRun(catalyst: boolean, alcohol: number, tEnd = EQ_TIME): { t: number; c: number[] }[] {
  return integrate(esterSteps(catalyst), [1, alcohol, 0, 0], tEnd, 300, 8);
}

/** Estermenge im Gleichgewicht (geschlossen): x² / ((1 − x)(a − x)) = K */
export function esterEquilibrium(alcohol: number, K = K_ESTER): number {
  // (K − 1)x² − K(1 + a)x + K·a = 0
  const a = K - 1;
  const b = -K * (1 + alcohol);
  const c = K * alcohol;
  if (Math.abs(a) < 1e-12) return -c / b;
  return (-b - Math.sqrt(b * b - 4 * a * c)) / (2 * a);
}

/** Zeit (min), bis 95 % des Gleichgewichtsumsatzes erreicht sind */
export function timeTo95(run: readonly { t: number; c: number[] }[], xEq: number): number | null {
  for (const p of run) if (p.c[2]! >= 0.95 * xEq) return p.t;
  return null;
}

/** Wert an der Stelle t (lineare Interpolation) */
export function runAt(run: readonly { t: number; c: number[] }[], t: number): number[] {
  if (t <= run[0]!.t) return run[0]!.c;
  for (let i = 1; i < run.length; i++) {
    const a = run[i - 1]!;
    const b = run[i]!;
    if (t <= b.t) {
      const f = (t - a.t) / (b.t - a.t);
      return a.c.map((x, k) => x + (b.c[k]! - x) * f);
    }
  }
  return run[run.length - 1]!.c;
}

/* ------------------------------------------------------------------ */
/* Zufall für Teilchenbilder                                           */
/* ------------------------------------------------------------------ */

/** Pseudozufall aus einer Zahl (feste Lagen) */
export function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** xorshift-Zufallszahlen (reproduzierbar) */
export function rng(seed: number): () => number {
  let x = (seed * 2654435761) >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    return x / 4294967296;
  };
}
