/**
 * Rechenlogik der Elektrolyse: Abscheidungspotenziale (Nernst + Überspannung),
 * Wettbewerb der Elektrodenreaktionen, Zersetzungsspannung, Strom-Spannungs-
 * Kurve, Stoffmengen aus der Ladung, Wasserelektrolyse im Hofmann-Apparat und
 * Kupferraffination.
 *
 * Vorzeichen: Alle Potenziale sind Reduktionspotenziale gegen die
 * Standard-Wasserstoff-Halbzelle. Die Kathode braucht ein Potenzial unter dem
 * Abscheidungspotenzial (E − η), die Anode eines darüber (E + η).
 * Modellannahmen (im Lernmaterial genannt): Konzentrationen statt Aktivitäten,
 * Salzlösungen neutral (pH 7), örtliche pH-Änderungen an den Elektroden und
 * Überspannungen der Metallabscheidung und der Halogenide Br⁻/I⁻ vernachlässigt.
 */
import {
  FARADAY,
  HALF_CELLS,
  molarVolume,
  nernstSlope,
  overpotential,
  overpotentialData,
  TAFEL_SLOPE,
  T_STANDARD,
  type AqueousTint,
  type ElectrodeMaterial,
  type EvolvedGas,
  type HalfCell,
} from '../../../sim-core/chem';
import type { Loc } from './util';

const cellOf = (id: string): HalfCell => {
  const c = HALF_CELLS.find((h) => h.id === id);
  if (!c) throw new Error(`Halbzelle ${id} fehlt`);
  return c;
};

/* ------------------------------------------------------------------ */
/* Elektrolyte                                                         */
/* ------------------------------------------------------------------ */

export type ElectrolyteKey = 'cucl2' | 'zni2' | 'znbr2' | 'hcl' | 'nacl' | 'cuso4' | 'na2so4' | 'h2so4' | 'naoh' | 'water';

export type MetalKey = 'cu' | 'zn' | 'na';
export type HalideKey = 'cl' | 'br' | 'i';

export interface Electrolyte {
  key: ElectrolyteKey;
  /** Formel als Text, z. B. „CuCl₂“. */
  formula: string;
  name: Loc;
  /** Kation: Metallion (Abscheidung möglich) oder H⁺ (Säure). */
  cation: { text: string; perFormula: number; metal: MetalKey | null };
  /** Anion: Halogenid (Oxidation möglich), sonst nicht oxidierbar (SO₄²⁻, OH⁻). */
  anion: { text: string; perFormula: number; halide: HalideKey | null };
  /** Farbe der Lösung (Cu²⁺ blau). */
  tint: AqueousTint;
  /** Nur vertieft angeboten. */
  advanced: boolean;
  /** Voreinstellung der Konzentration in mol/L. */
  c: number;
}

export const ELECTROLYTES: readonly Electrolyte[] = [
  { key: 'cucl2', formula: 'CuCl₂', name: { de: 'Kupfer(II)-chlorid-Lösung', en: 'Copper(II) chloride solution' }, cation: { text: 'Cu²⁺', perFormula: 1, metal: 'cu' }, anion: { text: 'Cl⁻', perFormula: 2, halide: 'cl' }, tint: 'blue', advanced: false, c: 1 },
  { key: 'zni2', formula: 'ZnI₂', name: { de: 'Zinkiodid-Lösung', en: 'Zinc iodide solution' }, cation: { text: 'Zn²⁺', perFormula: 1, metal: 'zn' }, anion: { text: 'I⁻', perFormula: 2, halide: 'i' }, tint: 'none', advanced: false, c: 0.5 },
  { key: 'znbr2', formula: 'ZnBr₂', name: { de: 'Zinkbromid-Lösung', en: 'Zinc bromide solution' }, cation: { text: 'Zn²⁺', perFormula: 1, metal: 'zn' }, anion: { text: 'Br⁻', perFormula: 2, halide: 'br' }, tint: 'none', advanced: false, c: 0.5 },
  { key: 'hcl', formula: 'HCl', name: { de: 'Salzsäure', en: 'Hydrochloric acid' }, cation: { text: 'H⁺', perFormula: 1, metal: null }, anion: { text: 'Cl⁻', perFormula: 1, halide: 'cl' }, tint: 'none', advanced: false, c: 1 },
  { key: 'nacl', formula: 'NaCl', name: { de: 'Natriumchlorid-Lösung', en: 'Sodium chloride solution' }, cation: { text: 'Na⁺', perFormula: 1, metal: 'na' }, anion: { text: 'Cl⁻', perFormula: 1, halide: 'cl' }, tint: 'none', advanced: false, c: 5 },
  { key: 'cuso4', formula: 'CuSO₄', name: { de: 'Kupfer(II)-sulfat-Lösung', en: 'Copper(II) sulfate solution' }, cation: { text: 'Cu²⁺', perFormula: 1, metal: 'cu' }, anion: { text: 'SO₄²⁻', perFormula: 1, halide: null }, tint: 'blue', advanced: false, c: 1 },
  { key: 'na2so4', formula: 'Na₂SO₄', name: { de: 'Natriumsulfat-Lösung', en: 'Sodium sulfate solution' }, cation: { text: 'Na⁺', perFormula: 2, metal: 'na' }, anion: { text: 'SO₄²⁻', perFormula: 1, halide: null }, tint: 'none', advanced: false, c: 0.5 },
  { key: 'h2so4', formula: 'H₂SO₄', name: { de: 'verdünnte Schwefelsäure', en: 'Dilute sulfuric acid' }, cation: { text: 'H⁺', perFormula: 2, metal: null }, anion: { text: 'SO₄²⁻', perFormula: 1, halide: null }, tint: 'none', advanced: true, c: 0.5 },
  { key: 'naoh', formula: 'NaOH', name: { de: 'Natronlauge', en: 'Sodium hydroxide solution' }, cation: { text: 'Na⁺', perFormula: 1, metal: 'na' }, anion: { text: 'OH⁻', perFormula: 1, halide: null }, tint: 'none', advanced: true, c: 1 },
  { key: 'water', formula: 'H₂O', name: { de: 'reines Wasser', en: 'Pure water' }, cation: { text: 'H⁺', perFormula: 0, metal: null }, anion: { text: 'OH⁻', perFormula: 0, halide: null }, tint: 'none', advanced: false, c: 0 },
];

export function electrolyte(key: string): Electrolyte {
  return ELECTROLYTES.find((e) => e.key === key) ?? ELECTROLYTES[0]!;
}

/**
 * pH-Wert im Modell: Säuren und Laugen vollständig dissoziiert, Salzlösungen
 * neutral (Annahme; CuCl₂- und ZnI₂-Lösungen sind in Wirklichkeit schwach sauer).
 */
export function electrolytePh(e: Electrolyte, c: number): number {
  if (e.key === 'water' || !(c > 0)) return 7;
  if (e.key === 'hcl' || e.key === 'h2so4') return Math.max(-1, -Math.log10(c * e.cation.perFormula));
  if (e.key === 'naoh') return Math.min(15, 14 + Math.log10(c));
  return 7;
}

/**
 * Leitfähigkeit grob: Faktor für den Widerstand des Elektrolyten (1 bei
 * 1 mol/L Ionen); reines Wasser leitet praktisch nicht.
 */
export function resistanceFactor(e: Electrolyte, c: number): number {
  if (e.key === 'water' || !(c > 0)) return 2e5;
  const ions = c * (e.cation.perFormula + e.anion.perFormula);
  return 1 / Math.min(4, Math.max(0.02, ions / 2));
}

/* ------------------------------------------------------------------ */
/* Elektrodenreaktionen                                                */
/* ------------------------------------------------------------------ */

export type ReactionKey = 'metal' | 'h2' | 'halogen' | 'o2' | 'dissolve';

export interface ElectrodeReaction {
  key: ReactionKey;
  /** Elektrode: 'cathode' (Reduktion) oder 'anode' (Oxidation). */
  side: 'cathode' | 'anode';
  /** Teilgleichung in Laufrichtung als Text. */
  equation: string;
  /** Kurzname des Produkts, z. B. „Cu“, „H₂“, „Cl₂“. */
  product: string;
  /** Gleichgewichtspotenzial (Nernst) in V. */
  Erev: number;
  /** Betrag der Überspannung in V (0, wenn vernachlässigt; null = unbekannt). */
  eta: number | null;
  /** Abscheidungspotenzial in V (Kathode: Erev − η, Anode: Erev + η). */
  Edep: number;
  /** Elektronen je Formeleinheit Produkt. */
  z: number;
  /** Gas (für Bläschen und Volumen). */
  gas: EvolvedGas | 'Br2' | 'I2' | null;
  /** Halbzelle aus der Kern-Tabelle (für den Wert E°). */
  E0: number;
}

export interface ElectrodeSetup {
  electrolyte: Electrolyte;
  /** Konzentration des Salzes bzw. der Säure in mol/L. */
  c: number;
  cathode: ElectrodeMaterial;
  /** Anode: inerter Werkstoff oder Kupfer (löst sich). */
  anode: ElectrodeMaterial;
  /** Stromdichte in mA/cm². */
  j: number;
  /** Überspannung berücksichtigen. */
  withEta: boolean;
  T?: number;
}

const METAL_CELLS: Record<MetalKey, { cell: HalfCell; symbol: string; ion: string }> = {
  cu: { cell: cellOf('cu'), symbol: 'Cu', ion: 'Cu²⁺' },
  zn: { cell: cellOf('zn'), symbol: 'Zn', ion: 'Zn²⁺' },
  na: { cell: cellOf('na'), symbol: 'Na', ion: 'Na⁺' },
};

const HALOGEN_CELLS: Record<HalideKey, { cell: HalfCell; x2: string; ion: string; gas: 'Cl2' | 'Br2' | 'I2' }> = {
  cl: { cell: cellOf('cl2'), x2: 'Cl₂', ion: 'Cl⁻', gas: 'Cl2' },
  br: { cell: cellOf('br2'), x2: 'Br₂', ion: 'Br⁻', gas: 'Br2' },
  i: { cell: cellOf('i2'), x2: 'I₂', ion: 'I⁻', gas: 'I2' },
};

const E0_O2 = cellOf('o2').E0;

/** Überspannung einer Gasabscheidung am Werkstoff, null wenn kein Tabellenwert. */
export function gasOverpotential(material: ElectrodeMaterial, gas: EvolvedGas, j: number): number | null {
  return overpotential(overpotentialData(material)[gas], TAFEL_SLOPE[gas], j);
}

/** Metall, das sich aus der Anode lösen kann (Opfer- bzw. Raffinationsanode). */
export const SOLUBLE_ANODES: Partial<Record<ElectrodeMaterial, MetalKey>> = { cu: 'cu' };

/** Alle möglichen Reaktionen an der Kathode. */
export function cathodeReactions(s: ElectrodeSetup): ElectrodeReaction[] {
  const T = s.T ?? T_STANDARD;
  const k = nernstSlope(T);
  const pH = electrolytePh(s.electrolyte, s.c);
  const out: ElectrodeReaction[] = [];
  const metal = s.electrolyte.cation.metal;
  if (metal && s.c > 0) {
    const m = METAL_CELLS[metal];
    const cIon = s.c * s.electrolyte.cation.perFormula;
    const z = m.cell.z;
    const Erev = m.cell.E0 + (k / z) * Math.log10(cIon);
    out.push({ key: 'metal', side: 'cathode', equation: `${m.ion} + ${z === 1 ? '' : `${z} `}e⁻ → ${m.symbol}`, product: m.symbol, Erev, eta: 0, Edep: Erev, z, gas: null, E0: m.cell.E0 });
  }
  const etaH = s.withEta ? gasOverpotential(s.cathode, 'H2', s.j) : 0;
  const ErevH = -k * pH;
  const acidic = pH < 7;
  out.push({
    key: 'h2',
    side: 'cathode',
    equation: acidic ? '2 H⁺ + 2 e⁻ → H₂' : '2 H₂O + 2 e⁻ → H₂ + 2 OH⁻',
    product: 'H₂',
    Erev: ErevH,
    eta: etaH,
    Edep: ErevH - (etaH ?? 0),
    z: 2,
    gas: 'H2',
    E0: 0,
  });
  return out;
}

/** Alle möglichen Reaktionen an der Anode. */
export function anodeReactions(s: ElectrodeSetup, cMetalInSolution?: number): ElectrodeReaction[] {
  const T = s.T ?? T_STANDARD;
  const k = nernstSlope(T);
  const pH = electrolytePh(s.electrolyte, s.c);
  const out: ElectrodeReaction[] = [];
  const hal = s.electrolyte.anion.halide;
  if (hal && s.c > 0) {
    const h = HALOGEN_CELLS[hal];
    const cIon = s.c * s.electrolyte.anion.perFormula;
    const Erev = h.cell.E0 - k * Math.log10(cIon);
    const eta = hal === 'cl' ? (s.withEta ? gasOverpotential(s.anode, 'Cl2', s.j) : 0) : 0;
    out.push({ key: 'halogen', side: 'anode', equation: `2 ${h.ion} → ${h.x2} + 2 e⁻`, product: h.x2, Erev, eta, Edep: Erev + (eta ?? 0), z: 2, gas: h.gas, E0: h.cell.E0 });
  }
  const etaO = s.withEta ? gasOverpotential(s.anode, 'O2', s.j) : 0;
  const ErevO = E0_O2 - k * pH;
  out.push({
    key: 'o2',
    side: 'anode',
    equation: pH <= 7 ? '2 H₂O → O₂ + 4 H⁺ + 4 e⁻' : '4 OH⁻ → O₂ + 2 H₂O + 4 e⁻',
    product: 'O₂',
    Erev: ErevO,
    eta: etaO,
    Edep: ErevO + (etaO ?? 0),
    z: 4,
    gas: 'O2',
    E0: E0_O2,
  });
  const sol = SOLUBLE_ANODES[s.anode];
  if (sol) {
    const m = METAL_CELLS[sol];
    const own = s.electrolyte.cation.metal === sol ? s.c * s.electrolyte.cation.perFormula : 0;
    const cIon = Math.max(1e-6, cMetalInSolution ?? own);
    const Erev = m.cell.E0 + (k / m.cell.z) * Math.log10(cIon);
    out.push({ key: 'dissolve', side: 'anode', equation: `${m.symbol} → ${m.ion} + 2 e⁻`, product: m.ion, Erev, eta: 0, Edep: Erev, z: m.cell.z, gas: null, E0: m.cell.E0 });
  }
  return out;
}

/** Liegen zwei Abscheidungspotenziale näher als dies (V), entstehen beide Produkte. */
export const MIX_WINDOW = 0.1;

export interface ElectrolysisResult {
  cathode: ElectrodeReaction[];
  anode: ElectrodeReaction[];
  /** Ablaufende Reaktionen (Kathode: höchstes, Anode: tiefstes Abscheidungspotenzial). */
  atCathode: ElectrodeReaction;
  atAnode: ElectrodeReaction;
  /** Zweite Reaktion, die knapp dahinter liegt und mit abläuft (sonst null). */
  alsoCathode: ElectrodeReaction | null;
  alsoAnode: ElectrodeReaction | null;
  /** Zersetzungsspannung bei der Stromdichte j: E_dep(Anode) − E_dep(Kathode). */
  Uz: number;
  /** Ohne Überspannung (Gegenspannung der entstehenden galvanischen Zelle). */
  Urev: number;
  /** Summe der Überspannungen. */
  etaSum: number;
}

/** Welche Reaktionen laufen ab, und welche Spannung ist mindestens nötig? */
export function electrolysis(s: ElectrodeSetup, cMetalInSolution?: number): ElectrolysisResult {
  const cathode = cathodeReactions(s);
  const anode = anodeReactions(s, cMetalInSolution);
  const cSorted = [...cathode].sort((a, b) => b.Edep - a.Edep);
  const aSorted = [...anode].sort((a, b) => a.Edep - b.Edep);
  const atCathode = cSorted[0]!;
  const atAnode = aSorted[0]!;
  const near = (list: ElectrodeReaction[], best: ElectrodeReaction) => {
    const second = list[1];
    // Metallauflösung und Metallabscheidung sind eindeutig; nur Gase konkurrieren
    if (!second || best.key === 'dissolve' || second.key === 'dissolve') return null;
    return Math.abs(second.Edep - best.Edep) < MIX_WINDOW ? second : null;
  };
  const Uz = atAnode.Edep - atCathode.Edep;
  const Urev = atAnode.Erev - atCathode.Erev;
  return { cathode, anode, atCathode, atAnode, alsoCathode: near(cSorted, atCathode), alsoAnode: near(aSorted, atAnode), Uz, Urev, etaSum: Uz - Urev };
}

/** Reaktion mit diesem Schlüssel aus einer Liste (für feste Produkte bei anderer Stromdichte). */
export function pick(list: readonly ElectrodeReaction[], key: ReactionKey): ElectrodeReaction {
  return list.find((r) => r.key === key) ?? list[0]!;
}

/* ------------------------------------------------------------------ */
/* Strom-Spannungs-Kurve                                               */
/* ------------------------------------------------------------------ */

export interface CellSetup extends Omit<ElectrodeSetup, 'j'> {
  /** Eintauchfläche je Elektrode in cm². */
  area: number;
  /** Widerstand des Elektrolyten bei 1 mol/L Ionen in Ω. */
  R0: number;
}

/** Bezugsstromdichte (mA/cm²), bei der die Produkte bestimmt werden. */
export const J_REF = 100;

/** Widerstand der Lösung in Ω. */
export function cellResistance(s: CellSetup): number {
  return s.R0 * resistanceFactor(s.electrolyte, s.c);
}

/** Produkte der Zelle (bei der Bezugsstromdichte bestimmt). */
export function cellProducts(s: CellSetup, cMetal?: number): ElectrolysisResult {
  return electrolysis({ ...s, j: J_REF }, cMetal);
}

/**
 * Klemmenspannung, die für den Strom I (A) nötig ist: Abscheidungspotenziale
 * der festen Produkte bei der Stromdichte I/A plus Spannungsabfall I·R.
 */
export function voltageForCurrent(s: CellSetup, I: number, cMetal?: number): number {
  const prod = cellProducts(s, cMetal);
  const j = (Math.max(0, I) * 1000) / s.area;
  const at = { ...s, j };
  const cat = pick(cathodeReactions(at), prod.atCathode.key);
  const an = pick(anodeReactions(at, cMetal), prod.atAnode.key);
  return an.Edep - cat.Edep + Math.max(0, I) * cellResistance(s);
}

/** Strom bei der Klemmenspannung U (A); unter der Gegenspannung fließt nichts. */
export function currentAt(s: CellSetup, U: number, cMetal?: number): number {
  const U0 = voltageForCurrent(s, 0, cMetal);
  if (!(U > U0)) return 0;
  let lo = 0;
  let hi = Math.max(1e-6, (U - U0) / cellResistance(s));
  // hi ist eine obere Schranke, weil die Überspannung mit dem Strom nur wächst
  for (let i = 0; i < 70; i++) {
    const mid = (lo + hi) / 2;
    if (voltageForCurrent(s, mid, cMetal) > U) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}

/** Ausgleichsgerade I = a + b·U durch Punkte; Schnitt mit I = 0 ist die Zersetzungsspannung. */
export interface DecompositionFit {
  slope: number;
  intercept: number;
  /** U bei I = 0 (Zersetzungsspannung aus der Messung). */
  Uz: number;
  n: number;
}

/**
 * Zersetzungsspannung aus Messpunkten: Gerade durch den „steilen“ Teil der
 * Kurve (Punkte mit mindestens 25 % des größten Stroms), verlängert bis I = 0.
 */
export function fitDecomposition(points: readonly { U: number; I: number }[]): DecompositionFit | null {
  if (points.length < 2) return null;
  const Imax = Math.max(...points.map((p) => p.I));
  if (!(Imax > 0)) return null;
  const use = points.filter((p) => p.I >= 0.25 * Imax);
  if (use.length < 2) return null;
  const n = use.length;
  const mx = use.reduce((s, p) => s + p.U, 0) / n;
  const my = use.reduce((s, p) => s + p.I, 0) / n;
  let sxx = 0;
  let sxy = 0;
  for (const p of use) {
    sxx += (p.U - mx) ** 2;
    sxy += (p.U - mx) * (p.I - my);
  }
  if (sxx < 1e-12) return null;
  const slope = sxy / sxx;
  if (!(slope > 0)) return null;
  const intercept = my - slope * mx;
  return { slope, intercept, Uz: -intercept / slope, n };
}

/* ------------------------------------------------------------------ */
/* Stoffmengen aus der Ladung                                          */
/* ------------------------------------------------------------------ */

/** Molare Massen der Abscheidungen in g/mol. */
export const MOLAR_MASS: Readonly<Record<string, number>> = { Cu: 63.55, Zn: 65.38, 'I₂': 253.81, 'Br₂': 159.81, 'Cl₂': 70.9, 'H₂': 2.016, 'O₂': 32.0, Ag: 107.87, Au: 196.97, Ni: 58.69, Fe: 55.85 };

/** Stoffmenge Produkt (mol) für die Ladung Q (C). */
export function productMoles(r: ElectrodeReaction, Q: number): number {
  return Q / (r.z * FARADAY);
}

/** Gasvolumen in mL bei 20 °C und 1013 hPa. */
export function gasVolumeMl(n: number): number {
  return n * molarVolume(293.15, 101325) * 1000;
}

/* ------------------------------------------------------------------ */
/* Kupferraffination                                                   */
/* ------------------------------------------------------------------ */

export type RefineMetal = 'zn' | 'fe' | 'ni' | 'cu' | 'ag' | 'au';

export interface RefineMetalData {
  key: RefineMetal;
  symbol: string;
  ion: string;
  E0: number;
  z: number;
  M: number;
}

export const REFINE_METALS: readonly RefineMetalData[] = [
  { key: 'zn', symbol: 'Zn', ion: 'Zn²⁺', E0: cellOf('zn').E0, z: 2, M: 65.38 },
  { key: 'fe', symbol: 'Fe', ion: 'Fe²⁺', E0: cellOf('fe2').E0, z: 2, M: 55.85 },
  { key: 'ni', symbol: 'Ni', ion: 'Ni²⁺', E0: cellOf('ni').E0, z: 2, M: 58.69 },
  { key: 'cu', symbol: 'Cu', ion: 'Cu²⁺', E0: cellOf('cu').E0, z: 2, M: 63.55 },
  { key: 'ag', symbol: 'Ag', ion: 'Ag⁺', E0: cellOf('ag').E0, z: 1, M: 107.87 },
  { key: 'au', symbol: 'Au', ion: 'Au³⁺', E0: cellOf('au3').E0, z: 3, M: 196.97 },
];

/** Zusammensetzung des Rohkupfers in Massenanteilen; Rest Kupfer. */
export interface RawCopper {
  zn: number;
  fe: number;
  ni: number;
  ag: number;
  au: number;
}

/**
 * Rohkupfer mit `impurity` (Massenanteil, z. B. 0,02) Fremdmetallen,
 * aufgeteilt in einem festen Verhältnis (Annahme fürs Modell).
 */
export function rawCopper(impurity: number): RawCopper {
  const f = Math.max(0, Math.min(0.2, impurity));
  return { zn: f * 0.3, fe: f * 0.3, ni: f * 0.2, ag: f * 0.15, au: f * 0.05 };
}

/** Anodenpotenzial bei der Raffination: knapp über E(Cu²⁺/Cu), hier E° + Spannungsanteil. */
export interface RefineState {
  /** Geflossene Ladung in C. */
  Q: number;
  /** Abgeschiedenes Kupfer an der Kathode (g). */
  cathodeCu: number;
  /** Aufgelöste Anodenmasse (g). */
  anodeLoss: number;
  /** Anodenschlamm (g) je Metall. */
  slime: { ag: number; au: number };
  /** In Lösung gegangene Fremdionen (mol). */
  ions: { zn: number; fe: number; ni: number };
  /** Änderung der Cu²⁺-Stoffmenge in der Lösung (mol, negativ = Verarmung). */
  dCu: number;
}

export function initialRefine(): RefineState {
  return { Q: 0, cathodeCu: 0, anodeLoss: 0, slime: { ag: 0, au: 0 }, ions: { zn: 0, fe: 0, ni: 0 }, dCu: 0 };
}

/** Geht ein Metall bei diesem Anodenpotenzial in Lösung (unedler als die Anode)? */
export function dissolvesAt(m: RefineMetalData, Eanode: number): boolean {
  return m.E0 < Eanode;
}

/** Scheidet sich ein Ion bei diesem Kathodenpotenzial ab (edler als die Kathode)? */
export function depositsAt(m: RefineMetalData, Ecathode: number): boolean {
  return m.E0 > Ecathode;
}

/**
 * Raffination um die Ladung dQ fortsetzen. Die Anode löst sich gleichmäßig
 * ab: Jedes Gramm Anode enthält die Metalle im Massenverhältnis des
 * Rohkupfers; unedle Metalle gehen als Ionen in Lösung, Silber und Gold
 * fallen als Schlamm. An der Kathode scheidet sich nur Kupfer ab.
 */
export function advanceRefine(raw: RawCopper, st: RefineState, dQ: number): RefineState {
  if (!(dQ > 0)) return st;
  const wCu = 1 - (raw.zn + raw.fe + raw.ni + raw.ag + raw.au);
  const M = (k: RefineMetal) => REFINE_METALS.find((m) => m.key === k)!.M;
  // Elektronen je Gramm Anode (nur die Metalle, die sich lösen)
  const ePerGram = (wCu / M('cu')) * 2 + (raw.zn / M('zn')) * 2 + (raw.fe / M('fe')) * 2 + (raw.ni / M('ni')) * 2;
  const grams = dQ / FARADAY / ePerGram;
  const ne = dQ / FARADAY;
  const cuIn = (grams * wCu) / M('cu');
  const cuOut = ne / 2;
  return {
    Q: st.Q + dQ,
    cathodeCu: st.cathodeCu + cuOut * M('cu'),
    anodeLoss: st.anodeLoss + grams,
    slime: { ag: st.slime.ag + grams * raw.ag, au: st.slime.au + grams * raw.au },
    ions: {
      zn: st.ions.zn + (grams * raw.zn) / M('zn'),
      fe: st.ions.fe + (grams * raw.fe) / M('fe'),
      ni: st.ions.ni + (grams * raw.ni) / M('ni'),
    },
    dCu: st.dCu + cuIn - cuOut,
  };
}

/** Reinheit des Kathodenkupfers im Modell: nur Kupfer scheidet sich ab. */
export const CATHODE_PURITY = 1;

/* ------------------------------------------------------------------ */
/* Hilfen                                                              */
/* ------------------------------------------------------------------ */

/** Werkstoffe, die als Kathode bzw. Anode angeboten werden. */
export const CATHODE_MATERIALS: readonly ElectrodeMaterial[] = ['graphite', 'pt', 'pt-black', 'fe', 'cu', 'ni', 'pb', 'hg'];
export const ANODE_MATERIALS: readonly ElectrodeMaterial[] = ['graphite', 'pt', 'pt-black', 'cu'];

/** Stufen der Stromdichte (mA/cm²). */
export const CURRENT_DENSITIES = [1, 10, 100, 1000] as const;

/** Elektronenzahl der Gesamtreaktion (kleinstes gemeinsames Vielfaches). */
export function overallElectrons(a: ElectrodeReaction, b: ElectrodeReaction): number {
  const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
  return (a.z * b.z) / gcd(a.z, b.z);
}

/** Gasvolumen-Verhältnis Kathode : Anode bei gleicher Ladung (z. B. H₂ : O₂ = 2 : 1). */
export function gasRatio(cath: ElectrodeReaction, an: ElectrodeReaction): number | null {
  if (!cath.gas || !an.gas || an.gas === 'Br2' || an.gas === 'I2') return null;
  return an.z / cath.z;
}

/** Celsius → Kelvin. */
export const kelvin = (celsius: number) => celsius + 273.15;
