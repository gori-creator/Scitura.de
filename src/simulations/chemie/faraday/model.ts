/**
 * Rechenlogik der Faraday-Gesetze.
 *
 * - Produkte der Elektrolyse mit Ladungszahl z, molarer Masse, Dichte
 * - Ladung, Stoffmenge, Masse, Gasvolumen (erstes Gesetz)
 * - Reihenschaltung (zweites Gesetz)
 * - Kupfer-Coulometer mit einfachem Modell für Messabweichungen
 * - Rechnen: gesuchte Größe aus den übrigen, mit Rechenweg
 * - Galvanik (Schichtdicke) und Energiebedarf der Technik
 *
 * Alle Größen in SI-nahen Schuleinheiten: A, s, C, mol, g, mL, cm², µm, V.
 */
import { AVOGADRO, ELEMENTARY_CHARGE, elementBySymbol, elementProperties, FARADAY, molarVolume } from '../../../sim-core/chem';

/* ------------------------------------------------------------------ */
/* Produkte                                                            */
/* ------------------------------------------------------------------ */

export type ProductKey = 'cu' | 'ag' | 'ni' | 'zn' | 'au' | 'al' | 'cr' | 'h2' | 'o2' | 'cl2';

export interface Product {
  key: ProductKey;
  /** Formel des Produkts, z. B. „Cu“, „H₂“. */
  formula: string;
  name: { de: string; en: string };
  /** Teilchen, das umgesetzt wird (Ion oder Wasser), z. B. „Cu²⁺“. */
  ion: string;
  /** Elektronen je Formeleinheit Produkt. */
  z: number;
  /** Molare Masse in g/mol (Kern-Tabelle). */
  M: number;
  /** Gas (Volumen statt Masse). */
  gas: boolean;
  /** Dichte des Metalls in g/cm³ (Kern-Tabelle), für Schichtdicken. */
  density: number | null;
  /** Elektrode bzw. Pol: 'cathode' (Reduktion) oder 'anode' (Oxidation). */
  side: 'cathode' | 'anode';
  /** Teilgleichung als Text. */
  equation: string;
}

/** Element aus der Kern-Tabelle (molare Masse, Dichte). */
function element(symbol: string): { M: number; density: number | null } {
  const e = elementBySymbol(symbol);
  if (!e) throw new Error(`Element ${symbol} fehlt`);
  return { M: e.molarMass, density: elementProperties(e.z)?.density ?? null };
}

function metal(key: ProductKey, symbol: string, ion: string, z: number, de: string, en: string): Product {
  const e = element(symbol);
  return { key, formula: symbol, name: { de, en }, ion, z, M: e.M, gas: false, density: e.density, side: 'cathode', equation: `${ion} + ${z === 1 ? '' : `${z} `}e⁻ → ${symbol}` };
}

function gas(key: ProductKey, formula: string, symbol: string, atoms: number, ion: string, z: number, side: 'cathode' | 'anode', equation: string, de: string, en: string): Product {
  return { key, formula, name: { de, en }, ion, z, M: element(symbol).M * atoms, gas: true, density: null, side, equation };
}

export const PRODUCTS: readonly Product[] = [
  metal('cu', 'Cu', 'Cu²⁺', 2, 'Kupfer', 'Copper'),
  metal('ag', 'Ag', 'Ag⁺', 1, 'Silber', 'Silver'),
  metal('ni', 'Ni', 'Ni²⁺', 2, 'Nickel', 'Nickel'),
  metal('zn', 'Zn', 'Zn²⁺', 2, 'Zink', 'Zinc'),
  metal('au', 'Au', 'Au³⁺', 3, 'Gold', 'Gold'),
  metal('al', 'Al', 'Al³⁺', 3, 'Aluminium', 'Aluminium'),
  metal('cr', 'Cr', 'Cr³⁺', 3, 'Chrom', 'Chromium'),
  gas('h2', 'H₂', 'H', 2, 'H⁺', 2, 'cathode', '2 H⁺ + 2 e⁻ → H₂', 'Wasserstoff', 'Hydrogen'),
  gas('o2', 'O₂', 'O', 2, 'H₂O', 4, 'anode', '2 H₂O → O₂ + 4 H⁺ + 4 e⁻', 'Sauerstoff', 'Oxygen'),
  gas('cl2', 'Cl₂', 'Cl', 2, 'Cl⁻', 2, 'anode', '2 Cl⁻ → Cl₂ + 2 e⁻', 'Chlor', 'Chlorine'),
];

export function product(key: string): Product {
  return PRODUCTS.find((p) => p.key === key) ?? PRODUCTS[0]!;
}

/* ------------------------------------------------------------------ */
/* Erstes Gesetz                                                       */
/* ------------------------------------------------------------------ */

/** Temperatur für Gasvolumen (20 °C) und Normdruck. */
export const T_GAS = 293.15;
export const P_GAS = 101325;

/** Molares Volumen in L/mol bei 20 °C (bzw. T), 1013,25 hPa. */
export function gasMolarVolume(T = T_GAS): number {
  return molarVolume(T, P_GAS);
}

/** Ladung Q = I·t in C. */
export function charge(I: number, t: number): number {
  return I * t;
}

/** Stoffmenge Elektronen in mol. */
export function electronMoles(Q: number): number {
  return Q / FARADAY;
}

/** Stoffmenge Produkt n = Q·η/(z·F) in mol (η = Stromausbeute, 0–1). */
export function productMoles(p: Product, Q: number, efficiency = 1): number {
  return (Q * efficiency) / (p.z * FARADAY);
}

/** Masse in g. */
export function productMass(p: Product, Q: number, efficiency = 1): number {
  return productMoles(p, Q, efficiency) * p.M;
}

/** Gasvolumen in mL (ideales Gas). */
export function productVolume(p: Product, Q: number, efficiency = 1, T = T_GAS): number {
  return productMoles(p, Q, efficiency) * gasMolarVolume(T) * 1000;
}

/** Steigung der Ursprungsgerade m(Q) in g/C (bzw. V(Q) in mL/C). */
export function slopePerCoulomb(p: Product, T = T_GAS): number {
  return p.gas ? (gasMolarVolume(T) * 1000) / (p.z * FARADAY) : p.M / (p.z * FARADAY);
}

/** Teilchenzahl aus Stoffmenge. */
export function particles(n: number): number {
  return n * AVOGADRO;
}

/* ------------------------------------------------------------------ */
/* Ursprungsgerade durch Messpunkte                                    */
/* ------------------------------------------------------------------ */

/** Steigung der Ausgleichsgerade durch den Ursprung: k = Σxy/Σx². */
export function originSlope(points: readonly { x: number; y: number }[]): number | null {
  let sxx = 0;
  let sxy = 0;
  for (const p of points) {
    sxx += p.x * p.x;
    sxy += p.x * p.y;
  }
  return sxx > 0 ? sxy / sxx : null;
}

/** Faraday-Konstante aus einer Steigung m/Q (g/C) und M, z. */
export function faradayFromSlope(slope: number, M: number, z: number): number {
  return M / (z * slope);
}

/** Faraday-Konstante aus einer Messung. */
export function faradayFromMeasurement(I: number, t: number, dm: number, M: number, z: number): number | null {
  if (!(dm > 0)) return null;
  return (M * I * t) / (z * dm);
}

/** Avogadro-Konstante aus F: N_A = F/e. */
export function avogadroFromFaraday(F: number): number {
  return F / ELEMENTARY_CHARGE;
}

/** Relative Abweichung in Prozent. */
export function deviationPercent(measured: number, reference: number): number {
  return ((measured - reference) / reference) * 100;
}

/* ------------------------------------------------------------------ */
/* Kupfer-Coulometer mit Messabweichungen                              */
/* ------------------------------------------------------------------ */

/** Masse der Kathode vor dem ersten Versuch (g). */
export const CATHODE_START = 24.873;

/** Wiederholbare Pseudozufallszahl −1 … 1 aus einer ganzen Zahl. */
export function noise(seed: number): number {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return 2 * (s - Math.floor(s)) - 1;
}

export interface CoulometerRun {
  /** Eingestellte Stromstärke (A). */
  I: number;
  /** Gestoppte Zeit (s). */
  t: number;
  /** Masse vorher und nachher (Anzeige der Waage, g). */
  m0: number;
  m1: number;
}

/**
 * Masse, die die Waage nach einer Elektrolyse anzeigt. Mit `errors`:
 * - die wahre Stromstärke weicht um bis zu ±1 % von der Anzeige ab,
 * - beim Abspülen und Trocknen gehen bis zu 1,5 mg verloren oder es bleibt Wasser,
 * - die Anzeige rundet auf 1 mg.
 */
export function coulometerReading(m0: number, I: number, t: number, run: number, errors: boolean): number {
  const cu = product('cu');
  const Itrue = errors ? I * (1 + 0.01 * noise(run * 3 + 1)) : I;
  const dm = productMass(cu, Itrue * t);
  const handling = errors ? 0.0015 * noise(run * 7 + 2) : 0;
  return roundTo(m0 + dm + (dm > 0 ? handling : 0), 3);
}

/** Auf `digits` Nachkommastellen runden. */
export function roundTo(v: number, digits: number): number {
  const f = 10 ** digits;
  return Math.round(v * f) / f;
}

/** Auswertung eines Coulometer-Versuchs. */
export function evaluateRun(r: CoulometerRun): { Q: number; dm: number; F: number | null; NA: number | null; dev: number | null } {
  const cu = product('cu');
  const Q = charge(r.I, r.t);
  const dm = roundTo(r.m1 - r.m0, 3);
  const F = faradayFromMeasurement(r.I, r.t, dm, cu.M, cu.z);
  return { Q, dm, F, NA: F ? avogadroFromFaraday(F) : null, dev: F ? deviationPercent(F, FARADAY) : null };
}

/* ------------------------------------------------------------------ */
/* Zweites Gesetz: Zellen in Reihe                                     */
/* ------------------------------------------------------------------ */

export interface SeriesResult {
  p: Product;
  n: number;
  /** Masse (g) bzw. Volumen (mL). */
  amount: number;
  /** n·z in mol (gleich der Stoffmenge Elektronen). */
  nz: number;
}

export function seriesResults(keys: readonly string[], Q: number): SeriesResult[] {
  return keys.map((k) => {
    const p = product(k);
    const n = productMoles(p, Q);
    return { p, n, amount: p.gas ? productVolume(p, Q) : n * p.M, nz: n * p.z };
  });
}

/** Zellen, die im zweiten Gesetz wählbar sind (Kathodenprodukte). */
export const SERIES_CHOICES: readonly ProductKey[] = ['ag', 'cu', 'ni', 'au', 'h2'];

/** Zellen-Sätze für das zweite Gesetz. */
export const SERIES_SETS: Readonly<Record<string, readonly ProductKey[]>> = {
  agcuau: ['ag', 'cu', 'au'],
  agcu: ['ag', 'cu'],
  cuh2: ['cu', 'h2'],
  agcuni: ['ag', 'cu', 'ni'],
  all: ['ag', 'cu', 'ni', 'au'],
};

/* ------------------------------------------------------------------ */
/* Rechnen                                                             */
/* ------------------------------------------------------------------ */

export type Unknown = 'amount' | 'time' | 'current';

export interface CalcInput {
  p: Product;
  /** Stromstärke in A. */
  I: number;
  /** Zeit in s. */
  t: number;
  /** Masse in g bzw. Volumen in mL. */
  amount: number;
  /** Stromausbeute 0–1. */
  efficiency: number;
}

/** Fehlende Größe ausrechnen; gibt alle Größen zurück. */
export function solve(unknown: Unknown, x: CalcInput): { I: number; t: number; amount: number; Q: number; n: number } {
  const perMol = x.p.gas ? gasMolarVolume() * 1000 : x.p.M;
  if (unknown === 'amount') {
    const Q = charge(x.I, x.t);
    const n = productMoles(x.p, Q, x.efficiency);
    return { I: x.I, t: x.t, amount: n * perMol, Q, n };
  }
  const n = x.amount / perMol;
  const Q = (n * x.p.z * FARADAY) / x.efficiency;
  if (unknown === 'time') return { I: x.I, t: x.I > 0 ? Q / x.I : Infinity, amount: x.amount, Q, n };
  return { I: x.t > 0 ? Q / x.t : Infinity, t: x.t, amount: x.amount, Q, n };
}

/* ------------------------------------------------------------------ */
/* Galvanik                                                            */
/* ------------------------------------------------------------------ */

/** Masse einer Schicht in g: m = ρ·A·d (A in cm², d in µm). */
export function layerMass(p: Product, areaCm2: number, thicknessUm: number): number {
  return (p.density ?? 0) * areaCm2 * thicknessUm * 1e-4;
}

/** Schichtdicke in µm aus der Masse. */
export function layerThickness(p: Product, areaCm2: number, mass: number): number {
  if (!p.density || !(areaCm2 > 0)) return 0;
  return mass / (p.density * areaCm2 * 1e-4);
}

/** Stromausbeute aus gemessener und berechneter Masse. */
export function currentEfficiency(measured: number, calculated: number): number {
  return calculated > 0 ? measured / calculated : 0;
}

/* ------------------------------------------------------------------ */
/* Technik: Energiebedarf                                              */
/* ------------------------------------------------------------------ */

export interface Process {
  key: 'al' | 'cl2' | 'h2' | 'cu' | 'zn';
  product: ProductKey;
  name: { de: string; en: string };
  /** Typische Zellspannung (V) und Bereich – Richtwerte. */
  U: number;
  Urange: [number, number];
  /** Typische Stromausbeute (0–1) – Richtwert. */
  efficiency: number;
  /** Theoretische Mindestspannung (V) aus ΔG bzw. E°, für den Vergleich; null = nicht sinnvoll. */
  Umin: number | null;
  /** Kurzbeschreibung. */
  note: { de: string; en: string };
}

/**
 * Richtwerte für großtechnische Elektrolysen (typische Lehrbuch-Bereiche,
 * keine Werte einzelner Anlagen). Mindestspannung aus Standardpotenzialen
 * bzw. für Aluminium aus ΔG der Reaktion mit Kohlenstoff-Anode (≈ 1,2 V).
 */
export const PROCESSES: readonly Process[] = [
  { key: 'al', product: 'al', name: { de: 'Aluminium (Schmelzflusselektrolyse)', en: 'Aluminium (fused-salt electrolysis)' }, U: 4.2, Urange: [4.0, 4.5], efficiency: 0.92, Umin: 1.2, note: { de: 'Al₂O₃ in geschmolzenem Kryolith, 960 °C, Kohlenstoff-Anoden', en: 'Al₂O₃ in molten cryolite, 960 °C, carbon anodes' } },
  { key: 'cl2', product: 'cl2', name: { de: 'Chlor (Chloralkali, Membranverfahren)', en: 'Chlorine (chlor-alkali, membrane cell)' }, U: 3.0, Urange: [2.9, 3.3], efficiency: 0.95, Umin: 2.19, note: { de: 'NaCl-Lösung; dazu Natronlauge und Wasserstoff', en: 'NaCl solution; also sodium hydroxide and hydrogen' } },
  { key: 'h2', product: 'h2', name: { de: 'Wasserstoff (Wasserelektrolyse)', en: 'Hydrogen (water electrolysis)' }, U: 1.9, Urange: [1.7, 2.1], efficiency: 1, Umin: 1.23, note: { de: 'alkalischer oder PEM-Elektrolyseur', en: 'alkaline or PEM electrolyser' } },
  { key: 'cu', product: 'cu', name: { de: 'Kupferraffination', en: 'Copper refining' }, U: 0.3, Urange: [0.25, 0.4], efficiency: 0.95, Umin: null, note: { de: 'Rohkupfer-Anode, Reinkupfer-Kathode, CuSO₄-Lösung', en: 'crude copper anode, pure copper cathode, CuSO₄ solution' } },
  { key: 'zn', product: 'zn', name: { de: 'Zink (Elektrolyse aus Zinksulfat)', en: 'Zinc (electrowinning from zinc sulfate)' }, U: 3.4, Urange: [3.2, 3.6], efficiency: 0.9, Umin: 2.0, note: { de: 'ZnSO₄-Lösung, Aluminium-Kathode, Blei-Anode', en: 'ZnSO₄ solution, aluminium cathode, lead anode' } },
];

export function processByKey(key: string): Process {
  return PROCESSES.find((p) => p.key === key) ?? PROCESSES[0]!;
}

/** Elektrische Energie je kg Produkt in kWh: W = U·z·F/(M·η). */
export function energyPerKg(p: Product, U: number, efficiency: number): number {
  if (!(efficiency > 0)) return Infinity;
  const joulePerGram = (U * p.z * FARADAY) / (p.M * efficiency);
  return (joulePerGram * 1000) / 3.6e6;
}

/** Ladung je kg Produkt in Ah (bei Ausbeute η). */
export function ampHoursPerKg(p: Product, efficiency: number): number {
  return (1000 / p.M) * p.z * FARADAY / efficiency / 3600;
}

/** Brennwert von Wasserstoff in kWh/kg (39,4 kWh/kg, Richtwert) für den Wirkungsgrad. */
export const H2_HHV_KWH_PER_KG = 39.4;

/* ------------------------------------------------------------------ */
/* Hilfen                                                              */
/* ------------------------------------------------------------------ */

/** Zeitstufen (s) für Messreihen. */
export const SERIES_RUNS: readonly { I: number; t: number }[] = [
  { I: 0.25, t: 600 },
  { I: 0.5, t: 600 },
  { I: 0.5, t: 1200 },
  { I: 1, t: 600 },
  { I: 1, t: 1200 },
  { I: 1.5, t: 1200 },
  { I: 2, t: 900 },
  { I: 2, t: 1800 },
];

/** Bezug für Tests und Anzeige. */
export const F_REFERENCE = FARADAY;
export const NA_REFERENCE = AVOGADRO;
