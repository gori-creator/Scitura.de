/**
 * Rechenlogik und Daten der Redoxtitration: Titrationen im Versuch,
 * potentiometrische Kurven (Kern `calc/redox-titration.ts`), Teilchenzahlen,
 * Auswertung echter Anwendungen und Übungsaufgaben.
 *
 * Steckbrief: `docs/chemie/steckbriefe/redoxtitration.md`. Stofffarben stehen
 * nur hier (`SUBSTANCE_COLORS`); alle anderen Farben kommen aus dem Theme.
 */

import { seededRandom } from '../../../sim-core';
import {
  halfCellById,
  nernstSlope,
  parseEquation,
  redoxEquivalencePotential,
  redoxEquivalenceVolume,
  redoxIndicatorOxFraction,
  redoxTitrationState,
  redoxVolumeAtPotential,
  type Equation,
  type RedoxPair,
  type RedoxTitrationSetup,
  type RedoxTitrationState,
} from '../../../sim-core/chem';
import { L, type Localized } from './util';

export type Level = 'basic' | 'adv';

/* ------------------------------------------------------------------ */
/* Stofffarben                                                         */
/* ------------------------------------------------------------------ */

/** Farben der Stoffe und Indikatoren (nur hier feste Werte; Mischung in den Zeichenbausteinen). */
export const SUBSTANCE_COLORS = {
  /** fast farblose, wässrige Lösung */
  water: '#e6eff6',
  /** Eisen(II): sehr blass grün */
  fe2: '#dbead0',
  /** Eisen(III): blassgelb */
  fe3: '#efd98a',
  /** Permanganat: tiefviolett */
  mno4: '#6a1b8f',
  /** sehr verdünntes Permanganat: rosa */
  mno4Pink: '#e49ad6',
  /** Mangan(II): fast farblos */
  mn2: '#f3e8ee',
  /** Cer(IV): gelb */
  ce4: '#f0bf2a',
  /** Dichromat: orange */
  cr2o7: '#ee8420',
  /** Chrom(III): grün */
  cr3: '#4c9a5c',
  /** Iod in Iodidlösung: gelbbraun */
  i2: '#b4621c',
  /** Iod-Stärke: tiefblau */
  starch: '#1f2b78',
  /** Ferroin (reduziert): rot */
  ferroinRed: '#c9343e',
  /** Ferriin (oxidiert): blassblau */
  ferroinBlue: '#a9c8e8',
  /** Diphenylaminsulfonat (oxidiert): violett */
  dpa: '#7b2b93',
  /** Orangensaft (trüb gelb) */
  juice: '#f2b84a',
  /** Platin */
  platinum: '#c9ccd2',
  /** Eisentablette (rotbraun überzogen) */
  tablet: '#e3a49a',
} as const;

export type SubstanceColor = keyof typeof SUBSTANCE_COLORS;

/* ------------------------------------------------------------------ */
/* Redoxpaare                                                          */
/* ------------------------------------------------------------------ */

const E0 = (id: string, fallback: number) => halfCellById(id)?.E0 ?? fallback;

/** Formalpotenzial Ce⁴⁺/Ce³⁺ in Schwefelsäure (Richtwert, Harris). */
export const E_CE_SULFURIC = 1.44;
/** Formalpotenzial Fe³⁺/Fe²⁺ mit Phosphorsäure (Richtwert, Harris). */
export const E_FE_PHOSPHORIC = 0.44;

export const PAIRS = {
  fe: { E0: E0('fe3-fe2', 0.77), z: 1, r: 1, h: 0 },
  mno4: { E0: E0('mno4', 1.51), z: 5, r: 1, h: 8 },
  ce: { E0: E_CE_SULFURIC, z: 1, r: 1, h: 0 },
  cr: { E0: E0('cr2o7', 1.33), z: 6, r: 2, h: 14 },
} satisfies Record<string, RedoxPair>;

/** Redoxindikatoren: Standardpotenzial (Richtwert), Elektronen, Farben. */
export interface RedoxIndicator {
  id: 'ferroin' | 'dpa';
  name: Localized;
  E0: number;
  z: number;
  red: SubstanceColor | 'none';
  ox: SubstanceColor;
}

export const REDOX_INDICATORS: readonly RedoxIndicator[] = [
  { id: 'ferroin', name: L('Ferroin', 'Ferroin'), E0: 1.06, z: 1, red: 'ferroinRed', ox: 'ferroinBlue' },
  { id: 'dpa', name: L('Diphenylaminsulfonat', 'Diphenylamine sulfonate'), E0: 0.85, z: 2, red: 'none', ox: 'dpa' },
];

export function redoxIndicator(id: string): RedoxIndicator {
  return REDOX_INDICATORS.find((i) => i.id === id) ?? REDOX_INDICATORS[0]!;
}

/* ------------------------------------------------------------------ */
/* Titrationen im Versuch                                              */
/* ------------------------------------------------------------------ */

export type SystemId = 'fe-mno4' | 'fe-ce' | 'fe-cr' | 'ox-mno4' | 'h2o2-mno4' | 'vitc-i2' | 'i2-s2o3';
export type Endpoint = 'self' | 'ferroin' | 'dpa' | 'starch' | 'starch-late';

export interface TitrationSystem {
  id: SystemId;
  name: Localized;
  level: Level;
  /** Teilchen in der Vorlage und in der Bürette (Kern-Schreibweise) */
  analyte: { formula: string; name: Localized };
  titrant: { formula: string; name: Localized; c: number };
  /** Konzentration der Vorlage (mol/L, Teilchen `analyte`) und ihr Volumen (mL) */
  sample: { c: number; v: number };
  /** Gesamtgleichung (Kern-Schreibweise) */
  equation: string;
  /** Stoffmengenverhältnis Probe : Maßlösung */
  ratio: [number, number];
  /** Paare für die Potenzialkurve (nur, wenn sie sich an Platin schnell einstellen) */
  pairs?: { analyte: RedoxPair; titrant: RedoxPair };
  endpoint: Endpoint;
  /** Farbe der Vorlage vor der Titration und der umgesetzten Probe */
  colors: { start: SubstanceColor; product: SubstanceColor; titrant: SubstanceColor; productStrength: number };
  /** Hinweis zum Ablauf */
  note: Localized;
  /** Gas entsteht (Bläschen) */
  gas?: boolean;
  /** Erwärmen nötig (Oxalsäure) */
  needsHeat?: boolean;
  image?: string;
}

export const SYSTEMS: readonly TitrationSystem[] = [
  {
    id: 'fe-mno4',
    name: L('Eisen(II) mit Permanganat', 'Iron(II) with permanganate'),
    level: 'basic',
    analyte: { formula: 'Fe^2+', name: L('Eisen(II)-Ionen', 'iron(II) ions') },
    titrant: { formula: 'MnO4-', name: L('Kaliumpermanganatlösung', 'potassium permanganate solution'), c: 0.02 },
    sample: { c: 0.1, v: 20 },
    equation: '5 Fe^2+ + MnO4- + 8 H+ -> 5 Fe^3+ + Mn^2+ + 4 H2O',
    ratio: [5, 1],
    pairs: { analyte: PAIRS.fe, titrant: PAIRS.mno4 },
    endpoint: 'self',
    colors: { start: 'fe2', product: 'fe3', titrant: 'mno4', productStrength: 0.35 },
    note: L(
      'Jeder Tropfen entfärbt sich sofort, solange Fe²⁺ da ist. Der erste Tropfen zu viel färbt die Lösung bleibend rosa: Permanganat ist sein eigener Indikator.',
      'Each drop loses its colour at once as long as Fe²⁺ is present. The first drop too many turns the solution permanently pink: permanganate is its own indicator.',
    ),
    image: 'endpoint',
  },
  {
    id: 'fe-ce',
    name: L('Eisen(II) mit Cer(IV)', 'Iron(II) with cerium(IV)'),
    level: 'basic',
    analyte: { formula: 'Fe^2+', name: L('Eisen(II)-Ionen', 'iron(II) ions') },
    titrant: { formula: 'Ce^4+', name: L('Cer(IV)-sulfatlösung', 'cerium(IV) sulfate solution'), c: 0.1 },
    sample: { c: 0.1, v: 20 },
    equation: 'Fe^2+ + Ce^4+ -> Fe^3+ + Ce^3+',
    ratio: [1, 1],
    pairs: { analyte: PAIRS.fe, titrant: PAIRS.ce },
    endpoint: 'ferroin',
    colors: { start: 'fe2', product: 'fe3', titrant: 'ce4', productStrength: 0.35 },
    note: L(
      'Ferroin ist rot, solange Fe²⁺ überwiegt. Am Äquivalenzpunkt springt das Potenzial über 1,06 V, und Ferroin wird zu blassblauem Ferriin oxidiert.',
      'Ferroin is red as long as Fe²⁺ dominates. At the equivalence point the potential jumps above 1.06 V and ferroin is oxidised to pale blue ferriin.',
    ),
    image: 'ferroin',
  },
  {
    id: 'fe-cr',
    name: L('Eisen(II) mit Dichromat', 'Iron(II) with dichromate'),
    level: 'adv',
    analyte: { formula: 'Fe^2+', name: L('Eisen(II)-Ionen', 'iron(II) ions') },
    titrant: { formula: 'Cr2O7^2-', name: L('Kaliumdichromatlösung', 'potassium dichromate solution'), c: 1 / 60 },
    sample: { c: 0.1, v: 20 },
    equation: '6 Fe^2+ + Cr2O7^2- + 14 H+ -> 6 Fe^3+ + 2 Cr^3+ + 7 H2O',
    ratio: [6, 1],
    pairs: { analyte: PAIRS.fe, titrant: PAIRS.cr },
    endpoint: 'dpa',
    colors: { start: 'fe2', product: 'cr3', titrant: 'cr2o7', productStrength: 0.45 },
    note: L(
      'Die Lösung wird durch Cr³⁺ zunehmend grün. Diphenylaminsulfonat wird violett, sobald das Potenzial 0,85 V überschreitet. Ohne Phosphorsäure geschieht das zu früh.',
      'The solution turns increasingly green because of Cr³⁺. Diphenylamine sulfonate turns violet once the potential exceeds 0.85 V. Without phosphoric acid this happens too early.',
    ),
  },
  {
    id: 'ox-mno4',
    name: L('Oxalsäure mit Permanganat', 'Oxalic acid with permanganate'),
    level: 'adv',
    analyte: { formula: 'H2C2O4', name: L('Oxalsäure', 'oxalic acid') },
    titrant: { formula: 'MnO4-', name: L('Kaliumpermanganatlösung', 'potassium permanganate solution'), c: 0.02 },
    sample: { c: 0.05, v: 20 },
    equation: '5 H2C2O4 + 2 MnO4- + 6 H+ -> 10 CO2 + 2 Mn^2+ + 8 H2O',
    ratio: [5, 2],
    endpoint: 'self',
    colors: { start: 'water', product: 'mn2', titrant: 'mno4', productStrength: 0.2 },
    note: L(
      'Die ersten Tropfen entfärben sich nur langsam. Mn²⁺-Ionen beschleunigen die Reaktion (Autokatalyse); deshalb wird es schneller, sobald etwas Mn²⁺ entstanden ist. Man titriert bei etwa 60 °C.',
      'The first drops lose their colour only slowly. Mn²⁺ ions speed up the reaction (autocatalysis), so it gets faster once some Mn²⁺ has formed. The titration is done at about 60 °C.',
    ),
    gas: true,
    needsHeat: true,
    image: 'oxalic',
  },
  {
    id: 'h2o2-mno4',
    name: L('Wasserstoffperoxid mit Permanganat', 'Hydrogen peroxide with permanganate'),
    level: 'basic',
    analyte: { formula: 'H2O2', name: L('Wasserstoffperoxid', 'hydrogen peroxide') },
    titrant: { formula: 'MnO4-', name: L('Kaliumpermanganatlösung', 'potassium permanganate solution'), c: 0.02 },
    sample: { c: 0.05, v: 20 },
    equation: '5 H2O2 + 2 MnO4- + 6 H+ -> 5 O2 + 2 Mn^2+ + 8 H2O',
    ratio: [5, 2],
    endpoint: 'self',
    colors: { start: 'water', product: 'mn2', titrant: 'mno4', productStrength: 0.2 },
    note: L(
      'Bei jedem Tropfen perlt Sauerstoff auf. Wasserstoffperoxid ist hier das Reduktionsmittel: Sauerstoff steigt von −I auf 0.',
      'Oxygen bubbles up with each drop. Hydrogen peroxide is the reducing agent here: oxygen rises from −I to 0.',
    ),
    gas: true,
    image: 'peroxide',
  },
  {
    id: 'vitc-i2',
    name: L('Vitamin C mit Iod', 'Vitamin C with iodine'),
    level: 'basic',
    analyte: { formula: 'C6H8O6', name: L('Ascorbinsäure (Vitamin C)', 'ascorbic acid (vitamin C)') },
    titrant: { formula: 'I2', name: L('Iodlösung (Iod-Kaliumiodid)', 'iodine solution (iodine–potassium iodide)'), c: 0.005 },
    sample: { c: 0.005, v: 20 },
    equation: 'C6H8O6 + I2 -> C6H6O6 + 2 I- + 2 H+',
    ratio: [1, 1],
    endpoint: 'starch',
    colors: { start: 'water', product: 'water', titrant: 'i2', productStrength: 0 },
    note: L(
      'Iod wird sofort zu farblosem Iodid reduziert, solange Ascorbinsäure da ist. Der erste Überschuss an Iod färbt die zugesetzte Stärke tiefblau.',
      'Iodine is reduced at once to colourless iodide as long as ascorbic acid is present. The first excess of iodine turns the added starch deep blue.',
    ),
    image: 'starch',
  },
  {
    id: 'i2-s2o3',
    name: L('Iod mit Thiosulfat (Iodometrie)', 'Iodine with thiosulfate (iodometry)'),
    level: 'adv',
    analyte: { formula: 'I2', name: L('Iod (aus der Probe freigesetzt)', 'iodine (released by the sample)') },
    titrant: { formula: 'S2O3^2-', name: L('Natriumthiosulfatlösung', 'sodium thiosulfate solution'), c: 0.05 },
    sample: { c: 0.025, v: 20 },
    equation: 'I2 + 2 S2O3^2- -> 2 I- + S4O6^2-',
    ratio: [1, 2],
    endpoint: 'starch-late',
    colors: { start: 'i2', product: 'water', titrant: 'water', productStrength: 0 },
    note: L(
      'Die gelbbraune Iodlösung wird heller. Kurz vor dem Ende (blassgelb) gibt man Stärke zu: tiefblau. Der Endpunkt ist erreicht, wenn das Blau mit einem Tropfen verschwindet.',
      'The yellow-brown iodine solution gets paler. Shortly before the end (pale yellow) starch is added: deep blue. The end point is reached when the blue disappears with one drop.',
    ),
    image: 'starch',
  },
];

export function system(id: string): TitrationSystem {
  return SYSTEMS.find((s) => s.id === id) ?? SYSTEMS[0]!;
}

/** Systeme mit Potenzialkurve (Eisen-Titrationen). */
export const CURVE_SYSTEMS = SYSTEMS.filter((s) => s.pairs);

/** Stoffmenge der Probe in mmol (Teilchen `analyte`). */
export function sampleAmount(s: TitrationSystem): number {
  return s.sample.c * s.sample.v;
}

/** Äquivalenzvolumen in mL aus dem Stoffmengenverhältnis. */
export function equivalenceVolume(s: TitrationSystem): number {
  return (sampleAmount(s) * s.ratio[1]) / s.ratio[0] / s.titrant.c;
}

/** Gesamtgleichung als Kern-Gleichung. */
export function systemEquation(s: TitrationSystem): Equation {
  return parseEquation(s.equation);
}

/** Kern-Aufbau einer Eisen-Titration (null, wenn keine Kurve). */
export function setupFor(s: TitrationSystem, opts: { pH?: number; phosphoric?: boolean } = {}): RedoxTitrationSetup | null {
  if (!s.pairs) return null;
  const analyte = opts.phosphoric ? { ...s.pairs.analyte, E0: E_FE_PHOSPHORIC } : s.pairs.analyte;
  return { analyte, titrant: s.pairs.titrant, cAnalyte: s.sample.c, vAnalyte: s.sample.v, cTitrant: s.titrant.c, pH: opts.pH ?? 0 };
}

/* ------------------------------------------------------------------ */
/* Zustand im Kolben                                                   */
/* ------------------------------------------------------------------ */

export interface FlaskState {
  /** zugegebenes Volumen (mL) */
  v: number;
  /** Titrationsgrad v / V_ä */
  degree: number;
  /** Gesamtvolumen im Kolben (mL) */
  volume: number;
  /** Stoffmengen in mmol: Probe übrig, Produkt der Probe, Maßlösung im Überschuss, Produkt der Maßlösung */
  analyteLeft: number;
  analyteDone: number;
  titrantExcess: number;
  titrantDone: number;
  /** Potenzial (V) bei Eisen-Titrationen, sonst null */
  E: number | null;
  /** Kern-Zustand (nur Eisen-Titrationen) */
  core: RedoxTitrationState | null;
}

/** Stoffmengen nach Zugabe von `v` mL (Reaktion vollständig, Überschuss bleibt). */
export function flaskState(s: TitrationSystem, v: number, opts: { pH?: number; phosphoric?: boolean } = {}): FlaskState {
  const vEq = equivalenceVolume(s);
  const nT = s.titrant.c * v;
  const nA = sampleAmount(s);
  const usedT = Math.min(nT, (nA * s.ratio[1]) / s.ratio[0]);
  const usedA = (usedT * s.ratio[0]) / s.ratio[1];
  const setup = setupFor(s, opts);
  const core = setup ? redoxTitrationState(setup, v) : null;
  return {
    v,
    degree: vEq > 0 ? v / vEq : 0,
    volume: s.sample.v + v,
    analyteLeft: Math.max(0, nA - usedA),
    analyteDone: usedA,
    titrantExcess: Math.max(0, nT - usedT),
    titrantDone: usedT,
    E: core ? core.E : null,
    core,
  };
}

/** Sichtbarkeitsgrenze von Permanganat (mol/L, Richtwert: ab etwa 10⁻⁵ mol/L rosa). */
export const MNO4_VISIBLE = 1e-5;
/** Iod-Stärke wird ab etwa 10⁻⁵ mol/L Iod deutlich blau (Richtwert). */
export const STARCH_VISIBLE = 1e-5;
/** Stärke wird bei der Iodometrie ab diesem Titrationsgrad zugegeben (Modellannahme „blassgelb“). */
export const STARCH_LATE_FROM = 0.9;

export interface FlaskColor {
  /** Grundfarbe und Mischanteile; die Zeichnung mischt sie mit `mixColor` */
  layers: { color: SubstanceColor; amount: number }[];
  /** Endpunkt erreicht (nach Farbe) */
  endpoint: boolean;
  /** Beschreibung der Farbe */
  text: Localized;
}

/**
 * Farbe der Lösung. `amount` sind Deckkraft-Anteile 0 … 1, die nacheinander
 * über die Grundfarbe gemischt werden.
 */
export function flaskColor(s: TitrationSystem, st: FlaskState): FlaskColor {
  const V = st.volume / 1000;
  const cEx = st.titrantExcess / 1000 / V;
  const layers: FlaskColor['layers'] = [{ color: s.colors.start, amount: 1 }];
  const doneShare = Math.min(1, st.degree);
  if (s.colors.productStrength > 0) layers.push({ color: s.colors.product, amount: doneShare * s.colors.productStrength });
  let endpoint = false;
  let text: Localized;
  switch (s.endpoint) {
    case 'self': {
      const pink = 1 - Math.exp(-cEx / (2 * MNO4_VISIBLE));
      layers.push({ color: pink > 0.8 ? 'mno4' : 'mno4Pink', amount: Math.min(1, pink * 0.95) });
      endpoint = cEx >= MNO4_VISIBLE;
      text = endpoint
        ? cEx > 20 * MNO4_VISIBLE
          ? L('kräftig violett: deutlich übertitriert', 'strongly violet: clearly over-titrated')
          : L('bleibend rosa: Endpunkt', 'permanently pink: end point')
        : s.id === 'fe-mno4'
          ? L('fast farblos bis blassgelb (Fe³⁺)', 'almost colourless to pale yellow (Fe³⁺)')
          : L('farblos', 'colourless');
      break;
    }
    case 'ferroin':
    case 'dpa': {
      const ind = redoxIndicator(s.endpoint);
      const f = st.E === null ? 0 : redoxIndicatorOxFraction(st.E, ind.E0, ind.z);
      if (ind.red !== 'none') layers.push({ color: ind.red, amount: 0.85 * (1 - f) });
      layers.push({ color: ind.ox, amount: 0.85 * f });
      if (s.id === 'fe-ce') layers.push({ color: 'ce4', amount: Math.min(0.7, cEx * 40) });
      endpoint = f > 0.5;
      text =
        s.endpoint === 'ferroin'
          ? endpoint
            ? L('blassblau (Ferriin): Endpunkt', 'pale blue (ferriin): end point')
            : L('rot (Ferroin)', 'red (ferroin)')
          : endpoint
            ? L('violett (Indikator oxidiert): Endpunkt', 'violet (indicator oxidised): end point')
            : L('grünlich (Cr³⁺), Indikator farblos', 'greenish (Cr³⁺), indicator colourless');
      break;
    }
    case 'starch': {
      const blue = 1 - Math.exp(-cEx / (2 * STARCH_VISIBLE));
      layers.push({ color: 'starch', amount: Math.min(0.95, blue) });
      endpoint = cEx >= STARCH_VISIBLE;
      text = endpoint ? L('tiefblau (Iod-Stärke): Endpunkt', 'deep blue (iodine–starch): end point') : L('farblos', 'colourless');
      break;
    }
    case 'starch-late': {
      const left = st.analyteLeft / sampleAmount(s);
      const cI2 = st.analyteLeft / 1000 / V;
      const starch = st.degree >= STARCH_LATE_FROM;
      // Grundfarbe: Iod (gelbbraun) nimmt ab
      layers[0] = { color: 'water', amount: 1 };
      layers.push({ color: 'i2', amount: Math.min(0.9, left * 1.2) });
      if (starch) layers.push({ color: 'starch', amount: Math.min(0.95, 1 - Math.exp(-cI2 / (2 * STARCH_VISIBLE))) });
      endpoint = cI2 < STARCH_VISIBLE / 2;
      text = endpoint
        ? L('farblos: Endpunkt (Blau verschwunden)', 'colourless: end point (blue gone)')
        : starch
          ? L('tiefblau (Stärke zugegeben)', 'deep blue (starch added)')
          : left > 0.4
            ? L('gelbbraun (Iod)', 'yellow-brown (iodine)')
            : L('blassgelb: gleich Stärke zugeben', 'pale yellow: add starch soon');
      break;
    }
  }
  return { layers, endpoint, text };
}

/**
 * Zeitkonstante (s), mit der sich ein Tropfen Permanganat entfärbt, solange
 * Reduktionsmittel da ist (Modellannahme, nur qualitativ). Bei Oxalsäure:
 * langsam ohne Mn²⁺ und kalt, schnell mit Mn²⁺ (Autokatalyse) und warm.
 */
export function fadeTime(s: TitrationSystem, st: FlaskState, warm: boolean): number {
  if (s.endpoint !== 'self' && s.endpoint !== 'starch') return 0.25;
  if (s.id !== 'ox-mno4') return 0.3;
  const mn = st.titrantDone; // mmol Mn²⁺
  const base = warm ? 4 : 40;
  return Math.max(0.3, base / (1 + 30 * mn));
}

/* ------------------------------------------------------------------ */
/* Kurve                                                               */
/* ------------------------------------------------------------------ */

/** Bestimmendes Redoxpaar und Nernst-Gleichung im aktuellen Bereich. */
export function curveRegion(s: TitrationSystem, v: number): 'start' | 'buffer' | 'equivalence' | 'excess' {
  const vEq = equivalenceVolume(s);
  if (v < 1e-9) return 'start';
  if (Math.abs(v - vEq) < vEq * 0.004) return 'equivalence';
  return v < vEq ? 'buffer' : 'excess';
}

/** Kennpunkte einer Kurve: Halbäquivalenz, Äquivalenz, doppeltes Äquivalenzvolumen. */
export function curveMarks(s: TitrationSystem, opts: { pH?: number; phosphoric?: boolean } = {}) {
  const setup = setupFor(s, opts)!;
  const vEq = redoxEquivalenceVolume(setup);
  const st = (v: number) => redoxTitrationState(setup, v).E;
  return {
    vEq,
    half: { v: vEq / 2, E: st(vEq / 2) },
    eq: { v: vEq, E: st(vEq), school: redoxEquivalencePotential(setup) },
    double: { v: 2 * vEq, E: st(2 * vEq) },
  };
}

/** Volumen, bei dem ein Indikator umschlägt, und Fehler in Prozent (null, wenn er nicht umschlägt). */
export function indicatorError(s: TitrationSystem, ind: RedoxIndicator, opts: { pH?: number; phosphoric?: boolean } = {}) {
  const setup = setupFor(s, opts);
  if (!setup) return null;
  const vEq = redoxEquivalenceVolume(setup);
  const v = redoxVolumeAtPotential(setup, ind.E0, 2 * vEq);
  if (v === null) return null;
  return { v, error: ((v - vEq) / vEq) * 100 };
}

/** Steigung dE/dV (V/mL) numerisch. */
export function slopeAt(s: TitrationSystem, v: number, opts: { pH?: number; phosphoric?: boolean } = {}): number {
  const setup = setupFor(s, opts);
  if (!setup) return 0;
  const h = 0.02;
  const a = redoxTitrationState(setup, Math.max(0, v - h)).E;
  const b = redoxTitrationState(setup, v + h).E;
  return (b - a) / (v + h - Math.max(0, v - h));
}

/** Nernst-Faktor bei 25 °C (V). */
export const SLOPE = nernstSlope();

/* ------------------------------------------------------------------ */
/* Teilchen                                                            */
/* ------------------------------------------------------------------ */

/** Zahl der Probenteilchen in der Lupe. */
export const LENS_ANALYTE = 30;

export interface ParticleCounts {
  analyteLeft: number;
  analyteDone: number;
  titrantExcess: number;
  titrantDone: number;
  /** übertragene Elektronen */
  electrons: number;
}

/**
 * Teilchenzahlen in der Lupe: 30 Fe²⁺ zu Beginn; die Maßlösung im gleichen
 * Maßstab (ganzzahlig gerundet, Verhältnis der Gleichung bleibt erhalten).
 */
export function particleCounts(s: TitrationSystem, v: number): ParticleCounts {
  const scale = LENS_ANALYTE / sampleAmount(s);
  const st = flaskState(s, v);
  const tDone = Math.round(st.titrantDone * scale);
  // Probe wird in ganzen Paketen des Verhältnisses umgesetzt
  const aDone = Math.min(LENS_ANALYTE, Math.round((tDone * s.ratio[0]) / s.ratio[1]));
  const tAdded = Math.round(s.titrant.c * v * scale);
  return {
    analyteLeft: LENS_ANALYTE - aDone,
    analyteDone: aDone,
    titrantExcess: Math.max(0, tAdded - tDone),
    titrantDone: tDone,
    electrons: aDone * electronsPerAnalyte(s),
  };
}

/** Elektronen je Probenteilchen (Fe²⁺: 1, Oxalsäure: 2, I₂: 2). */
export function electronsPerAnalyte(s: TitrationSystem): number {
  const z = electronsPerTitrant(s);
  return (z * s.ratio[1]) / s.ratio[0];
}

/** Elektronen je Teilchen der Maßlösung (MnO₄⁻: 5, Ce⁴⁺: 1, Cr₂O₇²⁻: 6, I₂: 2, S₂O₃²⁻: 1). */
export function electronsPerTitrant(s: TitrationSystem): number {
  switch (s.titrant.formula) {
    case 'MnO4-':
      return 5;
    case 'Ce^4+':
      return 1;
    case 'Cr2O7^2-':
      return 6;
    case 'I2':
      return 2;
    default:
      return 1;
  }
}

/** Formel des Produkts der Probe und der Maßlösung (für die Lupe). */
export function productFormulas(s: TitrationSystem): { analyte: string; titrant: string } {
  switch (s.id) {
    case 'fe-mno4':
      return { analyte: 'Fe^3+', titrant: 'Mn^2+' };
    case 'fe-ce':
      return { analyte: 'Fe^3+', titrant: 'Ce^3+' };
    case 'fe-cr':
      return { analyte: 'Fe^3+', titrant: 'Cr^3+' };
    case 'ox-mno4':
      return { analyte: 'CO2', titrant: 'Mn^2+' };
    case 'h2o2-mno4':
      return { analyte: 'O2', titrant: 'Mn^2+' };
    case 'vitc-i2':
      return { analyte: 'C6H6O6', titrant: 'I-' };
    case 'i2-s2o3':
      return { analyte: 'I-', titrant: 'S4O6^2-' };
  }
}

/* ------------------------------------------------------------------ */
/* Auswertung echter Anwendungen                                       */
/* ------------------------------------------------------------------ */

export type ApplicationId = 'eisen' | 'vitc' | 'h2o2' | 'oxal' | 'bleiche' | 'winkler';

export interface Application {
  id: ApplicationId;
  name: Localized;
  level: Level;
  system: SystemId;
  /** Probe und Vorbereitung */
  sample: Localized;
  /** Maßlösung: Formel, Name, Konzentration (mol/L) */
  titrant: { formula: string; c: number };
  /** drei abgelesene Volumina (mL); ein Ausreißer möglich */
  readings: [number, number, number];
  /** Verhältnis gesuchter Stoff : Maßlösung (über alle Gleichungen) */
  ratio: [number, number];
  /** Gleichungen (Kern-Schreibweise) */
  equations: string[];
  /** Verdünnungsfaktor: Gesamtvolumen / titriertes Volumen (Aliquot) */
  factor: number;
  factorText: Localized | null;
  /** gesuchter Stoff */
  target: { formula: string; name: Localized; M: number };
  /** Ergebnisart */
  result: 'mass' | 'mass-per-volume' | 'percent' | 'concentration' | 'titrant';
  /** Bezugsvolumen der Ergebnisangabe in mL (mg/100 mL: 100; mg/L: 1000) oder Probenvolumen (mL) */
  per?: number;
  /** Angabe zum Vergleich (Richtwert/Beispielwert) */
  expected: { value: number; unit: string; text: Localized };
  image?: string;
}

export const APPLICATIONS: readonly Application[] = [
  {
    id: 'eisen',
    name: L('Eisentablette', 'Iron tablet'),
    level: 'basic',
    system: 'fe-mno4',
    sample: L(
      'Eine Eisen(II)-Tablette wird in verdünnter Schwefelsäure gelöst und auf 100 mL aufgefüllt. Davon werden 25 mL titriert.',
      'An iron(II) tablet is dissolved in dilute sulfuric acid and made up to 100 mL. 25 mL of this are titrated.',
    ),
    titrant: { formula: 'MnO4-', c: 0.01 },
    readings: [8.97, 8.93, 9.4],
    ratio: [5, 1],
    equations: ['5 Fe^2+ + MnO4- + 8 H+ -> 5 Fe^3+ + Mn^2+ + 4 H2O'],
    factor: 4,
    factorText: L('100 mL / 25 mL = 4', '100 mL / 25 mL = 4'),
    target: { formula: 'Fe', name: L('Eisen', 'iron'), M: 55.845 },
    result: 'mass',
    expected: { value: 100, unit: 'mg', text: L('Angabe auf der Packung: 100 mg Eisen je Tablette (Beispielwert)', 'Stated on the pack: 100 mg iron per tablet (example value)') },
    image: 'tablets',
  },
  {
    id: 'vitc',
    name: L('Vitamin C im Orangensaft', 'Vitamin C in orange juice'),
    level: 'basic',
    system: 'vitc-i2',
    sample: L(
      '20 mL frisch gepresster Orangensaft werden mit etwas Stärkelösung versetzt und mit Iodlösung titriert.',
      '20 mL of freshly squeezed orange juice are mixed with a little starch solution and titrated with iodine solution.',
    ),
    titrant: { formula: 'I2', c: 0.005 },
    readings: [10.2, 10.25, 10.21],
    ratio: [1, 1],
    equations: ['C6H8O6 + I2 -> C6H6O6 + 2 I- + 2 H+'],
    factor: 1,
    factorText: null,
    target: { formula: 'C6H8O6', name: L('Ascorbinsäure', 'ascorbic acid'), M: 176.12 },
    result: 'mass-per-volume',
    per: 100,
    expected: {
      value: 45,
      unit: 'mg/100 mL',
      text: L('Orangensaft enthält etwa 30 bis 60 mg Vitamin C je 100 mL (Richtwert)', 'Orange juice contains about 30 to 60 mg vitamin C per 100 mL (guide value)'),
    },
    image: 'juice',
  },
  {
    id: 'h2o2',
    name: L('Wasserstoffperoxid-Lösung', 'Hydrogen peroxide solution'),
    level: 'adv',
    system: 'h2o2-mno4',
    sample: L(
      '10 mL einer Desinfektionslösung werden auf 100 mL verdünnt. Davon werden 10 mL mit Schwefelsäure angesäuert und titriert.',
      '10 mL of a disinfectant solution are diluted to 100 mL. 10 mL of this are acidified with sulfuric acid and titrated.',
    ),
    titrant: { formula: 'MnO4-', c: 0.02 },
    readings: [17.62, 17.66, 17.64],
    ratio: [5, 2],
    equations: ['5 H2O2 + 2 MnO4- + 6 H+ -> 5 O2 + 2 Mn^2+ + 8 H2O'],
    factor: 10,
    factorText: L('Verdünnung 1 : 10, also Faktor 10', 'Dilution 1 : 10, so factor 10'),
    target: { formula: 'H2O2', name: L('Wasserstoffperoxid', 'hydrogen peroxide'), M: 34.015 },
    result: 'percent',
    per: 10,
    expected: { value: 3, unit: '%', text: L('Angabe auf der Flasche: 3 % (Massenanteil; Dichte ≈ 1 g/mL angenommen)', 'Stated on the bottle: 3 % (mass fraction; density ≈ 1 g/mL assumed)') },
    image: 'peroxide',
  },
  {
    id: 'oxal',
    name: L('Faktor der Permanganatlösung (Urtiter)', 'Factor of the permanganate solution (primary standard)'),
    level: 'adv',
    system: 'ox-mno4',
    sample: L(
      '0,1000 g Oxalsäure-Dihydrat (H₂C₂O₄ · 2 H₂O, M = 126,07 g/mol) werden genau abgewogen, in verdünnter Schwefelsäure gelöst, auf etwa 60 °C erwärmt und titriert.',
      '0.1000 g of oxalic acid dihydrate (H₂C₂O₄ · 2 H₂O, M = 126.07 g/mol) are weighed exactly, dissolved in dilute sulfuric acid, warmed to about 60 °C and titrated.',
    ),
    titrant: { formula: 'MnO4-', c: 0.02 },
    readings: [16.08, 16.12, 16.1],
    ratio: [5, 2],
    equations: ['5 H2C2O4 + 2 MnO4- + 6 H+ -> 10 CO2 + 2 Mn^2+ + 8 H2O'],
    factor: 1,
    factorText: null,
    target: { formula: 'H2C2O4', name: L('Oxalsäure-Dihydrat', 'oxalic acid dihydrate'), M: 126.07 },
    result: 'titrant',
    per: 100,
    expected: { value: 0.02, unit: 'mol/L', text: L('Sollwert der Maßlösung: 0,02 mol/L', 'Nominal value of the standard solution: 0.02 mol/L') },
    image: 'oxalic',
  },
  {
    id: 'bleiche',
    name: L('Hypochlorit in Bleichlauge', 'Hypochlorite in bleach'),
    level: 'adv',
    system: 'i2-s2o3',
    sample: L(
      '10 mL Bleichlauge werden auf 250 mL verdünnt. 10 mL davon werden mit Kaliumiodid und Essigsäure versetzt; das freigesetzte Iod wird mit Thiosulfat titriert.',
      '10 mL of bleach are diluted to 250 mL. 10 mL of this are mixed with potassium iodide and acetic acid; the iodine released is titrated with thiosulfate.',
    ),
    titrant: { formula: 'S2O3^2-', c: 0.05 },
    readings: [11.18, 11.22, 11.2],
    ratio: [1, 2],
    equations: ['ClO- + 2 I- + 2 H+ -> Cl- + I2 + H2O', 'I2 + 2 S2O3^2- -> 2 I- + S4O6^2-'],
    factor: 25,
    factorText: L('Verdünnung 10 mL → 250 mL: Faktor 25', 'Dilution 10 mL → 250 mL: factor 25'),
    target: { formula: 'ClO-', name: L('Hypochlorit', 'hypochlorite'), M: 51.45 },
    result: 'concentration',
    per: 10,
    expected: { value: 0.7, unit: 'mol/L', text: L('Haushaltsbleiche: etwa 0,5 bis 0,8 mol/L Hypochlorit (Richtwert)', 'Household bleach: about 0.5 to 0.8 mol/L hypochlorite (guide value)') },
    image: 'bleach',
  },
  {
    id: 'winkler',
    name: L('Sauerstoff im Wasser (Winkler)', 'Oxygen in water (Winkler)'),
    level: 'adv',
    system: 'i2-s2o3',
    sample: L(
      'Sauerstoff einer Wasserprobe wird mit Mangan(II) und Lauge gebunden. Beim Ansäuern mit Iodid setzt das oxidierte Mangan Iod frei. Titriert werden 100 mL.',
      'The oxygen in a water sample is fixed with manganese(II) and alkali. On acidifying with iodide, the oxidised manganese releases iodine. 100 mL are titrated.',
    ),
    titrant: { formula: 'S2O3^2-', c: 0.01 },
    readings: [9.98, 10.02, 10.0],
    ratio: [1, 4],
    equations: ['O2 + 4 Mn(OH)2 + 2 H2O -> 4 Mn(OH)3', '2 Mn(OH)3 + 2 I- + 6 H+ -> 2 Mn^2+ + I2 + 6 H2O', 'I2 + 2 S2O3^2- -> 2 I- + S4O6^2-'],
    factor: 1,
    factorText: null,
    target: { formula: 'O2', name: L('Sauerstoff', 'oxygen'), M: 32.0 },
    result: 'mass-per-volume',
    per: 1000,
    expected: {
      value: 8,
      unit: 'mg/L',
      text: L('Sättigung bei 20 °C: etwa 9 mg/L; 8 mg/L ist für einen Bach gut (Richtwert)', 'Saturation at 20 °C: about 9 mg/L; 8 mg/L is good for a stream (guide value)'),
    },
    image: 'winkler',
  },
];

export function application(id: string): Application {
  return APPLICATIONS.find((a) => a.id === id) ?? APPLICATIONS[0]!;
}

/** Volumen der Probe, auf das sich `mass-per-volume` bezieht (titriertes Volumen in mL). */
export const TITRATED_VOLUME: Record<ApplicationId, number> = { eisen: 25, vitc: 20, h2o2: 10, oxal: 0, bleiche: 10, winkler: 100 };

/** Masse Oxalsäure-Dihydrat für den Urtiter (g). */
export const OXALIC_MASS = 0.1;

export interface Evaluation {
  /** gültige Werte (ohne Ausreißer) und Mittelwert (mL) */
  used: number[];
  outlier: number | null;
  mean: number;
  /** Stoffmengen in mmol */
  nTitrant: number;
  nTarget: number;
  nTotal: number;
  /** Ergebnis in der Einheit von `expected` */
  value: number;
  /** Abweichung zur Angabe in % */
  deviation: number;
}

/** Ausreißer: weicht mehr als 0,2 mL vom Mittel der beiden anderen ab (Modellannahme der Schulpraxis). */
export function splitReadings(r: readonly number[]): { used: number[]; outlier: number | null } {
  for (let i = 0; i < r.length; i++) {
    const others = r.filter((_, j) => j !== i);
    const m = others.reduce((a, b) => a + b, 0) / others.length;
    const spread = Math.max(...others) - Math.min(...others);
    if (Math.abs(r[i]! - m) > 0.2 && spread <= 0.1) return { used: others, outlier: r[i]! };
  }
  return { used: [...r], outlier: null };
}

/** Vollständige Auswertung einer Anwendung. */
export function evaluate(a: Application): Evaluation {
  const { used, outlier } = splitReadings(a.readings);
  const mean = used.reduce((x, y) => x + y, 0) / used.length;
  const nTitrant = a.titrant.c * mean; // mmol (mol/L · mL)
  let nTarget = (nTitrant * a.ratio[0]) / a.ratio[1];
  let value: number;
  if (a.result === 'titrant') {
    // Urtiter: n(Oxalsäure) ist bekannt, gesucht ist c(MnO₄⁻)
    const nOx = (OXALIC_MASS / a.target.M) * 1000;
    nTarget = nOx;
    const nMn = (nOx * a.ratio[1]) / a.ratio[0];
    value = nMn / mean;
    return { used, outlier, mean, nTitrant: nMn, nTarget, nTotal: nOx, value, deviation: ((value - a.expected.value) / a.expected.value) * 100 };
  }
  const nTotal = nTarget * a.factor;
  const vTit = TITRATED_VOLUME[a.id];
  switch (a.result) {
    case 'mass':
      value = nTotal * a.target.M; // mg
      break;
    case 'mass-per-volume':
      value = ((nTotal * a.target.M) / vTit) * (a.per ?? 100); // mg je Bezugsvolumen
      break;
    case 'percent': {
      // Konzentration der unverdünnten Lösung → Massenanteil bei ρ = 1 g/mL
      const c = (nTarget / vTit) * a.factor; // mol/L
      value = (c * a.target.M) / 10; // g/L → %
      break;
    }
    case 'concentration':
      value = (nTarget / vTit) * a.factor; // mol/L
      break;
  }
  return { used, outlier, mean, nTitrant, nTarget, nTotal, value, deviation: ((value - a.expected.value) / a.expected.value) * 100 };
}

/** Schritte der Rechnung. */
export const CALC_STEPS = 6;

export const CALC_STEP_TITLE: Localized[] = [
  L('Messwerte und Mittelwert', 'Readings and mean'),
  L('Reaktionsgleichung und Verhältnis', 'Equation and ratio'),
  L('Stoffmenge der Maßlösung', 'Amount of standard solution'),
  L('Stoffmenge der Probe', 'Amount in the sample'),
  L('Verdünnung berücksichtigen', 'Take dilution into account'),
  L('Ergebnis und Vergleich', 'Result and comparison'),
];

/* ------------------------------------------------------------------ */
/* Übung                                                               */
/* ------------------------------------------------------------------ */

export type MistakeKind = 'right' | 'ratio-forgotten' | 'ratio-inverted' | 'factor-forgotten' | 'unit';

export interface QuizTask {
  n: number;
  level: Level;
  text: Localized;
  /** Einheit der Antwort */
  unit: string;
  /** Antworten (gemischt) mit Fehlerart */
  options: { value: number; kind: MistakeKind }[];
  answer: number;
  /** Rechenweg */
  solution: Localized;
  digits: number;
}

interface QuizTemplate {
  level: Level;
  build: (rnd: () => number) => Omit<QuizTask, 'n' | 'options' | 'level'> & { wrong: { value: number; kind: MistakeKind }[] };
}

const round = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d;
const pick = <T>(rnd: () => number, xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)]!;
/** Zahl mit Komma für Aufgabentexte. */
const de = (x: number, d: number) => x.toFixed(d).replace('.', ',');
const en = (x: number, d: number) => x.toFixed(d);

const QUIZ_TEMPLATES: QuizTemplate[] = [
  {
    level: 'basic',
    build: (rnd) => {
      const v = round(8 + rnd() * 10, 2);
      const c = pick(rnd, [0.01, 0.02]);
      const nMn = c * v;
      const ans = 5 * nMn * 55.845;
      return {
        text: L(
          `Eine Eisen(II)-Lösung verbraucht ${de(v, 2)} mL Kaliumpermanganatlösung (c = ${de(c, 2)} mol/L). Wie viel mg Eisen enthält die Probe?`,
          `An iron(II) solution uses ${en(v, 2)} mL of potassium permanganate solution (c = ${en(c, 2)} mol/L). How many mg of iron does the sample contain?`,
        ),
        unit: 'mg',
        answer: ans,
        digits: 1,
        solution: L(
          `n(MnO₄⁻) = ${de(c, 2)} mol/L · ${de(v, 2)} mL = ${de(nMn, 4)} mmol; n(Fe²⁺) = 5 · n(MnO₄⁻) = ${de(5 * nMn, 4)} mmol; m = n · 55,85 g/mol = ${de(ans, 1)} mg`,
          `n(MnO₄⁻) = ${en(c, 2)} mol/L · ${en(v, 2)} mL = ${en(nMn, 4)} mmol; n(Fe²⁺) = 5 · n(MnO₄⁻) = ${en(5 * nMn, 4)} mmol; m = n · 55.85 g/mol = ${en(ans, 1)} mg`,
        ),
        wrong: [
          { value: nMn * 55.845, kind: 'ratio-forgotten' },
          { value: (nMn / 5) * 55.845, kind: 'ratio-inverted' },
          { value: ans / 1000, kind: 'unit' },
        ],
      };
    },
  },
  {
    level: 'basic',
    build: (rnd) => {
      const v = round(6 + rnd() * 12, 2);
      const c = 0.005;
      const vs = pick(rnd, [10, 20, 25]);
      const n = c * v;
      const mg = n * 176.12;
      const ans = (mg / vs) * 100;
      return {
        text: L(
          `${vs} mL Fruchtsaft verbrauchen ${de(v, 2)} mL Iodlösung (c = 0,005 mol/L). Wie viel mg Vitamin C (M = 176,12 g/mol) enthalten 100 mL Saft?`,
          `${vs} mL of fruit juice use ${en(v, 2)} mL of iodine solution (c = 0.005 mol/L). How many mg of vitamin C (M = 176.12 g/mol) do 100 mL of juice contain?`,
        ),
        unit: 'mg',
        answer: ans,
        digits: 1,
        solution: L(
          `n(I₂) = 0,005 mol/L · ${de(v, 2)} mL = ${de(n, 4)} mmol = n(Vitamin C) (1 : 1); m = ${de(mg, 2)} mg in ${vs} mL, also ${de(ans, 1)} mg in 100 mL`,
          `n(I₂) = 0.005 mol/L · ${en(v, 2)} mL = ${en(n, 4)} mmol = n(vitamin C) (1 : 1); m = ${en(mg, 2)} mg in ${vs} mL, so ${en(ans, 1)} mg in 100 mL`,
        ),
        wrong: [
          { value: mg, kind: 'factor-forgotten' },
          { value: ans * 2, kind: 'ratio-inverted' },
          { value: ans / 1000, kind: 'unit' },
        ],
      };
    },
  },
  {
    level: 'basic',
    build: (rnd) => {
      const v = round(8 + rnd() * 14, 2);
      const vs = pick(rnd, [10, 20, 25]);
      const c = 0.1;
      const nS = c * v;
      const ans = nS / 2 / vs;
      return {
        text: L(
          `${vs} mL einer Iodlösung verbrauchen ${de(v, 2)} mL Natriumthiosulfatlösung (c = 0,1 mol/L). Welche Konzentration an Iod hat die Lösung in mol/L? (I₂ + 2 S₂O₃²⁻ → 2 I⁻ + S₄O₆²⁻)`,
          `${vs} mL of an iodine solution use ${en(v, 2)} mL of sodium thiosulfate solution (c = 0.1 mol/L). What is the iodine concentration of the solution in mol/L? (I₂ + 2 S₂O₃²⁻ → 2 I⁻ + S₄O₆²⁻)`,
        ),
        unit: 'mol/L',
        answer: ans,
        digits: 4,
        solution: L(
          `n(S₂O₃²⁻) = 0,1 mol/L · ${de(v, 2)} mL = ${de(nS, 3)} mmol; n(I₂) = n/2 = ${de(nS / 2, 4)} mmol; c = ${de(nS / 2, 4)} mmol / ${vs} mL = ${de(ans, 4)} mol/L`,
          `n(S₂O₃²⁻) = 0.1 mol/L · ${en(v, 2)} mL = ${en(nS, 3)} mmol; n(I₂) = n/2 = ${en(nS / 2, 4)} mmol; c = ${en(nS / 2, 4)} mmol / ${vs} mL = ${en(ans, 4)} mol/L`,
        ),
        wrong: [
          { value: nS / vs, kind: 'ratio-forgotten' },
          { value: (2 * nS) / vs, kind: 'ratio-inverted' },
          { value: nS / 2, kind: 'unit' },
        ],
      };
    },
  },
  {
    level: 'adv',
    build: (rnd) => {
      const v = round(10 + rnd() * 10, 2);
      const c = 0.02;
      const nMn = c * v;
      const nH = 2.5 * nMn;
      const ans = (nH / 10) * 10; // mol/L: 10 mL aus 1:10 verdünnt
      return {
        text: L(
          `Eine Wasserstoffperoxid-Lösung wird 1 : 10 verdünnt. 10 mL davon verbrauchen ${de(v, 2)} mL Kaliumpermanganatlösung (c = 0,02 mol/L). Welche Konzentration (mol/L) hat die unverdünnte Lösung?`,
          `A hydrogen peroxide solution is diluted 1 : 10. 10 mL of it use ${en(v, 2)} mL of potassium permanganate solution (c = 0.02 mol/L). What is the concentration (mol/L) of the undiluted solution?`,
        ),
        unit: 'mol/L',
        answer: ans,
        digits: 3,
        solution: L(
          `n(MnO₄⁻) = ${de(nMn, 4)} mmol; n(H₂O₂) = 5/2 · n(MnO₄⁻) = ${de(nH, 4)} mmol in 10 mL → ${de(nH / 10, 4)} mol/L; mal 10 (Verdünnung) = ${de(ans, 3)} mol/L`,
          `n(MnO₄⁻) = ${en(nMn, 4)} mmol; n(H₂O₂) = 5/2 · n(MnO₄⁻) = ${en(nH, 4)} mmol in 10 mL → ${en(nH / 10, 4)} mol/L; times 10 (dilution) = ${en(ans, 3)} mol/L`,
        ),
        wrong: [
          { value: ans / 10, kind: 'factor-forgotten' },
          { value: ((0.4 * nMn) / 10) * 10, kind: 'ratio-inverted' },
          { value: (nMn / 10) * 10, kind: 'ratio-forgotten' },
        ],
      };
    },
  },
  {
    level: 'adv',
    build: (rnd) => {
      const v = round(8 + rnd() * 12, 2);
      const c = 0.01;
      const vs = 100;
      const nS = c * v;
      const nO = nS / 4;
      const ans = ((nO * 32) / vs) * 1000;
      return {
        text: L(
          `Bei einer Sauerstoffbestimmung nach Winkler verbrauchen 100 mL Wasser ${de(v, 2)} mL Thiosulfatlösung (c = 0,01 mol/L). Wie viel mg Sauerstoff enthält ein Liter? (O₂ : S₂O₃²⁻ = 1 : 4)`,
          `In a Winkler oxygen determination, 100 mL of water use ${en(v, 2)} mL of thiosulfate solution (c = 0.01 mol/L). How many mg of oxygen does one litre contain? (O₂ : S₂O₃²⁻ = 1 : 4)`,
        ),
        unit: 'mg/L',
        answer: ans,
        digits: 2,
        solution: L(
          `n(S₂O₃²⁻) = ${de(nS, 4)} mmol; n(O₂) = n/4 = ${de(nO, 5)} mmol; m = ${de(nO * 32, 4)} mg in 100 mL, also ${de(ans, 2)} mg/L`,
          `n(S₂O₃²⁻) = ${en(nS, 4)} mmol; n(O₂) = n/4 = ${en(nO, 5)} mmol; m = ${en(nO * 32, 4)} mg in 100 mL, so ${en(ans, 2)} mg/L`,
        ),
        wrong: [
          { value: ans * 4, kind: 'ratio-forgotten' },
          { value: ans * 16, kind: 'ratio-inverted' },
          { value: ans / 10, kind: 'factor-forgotten' },
        ],
      };
    },
  },
  {
    level: 'adv',
    build: (rnd) => {
      const v = round(14 + rnd() * 6, 2);
      const m = pick(rnd, [0.09, 0.1, 0.11]);
      const nOx = (m / 126.07) * 1000;
      const nMn = 0.4 * nOx;
      const ans = nMn / v;
      return {
        text: L(
          `${de(m, 2)} g Oxalsäure-Dihydrat (M = 126,07 g/mol) verbrauchen ${de(v, 2)} mL Kaliumpermanganatlösung. Welche Konzentration hat die Permanganatlösung (mol/L)?`,
          `${en(m, 2)} g of oxalic acid dihydrate (M = 126.07 g/mol) use ${en(v, 2)} mL of potassium permanganate solution. What is the concentration of the permanganate solution (mol/L)?`,
        ),
        unit: 'mol/L',
        answer: ans,
        digits: 5,
        solution: L(
          `n(Oxalsäure) = ${de(nOx, 4)} mmol; n(MnO₄⁻) = 2/5 · n = ${de(nMn, 4)} mmol; c = ${de(nMn, 4)} mmol / ${de(v, 2)} mL = ${de(ans, 5)} mol/L`,
          `n(oxalic acid) = ${en(nOx, 4)} mmol; n(MnO₄⁻) = 2/5 · n = ${en(nMn, 4)} mmol; c = ${en(nMn, 4)} mmol / ${en(v, 2)} mL = ${en(ans, 5)} mol/L`,
        ),
        wrong: [
          { value: nOx / v, kind: 'ratio-forgotten' },
          { value: (2.5 * nOx) / v, kind: 'ratio-inverted' },
          { value: ans * 1000, kind: 'unit' },
        ],
      };
    },
  },
];

/** Aufgabe Nummer `n` (fest für geteilte Links). Grundniveau nur aus den Grund-Vorlagen. */
export function quizTask(n: number, level: Level): QuizTask {
  const pool = QUIZ_TEMPLATES.filter((t) => level === 'adv' || t.level === 'basic');
  const k = Math.max(1, Math.floor(n));
  const rnd = seededRandom(7121 + k * 104729 + (level === 'adv' ? 17 : 0));
  const tpl = pool[(k - 1) % pool.length]!;
  const b = tpl.build(rnd);
  const options = [{ value: b.answer, kind: 'right' as MistakeKind }, ...b.wrong];
  // mischen (fest je Nummer)
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [options[i], options[j]] = [options[j]!, options[i]!];
  }
  return { n: k, level: tpl.level, text: b.text, unit: b.unit, options, answer: b.answer, solution: b.solution, digits: b.digits };
}

/** Rückmeldung zu einer Fehlerart. */
export const MISTAKE_TEXT: Record<MistakeKind, Localized> = {
  right: L('Richtig!', 'Correct!'),
  'ratio-forgotten': L('Das Stoffmengenverhältnis aus der Gleichung fehlt.', 'The amount ratio from the equation is missing.'),
  'ratio-inverted': L('Das Verhältnis ist umgedreht: Wer gibt wie viele Elektronen ab, wer nimmt sie auf?', 'The ratio is inverted: who gives off how many electrons, who takes them up?'),
  'factor-forgotten': L('Verdünnung oder Bezugsvolumen vergessen.', 'Dilution or reference volume forgotten.'),
  unit: L('Einheit prüfen: mL, L und mmol, mol.', 'Check units: mL, L and mmol, mol.'),
};
