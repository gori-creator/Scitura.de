/**
 * Rechenlogik „Bändermodell“: Aufspaltung von Atomniveaus zu Bändern (Modell eng
 * gebundener Elektronen), Besetzung (Fermi-Dirac-Verteilung, Eigenleitung),
 * Widerstand von Metall und Halbleiter gegen Temperatur, Licht und Bandlücke,
 * Supraleitung.
 *
 * Konstanten: Boltzmann-Konstante und Elementarladung nach CODATA 2018,
 * h·c = 1239,84 eV·nm. Bandlücken bei 300 K, Zustandsdichten und Sprungtemperaturen
 * sind gerundete Literaturwerte (Sze, „Physics of Semiconductor Devices“; Sprungtemperaturen
 * aus gängigen Tabellen), Entwurf, noch gegen ein Tabellenwerk zu prüfen. Die Bandlücken
 * sind dieselben wie in der Simulation „halbleiter-solarzelle“.
 */

export interface Localized {
  de: string;
  en: string;
}
const L = (de: string, en: string): Localized => ({ de, en });

/** Boltzmann-Konstante in eV/K. */
export const K_B = 8.617333262e-5;
/** Elementarladung in C (zugleich 1 eV in J). */
export const E_CHARGE = 1.602176634e-19;
/** h·c in eV·nm. */
export const HC = 1239.84;
/** Null Grad Celsius in K. */
export const T0 = 273.15;

/** Zahl auf `n` gültige Ziffern runden. */
export function toSig(x: number, n = 3): number {
  if (!Number.isFinite(x) || x === 0) return x;
  const f = 10 ** (n - 1 - Math.floor(Math.log10(Math.abs(x))));
  return Math.round(x * f) / f;
}

/** Nachkommastellen, die man für `n` gültige Ziffern braucht. */
export function sigDecimals(x: number, n = 3): number {
  if (!Number.isFinite(x) || x === 0) return 0;
  return Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(toSig(x, n)))));
}

/** Mantisse (1 ≤ |m| < 10, drei Stellen) und Zehnerexponent. */
export function sciParts(x: number, n = 3): { m: number; e: number } {
  if (!Number.isFinite(x) || x === 0) return { m: 0, e: 0 };
  const r = toSig(x, n);
  const e = Math.floor(Math.log10(Math.abs(r)));
  return { m: toSig(r / 10 ** e, n), e };
}

/* ------------------------------------------------------------------ */
/* Bänder entstehen                                                    */
/* ------------------------------------------------------------------ */

export interface AtomLevel {
  /** Energie des Niveaus im einzelnen Atom in eV. */
  E0: number;
  /** Kopplung zweier Nachbarn beim Gitterabstand d = 1 in eV. */
  beta0: number;
  /** Abklinglänge der Kopplung, relativ zum Gitterabstand. */
  range: number;
}

/** Zwei schematische Atomniveaus (kein bestimmtes Element). */
export const LEVELS = [
  { E0: -10, beta0: 0.9, range: 0.3 },
  { E0: -4, beta0: 1.5, range: 0.35 },
] as const satisfies readonly AtomLevel[];

export const D_MIN = 0.75;
export const D_MAX = 3;
export const N_MAX = 40;

/** Kopplung β zweier Nachbaratome im Abstand d (relativ zum Gitter). */
export function coupling(level: AtomLevel, d: number): number {
  return level.beta0 * Math.exp(-(d - 1) / level.range);
}

/**
 * Energien von N gekoppelten Atomen in einer Kette (nur nächste Nachbarn):
 * E_k = E₀ − 2β·cos(kπ/(N+1)), k = 1 … N.
 */
export function splitLevels(level: AtomLevel, N: number, d: number): number[] {
  const b = coupling(level, d);
  const out: number[] = [];
  for (let k = 1; k <= N; k++) out.push(level.E0 - 2 * b * Math.cos((k * Math.PI) / (N + 1)));
  return out;
}

/** Bandgrenzen für sehr viele Atome: [E₀ − 2β, E₀ + 2β]. */
export function bandEdges(level: AtomLevel, d: number): [number, number] {
  const b = coupling(level, d);
  return [level.E0 - 2 * b, level.E0 + 2 * b];
}

/** Lücke zwischen den beiden Bändern eines sehr großen Kristalls; negativ = Überlappung. */
export function gapAt(d: number): number {
  return bandEdges(LEVELS[1], d)[0] - bandEdges(LEVELS[0], d)[1];
}

/** Zustände je Band mit Spin: 2 N. */
export const statesPerBand = (N: number): number => 2 * N;

/** Elektronen im unteren Band: z je Atom (höchstens 2). */
export const electronsInBand = (N: number, z: number): number => N * z;

/** Wird das Band leitfähig? z = 1: halb voll. z = 2: nur wenn sich die Bänder überlappen. */
export const conductsAt = (z: number, d: number): boolean => z === 1 || gapAt(d) <= 0;

export interface Occupation {
  /** Elektronen je Niveau (0, 1 oder 2), von unten nach oben, im unteren bzw. oberen Band. */
  lower: number[];
  upper: number[];
}

/**
 * Besetzung bei 0 K: z·N Elektronen füllen die 2N Niveaus beider Bänder von unten
 * auf (je Niveau höchstens zwei, Pauli-Prinzip).
 */
export function occupation(N: number, z: number, d: number): Occupation {
  const all = [0, 1].flatMap((band) => splitLevels(LEVELS[band]!, N, d).map((E, k) => ({ band, k, E })));
  all.sort((a, b) => a.E - b.E);
  const out: Occupation = { lower: new Array<number>(N).fill(0), upper: new Array<number>(N).fill(0) };
  let left = z * N;
  for (const s of all) {
    const take = Math.min(2, left);
    (s.band === 0 ? out.lower : out.upper)[s.k] = take;
    left -= take;
    if (left <= 0) break;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Stoffe                                                              */
/* ------------------------------------------------------------------ */

export type MaterialId = 'cu' | 'mg' | 'si' | 'ge' | 'gaas' | 'sic' | 'diamant' | 'quarz';
export type MaterialClass = 'conductor' | 'semiconductor' | 'insulator';
/** Wie ein Metall leitet: halb gefülltes Band oder Überlappung. */
export type MetalKind = 'half' | 'overlap';

export interface Material {
  id: MaterialId;
  name: Localized;
  /** Bandlücke bei 300 K in eV (0: Metall). */
  gap: number;
  metal?: MetalKind;
  /** Effektive Zustandsdichten bei 300 K in cm⁻³ (Leitungs- und Valenzband). */
  nc?: number;
  nv?: number;
}

export const MATERIALS: Record<MaterialId, Material> = {
  cu: { id: 'cu', name: L('Kupfer', 'copper'), gap: 0, metal: 'half' },
  mg: { id: 'mg', name: L('Magnesium', 'magnesium'), gap: 0, metal: 'overlap' },
  ge: { id: 'ge', name: L('Germanium', 'germanium'), gap: 0.66, nc: 1.04e19, nv: 6.0e18 },
  si: { id: 'si', name: L('Silizium', 'silicon'), gap: 1.12, nc: 2.8e19, nv: 1.04e19 },
  gaas: { id: 'gaas', name: L('Galliumarsenid', 'gallium arsenide'), gap: 1.42, nc: 4.7e17, nv: 7.0e18 },
  sic: { id: 'sic', name: L('Siliziumcarbid', 'silicon carbide'), gap: 3.26, nc: 1.7e19, nv: 2.5e19 },
  diamant: { id: 'diamant', name: L('Diamant', 'diamond'), gap: 5.47, nc: 2.0e19, nv: 1.8e19 },
  quarz: { id: 'quarz', name: L('Quarzglas', 'fused silica'), gap: 9, nc: 2.0e19, nv: 1.8e19 },
};

export const MATERIAL_IDS = Object.keys(MATERIALS) as MaterialId[];
export const materialId = (s: unknown): MaterialId => (MATERIAL_IDS.includes(s as MaterialId) ? (s as MaterialId) : 'si');

/** Grenze Halbleiter/Isolator: eine Vereinbarung, kein Naturgesetz (wie in „halbleiter-solarzelle“). */
export const INSULATOR_GAP = 4;

export function classify(gap: number): MaterialClass {
  if (gap <= 0) return 'conductor';
  return gap < INSULATOR_GAP ? 'semiconductor' : 'insulator';
}

/* ------------------------------------------------------------------ */
/* Besetzung                                                           */
/* ------------------------------------------------------------------ */

/** Fermi-Dirac-Verteilung; dE = E − E_F in eV. Bei E = E_F genau 1/2. */
export function fermi(dE: number, T: number): number {
  if (dE === 0) return 0.5;
  if (T <= 0) return dE < 0 ? 1 : 0;
  return 1 / (Math.exp(dE / (K_B * T)) + 1);
}

/**
 * Elektronendichte im reinen Halbleiter in cm⁻³ (Näherung für E_g ≫ kT):
 * n_i = √(N_c·N_v) · (T/300 K)^1,5 · e^(−E_g/(2kT)). E_g als temperaturunabhängig genommen.
 */
export function intrinsicDensity(m: Material, T: number): number {
  if (!m.nc || !m.nv || T <= 0) return m.metal ? Number.NaN : 0;
  return Math.sqrt(m.nc * m.nv) * Math.pow(T / 300, 1.5) * Math.exp(-m.gap / (2 * K_B * T));
}

/** Verschiebung des Fermi-Niveaus gegen die Mitte der Lücke in eV: (kT/2)·ln(N_v/N_c). */
export function fermiShift(m: Material, T: number): number {
  if (!m.nc || !m.nv) return 0;
  return ((K_B * T) / 2) * Math.log(m.nv / m.nc);
}

/** Besetzungswahrscheinlichkeit an der Unterkante des Leitungsbandes (E_F in der Mitte). */
export const edgeOccupation = (gap: number, T: number): number => fermi(gap / 2, T);

/** Zahl der gezeichneten Elektron-Loch-Paare: logarithmisch in n_i, 0 … max. */
export function drawnPairs(n: number, max = 14): number {
  if (!(n > 0)) return 0;
  return Math.max(0, Math.min(max, Math.round((Math.log10(n) - 5) * 1.4)));
}

/* ------------------------------------------------------------------ */
/* Widerstand und Temperatur                                           */
/* ------------------------------------------------------------------ */

/** Temperaturbeiwert von Kupfer in 1/K (wie in „halbleiter-solarzelle“). */
export const ALPHA_CU = 0.0039;

/** R(T)/R(300 K) für Kupfer, lineare Näherung (brauchbar etwa 100 K bis 600 K). */
export const metalRatio = (T: number): number => 1 + ALPHA_CU * (T - 300);

/**
 * R(T)/R(300 K) für einen reinen Halbleiter: Die Elektronendichte wächst mit
 * T^1,5·e^(−E_g/(2kT)), die Beweglichkeit sinkt wie T^−1,5; die Potenzen heben
 * sich in diesem Modell auf.
 */
export function semiRatio(gap: number, T: number): number {
  return Math.exp((gap / (2 * K_B)) * (1 / T - 1 / 300));
}

/** Platin-Widerstandsthermometer Pt100 nach IEC 60751 (θ ≥ 0 °C) in Ω. */
export function pt100(theta: number): number {
  return 100 * (1 + 3.9083e-3 * theta - 5.775e-7 * theta * theta);
}

/** NTC-Thermistor: 10 kΩ bei 25 °C, B = 3950 K (typischer Datenblattwert). */
export const NTC_R25 = 10_000;
export const NTC_B = 3950;
export function ntc(theta: number): number {
  return NTC_R25 * Math.exp(NTC_B * (1 / (theta + T0) - 1 / (25 + T0)));
}

/** Aktivierungsenergie, die formal zu B gehört: 2·k·B in eV. */
export const NTC_GAP = 2 * K_B * NTC_B;

/** Bandlücke aus zwei Widerständen eines reinen Halbleiters: E_g = 2k·ln(R₁/R₂)/(1/T₁ − 1/T₂). */
export function gapFromRatio(r1over2: number, T1: number, T2: number): number {
  return (2 * K_B * Math.log(r1over2)) / (1 / T1 - 1 / T2);
}

/** Schwingungsweite der Gitteratome, relativ zum Wert bei 300 K (klassisch ∝ √T). */
export const vibration = (T: number): number => Math.sqrt(Math.max(0, T) / 300);

/* ------------------------------------------------------------------ */
/* Licht und Bandlücke                                                 */
/* ------------------------------------------------------------------ */

/** Photonenenergie in eV bei der Wellenlänge in nm. */
export const photonEnergy = (nm: number): number => HC / nm;

/** Grenzwellenlänge in nm; darüber geht das Licht ungehindert hindurch. */
export const cutoffNm = (gap: number): number => (gap > 0 ? HC / gap : Number.POSITIVE_INFINITY);

export const absorbs = (gap: number, nm: number): boolean => photonEnergy(nm) >= gap;

export const VIS_MIN = 380;
export const VIS_MAX = 750;

export type Appearance = 'clear' | 'yellow' | 'orange' | 'red' | 'opaque';

/** Grobe Farbe eines reinen Kristalls aus der Grenzwellenlänge (ohne Störstellen). */
export function appearance(gap: number): Appearance {
  const lg = cutoffNm(gap);
  if (lg <= VIS_MIN + 1) return 'clear';
  if (lg >= VIS_MAX) return 'opaque';
  if (lg < 520) return 'yellow';
  if (lg < 590) return 'orange';
  return 'red';
}

export interface LightStuff {
  id: string;
  name: Localized;
  gap: number;
  /** Direkte Bandlücke (kann effizient leuchten). */
  direct: boolean;
}

export const LIGHT_STUFF: readonly LightStuff[] = [
  { id: 'ge', name: L('Germanium', 'germanium'), gap: 0.66, direct: false },
  { id: 'si', name: L('Silizium', 'silicon'), gap: 1.12, direct: false },
  { id: 'gaas', name: L('Galliumarsenid', 'gallium arsenide'), gap: 1.42, direct: true },
  { id: 'gap', name: L('Galliumphosphid', 'gallium phosphide'), gap: 2.26, direct: false },
  { id: 'cds', name: L('Cadmiumsulfid', 'cadmium sulfide'), gap: 2.42, direct: true },
  { id: 'sic', name: L('Siliziumcarbid', 'silicon carbide'), gap: 3.26, direct: false },
  { id: 'zno', name: L('Zinkoxid', 'zinc oxide'), gap: 3.3, direct: true },
  { id: 'diamant', name: L('Diamant', 'diamond'), gap: 5.47, direct: false },
  { id: 'quarz', name: L('Quarzglas', 'fused silica'), gap: 9, direct: false },
];
export const lightStuff = (id: unknown): LightStuff => LIGHT_STUFF.find((s) => s.id === id) ?? LIGHT_STUFF[1]!;

export interface Led {
  id: string;
  name: Localized;
  /** Halbleitermischung (Beispiel). */
  stuff: string;
  /** Photonenenergie ≈ Bandlücke in eV (typisch). */
  gap: number;
}

export const LEDS: readonly Led[] = [
  { id: 'ir', name: L('Infrarot', 'infrared'), stuff: 'GaAs', gap: 1.42 },
  { id: 'red', name: L('Rot', 'red'), stuff: 'AlGaInP', gap: 1.95 },
  { id: 'yellow', name: L('Gelb', 'yellow'), stuff: 'AlGaInP', gap: 2.1 },
  { id: 'green', name: L('Grün', 'green'), stuff: 'InGaN', gap: 2.34 },
  { id: 'blue', name: L('Blau', 'blue'), stuff: 'InGaN', gap: 2.66 },
  { id: 'uv', name: L('Ultraviolett', 'ultraviolet'), stuff: 'GaN', gap: 3.4 },
];
export const ledOf = (id: unknown): Led => LEDS.find((s) => s.id === id) ?? LEDS[1]!;

/** RGB-Näherung für eine sichtbare Wellenlänge (nach Dan Bruton, gerundet) oder null. */
export function wavelengthRgb(nm: number): string | null {
  if (nm < VIS_MIN || nm > VIS_MAX) return null;
  let r = 0;
  let g = 0;
  let b = 0;
  if (nm < 440) {
    r = (440 - nm) / 60;
    b = 1;
  } else if (nm < 490) {
    g = (nm - 440) / 50;
    b = 1;
  } else if (nm < 510) {
    g = 1;
    b = (510 - nm) / 20;
  } else if (nm < 580) {
    r = (nm - 510) / 70;
    g = 1;
  } else if (nm < 645) {
    r = 1;
    g = (645 - nm) / 65;
  } else r = 1;
  const f = nm < 420 ? 0.3 + (0.7 * (nm - 380)) / 40 : nm > 700 ? 0.3 + (0.7 * (750 - nm)) / 50 : 1;
  const c = (v: number) => Math.round(255 * Math.pow(v * f, 0.8));
  return `rgb(${c(r)}, ${c(g)}, ${c(b)})`;
}

/* ------------------------------------------------------------------ */
/* Supraleitung                                                        */
/* ------------------------------------------------------------------ */

export type SuperId = 'al' | 'hg' | 'pb' | 'nb' | 'ybco' | 'cu';

export interface Superconductor {
  id: SuperId;
  name: Localized;
  /** Sprungtemperatur in K; 0: kein Supraleiter bei Normaldruck bekannt. */
  tc: number;
}

export const SUPERS: Record<SuperId, Superconductor> = {
  al: { id: 'al', name: L('Aluminium', 'aluminium'), tc: 1.18 },
  hg: { id: 'hg', name: L('Quecksilber', 'mercury'), tc: 4.15 },
  pb: { id: 'pb', name: L('Blei', 'lead'), tc: 7.2 },
  nb: { id: 'nb', name: L('Niob', 'niobium'), tc: 9.25 },
  ybco: { id: 'ybco', name: L('YBa₂Cu₃O₇', 'YBa₂Cu₃O₇'), tc: 92 },
  cu: { id: 'cu', name: L('Kupfer', 'copper'), tc: 0 },
};
export const SUPER_IDS = Object.keys(SUPERS) as SuperId[];
export const superOf = (id: unknown): Superconductor => SUPERS[(SUPER_IDS.includes(id as SuperId) ? id : 'pb') as SuperId];

export const LN2 = 77;
export const LHE = 4.2;

/** Womit man die Sprungtemperatur erreicht. */
export type Coolant = 'n2' | 'he' | 'hepump' | 'none';
export function coolant(tc: number): Coolant {
  if (tc <= 0) return 'none';
  if (tc > LN2) return 'n2';
  return tc > LHE ? 'he' : 'hepump';
}

export const isSuper = (tc: number, T: number): boolean => tc > 0 && T < tc;

/** Temperaturskala des Diagramms je Stoff. */
export const superScale = (s: Superconductor): number => (s.id === 'ybco' ? 150 : s.id === 'cu' ? 20 : Math.max(4, Math.ceil(s.tc * 2)));

/**
 * Schematischer Widerstand, relativ zum Wert am rechten Diagrammrand: unter T_c genau null,
 * darüber Restwiderstand plus Anstieg (Metalle ∝ T⁵ bei tiefen Temperaturen, Kuprat etwa linear).
 */
export function resistanceRel(s: Superconductor, T: number): number {
  if (isSuper(s.tc, T)) return 0;
  const u = Math.max(0, T) / superScale(s);
  return s.id === 'ybco' ? 0.08 + 0.92 * u : 0.35 + 0.65 * u ** 5;
}
