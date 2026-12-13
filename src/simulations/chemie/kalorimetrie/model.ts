/**
 * Rechenlogik der Simulation „Reaktionsenthalpie und Kalorimetrie“.
 *
 * - Reaktionen in Lösung (Neutralisation, Lösen von Salzen, Metall + Ionen):
 *   Stoffmenge des begrenzenden Stoffs, Masse der Lösung, Wärme, ΔT ohne
 *   Wärmeverlust, Temperaturverlauf mit Wärmeverlust (Kern: `calorimeterRun`).
 * - Auswertung: abgelesenes und extrapoliertes ΔT, Q = (m·c + C_K)·ΔT, ΔrH = −Q/n.
 * - Mischversuch: Mischtemperatur und Kalorimeterkonstante.
 * - Verbrennung: Brennstoff unter einer Getränkedose (Wirkungsgrad als
 *   Modellannahme) oder im Bombenkalorimeter.
 *
 * Tabellenwerte (Standardbildungsenthalpien) kommen aus dem Kern
 * (`data/thermo.ts`, CRC); Lösungen werden wie Wasser gerechnet (1 g/mL,
 * c = 4,18 J/(g·K)). Steckbrief: `docs/chemie/steckbriefe/kalorimetrie.md`.
 */
import {
  calorimeterConstantFromMixing,
  calorimeterRun,
  calorimeterTemperature,
  extrapolatedDeltaT,
  heatReleased,
  mixingTemperature,
  formulaText,
  molarMass,
  parseEquation,
  parseFormula,
  reactionEnergetics,
  WATER_SPECIFIC_HEAT,
  type CalorimeterRunOptions,
  type Equation,
  type ExtrapolationResult,
  type TemperatureSample,
} from '../../../sim-core/chem';

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/** Spezifische Wärmekapazität der Lösungen (wie Wasser), J/(g·K). */
export const C_WATER = WATER_SPECIFIC_HEAT;
/** Raumtemperatur im Modell (°C). */
export const ROOM = 20;
/** Zeitpunkt der Zugabe (s) und Dauer einer Messung (s). */
export const T_ADD = 120;
export const DURATION = 600;
/** Abstand der Messpunkte (s). */
export const INTERVAL = 30;

/* ------------------------------------------------------------------ */
/* Gefäße                                                              */
/* ------------------------------------------------------------------ */

export type VesselKey = 'beaker' | 'foam' | 'dewar';

export interface Vessel {
  key: VesselKey;
  name: Loc;
  /** Kalorimeterkonstante in J/K (Modellannahme). */
  CK: number;
  /** Abkühlkonstante in 1/s (Modellannahme). */
  k: number;
}

/**
 * Gefäße. Kalorimeterkonstanten und Abkühlkonstanten sind geschätzte
 * Modellannahmen (Größenordnung typischer Schulaufbauten), keine Messwerte.
 * Der Styroporbecher ist so gewählt, dass der Mischversuch des Steckbriefs
 * (100 g 50 °C + 100 g 20 °C) die Mischtemperatur 34,6 °C ergibt.
 */
export const VESSELS: readonly Vessel[] = [
  { key: 'beaker', name: L('Becherglas ohne Deckel', 'Beaker without lid'), CK: 50, k: 1 / 1200 },
  { key: 'foam', name: L('Styroporbecher mit Deckel', 'Foam cup with lid'), CK: 23, k: 1 / 6000 },
  { key: 'dewar', name: L('Dewar-Gefäß', 'Dewar flask'), CK: 35, k: 1 / 30000 },
];

export function vessel(key: string): Vessel {
  return VESSELS.find((v) => v.key === key) ?? VESSELS[1]!;
}

/* ------------------------------------------------------------------ */
/* Reaktionen in Lösung                                                */
/* ------------------------------------------------------------------ */

export type ReactionKey = 'neut' | 'naoh' | 'cacl2' | 'nh4no3' | 'kno3' | 'nh4cl' | 'zncu' | 'mghcl';

/**
 * Art der Durchführung: `mix` zwei Lösungen gleichen Volumens mischen;
 * `solid` Feststoff in Wasser lösen; `excess` Metallpulver im Überschuss in
 * eine Lösung (Lösung begrenzt); `metal` abgewogenes Metall in Säure im
 * Überschuss (Metall begrenzt).
 */
export type ReactionKind = 'mix' | 'solid' | 'excess' | 'metal';

export interface Reaction {
  key: ReactionKey;
  name: Loc;
  /** Kurzname für Tabelle und Balken. */
  short: Loc;
  /** Gleichung mit Zuständen (Formelumsatz = 1 mol des begrenzenden Stoffs). */
  equation: string;
  kind: ReactionKind;
  /** Zugegebener Stoff (Feststoff oder Metall) für die Molmasse. */
  solid?: string;
  /** Lösungen bei `mix` bzw. vorgelegte Lösung bei `excess`/`metal`. */
  solutions: Loc;
  /** Zeitkonstante der Wärmefreisetzung mit Rühren (s), Modellannahme. */
  tau: number;
  /** Nur im vertieften Niveau. */
  advanced: boolean;
  /** Anwendung oder Alltagsbezug. */
  use?: Loc;
  /** Teilchen für die Lupe: was verschwindet, was entsteht. */
  particles: { from: string[]; to: string[] };
}

export const REACTIONS: readonly Reaction[] = [
  {
    key: 'neut',
    name: L('Neutralisation: Salzsäure + Natronlauge', 'Neutralisation: hydrochloric acid + sodium hydroxide solution'),
    short: L('Neutralisation', 'Neutralisation'),
    equation: 'H+(aq) + OH-(aq) -> H2O(l)',
    kind: 'mix',
    solutions: L('Salzsäure und Natronlauge', 'hydrochloric acid and sodium hydroxide solution'),
    tau: 4,
    advanced: false,
    particles: { from: ['H⁺', 'OH⁻'], to: ['H₂O'] },
  },
  {
    key: 'naoh',
    name: L('Natriumhydroxid löst sich', 'Sodium hydroxide dissolves'),
    short: L('NaOH lösen', 'NaOH dissolving'),
    equation: 'NaOH(s) -> Na+(aq) + OH-(aq)',
    kind: 'solid',
    solid: 'NaOH',
    solutions: L('Wasser', 'water'),
    tau: 25,
    advanced: false,
    particles: { from: ['NaOH'], to: ['Na⁺', 'OH⁻'] },
  },
  {
    key: 'cacl2',
    name: L('Calciumchlorid löst sich (Wärmekissen)', 'Calcium chloride dissolves (heat pack)'),
    short: L('CaCl₂ lösen', 'CaCl₂ dissolving'),
    equation: 'CaCl2(s) -> Ca^2+(aq) + 2 Cl-(aq)',
    kind: 'solid',
    solid: 'CaCl2',
    solutions: L('Wasser', 'water'),
    tau: 30,
    advanced: false,
    use: L('Wärmekissen zum Knicken und Sofortwärme in Getränkedosen', 'Instant heat packs and self-heating cans'),
    particles: { from: ['CaCl₂'], to: ['Ca²⁺', 'Cl⁻'] },
  },
  {
    key: 'nh4no3',
    name: L('Ammoniumnitrat löst sich (Kältekompresse)', 'Ammonium nitrate dissolves (cold pack)'),
    short: L('NH₄NO₃ lösen', 'NH₄NO₃ dissolving'),
    equation: 'NH4NO3(s) -> NH4+(aq) + NO3^-(aq)',
    kind: 'solid',
    solid: 'NH4NO3',
    solutions: L('Wasser', 'water'),
    tau: 30,
    advanced: false,
    use: L('Kältekompresse für Sportverletzungen', 'Instant cold pack for sports injuries'),
    particles: { from: ['NH₄NO₃'], to: ['NH₄⁺', 'NO₃⁻'] },
  },
  {
    key: 'kno3',
    name: L('Kaliumnitrat löst sich', 'Potassium nitrate dissolves'),
    short: L('KNO₃ lösen', 'KNO₃ dissolving'),
    equation: 'KNO3(s) -> K+(aq) + NO3^-(aq)',
    kind: 'solid',
    solid: 'KNO3',
    solutions: L('Wasser', 'water'),
    tau: 35,
    advanced: false,
    particles: { from: ['KNO₃'], to: ['K⁺', 'NO₃⁻'] },
  },
  {
    key: 'nh4cl',
    name: L('Ammoniumchlorid löst sich', 'Ammonium chloride dissolves'),
    short: L('NH₄Cl lösen', 'NH₄Cl dissolving'),
    equation: 'NH4Cl(s) -> NH4+(aq) + Cl-(aq)',
    kind: 'solid',
    solid: 'NH4Cl',
    solutions: L('Wasser', 'water'),
    tau: 30,
    advanced: false,
    particles: { from: ['NH₄Cl'], to: ['NH₄⁺', 'Cl⁻'] },
  },
  {
    key: 'zncu',
    name: L('Zink in Kupfersulfatlösung', 'Zinc in copper sulfate solution'),
    short: L('Zn + Cu²⁺', 'Zn + Cu²⁺'),
    equation: 'Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)',
    kind: 'excess',
    solid: 'Zn',
    solutions: L('Kupfersulfatlösung', 'copper sulfate solution'),
    tau: 60,
    advanced: true,
    particles: { from: ['Zn', 'Cu²⁺'], to: ['Zn²⁺', 'Cu'] },
  },
  {
    key: 'mghcl',
    name: L('Magnesium in Salzsäure', 'Magnesium in hydrochloric acid'),
    short: L('Mg + 2 H⁺', 'Mg + 2 H⁺'),
    equation: 'Mg(s) + 2 H+(aq) -> Mg^2+(aq) + H2(g)',
    kind: 'metal',
    solid: 'Mg',
    solutions: L('Salzsäure', 'hydrochloric acid'),
    tau: 40,
    advanced: true,
    particles: { from: ['Mg', 'H⁺'], to: ['Mg²⁺', 'H₂'] },
  },
];

export function reaction(key: string): Reaction {
  return REACTIONS.find((r) => r.key === key) ?? REACTIONS[0]!;
}

const eqCache = new Map<string, Equation>();
export function equationOf(text: string): Equation {
  let eq = eqCache.get(text);
  if (!eq) {
    eq = parseEquation(text);
    eqCache.set(text, eq);
  }
  return eq;
}

/** Tabellenwert ΔrH° in kJ/mol (Satz von Hess über Bildungsenthalpien). */
export function tableEnthalpy(r: Reaction): number {
  return reactionEnergetics(equationOf(r.equation)).dH;
}

/** Molmasse des zugegebenen Stoffs in g/mol. */
export function solidMolarMass(r: Reaction): number {
  return r.solid ? molarMass(parseFormula(r.solid)) : NaN;
}

/** Eingaben eines Versuchs in Lösung. */
export interface SolutionInput {
  /** Volumen je Lösung (mix) bzw. der vorgelegten Lösung (excess, metal) in mL. */
  V: number;
  /** Konzentration in mol/L (mix: beide Lösungen gleich; excess: Cu²⁺; metal: Säure). */
  c: number;
  /** Masse des Feststoffs bzw. Metalls in g. */
  ms: number;
  /** Masse des Wassers (solid) in g. */
  mw: number;
}

export interface Batch {
  /** Stoffmenge des begrenzenden Stoffs (= Formelumsätze) in mol. */
  n: number;
  /** Masse der Lösung im Kalorimeter nach der Zugabe in g. */
  mass: number;
  /** Was begrenzt (Text). */
  limiting: Loc;
  /** Stoffmenge des Überschussstoffs (mol), sonst null. */
  excess: number | null;
}

/** Stoffmengen und Masse der Lösung für eine Reaktion. */
export function batch(r: Reaction, x: SolutionInput): Batch {
  switch (r.kind) {
    case 'mix': {
      const n = (x.c * x.V) / 1000;
      return { n, mass: 2 * x.V, limiting: L('beide gleich (äquivalent)', 'both equal (equivalent)'), excess: null };
    }
    case 'solid': {
      const n = x.ms / solidMolarMass(r);
      return { n, mass: x.mw + x.ms, limiting: L(`${formulaText(r.solid ?? '')} (gelöst)`, `${formulaText(r.solid ?? '')} (dissolved)`), excess: null };
    }
    case 'excess': {
      const n = (x.c * x.V) / 1000;
      const nZn = x.ms / solidMolarMass(r);
      if (nZn < n) return { n: nZn, mass: x.V, limiting: L('Zink', 'zinc'), excess: n - nZn };
      return { n, mass: x.V, limiting: L('Kupfer-Ionen (Zink im Überschuss)', 'copper ions (zinc in excess)'), excess: nZn - n };
    }
    case 'metal': {
      const nMg = x.ms / solidMolarMass(r);
      const nAcid = (x.c * x.V) / 1000;
      if (nAcid / 2 < nMg) return { n: nAcid / 2, mass: x.V, limiting: L('Säure', 'acid'), excess: nMg - nAcid / 2 };
      return { n: nMg, mass: x.V, limiting: L('Magnesium (Säure im Überschuss)', 'magnesium (acid in excess)'), excess: nAcid - 2 * nMg };
    }
  }
}

/** Wärme an das Kalorimeter in kJ: Q = −ΔrH·n (positiv bei exothermen Vorgängen). */
export function heatToCalorimeter(r: Reaction, n: number): number {
  return -tableEnthalpy(r) * n;
}

/** ΔT ohne Wärmeverlust: Q/(m·c + C_K), mit oder ohne Kalorimeter. */
export function idealDeltaT(heatKJ: number, mass: number, CK: number): number {
  return (heatKJ * 1000) / (mass * C_WATER + CK);
}

/** Einstellungen eines Versuchs in Lösung. */
export interface RunSetup {
  reaction: Reaction;
  input: SolutionInput;
  vessel: Vessel;
  /** Anfangstemperatur der Lösungen (°C). */
  T0: number;
  /** Rühren (sonst langsamere Wärmeabgabe, Modellannahme Faktor UNSTIRRED). */
  stir: boolean;
}

/** Ohne Rühren läuft die Wärmeabgabe um diesen Faktor langsamer (Modellannahme). */
export const UNSTIRRED = 2.5;

/** Parameter für den Kern-Baustein `calorimeterRun`. */
export function runOptions(s: RunSetup): CalorimeterRunOptions {
  const b = batch(s.reaction, s.input);
  const Q = heatToCalorimeter(s.reaction, b.n);
  return {
    T0: s.T0,
    ambient: ROOM,
    adiabaticDeltaT: idealDeltaT(Q, b.mass, s.vessel.CK),
    k: s.vessel.k,
    tAdd: T_ADD,
    tau: s.reaction.tau * (s.stir ? 1 : UNSTIRRED),
  };
}

/** Kleine, reproduzierbare Abweichung −1 … 1 (für Messwerte). */
export function noise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return 2 * (x - Math.floor(x)) - 1;
}

/** Auf `step` runden (z. B. Thermometer mit 0,1 °C Teilung). */
export function roundTo(v: number, step: number): number {
  return Math.round(v / step) * step;
}

/** Thermometer-Anzeige: gerundet auf 0,1 °C, mit kleiner Ablesestreuung bei `err`. */
export function thermometerReading(T: number, seed: number, err: boolean): number {
  return roundTo(T + (err ? 0.04 * noise(seed) : 0), 0.1);
}

/** Messreihe (alle 30 s) bis zur Zeit `until` (s), als Thermometer-Ablesungen. */
export function measuredRun(s: RunSetup, until: number, err: boolean, seed = 1): TemperatureSample[] {
  return calorimeterRun(runOptions(s), Math.min(until, DURATION), INTERVAL).map((p, i) => ({ t: p.t, T: thermometerReading(p.T, seed * 101 + i, err) }));
}

/** Temperatur im Kalorimeter zur Zeit t (ohne Rundung). */
export function temperatureAt(s: RunSetup, t: number): number {
  return calorimeterTemperature(runOptions(s), t);
}

/** Anteil umgesetzt zur Zeit t (0 … 1). */
export function progressAt(s: RunSetup, t: number): number {
  return heatReleased(runOptions(s), t);
}

export interface Evaluation {
  /** Verwendetes ΔT (abgelesen oder extrapoliert) in K. */
  dT: number;
  /** Wärme in kJ (Q = (m·c + C_K)·ΔT). */
  Q: number;
  /** Gemessene molare Reaktionsenthalpie in kJ/mol. */
  dH: number;
  /** Tabellenwert in kJ/mol. */
  ref: number;
  /** Relative Abweichung vom Tabellenwert (−0,05 = 5 % zu klein im Betrag). */
  deviation: number;
}

/** ΔrH aus ΔT: Q = (m·c + C_K)·ΔT, ΔrH = −Q/n. */
export function evaluate(r: Reaction, b: Batch, dT: number, CK: number): Evaluation {
  const Q = ((b.mass * C_WATER + CK) * dT) / 1000;
  const dH = -Q / b.n;
  const ref = tableEnthalpy(r);
  return { dT, Q, dH, ref, deviation: dH / ref - 1 };
}

/** Beginn der Nachperiode für die Ausgleichsgerade (s): nach fünf Zeitkonstanten, mindestens 60 s nach der Zugabe. */
export function defaultPostStart(s: RunSetup): number {
  const tau = runOptions(s).tau;
  return Math.min(DURATION - 4 * INTERVAL, roundTo(Math.max(T_ADD + 60, T_ADD + 5 * tau), INTERVAL));
}

/** Extrapolation auf den Zugabezeitpunkt (Kern-Baustein). */
export function extrapolate(samples: readonly TemperatureSample[], postStart: number): ExtrapolationResult | null {
  return extrapolatedDeltaT(samples, T_ADD, postStart);
}

/* ------------------------------------------------------------------ */
/* Mischversuch (Kalorimeterkonstante)                                 */
/* ------------------------------------------------------------------ */

export interface MixingInput {
  /** Warmes Wasser: Masse (g) und Temperatur (°C). */
  m1: number;
  T1: number;
  /** Kaltes Wasser im Kalorimeter: Masse (g) und Temperatur (°C). */
  m2: number;
  T2: number;
}

/** Zeit vom Mischen bis zum Ablesen der Mischtemperatur (s). */
export const READ_DELAY = 10;

export interface MixingResult {
  /** Mischtemperatur ohne Kalorimeter (°C). */
  ideal: number;
  /** „Gemessene“ Mischtemperatur (°C, auf 0,1 gerundet). */
  measured: number;
  /** Daraus berechnete Kalorimeterkonstante (J/K). */
  CK: number;
  /** Vom warmen Wasser abgegebene Wärme (J). */
  released: number;
  /** Vom kalten Wasser aufgenommene Wärme (J). */
  absorbed: number;
}

/**
 * Mischversuch im Gefäß: Das Kalorimeter nimmt Wärme auf (wahre C_K des
 * Gefäßes), bis zum Ablesen (READ_DELAY) geht Wärme an die Umgebung verloren.
 */
export function mixingExperiment(x: MixingInput, v: Vessel): MixingResult {
  const ideal = mixingTemperature(x.m1, x.T1, x.m2, x.T2, C_WATER);
  const withCK = mixingTemperature(x.m1, x.T1, x.m2, x.T2, C_WATER, v.CK);
  const loss = (withCK - ROOM) * (1 - Math.exp(-v.k * READ_DELAY));
  const measured = roundTo(withCK - loss, 0.1);
  return {
    ideal,
    measured,
    CK: calorimeterConstantFromMixing(x.m1, x.T1, x.m2, x.T2, measured, C_WATER),
    released: x.m1 * C_WATER * (x.T1 - measured),
    absorbed: x.m2 * C_WATER * (measured - x.T2),
  };
}

/* ------------------------------------------------------------------ */
/* Verbrennung                                                         */
/* ------------------------------------------------------------------ */

export type FuelKey = 'methanol' | 'ethanol' | 'propane' | 'glucose' | 'graphite';

export interface Fuel {
  key: FuelKey;
  name: Loc;
  formula: string;
  /** Verbrennungsgleichung mit Zuständen. */
  equation: string;
  /** Formelumsätze der Gleichung je mol Brennstoff (Gleichung mit 2 CH₃OH → 2). */
  perMol: number;
  /** Brenner unter der Dose: Spiritusbrenner, Gaskartusche oder keiner (nur Bombe). */
  burner: 'spirit' | 'gas' | 'none';
  advanced: boolean;
  use: Loc;
}

export const FUELS: readonly Fuel[] = [
  { key: 'methanol', name: L('Methanol', 'Methanol'), formula: 'CH3OH', equation: '2 CH3OH(l) + 3 O2(g) -> 2 CO2(g) + 4 H2O(l)', perMol: 2, burner: 'spirit', advanced: false, use: L('Brennstoffzellen, Kraftstoffzusatz (giftig)', 'fuel cells, fuel additive (toxic)') },
  { key: 'ethanol', name: L('Ethanol', 'Ethanol'), formula: 'C2H5OH', equation: 'C2H5OH(l) + 3 O2(g) -> 2 CO2(g) + 3 H2O(l)', perMol: 1, burner: 'spirit', advanced: false, use: L('Brennspiritus, Biokraftstoff', 'methylated spirit, biofuel') },
  { key: 'propane', name: L('Propan', 'Propane'), formula: 'C3H8', equation: 'C3H8(g) + 5 O2(g) -> 3 CO2(g) + 4 H2O(l)', perMol: 1, burner: 'gas', advanced: false, use: L('Campingkocher, Flüssiggas', 'camping stoves, liquefied gas') },
  { key: 'glucose', name: L('Glucose', 'Glucose'), formula: 'C6H12O6', equation: 'C6H12O6(s) + 6 O2(g) -> 6 CO2(g) + 6 H2O(l)', perMol: 1, burner: 'none', advanced: true, use: L('Nährstoff (Brennwert auf Lebensmitteln)', 'nutrient (energy value on food labels)') },
  { key: 'graphite', name: L('Kohlenstoff (Graphit)', 'Carbon (graphite)'), formula: 'C', equation: 'C(s) + O2(g) -> CO2(g)', perMol: 1, burner: 'none', advanced: true, use: L('Holzkohle, Koks', 'charcoal, coke') },
];

export function fuel(key: string): Fuel {
  return FUELS.find((f) => f.key === key) ?? FUELS[1]!;
}

/** Verbrennungsenthalpie ΔcH° je mol Brennstoff (kJ/mol). */
export function combustionEnthalpy(f: Fuel): number {
  return reactionEnergetics(equationOf(f.equation)).dH / f.perMol;
}

/** Molmasse des Brennstoffs (g/mol). */
export function fuelMolarMass(f: Fuel): number {
  return molarMass(parseFormula(f.formula));
}

/** Brennwert (Betrag von ΔcH je Gramm) in kJ/g. */
export function heatingValue(f: Fuel): number {
  return -combustionEnthalpy(f) / fuelMolarMass(f);
}

/** Wirkungsgrad unter der Dose (Richtwert, Modellannahme): ohne bzw. mit Windschutz. */
export const CAN_EFFICIENCY = { open: 0.42, shield: 0.6 } as const;
/** Wärmekapazität des Bombenkalorimeters (kJ/K), Modellannahme. */
export const BOMB_C = 10.0;
/** Masse des Brenners vor dem Versuch (g). */
export const BURNER_START = 152.4;

export type BurnSetup = 'can' | 'bomb';

export interface BurnInput {
  fuel: Fuel;
  /** Verbrannte Masse in g. */
  mb: number;
  /** Wasser in der Dose (g). */
  mw: number;
  setup: BurnSetup;
  shield: boolean;
}

export interface BurnResult {
  /** Stoffmenge Brennstoff (mol). */
  n: number;
  /** Bei der Verbrennung frei werdende Wärme laut Tabelle (kJ). */
  released: number;
  /** Davon im Wasser bzw. in der Bombe (kJ). */
  absorbed: number;
  /** Wirkungsgrad (Modell). */
  efficiency: number;
  /** Temperaturänderung (K). */
  dT: number;
  /** Abgelesenes ΔT (auf 0,1 K) und daraus gerechnete Werte. */
  dTread: number;
  Qmeasured: number;
  /** Gemessene Verbrennungsenthalpie (kJ/mol). */
  dHmeasured: number;
  /** Gemessener Brennwert (kJ/g). */
  valueMeasured: number;
  /** Gemessener Wirkungsgrad: Q / (|ΔcH°|·n). */
  etaMeasured: number;
}

/**
 * Verbrennung unter der Dose (Wärme an das Wasser, Wärmekapazität der Dose
 * vernachlässigt) oder in der Bombe (ganze Wärme an das Kalorimeter mit
 * Wärmekapazität `BOMB_C`).
 */
export function burn(x: BurnInput): BurnResult {
  const n = x.mb / fuelMolarMass(x.fuel);
  const released = -combustionEnthalpy(x.fuel) * n;
  const bomb = x.setup === 'bomb';
  const efficiency = bomb ? 1 : x.shield ? CAN_EFFICIENCY.shield : CAN_EFFICIENCY.open;
  const absorbed = released * efficiency;
  const dT = bomb ? absorbed / BOMB_C : (absorbed * 1000) / (x.mw * C_WATER);
  const dTread = roundTo(dT, bomb ? 0.001 : 0.1);
  const Qmeasured = bomb ? dTread * BOMB_C : (x.mw * C_WATER * dTread) / 1000;
  return {
    n,
    released,
    absorbed,
    efficiency,
    dT,
    dTread,
    Qmeasured,
    dHmeasured: -Qmeasured / n,
    valueMeasured: Qmeasured / x.mb,
    etaMeasured: Qmeasured / released,
  };
}

/* ------------------------------------------------------------------ */
/* Energie: alle Vorgänge im Vergleich                                 */
/* ------------------------------------------------------------------ */

export interface EnergyEntry {
  key: string;
  name: Loc;
  /** ΔrH° je mol Formelumsatz (kJ/mol). */
  perMol: number;
  /** Je Gramm des zugegebenen Stoffs bzw. Brennstoffs (kJ/g); null, wenn kein einzelner Stoff (Neutralisation). */
  perGram: number | null;
  equation: string;
  /** Gleichung mit 2 Formelumsätzen (Methanol) teilen. */
  divide: number;
  use?: Loc;
  fuel: boolean;
}

/** Alle Vorgänge der Simulation mit ΔrH je mol und je g. */
export function energyEntries(advanced: boolean): EnergyEntry[] {
  const out: EnergyEntry[] = [];
  for (const r of REACTIONS) {
    if (r.advanced && !advanced) continue;
    const dH = tableEnthalpy(r);
    out.push({ key: r.key, name: r.short, perMol: dH, perGram: r.solid ? dH / solidMolarMass(r) : null, equation: r.equation, divide: 1, use: r.use, fuel: false });
  }
  for (const f of FUELS) {
    if (f.advanced && !advanced) continue;
    const dH = combustionEnthalpy(f);
    out.push({ key: f.key, name: f.name, perMol: dH, perGram: dH / fuelMolarMass(f), equation: f.equation, divide: f.perMol, use: f.use, fuel: true });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Messtabelle                                                         */
/* ------------------------------------------------------------------ */

export interface TableRow {
  reaction: ReactionKey;
  n: number;
  mass: number;
  dT: number;
  Q: number;
  dH: number;
}

/** Zeile für die Messtabelle aus einer Messung. */
export function tableRow(r: Reaction, b: Batch, ev: Evaluation): TableRow {
  return { reaction: r.key, n: b.n, mass: b.mass, dT: ev.dT, Q: ev.Q, dH: ev.dH };
}

/** Mittelwert der ΔrH-Werte gleicher Reaktion (null bei weniger als zwei). */
export function meanEnthalpy(rows: readonly TableRow[], key: ReactionKey): number | null {
  const sel = rows.filter((r) => r.reaction === key);
  if (sel.length < 2) return null;
  return sel.reduce((s, r) => s + r.dH, 0) / sel.length;
}
