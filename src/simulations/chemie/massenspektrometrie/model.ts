/**
 * Massenspektrometrie – Rechenlogik.
 *
 * - Sektorfeld-Gerät (180°): Ionen werden mit der Spannung U beschleunigt und im
 *   Magnetfeld B auf einen Halbkreis mit r = √(2 m U / (z e)) / B gelenkt.
 * - Isotope ausgewählter Elemente mit Massen und Häufigkeiten (IUPAC/AME, gerundet)
 *   und mittlere Atommasse als gewichteter Mittelwert.
 * - Isotopenmuster aus Chlor-, Brom- und Kohlenstoffatomen durch Faltung der
 *   Einzelverteilungen (Binomialmuster).
 * - Vereinfachte Elektronenstoß-Spektren organischer Moleküle mit Bruchstücken.
 */

export type Text = { de: string; en: string };
const L = (de: string, en: string): Text => ({ de, en });

/* ------------------------------------------------------------------ */
/* Konstanten und Gerät                                                */
/* ------------------------------------------------------------------ */

/** Elementarladung in C */
export const E_CHARGE = 1.602176634e-19;
/** Atomare Masseneinheit in kg */
export const U_KG = 1.66053906660e-27;
/** Radius der Sollbahn zum Detektorspalt in m */
export const R0 = 0.15;
/** Annahmebereich des Detektors in m/z (halbe Breite) */
export const SLIT_MZ = 0.3;

export const U_MIN = 500;
export const U_MAX = 5000;
export const B_MIN = 0.02;
export const B_MAX = 1.2;

/** Bahnradius in m für ein Ion der Masse m (in u) und Ladungszahl z */
export function radius(m: number, U: number, B: number, z = 1): number {
  return Math.sqrt((2 * m * U_KG * U) / (z * E_CHARGE)) / B;
}

/** Magnetfeld in T, das ein Ion m/z bei U auf den Radius r lenkt */
export function fieldFor(mz: number, U: number, r = R0): number {
  return Math.sqrt((2 * mz * U_KG * U) / E_CHARGE) / r;
}

/** m/z, das bei U und B genau auf dem Radius r fliegt */
export function mzAt(B: number, U: number, r = R0): number {
  return (B * B * r * r * E_CHARGE) / (2 * U * U_KG);
}

/** Geschwindigkeit in m/s nach der Beschleunigung */
export function speed(m: number, U: number, z = 1): number {
  return Math.sqrt((2 * z * E_CHARGE * U) / (m * U_KG));
}

/** Kinetische Energie in eV nach der Beschleunigung (unabhängig von der Masse) */
export function kineticEV(U: number, z = 1): number {
  return z * U;
}

/* ------------------------------------------------------------------ */
/* Proben für das Gerät                                                */
/* ------------------------------------------------------------------ */

export interface DeviceIon {
  mz: number;
  /** relative Intensität (größter Peak = 100) */
  rel: number;
  /** Formel des Ions, Tiefzahlen mit _ */
  ion: string;
  note: Text;
}

export interface Sample {
  name: Text;
  formula: string;
  ions: DeviceIon[];
  info: Text;
}

export const SAMPLE_IDS = ['ne', 'cl2', 'luft', 'h2o', 'co2', 'ch4'] as const;
export type SampleId = (typeof SAMPLE_IDS)[number];

export const SAMPLES: Record<SampleId, Sample> = {
  ne: {
    name: L('Neon', 'Neon'),
    formula: 'Ne',
    ions: [
      { mz: 20, rel: 100, ion: '^{20}Ne^+', note: L('häufigstes Isotop', 'most common isotope') },
      { mz: 21, rel: 0.3, ion: '^{21}Ne^+', note: L('sehr selten', 'very rare') },
      { mz: 22, rel: 10.2, ion: '^{22}Ne^+', note: L('etwa jedes elfte Atom', 'about one atom in eleven') },
    ],
    info: L(
      'Edelgas aus einzelnen Atomen: Jeder Peak ist ein Isotop. 1913 fand J. J. Thomson so die ersten Isotope eines stabilen Elements.',
      'Noble gas made of single atoms: each peak is an isotope. In 1913 J. J. Thomson found the first isotopes of a stable element this way.',
    ),
  },
  cl2: {
    name: L('Chlor', 'Chlorine'),
    formula: 'Cl_2',
    ions: [
      { mz: 35, rel: 100, ion: '^{35}Cl^+', note: L('Atom-Ion', 'atom ion') },
      { mz: 37, rel: 32, ion: '^{37}Cl^+', note: L('Atom-Ion, schweres Isotop', 'atom ion, heavy isotope') },
      { mz: 70, rel: 75, ion: '^{35}Cl^{35}Cl^+', note: L('Molekül-Ion', 'molecular ion') },
      { mz: 72, rel: 48, ion: '^{35}Cl^{37}Cl^+', note: L('Molekül-Ion, gemischt', 'molecular ion, mixed') },
      { mz: 74, rel: 7.7, ion: '^{37}Cl^{37}Cl^+', note: L('Molekül-Ion, zwei schwere Atome', 'molecular ion, two heavy atoms') },
    ],
    info: L(
      'Zwei Isotope (35 und 37, etwa 3 : 1) ergeben drei Molekül-Ionen im Verhältnis 9 : 6 : 1.',
      'Two isotopes (35 and 37, about 3 : 1) give three molecular ions in the ratio 9 : 6 : 1.',
    ),
  },
  luft: {
    name: L('Luft', 'Air'),
    formula: 'N_2, O_2, Ar',
    ions: [
      { mz: 14, rel: 7, ion: 'N^+', note: L('Bruchstück von N₂', 'fragment of N₂') },
      { mz: 16, rel: 2, ion: 'O^+', note: L('Bruchstück von O₂', 'fragment of O₂') },
      { mz: 18, rel: 1, ion: 'H_2O^+', note: L('Wasserdampf (schwankt)', 'water vapour (varies)') },
      { mz: 28, rel: 100, ion: 'N_2^+', note: L('Stickstoff, 78 %', 'nitrogen, 78 %') },
      { mz: 29, rel: 0.7, ion: '^{14}N^{15}N^+', note: L('Stickstoff mit ¹⁵N', 'nitrogen with ¹⁵N') },
      { mz: 32, rel: 27, ion: 'O_2^+', note: L('Sauerstoff, 21 %', 'oxygen, 21 %') },
      { mz: 40, rel: 1.2, ion: 'Ar^+', note: L('Argon, 0,93 %', 'argon, 0.93 %') },
    ],
    info: L(
      'Ein Gemisch: Jeder Stoff liefert eigene Peaks. Kohlenstoffdioxid (0,04 %) ist bei m/z = 44 kaum zu sehen.',
      'A mixture: each substance gives its own peaks. Carbon dioxide (0.04 %) is hardly visible at m/z = 44.',
    ),
  },
  h2o: {
    name: L('Wasser', 'Water'),
    formula: 'H_2O',
    ions: [
      { mz: 16, rel: 2, ion: 'O^+', note: L('beide H abgespalten', 'both H lost') },
      { mz: 17, rel: 21, ion: 'OH^+', note: L('ein H abgespalten', 'one H lost') },
      { mz: 18, rel: 100, ion: 'H_2O^+', note: L('Molekül-Ion', 'molecular ion') },
    ],
    info: L(
      'Das Molekül-Ion ist der höchste Peak. Bruchstücke entstehen, wenn das Ion zerfällt.',
      'The molecular ion is the highest peak. Fragments form when the ion breaks apart.',
    ),
  },
  co2: {
    name: L('Kohlenstoffdioxid', 'Carbon dioxide'),
    formula: 'CO_2',
    ions: [
      { mz: 12, rel: 9, ion: 'C^+', note: L('Bruchstück', 'fragment') },
      { mz: 16, rel: 10, ion: 'O^+', note: L('Bruchstück', 'fragment') },
      { mz: 28, rel: 10, ion: 'CO^+', note: L('ein O abgespalten', 'one O lost') },
      { mz: 44, rel: 100, ion: 'CO_2^+', note: L('Molekül-Ion', 'molecular ion') },
      { mz: 45, rel: 1.1, ion: '^{13}CO_2^+', note: L('mit ¹³C', 'with ¹³C') },
    ],
    info: L('Molekül-Ion bei 44, Bruchstücke CO⁺, O⁺ und C⁺.', 'Molecular ion at 44, fragments CO⁺, O⁺ and C⁺.'),
  },
  ch4: {
    name: L('Methan', 'Methane'),
    formula: 'CH_4',
    ions: [
      { mz: 12, rel: 3, ion: 'C^+', note: L('alle H abgespalten', 'all H lost') },
      { mz: 13, rel: 8, ion: 'CH^+', note: L('drei H abgespalten', 'three H lost') },
      { mz: 14, rel: 16, ion: 'CH_2^+', note: L('zwei H abgespalten', 'two H lost') },
      { mz: 15, rel: 86, ion: 'CH_3^+', note: L('ein H abgespalten', 'one H lost') },
      { mz: 16, rel: 100, ion: 'CH_4^+', note: L('Molekül-Ion', 'molecular ion') },
      { mz: 17, rel: 1.1, ion: '^{13}CH_4^+', note: L('mit ¹³C', 'with ¹³C') },
    ],
    info: L(
      'Das Molekül-Ion verliert nacheinander H-Atome: eine Treppe von 16 bis 12.',
      'The molecular ion loses H atoms one after another: a staircase from 16 down to 12.',
    ),
  },
};

/** Größtes m/z der Probe */
export function sampleMaxMz(id: SampleId): number {
  return Math.max(...SAMPLES[id].ions.map((i) => i.mz));
}

/** Detektorstrom (relativ, 0–100) bei U und B */
export function detectorSignal(id: SampleId, U: number, B: number): number {
  const mz = mzAt(B, U);
  let s = 0;
  for (const ion of SAMPLES[id].ions) {
    const d = Math.abs(ion.mz - mz);
    if (d <= SLIT_MZ) s += ion.rel * (1 - (d / SLIT_MZ) ** 2);
  }
  return s;
}

/** Welches Ion trifft bei U und B den Spalt? (null: keines) */
export function ionAtDetector(id: SampleId, U: number, B: number): DeviceIon | null {
  const mz = mzAt(B, U);
  let best: DeviceIon | null = null;
  for (const ion of SAMPLES[id].ions) if (Math.abs(ion.mz - mz) <= SLIT_MZ && (!best || ion.rel > best.rel)) best = ion;
  return best;
}

/* ------------------------------------------------------------------ */
/* Isotope                                                             */
/* ------------------------------------------------------------------ */

export interface Isotope {
  /** Massenzahl */
  a: number;
  /** Atommasse in u */
  mass: number;
  /** Häufigkeit in % */
  abundance: number;
}

export const ISO_ELEMENTS = ['C', 'N', 'O', 'Ne', 'Mg', 'Si', 'S', 'Cl', 'Ar', 'K', 'Cu', 'Zn', 'Br', 'Ag', 'Pb'] as const;
export type IsoElement = (typeof ISO_ELEMENTS)[number];

/** Ordnungszahlen (für Protonen und Neutronen) */
export const Z_OF: Record<IsoElement, number> = { C: 6, N: 7, O: 8, Ne: 10, Mg: 12, Si: 14, S: 16, Cl: 17, Ar: 18, K: 19, Cu: 29, Zn: 30, Br: 35, Ag: 47, Pb: 82 };

/** Stabile Isotope (Häufigkeiten nach IUPAC, Massen gerundet auf 5 Stellen) */
export const ISOTOPES: Record<IsoElement, Isotope[]> = {
  C: [
    { a: 12, mass: 12.0, abundance: 98.93 },
    { a: 13, mass: 13.00335, abundance: 1.07 },
  ],
  N: [
    { a: 14, mass: 14.00307, abundance: 99.636 },
    { a: 15, mass: 15.00011, abundance: 0.364 },
  ],
  O: [
    { a: 16, mass: 15.99491, abundance: 99.757 },
    { a: 17, mass: 16.99913, abundance: 0.038 },
    { a: 18, mass: 17.99916, abundance: 0.205 },
  ],
  Ne: [
    { a: 20, mass: 19.99244, abundance: 90.48 },
    { a: 21, mass: 20.99385, abundance: 0.27 },
    { a: 22, mass: 21.99139, abundance: 9.25 },
  ],
  Mg: [
    { a: 24, mass: 23.98504, abundance: 78.99 },
    { a: 25, mass: 24.98584, abundance: 10.0 },
    { a: 26, mass: 25.98259, abundance: 11.01 },
  ],
  Si: [
    { a: 28, mass: 27.97693, abundance: 92.223 },
    { a: 29, mass: 28.97649, abundance: 4.685 },
    { a: 30, mass: 29.97377, abundance: 3.092 },
  ],
  S: [
    { a: 32, mass: 31.97207, abundance: 94.99 },
    { a: 33, mass: 32.97146, abundance: 0.75 },
    { a: 34, mass: 33.96787, abundance: 4.25 },
    { a: 36, mass: 35.96708, abundance: 0.01 },
  ],
  Cl: [
    { a: 35, mass: 34.96885, abundance: 75.76 },
    { a: 37, mass: 36.9659, abundance: 24.24 },
  ],
  Ar: [
    { a: 36, mass: 35.96755, abundance: 0.3336 },
    { a: 38, mass: 37.96273, abundance: 0.0629 },
    { a: 40, mass: 39.96238, abundance: 99.6035 },
  ],
  K: [
    { a: 39, mass: 38.96371, abundance: 93.2581 },
    { a: 40, mass: 39.964, abundance: 0.0117 },
    { a: 41, mass: 40.96183, abundance: 6.7302 },
  ],
  Cu: [
    { a: 63, mass: 62.9296, abundance: 69.15 },
    { a: 65, mass: 64.92779, abundance: 30.85 },
  ],
  Zn: [
    { a: 64, mass: 63.92914, abundance: 49.17 },
    { a: 66, mass: 65.92603, abundance: 27.73 },
    { a: 67, mass: 66.92713, abundance: 4.04 },
    { a: 68, mass: 67.92484, abundance: 18.45 },
    { a: 70, mass: 69.92532, abundance: 0.61 },
  ],
  Br: [
    { a: 79, mass: 78.91834, abundance: 50.69 },
    { a: 81, mass: 80.91629, abundance: 49.31 },
  ],
  Ag: [
    { a: 107, mass: 106.90509, abundance: 51.839 },
    { a: 109, mass: 108.90476, abundance: 48.161 },
  ],
  Pb: [
    { a: 204, mass: 203.97304, abundance: 1.4 },
    { a: 206, mass: 205.97447, abundance: 24.1 },
    { a: 207, mass: 206.9759, abundance: 22.1 },
    { a: 208, mass: 207.97665, abundance: 52.4 },
  ],
};

/** Mittlere Atommasse in u (gewichteter Mittelwert) */
export function averageMass(el: IsoElement, useMassNumbers = false): number {
  const list = ISOTOPES[el];
  const sum = list.reduce((s, i) => s + i.abundance, 0);
  return list.reduce((s, i) => s + (useMassNumbers ? i.a : i.mass) * i.abundance, 0) / sum;
}

/** Häufigstes Isotop */
export function mainIsotope(el: IsoElement): Isotope {
  return ISOTOPES[el].reduce((b, i) => (i.abundance > b.abundance ? i : b));
}

/**
 * Aufteilung von n Atomen auf die Isotope (größte Reste), damit die Summe genau n ist.
 * Seltene Isotope mit mindestens 0,5 % bekommen wenigstens ein Atom.
 */
export function atomCounts(el: IsoElement, n = 100): number[] {
  const list = ISOTOPES[el];
  const total = list.reduce((s, i) => s + i.abundance, 0);
  const raw = list.map((i) => (i.abundance / total) * n);
  const out = raw.map((x) => Math.floor(x));
  let rest = n - out.reduce((s, x) => s + x, 0);
  const order = raw.map((x, i) => ({ i, r: x - Math.floor(x) })).sort((a, b) => b.r - a.r);
  for (const o of order) {
    if (rest <= 0) break;
    out[o.i]! += 1;
    rest -= 1;
  }
  // seltene, aber sichtbare Isotope nicht verschwinden lassen
  list.forEach((iso, i) => {
    if (out[i] === 0 && iso.abundance >= 0.5) {
      const big = out.indexOf(Math.max(...out));
      out[big]! -= 1;
      out[i] = 1;
    }
  });
  return out;
}

/* ------------------------------------------------------------------ */
/* Isotopenmuster                                                      */
/* ------------------------------------------------------------------ */

/** Anteil von ¹³C */
export const P13C = ISOTOPES.C[1]!.abundance / 100;
export const P37CL = ISOTOPES.Cl[1]!.abundance / 100;
export const P81BR = ISOTOPES.Br[1]!.abundance / 100;

/** Verteilung über Massenverschiebungen (Index = +Δm) */
export type Dist = number[];

function convolve(a: Dist, b: Dist): Dist {
  const out: Dist = new Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j]! += x * y)));
  return out;
}

/** n gleiche Atome, schweres Isotop mit Anteil p und Verschiebung shift */
export function atomDist(n: number, p: number, shift: number): Dist {
  let d: Dist = [1];
  const one: Dist = new Array(shift + 1).fill(0);
  one[0] = 1 - p;
  one[shift] = p;
  for (let i = 0; i < n; i++) d = convolve(d, one);
  return d;
}

export interface PatternPeak {
  /** Verschiebung gegen M */
  shift: number;
  /** relative Intensität, größter Peak = 100 */
  rel: number;
  /** Wahrscheinlichkeit 0–1 */
  p: number;
}

/** Isotopenmuster für nC Kohlenstoff-, nCl Chlor- und nBr Bromatome */
export function isotopePattern(nC: number, nCl: number, nBr: number, minRel = 0.05): PatternPeak[] {
  let d = atomDist(nC, P13C, 1);
  d = convolve(d, atomDist(nCl, P37CL, 2));
  d = convolve(d, atomDist(nBr, P81BR, 2));
  const max = Math.max(...d);
  return d.map((p, shift) => ({ shift, p, rel: (p / max) * 100 })).filter((x) => x.rel >= minRel);
}

/** Wasserstoffzahl für ein gesättigtes Molekül CnH?ClxBry (n = 0: nur Halogen) */
export function hydrogenCount(nC: number, nCl: number, nBr: number): number {
  if (nC === 0) return 0;
  return Math.max(0, 2 * nC + 2 - nCl - nBr);
}

/** Ist die Kombination als gesättigtes Molekül (bzw. Halogen-Molekül) sinnvoll? */
export function patternValid(nC: number, nCl: number, nBr: number): boolean {
  if (nC === 0) return nCl + nBr >= 1 && nCl + nBr <= 2;
  return nCl + nBr <= 2 * nC + 2;
}

/** Summenformel in Hill-Schreibweise mit _ für Tiefzahlen */
export function patternFormula(nC: number, nCl: number, nBr: number): string {
  const h = hydrogenCount(nC, nCl, nBr);
  const part = (s: string, n: number) => (n === 0 ? '' : n === 1 ? s : `${s}_${n}`);
  if (nC === 0) return `${part('Br', nBr)}${part('Cl', nCl)}`;
  return `${part('C', nC)}${part('H', h)}${part('Br', nBr)}${part('Cl', nCl)}`;
}

/** Nominelle Masse des leichtesten Isotopologs (¹²C, ¹H, ³⁵Cl, ⁷⁹Br) */
export function patternMass(nC: number, nCl: number, nBr: number): number {
  return 12 * nC + hydrogenCount(nC, nCl, nBr) + 35 * nCl + 79 * nBr;
}

/** Bekannte Namen */
export function patternName(nC: number, nCl: number, nBr: number): Text | null {
  const key = `${nC}-${nCl}-${nBr}`;
  const names: Record<string, Text> = {
    '0-1-0': L('Chlor-Atom', 'chlorine atom'),
    '0-2-0': L('Chlor', 'chlorine'),
    '0-0-1': L('Brom-Atom', 'bromine atom'),
    '0-0-2': L('Brom', 'bromine'),
    '0-1-1': L('Bromchlorid', 'bromine monochloride'),
    '1-0-0': L('Methan', 'methane'),
    '1-1-0': L('Chlormethan', 'chloromethane'),
    '1-2-0': L('Dichlormethan', 'dichloromethane'),
    '1-3-0': L('Trichlormethan (Chloroform)', 'trichloromethane (chloroform)'),
    '1-4-0': L('Tetrachlormethan', 'tetrachloromethane'),
    '1-0-1': L('Brommethan', 'bromomethane'),
    '1-0-2': L('Dibrommethan', 'dibromomethane'),
    '1-0-3': L('Tribrommethan (Bromoform)', 'tribromomethane (bromoform)'),
    '1-1-1': L('Bromchlormethan', 'bromochloromethane'),
    '2-0-0': L('Ethan', 'ethane'),
    '2-1-0': L('Chlorethan', 'chloroethane'),
    '2-0-1': L('Bromethan', 'bromoethane'),
    '2-2-0': L('Dichlorethan', 'dichloroethane'),
    '2-0-2': L('Dibromethan', 'dibromoethane'),
    '3-0-0': L('Propan', 'propane'),
    '3-1-0': L('Chlorpropan', 'chloropropane'),
    '3-0-1': L('Brompropan', 'bromopropane'),
    '4-0-0': L('Butan', 'butane'),
  };
  return names[key] ?? null;
}

/** Zahl der C-Atome aus dem Verhältnis M+1 : M (in %) */
export function carbonsFromM1(ratioPercent: number): number {
  return Math.round(ratioPercent / (100 * P13C / (1 - P13C)));
}

/* ------------------------------------------------------------------ */
/* Molekülspektren                                                     */
/* ------------------------------------------------------------------ */

export interface Peak {
  mz: number;
  rel: number;
  /** Formel des Ions mit _ für Tiefzahlen (ohne Ladung) */
  ion: string;
  /** schweres Halogen-Isotop im Ion */
  iso?: '37Cl' | '81Br';
  /** Bereich der Kettenglieder, die im Ion bleiben (null: Folgebruchstück/Umlagerung) */
  keep: [number, number] | null;
  /** abgespaltenes Teilchen (Formel) – bezogen auf `from` (Standard: Molekül-Ion) */
  lost?: string;
  /** Masse des Ions, aus dem dieses Bruchstück entsteht (Standard: M) */
  from?: number;
  note: Text;
}

export interface Molecule {
  name: Text;
  formula: string;
  /** nominelle Masse des Molekül-Ions (leichteste Isotope) */
  m: number;
  /** Kettenglieder für die Strukturzeile */
  groups: string[];
  /** Zahl der C-Atome (für den ¹³C-Peak) */
  nC: number;
  peaks: Peak[];
  /** Isomer mit gleicher Masse zum Vergleich */
  partner?: MoleculeId;
  info: Text;
}

export const MOLECULE_IDS = [
  'methan',
  'methanol',
  'ethanol',
  'propanon',
  'propanal',
  'butan',
  'methylpropan',
  'pentan2on',
  'pentan3on',
  'benzol',
  'toluol',
  'essigsaeure',
  'chlormethan',
  'bromethan',
] as const;
export type MoleculeId = (typeof MOLECULE_IDS)[number];

const M = (x: Omit<Molecule, 'm'> & { m: number }): Molecule => x;

export const MOLECULES: Record<MoleculeId, Molecule> = {
  methan: M({
    name: L('Methan', 'Methane'),
    formula: 'CH_4',
    m: 16,
    groups: ['CH_4'],
    nC: 1,
    peaks: [
      { mz: 16, rel: 100, ion: 'CH_4', keep: [0, 0], note: L('Molekül-Ion', 'molecular ion') },
      { mz: 15, rel: 86, ion: 'CH_3', keep: null, lost: 'H', note: L('ein H-Atom abgespalten', 'one H atom lost') },
      { mz: 14, rel: 16, ion: 'CH_2', keep: null, lost: 'H_2', note: L('zwei H-Atome abgespalten', 'two H atoms lost') },
      { mz: 13, rel: 8, ion: 'CH', keep: null, lost: 'H_3', note: L('drei H-Atome abgespalten', 'three H atoms lost') },
      { mz: 12, rel: 3, ion: 'C', keep: null, lost: 'H_4', note: L('alle H-Atome abgespalten', 'all H atoms lost') },
    ],
    info: L('Kleinstes Alkan: Das Molekül-Ion ist der Basispeak.', 'Smallest alkane: the molecular ion is the base peak.'),
  }),
  methanol: M({
    name: L('Methanol', 'Methanol'),
    formula: 'CH_3OH',
    m: 32,
    groups: ['CH_3', 'OH'],
    nC: 1,
    peaks: [
      { mz: 32, rel: 70, ion: 'CH_4O', keep: [0, 1], note: L('Molekül-Ion', 'molecular ion') },
      { mz: 31, rel: 100, ion: 'CH_3O', keep: null, lost: 'H', note: L('H am C abgespalten: CH₂=OH⁺', 'H lost from C: CH₂=OH⁺') },
      { mz: 29, rel: 45, ion: 'CHO', keep: null, lost: 'H_2', from: 31, note: L('aus m/z = 31: H₂ abgespalten', 'from m/z = 31: H₂ lost') },
      { mz: 15, rel: 10, ion: 'CH_3', keep: [0, 0], lost: 'OH', note: L('OH abgespalten', 'OH lost') },
    ],
    info: L('Alkohole verlieren leicht ein H-Atom am C neben dem O.', 'Alcohols easily lose an H atom from the C next to the O.'),
  }),
  ethanol: M({
    name: L('Ethanol', 'Ethanol'),
    formula: 'C_2H_5OH',
    m: 46,
    groups: ['CH_3', 'CH_2', 'OH'],
    nC: 2,
    peaks: [
      { mz: 46, rel: 22, ion: 'C_2H_6O', keep: [0, 2], note: L('Molekül-Ion', 'molecular ion') },
      { mz: 45, rel: 50, ion: 'C_2H_5O', keep: null, lost: 'H', note: L('ein H-Atom abgespalten', 'one H atom lost') },
      { mz: 31, rel: 100, ion: 'CH_3O', keep: [1, 2], lost: 'CH_3', note: L('Bindung neben dem O-tragenden C bricht: CH₂=OH⁺', 'bond next to the C carrying O breaks: CH₂=OH⁺') },
      { mz: 29, rel: 22, ion: 'C_2H_5', keep: [0, 1], lost: 'OH', note: L('OH abgespalten: Ethyl-Ion', 'OH lost: ethyl ion') },
      { mz: 27, rel: 22, ion: 'C_2H_3', keep: null, lost: 'H_2', from: 29, note: L('aus m/z = 29: H₂ abgespalten', 'from m/z = 29: H₂ lost') },
    ],
    info: L(
      'Basispeak bei 31: typisch für primäre Alkohole (CH₂=OH⁺). Das Molekül-Ion ist klein.',
      'Base peak at 31: typical of primary alcohols (CH₂=OH⁺). The molecular ion is small.',
    ),
  }),
  propanon: M({
    name: L('Propanon (Aceton)', 'Propanone (acetone)'),
    formula: 'CH_3COCH_3',
    m: 58,
    groups: ['CH_3', 'CO', 'CH_3'],
    nC: 3,
    partner: 'propanal',
    peaks: [
      { mz: 58, rel: 63, ion: 'C_3H_6O', keep: [0, 2], note: L('Molekül-Ion', 'molecular ion') },
      { mz: 43, rel: 100, ion: 'C_2H_3O', keep: [0, 1], lost: 'CH_3', note: L('Acylium-Ion CH₃CO⁺: Bindung neben C=O bricht', 'acylium ion CH₃CO⁺: bond next to C=O breaks') },
      { mz: 42, rel: 8, ion: 'C_2H_2O', keep: null, lost: 'CH_4', note: L('Methan abgespalten (Umlagerung)', 'methane lost (rearrangement)') },
      { mz: 15, rel: 25, ion: 'CH_3', keep: [0, 0], lost: 'C_2H_3O', note: L('Methyl-Ion', 'methyl ion') },
    ],
    info: L('Ketone spalten neben der C=O-Gruppe. Bei Propanon gibt es kein Bruchstück mit 29.', 'Ketones split next to the C=O group. Propanone gives no fragment at 29.'),
  }),
  propanal: M({
    name: L('Propanal', 'Propanal'),
    formula: 'CH_3CH_2CHO',
    m: 58,
    groups: ['CH_3', 'CH_2', 'CHO'],
    nC: 3,
    partner: 'propanon',
    peaks: [
      { mz: 58, rel: 80, ion: 'C_3H_6O', keep: [0, 2], note: L('Molekül-Ion', 'molecular ion') },
      { mz: 57, rel: 20, ion: 'C_3H_5O', keep: null, lost: 'H', note: L('H der CHO-Gruppe abgespalten', 'H of the CHO group lost') },
      { mz: 29, rel: 100, ion: 'CHO', keep: [2, 2], lost: 'C_2H_5', note: L('CHO⁺ (und C₂H₅⁺, gleiche Masse)', 'CHO⁺ (and C₂H₅⁺, same mass)') },
      { mz: 28, rel: 70, ion: 'C_2H_4', keep: null, lost: 'CH_2O', note: L('Bruchstück der Masse 28 (C₂H₄⁺ bzw. CO⁺)', 'fragment of mass 28 (C₂H₄⁺ or CO⁺)') },
      { mz: 27, rel: 45, ion: 'C_2H_3', keep: null, lost: 'H_2', from: 29, note: L('aus C₂H₅⁺: H₂ abgespalten', 'from C₂H₅⁺: H₂ lost') },
    ],
    info: L('Aldehyde zeigen M−1 und einen starken Peak bei 29 (CHO⁺).', 'Aldehydes show M−1 and a strong peak at 29 (CHO⁺).'),
  }),
  butan: M({
    name: L('Butan', 'Butane'),
    formula: 'C_4H_10',
    m: 58,
    groups: ['CH_3', 'CH_2', 'CH_2', 'CH_3'],
    nC: 4,
    partner: 'methylpropan',
    peaks: [
      { mz: 58, rel: 12, ion: 'C_4H_10', keep: [0, 3], note: L('Molekül-Ion', 'molecular ion') },
      { mz: 43, rel: 100, ion: 'C_3H_7', keep: [0, 2], lost: 'CH_3', note: L('Propyl-Ion: CH₃ abgespalten', 'propyl ion: CH₃ lost') },
      { mz: 41, rel: 28, ion: 'C_3H_5', keep: null, lost: 'H_2', from: 43, note: L('aus m/z = 43: H₂ abgespalten', 'from m/z = 43: H₂ lost') },
      { mz: 29, rel: 44, ion: 'C_2H_5', keep: [0, 1], lost: 'C_2H_5', note: L('Ethyl-Ion: Kette in der Mitte gespalten', 'ethyl ion: chain split in the middle') },
      { mz: 27, rel: 37, ion: 'C_2H_3', keep: null, lost: 'H_2', from: 29, note: L('aus m/z = 29: H₂ abgespalten', 'from m/z = 29: H₂ lost') },
      { mz: 15, rel: 6, ion: 'CH_3', keep: [0, 0], lost: 'C_3H_7', note: L('Methyl-Ion', 'methyl ion') },
    ],
    info: L('Unverzweigt: Die Kette bricht an jeder Stelle; deutlicher Peak bei 29.', 'Unbranched: the chain breaks at every position; clear peak at 29.'),
  }),
  methylpropan: M({
    name: L('2-Methylpropan', '2-Methylpropane'),
    formula: 'CH(CH_3)_3',
    m: 58,
    groups: ['CH_3', 'CH(CH_3)', 'CH_3'],
    nC: 4,
    partner: 'butan',
    peaks: [
      { mz: 58, rel: 3, ion: 'C_4H_10', keep: [0, 2], note: L('Molekül-Ion, sehr klein', 'molecular ion, very small') },
      { mz: 43, rel: 100, ion: 'C_3H_7', keep: [1, 2], lost: 'CH_3', note: L('Isopropyl-Ion: CH₃ an der Verzweigung abgespalten', 'isopropyl ion: CH₃ lost at the branch') },
      { mz: 42, rel: 33, ion: 'C_3H_6', keep: null, lost: 'CH_4', note: L('Methan abgespalten', 'methane lost') },
      { mz: 41, rel: 40, ion: 'C_3H_5', keep: null, lost: 'H_2', from: 43, note: L('aus m/z = 43: H₂ abgespalten', 'from m/z = 43: H₂ lost') },
      { mz: 29, rel: 6, ion: 'C_2H_5', keep: null, lost: 'C_2H_5', note: L('kaum: Es gibt keine Ethylgruppe', 'hardly any: there is no ethyl group') },
      { mz: 27, rel: 28, ion: 'C_2H_3', keep: null, lost: 'C_2H_7', note: L('kleines Bruchstück', 'small fragment') },
    ],
    info: L('Verzweigt: Spaltung an der Verzweigung bevorzugt, Molekül-Ion fast weg, kaum 29.', 'Branched: splitting at the branch is preferred, molecular ion almost gone, hardly any 29.'),
  }),
  pentan2on: M({
    name: L('Pentan-2-on', 'Pentan-2-one'),
    formula: 'CH_3COC_3H_7',
    m: 86,
    groups: ['CH_3', 'CO', 'CH_2', 'CH_2', 'CH_3'],
    nC: 5,
    partner: 'pentan3on',
    peaks: [
      { mz: 86, rel: 15, ion: 'C_5H_10O', keep: [0, 4], note: L('Molekül-Ion', 'molecular ion') },
      { mz: 71, rel: 10, ion: 'C_4H_7O', keep: [1, 4], lost: 'CH_3', note: L('CH₃ neben C=O abgespalten', 'CH₃ next to C=O lost') },
      { mz: 43, rel: 100, ion: 'C_2H_3O', keep: [0, 1], lost: 'C_3H_7', note: L('Acylium-Ion CH₃CO⁺: Propylrest abgespalten', 'acylium ion CH₃CO⁺: propyl group lost') },
      { mz: 41, rel: 10, ion: 'C_3H_5', keep: null, lost: 'C_2H_5O', note: L('kleines Kohlenwasserstoff-Bruchstück', 'small hydrocarbon fragment') },
      { mz: 27, rel: 13, ion: 'C_2H_3', keep: null, lost: 'C_3H_7O', note: L('kleines Bruchstück', 'small fragment') },
    ],
    info: L('Methylketon: Basispeak 43 (CH₃CO⁺).', 'Methyl ketone: base peak 43 (CH₃CO⁺).'),
  }),
  pentan3on: M({
    name: L('Pentan-3-on', 'Pentan-3-one'),
    formula: 'C_2H_5COC_2H_5',
    m: 86,
    groups: ['CH_3', 'CH_2', 'CO', 'CH_2', 'CH_3'],
    nC: 5,
    partner: 'pentan2on',
    peaks: [
      { mz: 86, rel: 20, ion: 'C_5H_10O', keep: [0, 4], note: L('Molekül-Ion', 'molecular ion') },
      { mz: 57, rel: 100, ion: 'C_3H_5O', keep: [0, 2], lost: 'C_2H_5', note: L('Acylium-Ion C₂H₅CO⁺: Ethyl abgespalten', 'acylium ion C₂H₅CO⁺: ethyl lost') },
      { mz: 29, rel: 85, ion: 'C_2H_5', keep: [0, 1], lost: 'C_3H_5O', note: L('Ethyl-Ion', 'ethyl ion') },
      { mz: 27, rel: 35, ion: 'C_2H_3', keep: null, lost: 'H_2', from: 29, note: L('aus m/z = 29: H₂ abgespalten', 'from m/z = 29: H₂ lost') },
    ],
    info: L('Symmetrisches Keton: beide Seiten gleich, Basispeak 57, kein Peak bei 43.', 'Symmetrical ketone: both sides the same, base peak 57, no peak at 43.'),
  }),
  benzol: M({
    name: L('Benzol', 'Benzene'),
    formula: 'C_6H_6',
    m: 78,
    groups: ['C_6H_6'],
    nC: 6,
    peaks: [
      { mz: 78, rel: 100, ion: 'C_6H_6', keep: [0, 0], note: L('Molekül-Ion: der Ring ist sehr stabil', 'molecular ion: the ring is very stable') },
      { mz: 77, rel: 20, ion: 'C_6H_5', keep: null, lost: 'H', note: L('Phenyl-Ion: H abgespalten', 'phenyl ion: H lost') },
      { mz: 52, rel: 19, ion: 'C_4H_4', keep: null, lost: 'C_2H_2', note: L('Ethin abgespalten', 'ethyne lost') },
      { mz: 51, rel: 18, ion: 'C_4H_3', keep: null, lost: 'C_2H_2', from: 77, note: L('aus m/z = 77: Ethin abgespalten', 'from m/z = 77: ethyne lost') },
      { mz: 50, rel: 15, ion: 'C_4H_2', keep: null, lost: 'H', from: 51, note: L('aus m/z = 51: H abgespalten', 'from m/z = 51: H lost') },
    ],
    info: L('Aromaten: großes Molekül-Ion, Bruchstücke klein.', 'Aromatics: large molecular ion, small fragments.'),
  }),
  toluol: M({
    name: L('Toluol (Methylbenzol)', 'Toluene (methylbenzene)'),
    formula: 'C_6H_5CH_3',
    m: 92,
    groups: ['C_6H_5', 'CH_3'],
    nC: 7,
    peaks: [
      { mz: 92, rel: 70, ion: 'C_7H_8', keep: [0, 1], note: L('Molekül-Ion', 'molecular ion') },
      { mz: 91, rel: 100, ion: 'C_7H_7', keep: null, lost: 'H', note: L('H abgespalten; das Ion lagert sich zum stabilen Ring aus 7 C um (Tropylium)', 'H lost; the ion rearranges into a stable ring of 7 C (tropylium)') },
      { mz: 65, rel: 11, ion: 'C_5H_5', keep: null, lost: 'C_2H_2', from: 91, note: L('aus m/z = 91: Ethin abgespalten', 'from m/z = 91: ethyne lost') },
      { mz: 39, rel: 9, ion: 'C_3H_3', keep: null, lost: 'C_2H_2', from: 65, note: L('aus m/z = 65: Ethin abgespalten', 'from m/z = 65: ethyne lost') },
    ],
    info: L('Basispeak 91: das Tropylium-Ion C₇H₇⁺ ist besonders stabil.', 'Base peak 91: the tropylium ion C₇H₇⁺ is particularly stable.'),
  }),
  essigsaeure: M({
    name: L('Ethansäure (Essigsäure)', 'Ethanoic acid (acetic acid)'),
    formula: 'CH_3COOH',
    m: 60,
    groups: ['CH_3', 'CO', 'OH'],
    nC: 2,
    peaks: [
      { mz: 60, rel: 70, ion: 'C_2H_4O_2', keep: [0, 2], note: L('Molekül-Ion', 'molecular ion') },
      { mz: 45, rel: 90, ion: 'CHO_2', keep: [1, 2], lost: 'CH_3', note: L('COOH⁺: CH₃ abgespalten', 'COOH⁺: CH₃ lost') },
      { mz: 43, rel: 100, ion: 'C_2H_3O', keep: [0, 1], lost: 'OH', note: L('Acylium-Ion CH₃CO⁺: OH abgespalten', 'acylium ion CH₃CO⁺: OH lost') },
      { mz: 42, rel: 13, ion: 'C_2H_2O', keep: null, lost: 'H_2O', note: L('Wasser abgespalten', 'water lost') },
      { mz: 15, rel: 17, ion: 'CH_3', keep: [0, 0], lost: 'CHO_2', note: L('Methyl-Ion', 'methyl ion') },
    ],
    info: L('Carbonsäuren: M−17 (OH) und M−45 (COOH) bzw. COOH⁺ bei 45.', 'Carboxylic acids: M−17 (OH) and M−45 (COOH) or COOH⁺ at 45.'),
  }),
  chlormethan: M({
    name: L('Chlormethan', 'Chloromethane'),
    formula: 'CH_3Cl',
    m: 50,
    groups: ['CH_3', 'Cl'],
    nC: 1,
    peaks: [
      { mz: 50, rel: 100, ion: 'CH_3Cl', keep: [0, 1], note: L('Molekül-Ion mit ³⁵Cl', 'molecular ion with ³⁵Cl') },
      { mz: 52, rel: 32, ion: 'CH_3Cl', iso: '37Cl', keep: [0, 1], note: L('Molekül-Ion mit ³⁷Cl (M+2)', 'molecular ion with ³⁷Cl (M+2)') },
      { mz: 35, rel: 8, ion: 'Cl', keep: [1, 1], lost: 'CH_3', note: L('Chlor-Ion ³⁵Cl⁺', 'chlorine ion ³⁵Cl⁺') },
      { mz: 37, rel: 3, ion: 'Cl', iso: '37Cl', keep: [1, 1], lost: 'CH_3', note: L('Chlor-Ion ³⁷Cl⁺', 'chlorine ion ³⁷Cl⁺') },
      { mz: 15, rel: 65, ion: 'CH_3', keep: [0, 0], lost: 'Cl', note: L('Methyl-Ion: Cl abgespalten', 'methyl ion: Cl lost') },
    ],
    info: L('Ein Chloratom: zwei Molekül-Ionen M und M+2 im Verhältnis 3 : 1.', 'One chlorine atom: two molecular ions M and M+2 in the ratio 3 : 1.'),
  }),
  bromethan: M({
    name: L('Bromethan', 'Bromoethane'),
    formula: 'C_2H_5Br',
    m: 108,
    groups: ['CH_3', 'CH_2', 'Br'],
    nC: 2,
    peaks: [
      { mz: 108, rel: 90, ion: 'C_2H_5Br', keep: [0, 2], note: L('Molekül-Ion mit ⁷⁹Br', 'molecular ion with ⁷⁹Br') },
      { mz: 110, rel: 87, ion: 'C_2H_5Br', iso: '81Br', keep: [0, 2], note: L('Molekül-Ion mit ⁸¹Br (M+2)', 'molecular ion with ⁸¹Br (M+2)') },
      { mz: 93, rel: 8, ion: 'CH_2Br', keep: [1, 2], lost: 'CH_3', note: L('CH₂Br⁺ mit ⁷⁹Br', 'CH₂Br⁺ with ⁷⁹Br') },
      { mz: 95, rel: 8, ion: 'CH_2Br', iso: '81Br', keep: [1, 2], lost: 'CH_3', note: L('CH₂Br⁺ mit ⁸¹Br', 'CH₂Br⁺ with ⁸¹Br') },
      { mz: 29, rel: 100, ion: 'C_2H_5', keep: [0, 1], lost: 'Br', note: L('Ethyl-Ion: Br abgespalten', 'ethyl ion: Br lost') },
      { mz: 27, rel: 45, ion: 'C_2H_3', keep: null, lost: 'H_2', from: 29, note: L('aus m/z = 29: H₂ abgespalten', 'from m/z = 29: H₂ lost') },
    ],
    info: L('Ein Bromatom: zwei fast gleich hohe Molekül-Ionen bei 108 und 110.', 'One bromine atom: two almost equally high molecular ions at 108 and 110.'),
  }),
};

/** Nominelle Massen der Elemente (leichtestes häufiges Isotop) */
const NOMINAL: Record<string, number> = { C: 12, H: 1, O: 16, N: 14, Cl: 35, Br: 79 };

/** Nominelle Masse einer Formel wie 'C_2H_5O' oder 'CH(CH_3)_3'; iso: ein schweres Halogen */
export function nominalMass(formula: string, iso?: '37Cl' | '81Br'): number {
  const f = formula.replace(/_/g, '');
  const parse = (s: string, i: number): [number, number] => {
    let sum = 0;
    while (i < s.length) {
      const ch = s[i]!;
      if (ch === '(') {
        const [inner, j] = parse(s, i + 1);
        i = j + 1;
        const m = /^\d+/.exec(s.slice(i));
        const n = m ? Number(m[0]) : 1;
        if (m) i += m[0].length;
        sum += inner * n;
      } else if (ch === ')') return [sum, i];
      else {
        const m = /^([A-Z][a-z]?)(\d*)/.exec(s.slice(i));
        if (!m) throw new Error(`Formel: ${formula}`);
        const mass = NOMINAL[m[1]!];
        if (mass === undefined) throw new Error(`Element: ${m[1]}`);
        sum += mass * (m[2] ? Number(m[2]) : 1);
        i += m[0].length;
      }
    }
    return [sum, i];
  };
  return parse(f, 0)[0] + (iso ? 2 : 0);
}

/** Peaks mit ¹³C-Peak (M+1) des Molekül-Ions, nach m/z sortiert */
export function spectrum(id: MoleculeId): (Peak & { c13?: boolean })[] {
  const mol = MOLECULES[id];
  const list: (Peak & { c13?: boolean })[] = mol.peaks.map((p) => ({ ...p }));
  const mPeak = mol.peaks.find((p) => p.mz === mol.m);
  if (mPeak) {
    const rel = mPeak.rel * mol.nC * (P13C / (1 - P13C));
    const exists = list.find((p) => p.mz === mol.m + 1);
    if (!exists && rel >= 0.5) list.push({ mz: mol.m + 1, rel, ion: mol.peaks[0]!.ion, keep: mPeak.keep, c13: true, note: L('M+1: Molekül-Ion mit einem ¹³C-Atom', 'M+1: molecular ion with one ¹³C atom') });
  }
  return list.sort((a, b) => a.mz - b.mz);
}

/** Basispeak (höchster Peak) */
export function basePeak(id: MoleculeId): Peak {
  return MOLECULES[id].peaks.reduce((b, p) => (p.rel > b.rel ? p : b));
}

/** Peak des Molekül-Ions (leichtestes Isotopolog) */
export function molecularPeak(id: MoleculeId): Peak {
  const mol = MOLECULES[id];
  return mol.peaks.find((p) => p.mz === mol.m)!;
}

/** Massenverlust gegenüber dem Molekül-Ion */
export function massLoss(id: MoleculeId, mz: number): number {
  return MOLECULES[id].m - mz;
}

/** Typische Abspaltungen (Massenverlust → Teilchen) */
export const LOSSES: { d: number; what: string; text: Text }[] = [
  { d: 1, what: 'H', text: L('H-Atom', 'H atom') },
  { d: 15, what: 'CH_3', text: L('Methylgruppe', 'methyl group') },
  { d: 17, what: 'OH', text: L('Hydroxygruppe', 'hydroxy group') },
  { d: 18, what: 'H_2O', text: L('Wasser', 'water') },
  { d: 29, what: 'C_2H_5 / CHO', text: L('Ethylgruppe oder CHO', 'ethyl group or CHO') },
  { d: 31, what: 'OCH_3', text: L('Methoxygruppe', 'methoxy group') },
  { d: 35, what: 'Cl', text: L('Chloratom', 'chlorine atom') },
  { d: 43, what: 'C_3H_7 / CH_3CO', text: L('Propylgruppe oder CH₃CO', 'propyl group or CH₃CO') },
  { d: 45, what: 'COOH', text: L('Carboxygruppe', 'carboxy group') },
  { d: 79, what: 'Br', text: L('Bromatom', 'bromine atom') },
];

export function lossInfo(d: number): (typeof LOSSES)[number] | null {
  return LOSSES.find((l) => l.d === d) ?? null;
}

/* ------------------------------------------------------------------ */
/* Übungsaufgaben                                                      */
/* ------------------------------------------------------------------ */

export interface Task {
  level: 1 | 2;
  predict?: boolean;
  text: Text;
  choices?: Text[];
  answer: number;
  tol?: number;
  unit?: string;
  solution: Text;
}

const neR = radius(20, 2000, 0.2) * 100;
const co2B = fieldFor(44, 2000, 0.15);
const cuAvg = 0.69 * 63 + 0.31 * 65;
const dcm = isotopePattern(1, 2, 0);

const TASKS: Task[] = [
  {
    level: 1,
    text: L('In welcher Reihenfolge arbeitet ein Massenspektrometer?', 'In which order does a mass spectrometer work?'),
    choices: [
      L('Beschleunigen – Ionisieren – Ablenken – Nachweisen', 'accelerate – ionise – deflect – detect'),
      L('Ionisieren – Beschleunigen – Ablenken – Nachweisen', 'ionise – accelerate – deflect – detect'),
      L('Ablenken – Ionisieren – Beschleunigen – Nachweisen', 'deflect – ionise – accelerate – detect'),
    ],
    answer: 2,
    solution: L(
      'Erst werden die Teilchen durch Elektronenstoß zu Ionen. Nur Ionen lassen sich mit Spannung beschleunigen und im Magnetfeld ablenken. Am Ende zählt der Detektor die Ionen.',
      'First the particles become ions by electron impact. Only ions can be accelerated by a voltage and deflected in a magnetic field. Finally the detector counts the ions.',
    ),
  },
  {
    level: 1,
    predict: true,
    text: L('Vermute: Welche Ionen werden bei gleicher Spannung im Magnetfeld am stärksten abgelenkt (engste Kurve)?', 'Predict: which ions are deflected most in the magnetic field at the same voltage (tightest curve)?'),
    choices: [L('²²Ne⁺', '²²Ne⁺'), L('²⁰Ne⁺', '²⁰Ne⁺'), L('beide gleich', 'both the same')],
    answer: 2,
    solution: L(
      'Leichte Ionen haben weniger Impuls und fliegen in einer engeren Kurve: r = √(2mU/q)/B wächst mit der Masse.',
      'Light ions have less momentum and fly in a tighter curve: r = √(2mU/q)/B grows with the mass.',
    ),
  },
  {
    level: 1,
    text: L(
      'Chlor zeigt Peaks bei m/z = 35 und 37 im Verhältnis 3 : 1. Wie viel Prozent der Chloratome sind ³⁷Cl?',
      'Chlorine shows peaks at m/z = 35 and 37 in the ratio 3 : 1. What percentage of the chlorine atoms are ³⁷Cl?',
    ),
    answer: 25,
    tol: 1,
    unit: '%',
    solution: L('Von 4 Atomen ist eines ³⁷Cl: 1/4 = 25 % (genau 24,2 %).', 'One atom in 4 is ³⁷Cl: 1/4 = 25 % (exactly 24.2 %).'),
  },
  {
    level: 1,
    text: L(
      'Kupfer besteht zu 69 % aus ⁶³Cu und zu 31 % aus ⁶⁵Cu. Berechne die mittlere Atommasse (mit den Massenzahlen).',
      'Copper consists of 69 % ⁶³Cu and 31 % ⁶⁵Cu. Calculate the average atomic mass (using the mass numbers).',
    ),
    answer: Math.round(cuAvg * 100) / 100,
    tol: 0.06,
    unit: 'u',
    solution: L(
      `0,69 · 63 u + 0,31 · 65 u = ${cuAvg.toFixed(2).replace('.', ',')} u. Im Periodensystem steht 63,55 u.`,
      `0.69 · 63 u + 0.31 · 65 u = ${cuAvg.toFixed(2)} u. The periodic table gives 63.55 u.`,
    ),
  },
  {
    level: 1,
    text: L('Ein Stoff zeigt zwei Molekül-Ion-Peaks bei 94 und 96, fast gleich hoch. Welches Element enthält er?', 'A substance shows two molecular ion peaks at 94 and 96, almost equally high. Which element does it contain?'),
    choices: [L('Chlor', 'chlorine'), L('Brom', 'bromine'), L('Schwefel', 'sulfur')],
    answer: 2,
    solution: L('Brom hat zwei fast gleich häufige Isotope (⁷⁹Br und ⁸¹Br): M und M+2 sind etwa 1 : 1. Es ist Brommethan CH₃Br.', 'Bromine has two almost equally common isotopes (⁷⁹Br and ⁸¹Br): M and M+2 are about 1 : 1. It is bromomethane CH₃Br.'),
  },
  {
    level: 1,
    text: L('Bei welchem m/z liegt das Molekül-Ion von Ethanol C₂H₅OH?', 'At which m/z is the molecular ion of ethanol C₂H₅OH?'),
    answer: 46,
    tol: 0,
    solution: L('2 · 12 + 6 · 1 + 16 = 46. Es ist das Ion mit dem größten m/z (abgesehen vom kleinen ¹³C-Peak bei 47).', '2 · 12 + 6 · 1 + 16 = 46. It is the ion with the largest m/z (apart from the small ¹³C peak at 47).'),
  },
  {
    level: 1,
    predict: true,
    text: L('Vermute: Ist der höchste Peak eines Spektrums immer das Molekül-Ion?', 'Predict: is the highest peak of a spectrum always the molecular ion?'),
    choices: [L('ja, immer', 'yes, always'), L('nein, oft ist es ein Bruchstück', 'no, it is often a fragment'), L('nein, es ist immer das kleinste Ion', 'no, it is always the smallest ion')],
    answer: 2,
    solution: L(
      'Der höchste Peak heißt Basispeak. Bei Propanon ist es CH₃CO⁺ (43), das Molekül-Ion (58) ist kleiner. Bei Methan oder Benzol ist es dagegen das Molekül-Ion.',
      'The highest peak is called the base peak. For propanone it is CH₃CO⁺ (43); the molecular ion (58) is smaller. For methane or benzene, however, it is the molecular ion.',
    ),
  },
  {
    level: 1,
    text: L('Ethansäure (M = 60) zeigt einen Peak bei 45. Welche Masse hat das abgespaltene Teilchen?', 'Ethanoic acid (M = 60) shows a peak at 45. What is the mass of the particle that was lost?'),
    answer: 15,
    tol: 0,
    unit: 'u',
    solution: L('60 − 45 = 15: eine Methylgruppe CH₃. Übrig bleibt COOH⁺.', '60 − 45 = 15: a methyl group CH₃. COOH⁺ remains.'),
  },
  {
    level: 2,
    text: L('Wie groß ist der Bahnradius von ²⁰Ne⁺ (m = 20 u) bei U = 2,0 kV und B = 0,20 T? (in cm)', 'What is the radius of ²⁰Ne⁺ (m = 20 u) at U = 2.0 kV and B = 0.20 T? (in cm)'),
    answer: Math.round(neR * 10) / 10,
    tol: 0.2,
    unit: 'cm',
    solution: L(
      `r = √(2 · 20 · 1,661 · 10⁻²⁷ kg · 2000 V / 1,602 · 10⁻¹⁹ C) / 0,20 T = ${neR.toFixed(1).replace('.', ',')} cm.`,
      `r = √(2 · 20 · 1.661 · 10⁻²⁷ kg · 2000 V / 1.602 · 10⁻¹⁹ C) / 0.20 T = ${neR.toFixed(1)} cm.`,
    ),
  },
  {
    level: 2,
    text: L(
      'Welches Magnetfeld lenkt CO₂⁺ (m/z = 44) bei U = 2,0 kV auf den Radius r = 15 cm? (in T)',
      'Which magnetic field guides CO₂⁺ (m/z = 44) at U = 2.0 kV onto the radius r = 15 cm? (in T)',
    ),
    answer: Math.round(co2B * 100) / 100,
    tol: 0.01,
    unit: 'T',
    solution: L(
      `B = √(2 m U / e) / r = √(2 · 44 · 1,661 · 10⁻²⁷ kg · 2000 V / 1,602 · 10⁻¹⁹ C) / 0,15 m = ${co2B.toFixed(2).replace('.', ',')} T.`,
      `B = √(2 m U / e) / r = √(2 · 44 · 1.661 · 10⁻²⁷ kg · 2000 V / 1.602 · 10⁻¹⁹ C) / 0.15 m = ${co2B.toFixed(2)} T.`,
    ),
  },
  {
    level: 2,
    text: L(
      'Dichlormethan CH₂Cl₂ (75,8 % ³⁵Cl, 24,2 % ³⁷Cl): Wie hoch ist der M+2-Peak in Prozent des M-Peaks?',
      'Dichloromethane CH₂Cl₂ (75.8 % ³⁵Cl, 24.2 % ³⁷Cl): how high is the M+2 peak as a percentage of the M peak?',
    ),
    answer: 64,
    tol: 2,
    unit: '%',
    solution: L(
      `M: 0,758² = 0,574; M+2: 2 · 0,758 · 0,242 = 0,367; Verhältnis 0,367 / 0,574 ≈ ${Math.round(((dcm.find((x) => x.shift === 2)?.p ?? 0) / dcm[0]!.p) * 100)} %. Das Muster M : M+2 : M+4 ist etwa 9 : 6 : 1.`,
      `M: 0.758² = 0.574; M+2: 2 · 0.758 · 0.242 = 0.367; ratio 0.367 / 0.574 ≈ ${Math.round(((dcm.find((x) => x.shift === 2)?.p ?? 0) / dcm[0]!.p) * 100)} %. The pattern M : M+2 : M+4 is about 9 : 6 : 1.`,
    ),
  },
  {
    level: 2,
    text: L(
      'Der M+1-Peak eines Kohlenwasserstoffs ist 6,6 % so hoch wie der M-Peak. Wie viele C-Atome hat das Molekül? (je C etwa 1,1 %)',
      'The M+1 peak of a hydrocarbon is 6.6 % as high as the M peak. How many C atoms does the molecule have? (about 1.1 % per C)',
    ),
    answer: 6,
    tol: 0,
    solution: L('6,6 % / 1,1 % = 6 C-Atome, z. B. Benzol C₆H₆ (M = 78).', '6.6 % / 1.1 % = 6 C atoms, e.g. benzene C₆H₆ (M = 78).'),
  },
  {
    level: 2,
    text: L('Propanon CH₃COCH₃ hat den Basispeak bei m/z = 43. Welches Ion ist das?', 'Propanone CH₃COCH₃ has its base peak at m/z = 43. Which ion is it?'),
    choices: [L('CH₃CO⁺', 'CH₃CO⁺'), L('C₃H₇⁺', 'C₃H₇⁺'), L('CO₂⁺', 'CO₂⁺')],
    answer: 1,
    solution: L('Die Bindung neben C=O bricht, CH₃ geht verloren (58 − 15 = 43). Übrig bleibt das Acylium-Ion CH₃CO⁺. C₃H₇⁺ hätte auch 43, aber Propanon enthält keine Propylgruppe.', 'The bond next to C=O breaks and CH₃ is lost (58 − 15 = 43). The acylium ion CH₃CO⁺ remains. C₃H₇⁺ would also be 43, but propanone has no propyl group.'),
  },
  {
    level: 2,
    text: L(
      'Unbekannter Stoff C₃H₆O (M = 58): Basispeak bei 29, deutlicher Peak bei 57 (M−1). Welcher Stoff ist es?',
      'Unknown substance C₃H₆O (M = 58): base peak at 29, clear peak at 57 (M−1). Which substance is it?',
    ),
    choices: [L('Propanon', 'propanone'), L('Propanal', 'propanal'), L('Butan', 'butane')],
    answer: 2,
    solution: L('M−1 (H der CHO-Gruppe) und CHO⁺ bzw. C₂H₅⁺ bei 29 zeigen ein Aldehyd: Propanal. Propanon hätte den Basispeak 43, Butan hat keinen Sauerstoff.', 'M−1 (H of the CHO group) and CHO⁺ or C₂H₅⁺ at 29 show an aldehyde: propanal. Propanone would have the base peak 43; butane contains no oxygen.'),
  },
  {
    level: 2,
    text: L('Ein Keton C₅H₁₀O (M = 86) hat den Basispeak bei 57 und einen großen Peak bei 29, aber keinen bei 43. Welches Isomer ist es?', 'A ketone C₅H₁₀O (M = 86) has its base peak at 57 and a large peak at 29, but none at 43. Which isomer is it?'),
    choices: [L('Pentan-2-on', 'pentan-2-one'), L('Pentan-3-on', 'pentan-3-one')],
    answer: 2,
    solution: L('57 = C₂H₅CO⁺ und 29 = C₂H₅⁺: Auf beiden Seiten der C=O-Gruppe sitzt eine Ethylgruppe. Pentan-2-on hätte CH₃CO⁺ bei 43.', '57 = C₂H₅CO⁺ and 29 = C₂H₅⁺: there is an ethyl group on both sides of the C=O group. Pentan-2-one would have CH₃CO⁺ at 43.'),
  },
];

export const TASK_COUNT = TASKS.length;

/** Aufgabe n (1-basiert, läuft im Kreis) */
export function makeTask(n: number): Task {
  const i = (((Math.round(n) - 1) % TASK_COUNT) + TASK_COUNT) % TASK_COUNT;
  return TASKS[i]!;
}

/** Zahl aus der Eingabe lesen (Komma oder Punkt, Einheiten werden ignoriert) */
export function parseAnswer(s: string): number | null {
  const t = s
    .replace(/cm|%|\bu\b|\bT\b/g, '')
    .replace(/\s+/g, '')
    .replace(',', '.');
  if (t === '') return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}

/** null: keine Eingabe */
export function checkTask(task: Task, input: string): boolean | null {
  const v = parseAnswer(input);
  if (v === null) return null;
  return Math.abs(v - task.answer) <= (task.tol ?? 1e-9);
}
