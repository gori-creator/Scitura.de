/**
 * Emissionsspektren und Energiestufen: Wasserstoff-Energiestufen und
 * Spektralserien, Termschemata der Alkalimetalle (Li, Na, K) mit
 * Feinstruktur der p-Niveaus, Flammenfärbung mit berechneter Mischfarbe,
 * Cobaltglas, Spektralanalyse von Gemischen und Sonnenlicht, Übungsaufgaben.
 *
 * Reine Rechenlogik, keine Zeichnung. Wellenlängen in nm. Sichtbare Linien
 * werden wie in Tabellenwerken in Luft angegeben (λ_Luft = λ_Vakuum / 1,000277),
 * Linien im UV unter 200 nm im Vakuum. Energien der Stufen nach NIST (gerundet).
 */

export type Lang = 'de' | 'en';
export type Text = { de: string; en: string };
const L = (de: string, en: string): Text => ({ de, en });

/* ------------------------------------------------------------------ */
/* Konstanten und Umrechnungen                                         */
/* ------------------------------------------------------------------ */

/** h · c in eV · nm */
export const HC_EV_NM = 1239.842;
/** Rydberg-Energie für Wasserstoff (mitbewegter Kern), eV */
export const RYDBERG_H_EV = 13.598;
/** Rydberg-Konstante für Wasserstoff in 1/nm (R_H = 1,09678 · 10⁷ m⁻¹) */
export const RYDBERG_H_NM = 1.09678e-2;
/** Brechzahl der Luft im Sichtbaren (Näherung) */
export const AIR_INDEX = 1.000277;
/** Grenzen des gut sichtbaren Lichts, nm (Lehrbuchwerte; das Auge ist an den Rändern sehr unempfindlich) */
export const VIS_MIN = 400;
export const VIS_MAX = 780;

/** Vakuumwellenlänge zu Wellenlänge in Luft (unter 200 nm bleibt sie unverändert) */
export const vacuumToAir = (nm: number) => (nm < 200 ? nm : nm / AIR_INDEX);
/** Wellenlänge in Luft zu Vakuumwellenlänge */
export const airToVacuum = (nm: number) => (nm < 200 ? nm : nm * AIR_INDEX);

/** Photonenenergie (eV) aus einer Energiedifferenz → Wellenlänge in Luft (nm) */
export const wavelengthFromEV = (eV: number) => vacuumToAir(HC_EV_NM / eV);
/** Wellenlänge (in Luft, nm) → Photonenenergie in eV */
export const evFromWavelength = (nm: number) => HC_EV_NM / airToVacuum(nm);
/** Photonenenergie in kJ/mol (1 eV ≙ 96,485 kJ/mol) */
export const kjPerMolFromEV = (eV: number) => eV * 96.485;

export type Region = 'uv' | 'vis' | 'ir';
export const regionOf = (nm: number): Region => (nm < VIS_MIN ? 'uv' : nm > VIS_MAX ? 'ir' : 'vis');
export const isVisible = (nm: number) => regionOf(nm) === 'vis';

/** Farbe des Lichts einer Wellenlänge (Näherung für die Anzeige), Kanäle 0–1 */
export function wavelengthRGB(l: number): [number, number, number] {
  if (l < 380 || l > 780) return [0, 0, 0];
  let r = 0;
  let g = 0;
  let b = 0;
  if (l < 440) [r, g, b] = [(440 - l) / 60, 0, 1];
  else if (l < 490) [r, g, b] = [0, (l - 440) / 50, 1];
  else if (l < 510) [r, g, b] = [0, 1, (510 - l) / 20];
  else if (l < 580) [r, g, b] = [(l - 510) / 70, 1, 0];
  else if (l < 645) [r, g, b] = [1, (645 - l) / 65, 0];
  else [r, g, b] = [1, 0, 0];
  // Empfindlichkeit des Auges fällt an den Rändern ab
  const f = l < 420 ? 0.3 + (0.7 * (l - 380)) / 40 : l > 700 ? Math.max(0, 0.3 + (0.7 * (780 - l)) / 80) * (l > 750 ? 0.5 : 1) : 1;
  return [r * f, g * f, b * f];
}

/** Farbname einer Wellenlänge */
export function colorName(nm: number): Text {
  if (nm < VIS_MIN) return L('ultraviolett (unsichtbar)', 'ultraviolet (invisible)');
  if (nm < 435) return L('violett', 'violet');
  if (nm < 490) return L('blau', 'blue');
  if (nm < 510) return L('blaugrün', 'cyan');
  if (nm < 565) return L('grün', 'green');
  if (nm < 580) return L('gelbgrün', 'yellow-green');
  if (nm < 595) return L('gelb', 'yellow');
  if (nm < 625) return L('orange', 'orange');
  if (nm <= VIS_MAX) return L('rot', 'red');
  return L('infrarot (unsichtbar)', 'infrared (invisible)');
}

/* ------------------------------------------------------------------ */
/* Wasserstoff                                                         */
/* ------------------------------------------------------------------ */

export const H_LEVEL_MAX = 7;

/** Energie der Stufe n im Wasserstoffatom (eV), Nullpunkt = Elektron frei */
export const hEnergy = (n: number) => -RYDBERG_H_EV / (n * n);

/** Wellenlänge (Luft, nm) des Übergangs n2 → n1 im Wasserstoff (Rydberg-Formel) */
export function hWavelength(n1: number, n2: number): number {
  if (n2 <= n1) return NaN;
  const inv = RYDBERG_H_NM * (1 / (n1 * n1) - 1 / (n2 * n2));
  return vacuumToAir(1 / inv);
}

/** Seriengrenze (n2 → ∞) */
export const hSeriesLimit = (n1: number) => vacuumToAir((n1 * n1) / RYDBERG_H_NM);

/** Ionisierungsenergie aus dem Grundzustand (eV) */
export const hIonisation = () => -hEnergy(1);

export type SeriesId = 'lyman' | 'balmer' | 'paschen';
export const SERIES: { id: SeriesId; n1: number; name: Text; region: Text }[] = [
  { id: 'lyman', n1: 1, name: L('Lyman-Serie', 'Lyman series'), region: L('ultraviolett', 'ultraviolet') },
  { id: 'balmer', n1: 2, name: L('Balmer-Serie', 'Balmer series'), region: L('sichtbar (und nahes UV)', 'visible (and near UV)') },
  { id: 'paschen', n1: 3, name: L('Paschen-Serie', 'Paschen series'), region: L('infrarot', 'infrared') },
];
export const seriesOf = (n1: number) => SERIES.find((s) => s.n1 === n1)!;

/** Griechischer Buchstabe der Linie in ihrer Serie: Hα, Hβ … */
export function lineGreek(n1: number, n2: number): string {
  const greek = ['α', 'β', 'γ', 'δ', 'ε', 'ζ', 'η'];
  return greek[n2 - n1 - 1] ?? '';
}

/** Name der Linie, z. B. „Hα“ (Balmer) oder „Lyman α“ */
export function hLineName(n1: number, n2: number): string {
  const g = lineGreek(n1, n2);
  if (n1 === 2) return `H${g}`;
  return `${n1 === 1 ? 'Lyman' : n1 === 3 ? 'Paschen' : `n = ${n1}`} ${g}`;
}

/** Alle Linien einer Serie bis zum Niveau nMax */
export function seriesLines(n1: number, nMax = H_LEVEL_MAX): { n2: number; nm: number }[] {
  const out: { n2: number; nm: number }[] = [];
  for (let n2 = n1 + 1; n2 <= nMax; n2++) out.push({ n2, nm: hWavelength(n1, n2) });
  return out;
}

/** Zahl der sichtbaren Balmer-Linien (bis nMax) */
export const visibleBalmerCount = (nMax = 12) => seriesLines(2, nMax).filter((l) => isVisible(l.nm)).length;

/* ------------------------------------------------------------------ */
/* Termschemata der Alkalimetalle                                      */
/* ------------------------------------------------------------------ */

export type AlkaliId = 'li' | 'na' | 'k';
export const ALKALI_IDS: AlkaliId[] = ['li', 'na', 'k'];

export interface Term {
  id: string;
  /** Unterniveau, z. B. „3p“ */
  label: string;
  /** Spalte im Termschema */
  l: 0 | 1 | 2;
  /** Gesamtdrehimpuls (nur bei aufgespaltenen p-Niveaus) */
  j?: string;
  /** Energie über dem Grundzustand in eV */
  e: number;
}

export interface Transition {
  upper: string;
  lower: string;
  /** relative Helligkeit in der Flamme (0–1) */
  strength: number;
}

export interface Alkali {
  id: AlkaliId;
  symbol: string;
  z: number;
  name: Text;
  /** Ionisierungsenergie in eV */
  ionisation: number;
  terms: Term[];
  transitions: Transition[];
  note: Text;
}

export const ALKALIS: Record<AlkaliId, Alkali> = {
  li: {
    id: 'li',
    symbol: 'Li',
    z: 3,
    name: L('Lithium', 'Lithium'),
    ionisation: 5.3917,
    terms: [
      { id: '2s', label: '2s', l: 0, e: 0 },
      { id: '2p', label: '2p', l: 1, e: 1.8478 },
      { id: '3s', label: '3s', l: 0, e: 3.3731 },
      { id: '3p', label: '3p', l: 1, e: 3.8343 },
      { id: '3d', label: '3d', l: 2, e: 3.8786 },
      { id: '4s', label: '4s', l: 0, e: 4.3409 },
      { id: '4p', label: '4p', l: 1, e: 4.5216 },
      { id: '4d', label: '4d', l: 2, e: 4.541 },
    ],
    transitions: [
      { upper: '2p', lower: '2s', strength: 1 },
      { upper: '3d', lower: '2p', strength: 0.18 },
      { upper: '4d', lower: '2p', strength: 0.06 },
      { upper: '3s', lower: '2p', strength: 0.1 },
      { upper: '3p', lower: '2s', strength: 0.04 },
    ],
    note: L(
      'Die rote Linie bei 670,8 nm entsteht beim Rückfall von 2p nach 2s. Die Aufspaltung von 2p ist so klein, dass man sie mit dem Schulspektroskop nicht sieht.',
      'The red line at 670.8 nm comes from the drop from 2p to 2s. The splitting of 2p is so small that a school spectroscope cannot resolve it.',
    ),
  },
  na: {
    id: 'na',
    symbol: 'Na',
    z: 11,
    name: L('Natrium', 'Sodium'),
    ionisation: 5.1391,
    terms: [
      { id: '3s', label: '3s', l: 0, e: 0 },
      { id: '3p1', label: '3p', l: 1, j: '1/2', e: 2.1023 },
      { id: '3p3', label: '3p', l: 1, j: '3/2', e: 2.1044 },
      { id: '4s', label: '4s', l: 0, e: 3.1913 },
      { id: '3d', label: '3d', l: 2, e: 3.617 },
      { id: '4p', label: '4p', l: 1, e: 3.753 },
      { id: '5s', label: '5s', l: 0, e: 4.1164 },
      { id: '4d', label: '4d', l: 2, e: 4.2835 },
    ],
    transitions: [
      { upper: '3p3', lower: '3s', strength: 1 },
      { upper: '3p1', lower: '3s', strength: 0.5 },
      { upper: '4d', lower: '3p3', strength: 0.05 },
      { upper: '4d', lower: '3p1', strength: 0.03 },
      { upper: '5s', lower: '3p3', strength: 0.03 },
      { upper: '5s', lower: '3p1', strength: 0.02 },
      { upper: '3d', lower: '3p3', strength: 0.08 },
      { upper: '4s', lower: '3p3', strength: 0.05 },
      { upper: '4p', lower: '3s', strength: 0.03 },
    ],
    note: L(
      'Die gelbe D-Linie ist eine Doppellinie: 3p ist in zwei Unterniveaus aufgespalten, die nur 0,0021 eV auseinanderliegen.',
      'The yellow D line is a doublet: 3p is split into two sublevels only 0.0021 eV apart.',
    ),
  },
  k: {
    id: 'k',
    symbol: 'K',
    z: 19,
    name: L('Kalium', 'Potassium'),
    ionisation: 4.3407,
    terms: [
      { id: '4s', label: '4s', l: 0, e: 0 },
      { id: '4p1', label: '4p', l: 1, j: '1/2', e: 1.61 },
      { id: '4p3', label: '4p', l: 1, j: '3/2', e: 1.6171 },
      { id: '5s', label: '5s', l: 0, e: 2.6067 },
      { id: '3d', label: '3d', l: 2, e: 2.67 },
      { id: '5p1', label: '5p', l: 1, j: '1/2', e: 3.0605 },
      { id: '5p3', label: '5p', l: 1, j: '3/2', e: 3.065 },
      { id: '4d', label: '4d', l: 2, e: 3.397 },
    ],
    transitions: [
      { upper: '4p3', lower: '4s', strength: 1 },
      { upper: '4p1', lower: '4s', strength: 0.5 },
      { upper: '5p3', lower: '4s', strength: 0.12 },
      { upper: '5p1', lower: '4s', strength: 0.06 },
      { upper: '5s', lower: '4p3', strength: 0.05 },
      { upper: '3d', lower: '4p3', strength: 0.06 },
    ],
    note: L(
      'Die starken Linien bei 766,5 und 769,9 nm liegen am Rand des Sichtbaren. Zusammen mit den violetten Linien bei 404 nm wirkt die Flamme fahlviolett.',
      'The strong lines at 766.5 and 769.9 nm lie at the edge of the visible range. Together with the violet lines at 404 nm the flame looks pale violet.',
    ),
  },
};

export const termById = (a: Alkali, id: string) => a.terms.find((t) => t.id === id)!;

/** Name eines Terms mit j, z. B. „3p₃/₂“ (Text) */
export const termName = (t: Term) => (t.j ? `${t.label} (j = ${t.j})` : t.label);

/** Energie und Wellenlänge eines Übergangs */
export function transitionData(a: Alkali, tr: Transition): { eV: number; nm: number; region: Region } {
  const eV = termById(a, tr.upper).e - termById(a, tr.lower).e;
  const nm = wavelengthFromEV(eV);
  return { eV, nm, region: regionOf(nm) };
}

/** Aufspaltung eines Dubletts in meV und nm (Na-D: 2,1 meV, 0,6 nm) */
export function doubletSplitting(a: Alkali): { meV: number; nm: number } | null {
  const ps = a.terms.filter((t) => t.l === 1 && t.j).sort((x, y) => x.e - y.e);
  if (ps.length < 2) return null;
  const lower = a.terms[0]!;
  const nm1 = wavelengthFromEV(ps[0]!.e - lower.e);
  const nm2 = wavelengthFromEV(ps[1]!.e - lower.e);
  return { meV: (ps[1]!.e - ps[0]!.e) * 1000, nm: nm1 - nm2 };
}

/* ------------------------------------------------------------------ */
/* Spektren der Elemente (Flamme und Analyse)                          */
/* ------------------------------------------------------------------ */

export interface SpecLine {
  nm: number;
  /** relative Intensität 0–1 */
  i: number;
  /** Bande (Molekül in der Flamme) statt Linie: Halbwertsbreite in nm */
  band?: number;
}

export type ElementId = 'H' | 'He' | 'Li' | 'Na' | 'K' | 'Rb' | 'Cs' | 'Ca' | 'Sr' | 'Ba' | 'Cu' | 'Mg' | 'Fe' | 'Hg';

export interface ElementSpectrum {
  id: ElementId;
  name: Text;
  lines: SpecLine[];
  /** Herkunft der Banden, falls vorhanden */
  bandNote?: Text;
}

const balmerLines = (): SpecLine[] =>
  [3, 4, 5, 6, 7].map((n2, k) => ({ nm: Math.round(hWavelength(2, n2) * 100) / 100, i: [1, 0.55, 0.35, 0.25, 0.15][k]! }));

export const SPECTRA: Record<ElementId, ElementSpectrum> = {
  H: { id: 'H', name: L('Wasserstoff', 'Hydrogen'), lines: balmerLines() },
  He: {
    id: 'He',
    name: L('Helium', 'Helium'),
    lines: [
      { nm: 587.56, i: 1 },
      { nm: 667.82, i: 0.35 },
      { nm: 706.52, i: 0.3 },
      { nm: 501.57, i: 0.35 },
      { nm: 492.19, i: 0.12 },
      { nm: 471.31, i: 0.1 },
      { nm: 447.15, i: 0.45 },
    ],
  },
  Li: { id: 'Li', name: L('Lithium', 'Lithium'), lines: [{ nm: 670.78, i: 1 }, { nm: 610.36, i: 0.18 }, { nm: 460.29, i: 0.05 }] },
  Na: {
    id: 'Na',
    name: L('Natrium', 'Sodium'),
    lines: [
      { nm: 589.0, i: 1 },
      { nm: 589.59, i: 0.5 },
      { nm: 568.82, i: 0.04 },
      { nm: 616.07, i: 0.03 },
      { nm: 615.42, i: 0.02 },
    ],
  },
  K: {
    id: 'K',
    name: L('Kalium', 'Potassium'),
    lines: [
      { nm: 766.49, i: 1 },
      { nm: 769.9, i: 0.5 },
      { nm: 404.41, i: 0.6 },
      { nm: 404.72, i: 0.3 },
    ],
  },
  Rb: {
    id: 'Rb',
    name: L('Rubidium', 'Rubidium'),
    lines: [
      { nm: 780.03, i: 1 },
      { nm: 420.18, i: 0.4 },
      { nm: 421.56, i: 0.3 },
      { nm: 629.83, i: 0.05 },
    ],
  },
  Cs: {
    id: 'Cs',
    name: L('Caesium', 'Caesium'),
    lines: [
      { nm: 455.53, i: 1 },
      { nm: 459.32, i: 0.5 },
      { nm: 672.33, i: 0.05 },
      { nm: 697.33, i: 0.05 },
    ],
  },
  Ca: {
    id: 'Ca',
    name: L('Calcium', 'Calcium'),
    lines: [
      { nm: 422.67, i: 0.45 },
      { nm: 622, i: 1, band: 9 },
      { nm: 554, i: 0.55, band: 7 },
      { nm: 393.37, i: 0.1 },
      { nm: 396.85, i: 0.08 },
    ],
    bandNote: L('Banden von CaOH in der Flamme', 'CaOH bands in the flame'),
  },
  Sr: {
    id: 'Sr',
    name: L('Strontium', 'Strontium'),
    lines: [
      { nm: 460.73, i: 0.35 },
      { nm: 606, i: 0.55, band: 7 },
      { nm: 646, i: 0.8, band: 8 },
      { nm: 682, i: 1, band: 9 },
    ],
    bandNote: L('Banden von SrOH in der Flamme', 'SrOH bands in the flame'),
  },
  Ba: {
    id: 'Ba',
    name: L('Barium', 'Barium'),
    lines: [
      { nm: 553.55, i: 1 },
      { nm: 513, i: 0.5, band: 6 },
      { nm: 524, i: 0.55, band: 6 },
      { nm: 487, i: 0.25, band: 6 },
      { nm: 455.4, i: 0.2 },
    ],
    bandNote: L('Banden von BaOH in der Flamme', 'BaOH bands in the flame'),
  },
  Cu: {
    id: 'Cu',
    name: L('Kupfer', 'Copper'),
    lines: [
      { nm: 521.82, i: 1 },
      { nm: 515.32, i: 0.8 },
      { nm: 510.55, i: 0.6 },
      { nm: 435, i: 0.45, band: 10 },
      { nm: 488, i: 0.3, band: 8 },
    ],
    bandNote: L('Banden von CuCl in der Flamme', 'CuCl bands in the flame'),
  },
  Mg: { id: 'Mg', name: L('Magnesium', 'Magnesium'), lines: [{ nm: 518.36, i: 1 }, { nm: 517.27, i: 0.7 }, { nm: 516.73, i: 0.4 }, { nm: 285.21, i: 0.5 }] },
  Fe: {
    id: 'Fe',
    name: L('Eisen', 'Iron'),
    lines: [
      { nm: 527.04, i: 0.6 },
      { nm: 438.35, i: 0.7 },
      { nm: 430.79, i: 0.6 },
      { nm: 495.76, i: 0.5 },
      { nm: 532.8, i: 0.4 },
      { nm: 404.58, i: 0.5 },
    ],
  },
  Hg: {
    id: 'Hg',
    name: L('Quecksilber', 'Mercury'),
    lines: [
      { nm: 404.66, i: 0.45 },
      { nm: 435.83, i: 0.8 },
      { nm: 546.07, i: 1 },
      { nm: 576.96, i: 0.4 },
      { nm: 579.07, i: 0.4 },
    ],
  },
};

export const ELEMENT_IDS = Object.keys(SPECTRA) as ElementId[];

/** sichtbare Linien eines Elements, nach Intensität sortiert */
export const visibleLines = (id: ElementId) =>
  SPECTRA[id].lines.filter((l) => isVisible(l.nm)).sort((a, b) => b.i - a.i);

/** stärkste sichtbare Linie */
export const strongestLine = (id: ElementId) => visibleLines(id)[0]!;

/** Intensitätsprofil (für Banden Gauß, für Linien schmal) an der Stelle λ */
export function lineProfile(line: SpecLine, nm: number, lineWidth = 0.6): number {
  const w = line.band ?? lineWidth;
  return line.i * Math.exp(-0.5 * ((nm - line.nm) / (w / 2.355)) ** 2);
}

/* ------------------------------------------------------------------ */
/* Flammenfärbung                                                      */
/* ------------------------------------------------------------------ */

export type SaltId = 'licl' | 'nacl' | 'kcl' | 'cacl2' | 'srcl2' | 'bacl2' | 'cucl2' | 'cscl' | 'rbcl' | 'na-k' | 'li-sr';
export const SALT_IDS: SaltId[] = ['licl', 'nacl', 'kcl', 'cacl2', 'srcl2', 'bacl2', 'cucl2', 'cscl', 'rbcl', 'na-k', 'li-sr'];

export interface Salt {
  id: SaltId;
  /** Formel mit Unterstrich, z. B. „CaCl_2“ */
  formula: string;
  name: Text;
  /** enthaltene Elemente mit Anteil an der Leuchtkraft */
  parts: { el: ElementId; w: number }[];
  /** Flammenfarbe im Unterricht */
  flame: Text;
}

export const SALTS: Record<SaltId, Salt> = {
  licl: { id: 'licl', formula: 'LiCl', name: L('Lithiumchlorid', 'Lithium chloride'), parts: [{ el: 'Li', w: 1 }], flame: L('karminrot', 'crimson') },
  nacl: { id: 'nacl', formula: 'NaCl', name: L('Natriumchlorid (Kochsalz)', 'Sodium chloride (table salt)'), parts: [{ el: 'Na', w: 1.4 }], flame: L('gelb', 'yellow') },
  kcl: { id: 'kcl', formula: 'KCl', name: L('Kaliumchlorid', 'Potassium chloride'), parts: [{ el: 'K', w: 1 }], flame: L('fahlviolett', 'pale violet') },
  cacl2: { id: 'cacl2', formula: 'CaCl_2', name: L('Calciumchlorid', 'Calcium chloride'), parts: [{ el: 'Ca', w: 1 }], flame: L('ziegelrot', 'brick red') },
  srcl2: { id: 'srcl2', formula: 'SrCl_2', name: L('Strontiumchlorid', 'Strontium chloride'), parts: [{ el: 'Sr', w: 1 }], flame: L('karminrot (kräftig)', 'crimson (intense)') },
  bacl2: { id: 'bacl2', formula: 'BaCl_2', name: L('Bariumchlorid', 'Barium chloride'), parts: [{ el: 'Ba', w: 1 }], flame: L('fahlgrün', 'pale green') },
  cucl2: { id: 'cucl2', formula: 'CuCl_2', name: L('Kupfer(II)-chlorid', 'Copper(II) chloride'), parts: [{ el: 'Cu', w: 1 }], flame: L('blaugrün', 'blue-green') },
  cscl: { id: 'cscl', formula: 'CsCl', name: L('Caesiumchlorid', 'Caesium chloride'), parts: [{ el: 'Cs', w: 1 }], flame: L('blauviolett', 'blue-violet') },
  rbcl: { id: 'rbcl', formula: 'RbCl', name: L('Rubidiumchlorid', 'Rubidium chloride'), parts: [{ el: 'Rb', w: 1 }], flame: L('rotviolett', 'red-violet') },
  'na-k': {
    id: 'na-k',
    formula: 'NaCl + KCl',
    name: L('Gemisch Kochsalz und Kaliumchlorid', 'Mixture of table salt and potassium chloride'),
    parts: [
      { el: 'Na', w: 1.4 },
      { el: 'K', w: 0.5 },
    ],
    flame: L('gelb (Kalium verdeckt)', 'yellow (potassium hidden)'),
  },
  'li-sr': {
    id: 'li-sr',
    formula: 'LiCl + SrCl_2',
    name: L('Gemisch Lithium- und Strontiumchlorid', 'Mixture of lithium and strontium chloride'),
    parts: [
      { el: 'Li', w: 1 },
      { el: 'Sr', w: 1 },
    ],
    flame: L('rot', 'red'),
  },
};

/** Durchlässigkeit von Cobaltglas (blau): Gelb und Grün werden verschluckt */
export function cobaltTransmission(nm: number): number {
  if (nm < 470) return 0.8;
  if (nm < 510) return 0.8 - (0.78 * (nm - 470)) / 40;
  if (nm < 650) return 0.02;
  if (nm < 690) return 0.02 + (0.73 * (nm - 650)) / 40;
  return 0.75;
}

/** Alle Linien einer Probe mit Gewicht (und optional durch Cobaltglas) */
export function saltLines(id: SaltId, cobalt = false): SpecLine[] {
  const out: SpecLine[] = [];
  for (const part of SALTS[id].parts)
    for (const l of SPECTRA[part.el].lines) out.push({ ...l, i: l.i * part.w * (cobalt ? cobaltTransmission(l.nm) : 1) });
  return out;
}

/**
 * Wahrgenommene Farbe des Lichts aus einer Liste von Linien (Kanäle 0–255).
 * Linien werden mit ihrer Intensität (bei Banden mit der Fläche) gewichtet.
 */
export function perceivedColor(lines: SpecLine[]): [number, number, number] {
  let r = 0;
  let g = 0;
  let b = 0;
  for (const l of lines) {
    const area = l.band ? l.i * (l.band / 4) : l.i;
    if (l.band) {
      // Bande: über ihre Breite mitteln
      for (let k = -2; k <= 2; k++) {
        const [rr, gg, bb] = wavelengthRGB(l.nm + (k * l.band) / 4);
        r += (rr * area) / 5;
        g += (gg * area) / 5;
        b += (bb * area) / 5;
      }
    } else {
      const [rr, gg, bb] = wavelengthRGB(l.nm);
      r += rr * area;
      g += gg * area;
      b += bb * area;
    }
  }
  const m = Math.max(r, g, b);
  if (m <= 0) return [0, 0, 0];
  return [Math.round((255 * r) / m), Math.round((255 * g) / m), Math.round((255 * b) / m)];
}

/** Farbton (0–360°) einer RGB-Farbe */
export function hue([r, g, b]: [number, number, number]): number {
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  if (mx === mn) return 0;
  let h: number;
  if (mx === r) h = ((g - b) / (mx - mn)) % 6;
  else if (mx === g) h = (b - r) / (mx - mn) + 2;
  else h = (r - g) / (mx - mn) + 4;
  return (h * 60 + 360) % 360;
}

/** Gesamthelligkeit des sichtbaren Lichts (für die Stärke des Leuchtens) */
export function visibleIntensity(lines: SpecLine[]): number {
  return lines.reduce((s, l) => s + (isVisible(l.nm) ? (l.band ? l.i * (l.band / 4) : l.i) * Math.max(...wavelengthRGB(l.nm)) : 0), 0);
}

/* ------------------------------------------------------------------ */
/* Spektralanalyse                                                     */
/* ------------------------------------------------------------------ */

export type ProbeId = 'gemisch1' | 'gemisch2' | 'quelle' | 'roehre' | 'sonne';
export const PROBE_IDS: ProbeId[] = ['gemisch1', 'gemisch2', 'quelle', 'roehre', 'sonne'];

export interface Probe {
  id: ProbeId;
  name: Text;
  /** Emission (helle Linien auf dunkel) oder Absorption (dunkle Linien im Regenbogen) */
  kind: 'emission' | 'absorption';
  /** Elemente, die wirklich enthalten sind */
  elements: ElementId[];
  /** Elemente zur Auswahl */
  candidates: ElementId[];
  text: Text;
}

export const PROBES: Record<ProbeId, Probe> = {
  gemisch1: {
    id: 'gemisch1',
    name: L('Salzgemisch A', 'Salt mixture A'),
    kind: 'emission',
    elements: ['Li', 'Na', 'Sr'],
    candidates: ['Li', 'Na', 'K', 'Ca', 'Sr', 'Ba', 'Cu'],
    text: L('Ein weißes Salzgemisch leuchtet in der Flamme rot-orange. Welche Elemente enthält es?', 'A white salt mixture glows red-orange in the flame. Which elements does it contain?'),
  },
  gemisch2: {
    id: 'gemisch2',
    name: L('Salzgemisch B', 'Salt mixture B'),
    kind: 'emission',
    elements: ['K', 'Ca', 'Ba'],
    candidates: ['Li', 'Na', 'K', 'Ca', 'Sr', 'Ba', 'Cu'],
    text: L('Ein zweites Gemisch. Die Flammenfarbe allein verrät wenig – das Spektrum schon.', 'A second mixture. The flame colour alone says little – the spectrum says more.'),
  },
  quelle: {
    id: 'quelle',
    name: L('Mineralwasser (1860)', 'Mineral water (1860)'),
    kind: 'emission',
    elements: ['Na', 'Li', 'Cs', 'Rb'],
    candidates: ['Li', 'Na', 'K', 'Rb', 'Cs', 'Ca', 'Sr'],
    text: L(
      'Bunsen und Kirchhoff dampften 40 000 Liter Mineralwasser ein. Im Spektrum des Rückstands fanden sie zwei blaue und zwei violette Linien, die zu keinem bekannten Element passten. Welche Elemente siehst du?',
      'Bunsen and Kirchhoff evaporated 40,000 litres of mineral water. In the spectrum of the residue they found two blue and two violet lines that matched no known element. Which elements do you see?',
    ),
  },
  roehre: {
    id: 'roehre',
    name: L('Leuchtröhre', 'Discharge tube'),
    kind: 'emission',
    elements: ['Hg', 'H'],
    candidates: ['H', 'He', 'Na', 'Hg'],
    text: L('Eine Gasentladungsröhre leuchtet bläulich-weiß. Welche Gase enthält sie?', 'A discharge tube glows bluish white. Which gases does it contain?'),
  },
  sonne: {
    id: 'sonne',
    name: L('Sonnenlicht', 'Sunlight'),
    kind: 'absorption',
    elements: ['H', 'Na', 'Mg', 'Fe', 'Ca'],
    candidates: ['H', 'He', 'Li', 'Na', 'Mg', 'Ca', 'Fe', 'Hg'],
    text: L(
      'Im Regenbogen des Sonnenlichts fehlen schmale Streifen: die Fraunhofer-Linien. Gase in der Sonnenatmosphäre verschlucken genau die Wellenlängen, die sie auch aussenden würden. Welche Elemente gibt es in der Sonne?',
      'Narrow stripes are missing from the rainbow of sunlight: the Fraunhofer lines. Gases in the Sun’s atmosphere absorb exactly the wavelengths they would also emit. Which elements are present in the Sun?',
    ),
  },
};

/**
 * Vergleichslinien eines Elements zu einer Probe. Im Sonnenlicht (Absorption)
 * ohne die Banden: Moleküle wie CaOH gibt es nur in der Brennerflamme.
 */
export function referenceLines(id: ProbeId, el: ElementId): SpecLine[] {
  const lines = SPECTRA[el].lines;
  return PROBES[id].kind === 'absorption' ? lines.filter((l) => !l.band) : lines;
}

/** Linien einer Probe (Summe der Elemente) */
export function probeLines(id: ProbeId): SpecLine[] {
  const pr = PROBES[id];
  const w: Partial<Record<ElementId, number>> = { Na: 1, Li: 0.8, Sr: 0.9, K: 1, Ca: 0.9, Ba: 0.9, Cs: 0.7, Rb: 0.7, Hg: 1, H: 0.6, Mg: 0.8, Fe: 0.8 };
  const out: SpecLine[] = [];
  for (const el of pr.elements) for (const l of referenceLines(id, el)) out.push({ ...l, i: l.i * (w[el] ?? 1) });
  return out;
}

/** Text der Auswahl („Na,Li“) ↔ Liste */
export function parseSelection(s: string): ElementId[] {
  const out: ElementId[] = [];
  for (const part of s.split(',')) {
    const t = part.trim();
    if ((ELEMENT_IDS as string[]).includes(t) && !out.includes(t as ElementId)) out.push(t as ElementId);
  }
  return out;
}
export const encodeSelection = (list: ElementId[]) => list.join(',');

/** Element in der Auswahl an- oder abschalten */
export function toggleSelection(s: string, el: ElementId): string {
  const list = parseSelection(s);
  const i = list.indexOf(el);
  if (i >= 0) list.splice(i, 1);
  else list.push(el);
  return encodeSelection(list);
}

export interface AnalysisResult {
  correct: boolean;
  /** richtig erkannt, fehlend, zu viel */
  hits: ElementId[];
  missing: ElementId[];
  wrong: ElementId[];
}

export function checkAnalysis(id: ProbeId, selection: string): AnalysisResult {
  const want = PROBES[id].elements;
  const sel = parseSelection(selection);
  const hits = sel.filter((e) => want.includes(e));
  const missing = want.filter((e) => !sel.includes(e));
  const wrong = sel.filter((e) => !want.includes(e));
  return { correct: missing.length === 0 && wrong.length === 0, hits, missing, wrong };
}

/**
 * Wie gut passt ein Element zur Probe? Anteil seiner kräftigen sichtbaren
 * Linien, die im Spektrum der Probe auf ±tol nm vorkommen.
 */
export function matchScore(id: ProbeId, el: ElementId, tol = 1.5): number {
  const lines = probeLines(id);
  const ref = referenceLines(id, el).filter((l) => isVisible(l.nm) && l.i >= 0.3);
  if (ref.length === 0) return 0;
  const found = ref.filter((r) => lines.some((l) => Math.abs(l.nm - r.nm) <= tol + (r.band ?? 0) / 2));
  return found.length / ref.length;
}

/**
 * Linien der Probe, die keines der gewählten Elemente erklärt (sichtbar,
 * nach Stärke sortiert). Grundlage für den Tipp in der Spektralanalyse.
 */
export function unexplainedLines(id: ProbeId, selection: string, tol = 1.5): SpecLine[] {
  const sel = parseSelection(selection);
  const refs = sel.flatMap((el) => referenceLines(id, el));
  return probeLines(id)
    .filter((l) => isVisible(l.nm) && l.i >= 0.15)
    .filter((l) => !refs.some((r) => Math.abs(r.nm - l.nm) <= tol + Math.max(r.band ?? 0, l.band ?? 0) / 2))
    .sort((a, b) => b.i - a.i);
}

/** Elemente zur Auswahl, die eine bestimmte Linie erklären würden */
export function elementsForLine(id: ProbeId, nm: number, tol = 1.5): ElementId[] {
  return PROBES[id].candidates.filter((el) => referenceLines(id, el).some((r) => Math.abs(r.nm - nm) <= tol + (r.band ?? 0) / 2));
}

/* ------------------------------------------------------------------ */
/* Übungsaufgaben                                                      */
/* ------------------------------------------------------------------ */

export interface Task {
  level: 1 | 2;
  predict?: boolean;
  text: Text;
  choices?: Text[];
  /** richtige Zahl bzw. Nummer der richtigen Auswahl (1 …) */
  answer: number;
  tol?: number;
  solution: Text;
}

const r1 = (x: number) => Math.round(x * 10) / 10;
const r2 = (x: number) => Math.round(x * 100) / 100;
const de1 = (x: number) => String(r1(x)).replace('.', ',');
const de2 = (x: number) => String(r2(x)).replace('.', ',');

const TASKS: Task[] = [
  {
    level: 1,
    text: L('Welche Flammenfarbe zeigt Kochsalz (NaCl)?', 'What flame colour does table salt (NaCl) show?'),
    choices: [L('rot', 'red'), L('gelb', 'yellow'), L('grün', 'green'), L('violett', 'violet')],
    answer: 2,
    solution: L('Gelb. Natrium sendet die D-Linie bei 589 nm aus.', 'Yellow. Sodium emits the D line at 589 nm.'),
  },
  {
    level: 1,
    text: L('Eine rote Flamme zeigt im Spektroskop vor allem eine Linie bei 670,8 nm. Welches Element?', 'A red flame shows mainly one line at 670.8 nm in the spectroscope. Which element?'),
    choices: [L('Strontium', 'Strontium'), L('Calcium', 'Calcium'), L('Lithium', 'Lithium')],
    answer: 3,
    solution: L('Lithium (2p → 2s). Strontium leuchtet in breiten Banden um 606–682 nm, Calcium vor allem um 622 nm.', 'Lithium (2p → 2s). Strontium glows in broad bands around 606–682 nm, calcium mainly around 622 nm.'),
  },
  {
    level: 1,
    text: L('Wozu hält man bei der Flammenfärbung ein Cobaltglas vor das Auge?', 'Why is a cobalt glass held in front of the eye during a flame test?'),
    choices: [
      L('Es macht die Flamme heller.', 'It makes the flame brighter.'),
      L('Es verschluckt das gelbe Natriumlicht, sodass man das Violett des Kaliums sieht.', 'It absorbs the yellow sodium light so that the violet of potassium becomes visible.'),
      L('Es schützt vor UV-Strahlung.', 'It protects against UV radiation.'),
    ],
    answer: 2,
    solution: L('Cobaltglas lässt Blau, Violett und tiefes Rot durch, verschluckt aber Gelb. Natrium ist fast immer als Verunreinigung dabei.', 'Cobalt glass transmits blue, violet and deep red but absorbs yellow. Sodium is almost always present as an impurity.'),
  },
  {
    level: 1,
    text: L('Wie viele Linien der Balmer-Serie kann man mit bloßem Auge sehen?', 'How many lines of the Balmer series can be seen with the naked eye?'),
    answer: 4,
    solution: L('Vier: Hα (656 nm, rot), Hβ (486 nm, blaugrün), Hγ (434 nm, blauviolett) und Hδ (410 nm, violett). Die weiteren liegen im UV.', 'Four: Hα (656 nm, red), Hβ (486 nm, cyan), Hγ (434 nm, blue-violet) and Hδ (410 nm, violet). The others lie in the UV.'),
  },
  {
    level: 1,
    text: L(
      `Berechne die Energie eines Photons der Natrium-D-Linie (589 nm) in eV. Rechne mit h · c = 1240 eV · nm.`,
      `Calculate the energy of a photon of the sodium D line (589 nm) in eV. Use h · c = 1240 eV · nm.`,
    ),
    answer: 2.1,
    tol: 0.03,
    solution: L('E = 1240 eV · nm / 589 nm ≈ 2,1 eV.', 'E = 1240 eV · nm / 589 nm ≈ 2.1 eV.'),
  },
  {
    level: 1,
    predict: true,
    text: L(
      'Vermute: Entsteht das Licht der Flamme, wenn das Elektron auf eine höhere oder auf eine tiefere Energiestufe wechselt?',
      'Predict: is the light of the flame emitted when the electron moves to a higher or to a lower energy level?',
    ),
    choices: [L('auf eine höhere Stufe', 'to a higher level'), L('auf eine tiefere Stufe', 'to a lower level')],
    answer: 2,
    solution: L('Beim Rückfall auf eine tiefere Stufe. Die Wärme der Flamme hebt das Elektron vorher an (Anregung).', 'On the drop to a lower level. The heat of the flame lifts the electron beforehand (excitation).'),
  },
  {
    level: 2,
    text: L(
      'Berechne die Wellenlänge der Hβ-Linie (n = 4 → n = 2) in nm. Rydberg-Konstante: R = 1,0968 · 10⁷ m⁻¹.',
      'Calculate the wavelength of the Hβ line (n = 4 → n = 2) in nm. Rydberg constant: R = 1.0968 · 10⁷ m⁻¹.',
    ),
    answer: r1(airToVacuum(hWavelength(2, 4))),
    tol: 1.2,
    solution: L(
      `1/λ = R · (1/4 − 1/16) = 1,0968 · 10⁷ m⁻¹ · 0,1875 = 2,0565 · 10⁶ m⁻¹, also λ ≈ ${de1(airToVacuum(hWavelength(2, 4)))} nm (in Luft ${de1(hWavelength(2, 4))} nm, blaugrün).`,
      `1/λ = R · (1/4 − 1/16) = 1.0968 · 10⁷ m⁻¹ · 0.1875 = 2.0565 · 10⁶ m⁻¹, so λ ≈ ${r1(airToVacuum(hWavelength(2, 4)))} nm (in air ${r1(hWavelength(2, 4))} nm, cyan).`,
    ),
  },
  {
    level: 2,
    text: L('Bei welcher Wellenlänge liegt die Grenze der Balmer-Serie (n → ∞)? Antwort in nm.', 'At what wavelength is the limit of the Balmer series (n → ∞)? Answer in nm.'),
    answer: r1(hSeriesLimit(2)),
    tol: 1.5,
    solution: L(
      `1/λ = R · 1/4, λ = 4 / R ≈ ${de1(hSeriesLimit(2))} nm. Das liegt im nahen UV; die Linien drängen sich davor zusammen.`,
      `1/λ = R · 1/4, λ = 4 / R ≈ ${r1(hSeriesLimit(2))} nm. This is in the near UV; the lines crowd together before it.`,
    ),
  },
  {
    level: 2,
    text: L('Die Lyman-Serie endet bei 91,2 nm. Berechne daraus die Ionisierungsenergie des Wasserstoffatoms in eV.', 'The Lyman series ends at 91.2 nm. Calculate the ionisation energy of the hydrogen atom in eV.'),
    answer: 13.6,
    tol: 0.15,
    solution: L('E = 1240 eV · nm / 91,2 nm ≈ 13,6 eV. So viel Energie braucht man, um das Elektron aus n = 1 ganz zu entfernen.', 'E = 1240 eV · nm / 91.2 nm ≈ 13.6 eV. That is the energy needed to remove the electron completely from n = 1.'),
  },
  {
    level: 2,
    text: L(
      'Die Natrium-D-Linien liegen bei 589,0 und 589,6 nm. Wie groß ist der Energieunterschied der beiden 3p-Unterniveaus in meV?',
      'The sodium D lines are at 589.0 and 589.6 nm. How large is the energy difference between the two 3p sublevels in meV?',
    ),
    answer: r1(doubletSplitting(ALKALIS.na)!.meV),
    tol: 0.25,
    solution: L(
      `E₁ = 1240/589,0 ≈ 2,1053 eV, E₂ = 1240/589,6 ≈ 2,1031 eV; Unterschied ≈ ${de1(doubletSplitting(ALKALIS.na)!.meV)} meV. Das 3p-Niveau ist also in zwei Unterniveaus aufgespalten.`,
      `E₁ = 1240/589.0 ≈ 2.1053 eV, E₂ = 1240/589.6 ≈ 2.1031 eV; difference ≈ ${r1(doubletSplitting(ALKALIS.na)!.meV)} meV. So the 3p level is split into two sublevels.`,
    ),
  },
  {
    level: 2,
    predict: true,
    text: L(
      'Vermute: Liegt die nächste Balmer-Linie nach Hδ (410 nm) weiter von Hδ entfernt als Hγ, oder näher dran?',
      'Predict: is the next Balmer line after Hδ (410 nm) farther from Hδ than Hγ is, or closer?',
    ),
    choices: [L('weiter entfernt', 'farther'), L('näher dran', 'closer'), L('genau gleich weit', 'exactly as far')],
    answer: 2,
    solution: L(
      `Näher dran: Hε liegt bei ${de1(hWavelength(2, 7))} nm, nur ${de1(hWavelength(2, 6) - hWavelength(2, 7))} nm von Hδ entfernt (Hγ–Hδ: ${de1(hWavelength(2, 5) - hWavelength(2, 6))} nm). Die Stufen rücken nach oben zusammen.`,
      `Closer: Hε is at ${r1(hWavelength(2, 7))} nm, only ${r1(hWavelength(2, 6) - hWavelength(2, 7))} nm from Hδ (Hγ–Hδ: ${r1(hWavelength(2, 5) - hWavelength(2, 6))} nm). The levels crowd together towards the top.`,
    ),
  },
  {
    level: 2,
    text: L(
      'Ein Spektrum zeigt Linien bei 589,0, 670,8, 460,7 nm und breite Banden bei 606, 646 und 682 nm. Wie viele Elemente sind enthalten?',
      'A spectrum shows lines at 589.0, 670.8, 460.7 nm and broad bands at 606, 646 and 682 nm. How many elements does it contain?',
    ),
    answer: 3,
    solution: L('Drei: Natrium (589,0), Lithium (670,8) und Strontium (460,7 und die SrOH-Banden).', 'Three: sodium (589.0), lithium (670.8) and strontium (460.7 and the SrOH bands).'),
  },
  {
    level: 2,
    text: L(
      `Welche Energie (in kJ/mol) gibt ein Mol Natriumatome ab, wenn jedes ein Photon der D-Linie (${de2(evFromWavelength(589))} eV) aussendet?`,
      `What energy (in kJ/mol) does one mole of sodium atoms release if each emits a photon of the D line (${r2(evFromWavelength(589))} eV)?`,
    ),
    answer: Math.round(kjPerMolFromEV(evFromWavelength(589))),
    tol: 3,
    solution: L(
      `${de2(evFromWavelength(589))} eV · 96,485 kJ/(mol · eV) ≈ ${Math.round(kjPerMolFromEV(evFromWavelength(589)))} kJ/mol. Das ist so viel wie die Energie einer schwachen chemischen Bindung.`,
      `${r2(evFromWavelength(589))} eV · 96.485 kJ/(mol · eV) ≈ ${Math.round(kjPerMolFromEV(evFromWavelength(589)))} kJ/mol. That is comparable to the energy of a weak chemical bond.`,
    ),
  },
];

export const TASK_COUNT = TASKS.length;

export function makeTask(n: number): Task {
  const i = (((Math.round(n) - 1) % TASKS.length) + TASKS.length) % TASKS.length;
  return TASKS[i]!;
}

/** Zahl aus der Eingabe (Komma oder Punkt, Minuszeichen auch als „−“, Einheit erlaubt) */
export function parseAnswer(s: string): number | null {
  const t = s
    .trim()
    .replace(',', '.')
    .replace('−', '-')
    .replace(/^\+/, '')
    .replace(/\s*(nm|eV|meV|kJ\/mol)$/i, '');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return null;
  return Number(t);
}

export function checkTask(task: Task, input: string): boolean | null {
  const v = parseAnswer(input);
  if (v === null) return null;
  return Math.abs(v - task.answer) <= (task.tol ?? 1e-9);
}
