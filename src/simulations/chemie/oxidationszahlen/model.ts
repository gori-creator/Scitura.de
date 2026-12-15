/**
 * Daten und Rechnung der Simulation „Oxidationszahlen und Redoxgleichungen“.
 *
 * Die Oxidationszahlen selbst rechnet der Kern (`calc/oxidation.ts`): nach
 * Regeln, aus der Lewis-Struktur und für Teil- und Gesamtgleichungen nach der
 * Halbreaktionsmethode. Hier stehen die Teilchenlisten, die Leitern der
 * Oxidationsstufen, die Reaktionen, die Übungsaufgaben und die Stofffarben.
 */
import { seededRandom } from '../../../sim-core';
import {
  buildMolecule,
  checkBalance,
  halfEquation,
  moleculeById,
  oxidationByRules,
  oxidationFromStructure,
  oxValue,
  parseFormula,
  redoxEquation,
  type Equation,
  type HalfEquation,
  type Molecule,
  type OxResult,
  type RedoxEquation,
  type RedoxMedium,
} from '../../../sim-core/chem';

export interface Localized {
  de: string;
  en: string;
}
const L = (de: string, en: string): Localized => ({ de, en });

export type Level = 'basic' | 'adv';

/* ------------------------------------------------------------------ */
/* Stofffarben (nur hier als Hex; sonst Theme)                         */
/* ------------------------------------------------------------------ */

/** Farben von Lösungen und Feststoffen (Richtwerte für die Darstellung). */
export const SUBSTANCE_COLORS = {
  none: '#dfe8ee',
  permanganate: '#7a1f8f',
  manganate: '#2f8f4a',
  mnO2: '#4a3626',
  mn2: '#f3d6dc',
  manganese: '#a8a29a',
  dichromate: '#e8771c',
  chromate: '#f2c418',
  cr3: '#3f8a63',
  chromium: '#b9c2c9',
  fe2: '#c9e2b8',
  fe3: '#d9a441',
  iron: '#8a8d91',
  magnetite: '#2b2b2e',
  cu2: '#3e8fd6',
  cu2o: '#b33a26',
  copper: '#c46b3c',
  zinc: '#a9b3bb',
  no2: '#a5512a',
  iodine: '#8a4b1f',
  chlorine: '#c7d96a',
  sulfur: '#e6cf3b',
  sodium: '#c9cdd1',
  magnesium: '#d3d6d9',
  aluminium: '#c3c8cd',
  glow: '#ffb340',
  shine: '#ffffff',
  shade: '#000000',
} as const;

export type SubstanceColor = keyof typeof SUBSTANCE_COLORS;

/* ------------------------------------------------------------------ */
/* Regeln: Teilchenliste                                               */
/* ------------------------------------------------------------------ */

export type SpeciesGroup = 'simple' | 'ion' | 'salt' | 'acid' | 'special' | 'organic';

export interface RuleSpecies {
  id: string;
  /** Formel in Kern-Schreibweise (`SO4^2-`) */
  formula: string;
  name: Localized;
  group: SpeciesGroup;
  level: Level;
  /** Hinweis, warum das Teilchen besonders ist (Ausnahme, Mittelwert) */
  note?: Localized;
  /** Bild (Schlüssel in `images`) */
  image?: string;
}

export const RULE_SPECIES: readonly RuleSpecies[] = [
  { id: 'h2o', formula: 'H2O', name: L('Wasser', 'water'), group: 'simple', level: 'basic' },
  { id: 'o2', formula: 'O2', name: L('Sauerstoff', 'oxygen'), group: 'simple', level: 'basic' },
  { id: 'co2', formula: 'CO2', name: L('Kohlenstoffdioxid', 'carbon dioxide'), group: 'simple', level: 'basic' },
  { id: 'nh3', formula: 'NH3', name: L('Ammoniak', 'ammonia'), group: 'simple', level: 'basic' },
  { id: 'ch4', formula: 'CH4', name: L('Methan', 'methane'), group: 'simple', level: 'basic' },
  { id: 'hcl', formula: 'HCl', name: L('Chlorwasserstoff', 'hydrogen chloride'), group: 'acid', level: 'basic' },
  { id: 'fe3', formula: 'Fe^3+', name: L('Eisen(III)-Ion', 'iron(III) ion'), group: 'ion', level: 'basic', image: 'iron3' },
  { id: 'nacl', formula: 'NaCl', name: L('Natriumchlorid', 'sodium chloride'), group: 'salt', level: 'basic' },
  { id: 'cacl2', formula: 'CaCl2', name: L('Calciumchlorid', 'calcium chloride'), group: 'salt', level: 'basic' },
  { id: 'cuo', formula: 'CuO', name: L('Kupfer(II)-oxid', 'copper(II) oxide'), group: 'salt', level: 'basic' },
  { id: 'fe2o3', formula: 'Fe2O3', name: L('Eisen(III)-oxid', 'iron(III) oxide'), group: 'salt', level: 'basic' },
  { id: 'so4', formula: 'SO4^2-', name: L('Sulfat-Ion', 'sulfate ion'), group: 'ion', level: 'basic' },
  { id: 'nh4', formula: 'NH4+', name: L('Ammonium-Ion', 'ammonium ion'), group: 'ion', level: 'basic' },
  { id: 'h2so4', formula: 'H2SO4', name: L('Schwefelsäure', 'sulfuric acid'), group: 'acid', level: 'basic' },
  { id: 'hno3', formula: 'HNO3', name: L('Salpetersäure', 'nitric acid'), group: 'acid', level: 'basic' },
  { id: 'kmno4', formula: 'KMnO4', name: L('Kaliumpermanganat', 'potassium permanganate'), group: 'salt', level: 'basic', image: 'permanganate' },
  { id: 'k2cr2o7', formula: 'K2Cr2O7', name: L('Kaliumdichromat', 'potassium dichromate'), group: 'salt', level: 'basic', image: 'dichromate' },
  { id: 'so3', formula: 'SO3^2-', name: L('Sulfit-Ion', 'sulfite ion'), group: 'ion', level: 'basic' },
  { id: 'naclo', formula: 'NaClO', name: L('Natriumhypochlorit', 'sodium hypochlorite'), group: 'salt', level: 'adv', image: 'bleach' },
  { id: 'kclo3', formula: 'KClO3', name: L('Kaliumchlorat', 'potassium chlorate'), group: 'salt', level: 'adv' },
  {
    id: 'h2o2',
    formula: 'H2O2',
    name: L('Wasserstoffperoxid', 'hydrogen peroxide'),
    group: 'special',
    level: 'basic',
    note: L('Peroxid: Die beiden O-Atome sind miteinander verbunden. Sauerstoff hat hier −I.', 'Peroxide: the two O atoms are bonded to each other. Oxygen has −I here.'),
    image: 'peroxide',
  },
  {
    id: 'nah',
    formula: 'NaH',
    name: L('Natriumhydrid', 'sodium hydride'),
    group: 'special',
    level: 'adv',
    note: L('Metallhydrid: Wasserstoff ist elektronegativer als das Metall und hat −I.', 'Metal hydride: hydrogen is more electronegative than the metal and has −I.'),
  },
  {
    id: 'of2',
    formula: 'OF2',
    name: L('Sauerstoffdifluorid', 'oxygen difluoride'),
    group: 'special',
    level: 'adv',
    note: L('Fluor ist noch elektronegativer als Sauerstoff: Fluor geht vor, Sauerstoff hat +II.', 'Fluorine is even more electronegative than oxygen: fluorine comes first, oxygen has +II.'),
  },
  {
    id: 'ko2',
    formula: 'KO2',
    name: L('Kaliumhyperoxid', 'potassium superoxide'),
    group: 'special',
    level: 'adv',
    note: L('Hyperoxid-Ion O₂⁻: zwei O-Atome teilen sich eine negative Ladung, Mittelwert −1/2.', 'Superoxide ion O₂⁻: two O atoms share one negative charge, mean −1/2.'),
  },
  {
    id: 'fe3o4',
    formula: 'Fe3O4',
    name: L('Magnetit (Fe₃O₄)', 'magnetite (Fe₃O₄)'),
    group: 'special',
    level: 'basic',
    note: L('Mittelwert: Im Kristall sind ein Fe²⁺ und zwei Fe³⁺ (FeO · Fe₂O₃).', 'Mean value: the crystal contains one Fe²⁺ and two Fe³⁺ (FeO · Fe₂O₃).'),
    image: 'magnetite',
  },
  {
    id: 'ethanol',
    formula: 'C2H5OH',
    name: L('Ethanol', 'ethanol'),
    group: 'organic',
    level: 'basic',
    note: L('Mittelwert: Die Strukturformel zeigt −III für CH₃ und −I für CH₂OH.', 'Mean value: the structural formula shows −III for CH₃ and −I for CH₂OH.'),
  },
  {
    id: 'acetic',
    formula: 'CH3COOH',
    name: L('Essigsäure', 'acetic acid'),
    group: 'organic',
    level: 'adv',
    note: L('Mittelwert 0: in der Strukturformel −III (CH₃) und +III (COOH).', 'Mean value 0: in the structural formula −III (CH₃) and +III (COOH).'),
  },
  {
    id: 'glucose',
    formula: 'C6H12O6',
    name: L('Glucose', 'glucose'),
    group: 'organic',
    level: 'adv',
    note: L('Mittelwert 0 über sechs verschieden gebundene C-Atome.', 'Mean value 0 over six differently bonded C atoms.'),
  },
  { id: 'oxalic', formula: 'H2C2O4', name: L('Oxalsäure', 'oxalic acid'), group: 'organic', level: 'adv' },
  {
    id: 'nh4no3',
    formula: 'NH4NO3',
    name: L('Ammoniumnitrat', 'ammonium nitrate'),
    group: 'special',
    level: 'adv',
    note: L('Mittelwert +I: Im NH₄⁺ hat N −III, im NO₃⁻ +V. Erst in Ionen zerlegen!', 'Mean value +I: N has −III in NH₄⁺ and +V in NO₃⁻. Split into ions first!'),
  },
  {
    id: 'thiosulfate',
    formula: 'Na2S2O3',
    name: L('Natriumthiosulfat', 'sodium thiosulfate'),
    group: 'special',
    level: 'adv',
    note: L('Mittelwert +II: Die beiden S-Atome sind verschieden gebunden.', 'Mean value +II: the two S atoms are bonded differently.'),
  },
  {
    id: 'pyrite',
    formula: 'FeS2',
    name: L('Pyrit (Katzengold)', 'pyrite (fool’s gold)'),
    group: 'special',
    level: 'adv',
    note: L(
      'Zwei Unbekannte: Die Regeln reichen nicht. Pyrit enthält Fe²⁺ und das Disulfid-Ion S₂²⁻ (S: −I).',
      'Two unknowns: the rules are not enough. Pyrite contains Fe²⁺ and the disulfide ion S₂²⁻ (S: −I).',
    ),
  },
];

export const OWN_FORMULA = 'own';

export function ruleSpecies(id: string): RuleSpecies {
  return RULE_SPECIES.find((s) => s.id === id) ?? RULE_SPECIES[0]!;
}

/** Text zu jeder Regel (kurz, für die Schrittliste). */
export const RULE_TEXT: Record<string, Localized> = {
  element: L('Element (ungeladen): 0', 'Element (uncharged): 0'),
  ion: L('Einatomiges Ion: Ladung', 'Monatomic ion: its charge'),
  fluorine: L('Fluor: immer −I', 'Fluorine: always −I'),
  alkali: L('Alkalimetall: +I', 'Alkali metal: +I'),
  'alkaline-earth': L('Erdalkalimetall: +II', 'Alkaline earth metal: +II'),
  aluminium: L('Aluminium: +III', 'Aluminium: +III'),
  hydrogen: L('Wasserstoff: +I', 'Hydrogen: +I'),
  hydride: L('Wasserstoff im Metallhydrid: −I', 'Hydrogen in a metal hydride: −I'),
  oxygen: L('Sauerstoff: −II', 'Oxygen: −II'),
  halogen: L('Halogen ohne O und F: −I', 'Halogen without O and F: −I'),
  sum: L('Rest aus der Summe', 'Rest from the sum'),
};

/** Die Regeln in der Reihenfolge, in der man sie anwendet (für die Regel-Tafel). */
export const RULE_ORDER = ['element', 'ion', 'fluorine', 'alkali', 'alkaline-earth', 'hydrogen', 'oxygen', 'halogen', 'sum'] as const;

/** Regeln auf eine Formel anwenden; bei ungültiger Eingabe der Grund. */
export function applyRules(formula: string): { result: OxResult } | { error: Localized } {
  try {
    const f = parseFormula(formula);
    if (f.electron) return { error: L('Ein Elektron hat keine Oxidationszahl.', 'An electron has no oxidation number.') };
    if (!Object.keys(f.atoms).length) return { error: L('Keine Elemente erkannt.', 'No elements recognised.') };
    return { result: oxidationByRules(f) };
  } catch (e) {
    const reason = (e as { reason?: Localized }).reason;
    return { error: reason ?? L('Formel nicht lesbar', 'Formula not readable') };
  }
}

/**
 * Summe Σ (Anzahl · Oxidationszahl) als Rechenzeile, z. B. „1 · (+I) + 1 · x + 4 · (−II) = 0“.
 * `unknown` ist das Element, das aus der Summe folgt (als x).
 */
export function sumTerms(r: OxResult): { el: string; count: number; value: number | null }[] {
  const last = r.steps.at(-1);
  const sumEl = last?.rule === 'sum' ? last.element : null;
  const order = r.steps.map((s) => s.element);
  for (const el of Object.keys(r.formula.atoms)) if (!order.includes(el)) order.push(el);
  return order.map((el) => ({ el, count: r.formula.atoms[el]!, value: el === sumEl || !r.values[el] ? null : oxValue(r.values[el]!) }));
}

/* ------------------------------------------------------------------ */
/* Struktur: Moleküle                                                  */
/* ------------------------------------------------------------------ */

const ZX = Math.cos(Math.PI / 6);

/** Zusätzliche Strukturen (nicht in der Kern-Bibliothek). */
const EXTRA_MOLECULES: Molecule[] = [
  buildMolecule({
    id: 'hydrogen-peroxide',
    name: L('Wasserstoffperoxid', 'Hydrogen peroxide'),
    formula: 'H_2O_2',
    atoms: [
      ['O', 0, 0],
      ['O', 1, 0],
    ],
    bonds: [[0, 1]],
  }),
  buildMolecule({
    id: 'hydrazine',
    name: L('Hydrazin', 'Hydrazine'),
    formula: 'N_2H_4',
    atoms: [
      ['N', 0, 0],
      ['N', 1, 0],
    ],
    bonds: [[0, 1]],
  }),
  buildMolecule({
    id: 'hydroxylamine',
    name: L('Hydroxylamin', 'Hydroxylamine'),
    formula: 'NH_2OH',
    atoms: [
      ['N', 0, 0],
      ['O', 1, 0],
    ],
    bonds: [[0, 1]],
  }),
  buildMolecule({
    id: 'oxygen-difluoride',
    name: L('Sauerstoffdifluorid', 'Oxygen difluoride'),
    formula: 'OF_2',
    atoms: [
      ['O', 0, 0],
      ['F', -ZX, 0.5],
      ['F', ZX, 0.5],
    ],
    bonds: [
      [0, 1],
      [0, 2],
    ],
  }),
  buildMolecule({
    id: 'carbon-monoxide',
    name: L('Kohlenstoffmonooxid', 'Carbon monoxide'),
    formula: 'CO',
    atoms: [
      ['C', 0, 0, { charge: -1 }],
      ['O', 1, 0, { charge: 1 }],
    ],
    bonds: [[0, 1, 3]],
  }),
  buildMolecule({
    id: 'nitric-acid',
    name: L('Salpetersäure', 'Nitric acid'),
    formula: 'HNO_3',
    atoms: [
      ['N', 0, 0, { charge: 1 }],
      ['O', 0, -1, { charge: -1 }],
      ['O', ZX, 0.5],
      ['O', -ZX, 0.5],
    ],
    bonds: [
      [0, 1],
      [0, 2, 2],
      [0, 3],
    ],
  }),
];

export interface StructureEntry {
  id: string;
  level: Level;
  /** Reihe, zu der das Molekül gehört (für die Leiste darunter) */
  series: 'c1' | 'c2' | 'n' | 'o';
}

export const STRUCTURES: readonly StructureEntry[] = [
  { id: 'methane', level: 'basic', series: 'c1' },
  { id: 'methanol', level: 'basic', series: 'c1' },
  { id: 'methanal', level: 'basic', series: 'c1' },
  { id: 'methanoic-acid', level: 'basic', series: 'c1' },
  { id: 'carbon-monoxide', level: 'adv', series: 'c1' },
  { id: 'carbon-dioxide', level: 'basic', series: 'c1' },
  { id: 'ethane', level: 'basic', series: 'c2' },
  { id: 'ethanol', level: 'basic', series: 'c2' },
  { id: 'ethanal', level: 'basic', series: 'c2' },
  { id: 'ethanoic-acid', level: 'basic', series: 'c2' },
  { id: 'ethene', level: 'adv', series: 'c2' },
  { id: 'propanone', level: 'adv', series: 'c2' },
  { id: 'ammonia', level: 'basic', series: 'n' },
  { id: 'ammonium', level: 'basic', series: 'n' },
  { id: 'hydrazine', level: 'adv', series: 'n' },
  { id: 'hydroxylamine', level: 'adv', series: 'n' },
  { id: 'nitrogen', level: 'basic', series: 'n' },
  { id: 'nitric-acid', level: 'adv', series: 'n' },
  { id: 'water', level: 'basic', series: 'o' },
  { id: 'hydroxide', level: 'basic', series: 'o' },
  { id: 'hydrogen-peroxide', level: 'basic', series: 'o' },
  { id: 'oxygen', level: 'basic', series: 'o' },
  { id: 'oxygen-difluoride', level: 'adv', series: 'o' },
  { id: 'chloromethane', level: 'adv', series: 'c1' },
];

export const SERIES_NAME: Record<StructureEntry['series'], Localized> = {
  c1: L('Ein C-Atom', 'One C atom'),
  c2: L('Zwei C-Atome', 'Two C atoms'),
  n: L('Stickstoff', 'Nitrogen'),
  o: L('Sauerstoff', 'Oxygen'),
};

export function structure(id: string): Molecule {
  return EXTRA_MOLECULES.find((m) => m.id === id) ?? moleculeById(id) ?? moleculeById('methane')!;
}

export function structureEntry(id: string): StructureEntry {
  return STRUCTURES.find((s) => s.id === id) ?? STRUCTURES[0]!;
}

/** Oxidationszahlen eines Moleküls je Atom mit Zuordnung (Kern). */
export function structureOxidation(id: string) {
  const mol = structure(id);
  return { mol, atoms: oxidationFromStructure(mol) };
}

/** Atom, das standardmäßig ausgewählt ist: das erste Nicht-H-Atom mit der größten Oxidationszahl-Änderung gegenüber 0. */
export function defaultAtom(mol: Molecule): number {
  const i = mol.atoms.findIndex((a) => a.el === 'C');
  if (i >= 0) return i;
  return Math.max(
    0,
    mol.atoms.findIndex((a) => a.el !== 'H'),
  );
}

/* ------------------------------------------------------------------ */
/* Leiter: Oxidationsstufen eines Elements                             */
/* ------------------------------------------------------------------ */

export interface LadderSpecies {
  formula: string;
  name: Localized;
  color?: SubstanceColor;
  /** fest oder gasförmig (für die Darstellung) */
  phase?: 's' | 'g' | 'aq' | 'l';
}

export interface LadderLevel {
  value: number;
  species: LadderSpecies[];
}

export interface Ladder {
  id: string;
  symbol: string;
  name: Localized;
  levels: LadderLevel[];
  /** Medium für Teilgleichungen zwischen den Stufen */
  medium: RedoxMedium;
  note: Localized;
  image?: string;
}

const sp = (formula: string, de: string, en: string, color?: SubstanceColor, phase?: LadderSpecies['phase']): LadderSpecies => ({ formula, name: L(de, en), color, phase });

export const LADDERS: readonly Ladder[] = [
  {
    id: 'n',
    symbol: 'N',
    name: L('Stickstoff', 'Nitrogen'),
    medium: 'acidic',
    note: L('Stickstoff hat neun Stufen von −III bis +V.', 'Nitrogen has nine levels from −III to +V.'),
    image: 'nitrogenDioxide',
    levels: [
      { value: -3, species: [sp('NH4+', 'Ammonium-Ion', 'ammonium ion', undefined, 'aq'), sp('NH3', 'Ammoniak', 'ammonia', undefined, 'g')] },
      { value: -2, species: [sp('N2H4', 'Hydrazin', 'hydrazine', undefined, 'l')] },
      { value: -1, species: [sp('NH2OH', 'Hydroxylamin', 'hydroxylamine', undefined, 's')] },
      { value: 0, species: [sp('N2', 'Stickstoff', 'nitrogen', undefined, 'g')] },
      { value: 1, species: [sp('N2O', 'Distickstoffmonooxid (Lachgas)', 'dinitrogen monoxide (laughing gas)', undefined, 'g')] },
      { value: 2, species: [sp('NO', 'Stickstoffmonooxid', 'nitrogen monoxide', undefined, 'g')] },
      { value: 3, species: [sp('HNO2', 'Salpetrige Säure', 'nitrous acid', undefined, 'aq'), sp('NO2-', 'Nitrit-Ion', 'nitrite ion', undefined, 'aq')] },
      { value: 4, species: [sp('NO2', 'Stickstoffdioxid', 'nitrogen dioxide', 'no2', 'g')] },
      { value: 5, species: [sp('NO3-', 'Nitrat-Ion', 'nitrate ion', undefined, 'aq'), sp('HNO3', 'Salpetersäure', 'nitric acid', undefined, 'aq')] },
    ],
  },
  {
    id: 's',
    symbol: 'S',
    name: L('Schwefel', 'Sulfur'),
    medium: 'acidic',
    note: L('Schwefel: −II im Schwefelwasserstoff bis +VI in der Schwefelsäure.', 'Sulfur: −II in hydrogen sulfide up to +VI in sulfuric acid.'),
    image: 'sulfurPowder',
    levels: [
      { value: -2, species: [sp('H2S', 'Schwefelwasserstoff', 'hydrogen sulfide', undefined, 'g')] },
      { value: 0, species: [sp('S8', 'Schwefel', 'sulfur', 'sulfur', 's')] },
      { value: 4, species: [sp('SO2', 'Schwefeldioxid', 'sulfur dioxide', undefined, 'g'), sp('SO3^2-', 'Sulfit-Ion', 'sulfite ion', undefined, 'aq')] },
      { value: 6, species: [sp('SO4^2-', 'Sulfat-Ion', 'sulfate ion', undefined, 'aq'), sp('H2SO4', 'Schwefelsäure', 'sulfuric acid', undefined, 'l')] },
    ],
  },
  {
    id: 'c',
    symbol: 'C',
    name: L('Kohlenstoff', 'Carbon'),
    medium: 'acidic',
    note: L('Kohlenstoff: vom Methan (−IV) bis zum Kohlenstoffdioxid (+IV).', 'Carbon: from methane (−IV) to carbon dioxide (+IV).'),
    levels: [
      { value: -4, species: [sp('CH4', 'Methan', 'methane', undefined, 'g')] },
      { value: -2, species: [sp('CH3OH', 'Methanol', 'methanol', undefined, 'l')] },
      { value: 0, species: [sp('HCHO', 'Methanal', 'methanal', undefined, 'g')] },
      { value: 2, species: [sp('HCOOH', 'Methansäure', 'methanoic acid', undefined, 'l'), sp('CO', 'Kohlenstoffmonooxid', 'carbon monoxide', undefined, 'g')] },
      { value: 4, species: [sp('CO2', 'Kohlenstoffdioxid', 'carbon dioxide', undefined, 'g'), sp('CO3^2-', 'Carbonat-Ion', 'carbonate ion', undefined, 'aq')] },
    ],
  },
  {
    id: 'cl',
    symbol: 'Cl',
    name: L('Chlor', 'Chlorine'),
    medium: 'acidic',
    note: L('Chlor: Chlorid (−I) bis Perchlorat (+VII).', 'Chlorine: chloride (−I) to perchlorate (+VII).'),
    image: 'chlorineFlask',
    levels: [
      { value: -1, species: [sp('Cl-', 'Chlorid-Ion', 'chloride ion', undefined, 'aq'), sp('HCl', 'Chlorwasserstoff', 'hydrogen chloride', undefined, 'g')] },
      { value: 0, species: [sp('Cl2', 'Chlor', 'chlorine', 'chlorine', 'g')] },
      { value: 1, species: [sp('HClO', 'Hypochlorige Säure', 'hypochlorous acid', undefined, 'aq'), sp('ClO-', 'Hypochlorit-Ion', 'hypochlorite ion', undefined, 'aq')] },
      { value: 3, species: [sp('ClO2-', 'Chlorit-Ion', 'chlorite ion', undefined, 'aq')] },
      { value: 4, species: [sp('ClO2', 'Chlordioxid', 'chlorine dioxide', undefined, 'g')] },
      { value: 5, species: [sp('ClO3-', 'Chlorat-Ion', 'chlorate ion', undefined, 'aq')] },
      { value: 7, species: [sp('ClO4-', 'Perchlorat-Ion', 'perchlorate ion', undefined, 'aq')] },
    ],
  },
  {
    id: 'mn',
    symbol: 'Mn',
    name: L('Mangan', 'Manganese'),
    medium: 'acidic',
    note: L('Mangan zeigt jede Stufe in einer eigenen Farbe.', 'Manganese shows every level in its own colour.'),
    image: 'permanganate',
    levels: [
      { value: 0, species: [sp('Mn', 'Mangan', 'manganese', 'manganese', 's')] },
      { value: 2, species: [sp('Mn^2+', 'Mangan(II)-Ion', 'manganese(II) ion', 'mn2', 'aq')] },
      { value: 4, species: [sp('MnO2', 'Braunstein', 'manganese dioxide', 'mnO2', 's')] },
      { value: 6, species: [sp('MnO4^2-', 'Manganat-Ion', 'manganate ion', 'manganate', 'aq')] },
      { value: 7, species: [sp('MnO4-', 'Permanganat-Ion', 'permanganate ion', 'permanganate', 'aq')] },
    ],
  },
  {
    id: 'cr',
    symbol: 'Cr',
    name: L('Chrom', 'Chromium'),
    medium: 'acidic',
    note: L('Chrom(VI) ist gelb (Chromat) oder orange (Dichromat), Chrom(III) grün.', 'Chromium(VI) is yellow (chromate) or orange (dichromate), chromium(III) green.'),
    image: 'dichromate',
    levels: [
      { value: 0, species: [sp('Cr', 'Chrom', 'chromium', 'chromium', 's')] },
      { value: 3, species: [sp('Cr^3+', 'Chrom(III)-Ion', 'chromium(III) ion', 'cr3', 'aq')] },
      { value: 6, species: [sp('Cr2O7^2-', 'Dichromat-Ion', 'dichromate ion', 'dichromate', 'aq'), sp('CrO4^2-', 'Chromat-Ion', 'chromate ion', 'chromate', 'aq')] },
    ],
  },
  {
    id: 'fe',
    symbol: 'Fe',
    name: L('Eisen', 'Iron'),
    medium: 'acidic',
    note: L('Eisen: 0, +II und +III; Magnetit Fe₃O₄ liegt mit +8/3 dazwischen.', 'Iron: 0, +II and +III; magnetite Fe₃O₄ lies in between at +8/3.'),
    image: 'magnetite',
    levels: [
      { value: 0, species: [sp('Fe', 'Eisen', 'iron', 'iron', 's')] },
      { value: 2, species: [sp('Fe^2+', 'Eisen(II)-Ion', 'iron(II) ion', 'fe2', 'aq')] },
      { value: 3, species: [sp('Fe^3+', 'Eisen(III)-Ion', 'iron(III) ion', 'fe3', 'aq'), sp('Fe2O3', 'Eisen(III)-oxid (Rost)', 'iron(III) oxide (rust)', 'fe3', 's')] },
    ],
  },
  {
    id: 'cu',
    symbol: 'Cu',
    name: L('Kupfer', 'Copper'),
    medium: 'acidic',
    note: L('Kupfer: metallisch (0), Kupfer(I)-oxid rot, Kupfer(II)-Ionen blau.', 'Copper: metallic (0), copper(I) oxide red, copper(II) ions blue.'),
    image: 'copperStages',
    levels: [
      { value: 0, species: [sp('Cu', 'Kupfer', 'copper', 'copper', 's')] },
      { value: 1, species: [sp('Cu2O', 'Kupfer(I)-oxid', 'copper(I) oxide', 'cu2o', 's')] },
      { value: 2, species: [sp('Cu^2+', 'Kupfer(II)-Ion', 'copper(II) ion', 'cu2', 'aq')] },
    ],
  },
];

export function ladder(id: string): Ladder {
  return LADDERS.find((l) => l.id === id) ?? LADDERS[0]!;
}

/** Stufe einer Leiter, die dem Wert am nächsten liegt. */
export function nearestLevel(l: Ladder, value: number): LadderLevel {
  return l.levels.reduce((best, lv) => (Math.abs(lv.value - value) < Math.abs(best.value - value) ? lv : best), l.levels[0]!);
}

/** Rolle einer Stufe: nur Oxidationsmittel (oberste), nur Reduktionsmittel (unterste) oder beides. */
export function levelRole(l: Ladder, value: number): 'oxidant' | 'reductant' | 'both' {
  const values = l.levels.map((x) => x.value);
  if (value >= Math.max(...values)) return 'oxidant';
  if (value <= Math.min(...values)) return 'reductant';
  return 'both';
}

/** Teilgleichung zwischen zwei Stufen; null, wenn es dieselbe Stufe ist. */
export function ladderHalf(l: Ladder, from: number, to: number, medium: RedoxMedium = l.medium): HalfEquation | null {
  const a = nearestLevel(l, from);
  const b = nearestLevel(l, to);
  if (a.value === b.value) return null;
  return halfEquation(a.species[0]!.formula, b.species[0]!.formula, medium);
}

/* ------------------------------------------------------------------ */
/* Gleichung: Reaktionen                                               */
/* ------------------------------------------------------------------ */

export interface ReactionVariant {
  /** [Reduktionsmittel, oxidierte Form] */
  ox: [string, string];
  /** [Oxidationsmittel, reduzierte Form] */
  red: [string, string];
}

export interface Reaction {
  id: string;
  name: Localized;
  level: Level;
  /** Medium → Teilchenpaare; das erste Medium ist Standard */
  variants: Partial<Record<RedoxMedium, ReactionVariant>>;
  /** Was man sieht */
  observation: Localized;
  /** Zusammenfassung der Ionen zum Salz o. Ä. (optional) */
  salt?: { formula: string; text: Localized };
  /** Farben vorher/nachher für das Reagenzglas */
  colors?: { before: SubstanceColor; after: SubstanceColor };
  /** Art: normale Redoxreaktion, Disproportionierung, Komproportionierung */
  kind?: 'disproportionation' | 'comproportionation';
  image?: string;
}

export const REACTIONS: readonly Reaction[] = [
  {
    id: 'zn-cu',
    name: L('Zink und Kupfer(II)-Ionen', 'Zinc and copper(II) ions'),
    level: 'basic',
    variants: { none: { ox: ['Zn', 'Zn^2+'], red: ['Cu^2+', 'Cu'] } },
    observation: L('Auf dem Zink scheidet sich rotbraunes Kupfer ab, die blaue Lösung wird heller.', 'Red-brown copper forms on the zinc, the blue solution gets paler.'),
    colors: { before: 'cu2', after: 'none' },
    image: 'zincCopper',
  },
  {
    id: 'na-cl',
    name: L('Natrium und Chlor', 'Sodium and chlorine'),
    level: 'basic',
    variants: { none: { ox: ['Na', 'Na+'], red: ['Cl2', 'Cl-'] } },
    observation: L('Natrium verbrennt im Chlor mit gelber Flamme; weißes Natriumchlorid entsteht.', 'Sodium burns in chlorine with a yellow flame; white sodium chloride forms.'),
    salt: { formula: '2 NaCl', text: L('Die Ionen bilden das Salz Natriumchlorid.', 'The ions form the salt sodium chloride.') },
    image: 'sodiumChlorine',
  },
  {
    id: 'mg-o2',
    name: L('Magnesium und Sauerstoff', 'Magnesium and oxygen'),
    level: 'basic',
    variants: { none: { ox: ['Mg', 'Mg^2+'], red: ['O2', 'O^2-'] } },
    observation: L('Magnesium verbrennt mit grellweißer Flamme zu weißem Magnesiumoxid.', 'Magnesium burns with a dazzling white flame to white magnesium oxide.'),
    salt: { formula: '2 MgO', text: L('Die Ionen bilden das Salz Magnesiumoxid.', 'The ions form the salt magnesium oxide.') },
  },
  {
    id: 'fe-mno4',
    name: L('Permanganat und Eisen(II)', 'Permanganate and iron(II)'),
    level: 'basic',
    variants: { acidic: { ox: ['Fe^2+', 'Fe^3+'], red: ['MnO4-', 'Mn^2+'] } },
    observation: L('Die violette Permanganatlösung entfärbt sich beim Zutropfen sofort.', 'The violet permanganate solution loses its colour at once when added.'),
    colors: { before: 'permanganate', after: 'fe3' },
    image: 'permanganate',
  },
  {
    id: 'cu-hno3',
    name: L('Kupfer und verdünnte Salpetersäure', 'Copper and dilute nitric acid'),
    level: 'adv',
    variants: { acidic: { ox: ['Cu', 'Cu^2+'], red: ['NO3-', 'NO'] } },
    observation: L(
      'Kupfer löst sich, die Lösung wird blau. Das farblose NO reagiert an der Luft zu braunem NO₂.',
      'Copper dissolves and the solution turns blue. The colourless NO reacts with air to form brown NO₂.',
    ),
    colors: { before: 'none', after: 'cu2' },
    image: 'copperNitric',
  },
  {
    id: 'cu-hno3c',
    name: L('Kupfer und konzentrierte Salpetersäure', 'Copper and concentrated nitric acid'),
    level: 'adv',
    variants: { acidic: { ox: ['Cu', 'Cu^2+'], red: ['NO3-', 'NO2'] } },
    observation: L('Braunes NO₂ steigt sofort auf; die Lösung wird grün bis blau.', 'Brown NO₂ rises at once; the solution turns green to blue.'),
    colors: { before: 'none', after: 'cu2' },
    image: 'copperNitric',
  },
  {
    id: 'so3-mno4',
    name: L('Permanganat und Sulfit', 'Permanganate and sulfite'),
    level: 'adv',
    variants: {
      acidic: { ox: ['SO3^2-', 'SO4^2-'], red: ['MnO4-', 'Mn^2+'] },
      basic: { ox: ['SO3^2-', 'SO4^2-'], red: ['MnO4-', 'MnO2'] },
    },
    observation: L(
      'Sauer: Die Lösung wird farblos. Alkalisch: Brauner Braunstein (MnO₂) fällt aus.',
      'Acidic: the solution becomes colourless. Alkaline: brown manganese dioxide (MnO₂) precipitates.',
    ),
    colors: { before: 'permanganate', after: 'none' },
    image: 'permanganate',
  },
  {
    id: 'cr-i',
    name: L('Dichromat und Iodid', 'Dichromate and iodide'),
    level: 'adv',
    variants: { acidic: { ox: ['I-', 'I2'], red: ['Cr2O7^2-', 'Cr^3+'] } },
    observation: L('Die orange Lösung wird braun (Iod) und danach grünlich (Cr³⁺).', 'The orange solution turns brown (iodine) and then greenish (Cr³⁺).'),
    colors: { before: 'dichromate', after: 'iodine' },
    image: 'dichromate',
  },
  {
    id: 'ethanol-cr',
    name: L('Ethanol und Dichromat (Alkoholtest)', 'Ethanol and dichromate (breath test)'),
    level: 'adv',
    variants: { acidic: { ox: ['C2H5OH', 'CH3CHO'], red: ['Cr2O7^2-', 'Cr^3+'] } },
    observation: L('Orange wird grün: So funktionierten früher die Prüfröhrchen für Atemalkohol.', 'Orange turns green: this is how breath alcohol test tubes used to work.'),
    colors: { before: 'dichromate', after: 'cr3' },
    image: 'dichromate',
  },
  {
    id: 'h2o2-i',
    name: L('Wasserstoffperoxid und Iodid', 'Hydrogen peroxide and iodide'),
    level: 'adv',
    variants: { acidic: { ox: ['I-', 'I2'], red: ['H2O2', 'H2O'] } },
    observation: L('Die farblose Lösung wird gelbbraun: Iod entsteht.', 'The colourless solution turns yellow-brown: iodine forms.'),
    colors: { before: 'none', after: 'iodine' },
    image: 'peroxide',
  },
  {
    id: 'ox-mno4',
    name: L('Permanganat und Oxalsäure', 'Permanganate and oxalic acid'),
    level: 'adv',
    variants: { acidic: { ox: ['H2C2O4', 'CO2'], red: ['MnO4-', 'Mn^2+'] } },
    observation: L('Die violette Lösung entfärbt sich (warm), Kohlenstoffdioxid perlt.', 'The violet solution loses its colour (when warm), carbon dioxide bubbles.'),
    colors: { before: 'permanganate', after: 'none' },
    image: 'permanganate',
  },
  {
    id: 'cl2-oh',
    name: L('Chlor in Natronlauge', 'Chlorine in sodium hydroxide'),
    level: 'adv',
    kind: 'disproportionation',
    variants: { basic: { ox: ['Cl2', 'ClO-'], red: ['Cl2', 'Cl-'] } },
    observation: L('Das gelbgrüne Gas verschwindet; es entsteht Bleichlauge (Hypochlorit).', 'The yellow-green gas disappears; bleach (hypochlorite) forms.'),
    colors: { before: 'chlorine', after: 'none' },
    image: 'bleach',
  },
  {
    id: 'h2o2',
    name: L('Zerfall von Wasserstoffperoxid', 'Decomposition of hydrogen peroxide'),
    level: 'adv',
    kind: 'disproportionation',
    variants: { acidic: { ox: ['H2O2', 'O2'], red: ['H2O2', 'H2O'] } },
    observation: L('Mit Braunstein als Katalysator schäumt die Lösung, ein Glimmspan flammt auf.', 'With manganese dioxide as a catalyst the solution foams; a glowing splint bursts into flame.'),
    image: 'peroxide',
  },
  {
    id: 'h2s-so2',
    name: L('Schwefelwasserstoff und Schwefeldioxid', 'Hydrogen sulfide and sulfur dioxide'),
    level: 'adv',
    kind: 'comproportionation',
    variants: { acidic: { ox: ['H2S', 'S'], red: ['SO2', 'S'] } },
    observation: L('Gelber Schwefel scheidet sich ab (so entsteht Schwefel an Vulkanen).', 'Yellow sulfur is deposited (this is how sulfur forms at volcanoes).'),
    colors: { before: 'none', after: 'sulfur' },
    image: 'sulfurCloud',
  },
  {
    id: 'thermite',
    name: L('Thermitreaktion', 'Thermite reaction'),
    level: 'adv',
    variants: { oxide: { ox: ['Al', 'Al2O3'], red: ['Fe2O3', 'Fe'] } },
    observation: L('Sehr heiße Reaktion: flüssiges Eisen fließt aus dem Tiegel (Schienenschweißen).', 'Very hot reaction: liquid iron flows out of the crucible (rail welding).'),
    image: 'thermite',
  },
];

export function reaction(id: string): Reaction {
  return REACTIONS.find((r) => r.id === id) ?? REACTIONS[0]!;
}

/** Medien einer Reaktion in fester Reihenfolge. */
export function reactionMedia(r: Reaction): RedoxMedium[] {
  return (['acidic', 'basic', 'oxide', 'none'] as const).filter((m) => r.variants[m]);
}

/** Gewähltes Medium, falls die Reaktion es kennt, sonst das erste. */
export function mediumFor(r: Reaction, wanted: string): RedoxMedium {
  const media = reactionMedia(r);
  return media.includes(wanted as RedoxMedium) ? (wanted as RedoxMedium) : media[0]!;
}

/** Gesamte Rechnung einer Reaktion (Kern, Halbreaktionsmethode). */
export function solveReaction(r: Reaction, medium: RedoxMedium): RedoxEquation {
  const v = r.variants[medium] ?? r.variants[reactionMedia(r)[0]!]!;
  return redoxEquation(v.ox, v.red, medium);
}

/** Schritte der Gleichung (1 … 7). */
export const EQ_STEPS = 7;

export const STEP_TITLE: Localized[] = [
  L('Oxidationszahlen bestimmen', 'Determine oxidation numbers'),
  L('Teilgleichungen aufstellen', 'Set up half-equations'),
  L('Elektronen ergänzen', 'Add electrons'),
  L('Ladung ausgleichen', 'Balance the charge'),
  L('O und H ausgleichen', 'Balance O and H'),
  L('Elektronen angleichen (kgV)', 'Equalise electrons (LCM)'),
  L('Addieren, kürzen, Probe', 'Add, cancel, check'),
];

/** Ausgangsgleichung (Gerüst) einer Reaktion: Reduktionsmittel + Oxidationsmittel → Produkte. */
export function skeleton(r: Reaction, medium: RedoxMedium): Equation {
  const v = r.variants[medium] ?? r.variants[reactionMedia(r)[0]!]!;
  const uniq = (xs: string[]) => [...new Set(xs)];
  return {
    reactants: uniq([v.ox[0], v.red[0]]).map((f) => ({ coefficient: 1, formula: parseFormula(f) })),
    products: uniq([v.ox[1], v.red[1]]).map((f) => ({ coefficient: 1, formula: parseFormula(f) })),
    arrow: '→',
  };
}

/** Teilgleichung bis zu einem Schritt (2 … 5): letzter Zwischenstand, der zu diesem Schritt gehört. */
export function halfAt(h: HalfEquation, step: number): Equation {
  const want: Record<number, string[]> = {
    2: ['atoms'],
    3: ['electrons', 'atoms'],
    4: ['charge', 'electrons'],
    5: ['oxygen', 'charge', 'electrons'],
  };
  const kinds = want[Math.min(5, Math.max(2, step))]!;
  for (const k of kinds) {
    const s = [...h.steps].reverse().find((x) => x.kind === k);
    if (s) return s.eq;
  }
  return h.eq;
}

/** Atom- und Ladungsprobe einer Gleichung (Kern). */
export function probe(eq: Equation) {
  return checkBalance(eq);
}

/* ------------------------------------------------------------------ */
/* Übung                                                               */
/* ------------------------------------------------------------------ */

export interface QuizItem {
  formula: string;
  element: string;
  answer: number;
  level: Level;
}

/** Aufgabenpool: nur ganzzahlige, nach Regeln eindeutige Werte. */
const QUIZ_SOURCE: [string, string, Level][] = [
  ['H2O', 'O', 'basic'],
  ['CO2', 'C', 'basic'],
  ['CH4', 'C', 'basic'],
  ['NH3', 'N', 'basic'],
  ['NaCl', 'Cl', 'basic'],
  ['MgO', 'Mg', 'basic'],
  ['Fe2O3', 'Fe', 'basic'],
  ['FeO', 'Fe', 'basic'],
  ['CuO', 'Cu', 'basic'],
  ['Cu2O', 'Cu', 'basic'],
  ['SO2', 'S', 'basic'],
  ['SO3', 'S', 'basic'],
  ['H2SO4', 'S', 'basic'],
  ['H2S', 'S', 'basic'],
  ['HNO3', 'N', 'basic'],
  ['NO2', 'N', 'basic'],
  ['NO', 'N', 'basic'],
  ['N2', 'N', 'basic'],
  ['Cl2', 'Cl', 'basic'],
  ['Fe^3+', 'Fe', 'basic'],
  ['SO4^2-', 'S', 'basic'],
  ['NO3-', 'N', 'basic'],
  ['NH4+', 'N', 'basic'],
  ['CO3^2-', 'C', 'basic'],
  ['Al2O3', 'Al', 'basic'],
  ['KMnO4', 'Mn', 'basic'],
  ['MnO2', 'Mn', 'basic'],
  ['H2O2', 'O', 'basic'],
  ['PO4^3-', 'P', 'adv'],
  ['K2Cr2O7', 'Cr', 'adv'],
  ['CrO4^2-', 'Cr', 'adv'],
  ['MnO4^2-', 'Mn', 'adv'],
  ['NaH', 'H', 'adv'],
  ['OF2', 'O', 'adv'],
  ['HClO4', 'Cl', 'adv'],
  ['NaClO', 'Cl', 'adv'],
  ['KClO3', 'Cl', 'adv'],
  ['NO2-', 'N', 'adv'],
  ['N2O', 'N', 'adv'],
  ['SO3^2-', 'S', 'adv'],
  ['Na2O2', 'O', 'adv'],
  ['CH3OH', 'C', 'adv'],
  ['HCHO', 'C', 'adv'],
  ['HCOOH', 'C', 'adv'],
  ['H2C2O4', 'C', 'adv'],
  ['BrF3', 'Br', 'adv'],
  ['ICl', 'I', 'adv'],
  ['Cr2O3', 'Cr', 'adv'],
  ['N2H4', 'N', 'adv'],
  ['NH2OH', 'N', 'adv'],
];

export const QUIZ: readonly QuizItem[] = QUIZ_SOURCE.map(([formula, element, level]) => {
  const r = oxidationByRules(formula);
  return { formula, element, level, answer: oxValue(r.values[element]!) };
});

/** Kleinster und größter Wert der Antwortknöpfe. */
export const QUIZ_MIN = -4;
export const QUIZ_MAX = 8;

/** Aufgaben für ein Niveau (vertieft: alle). */
export function quizPool(level: Level): QuizItem[] {
  return QUIZ.filter((q) => level === 'adv' || q.level === 'basic');
}

/** Aufgabe Nummer `n` (1 …) im Pool eines Niveaus: gemischt, ohne Wiederholung bis zum Ende des Pools. */
export function quizItem(n: number, level: Level): QuizItem {
  const pool = quizPool(level);
  const round = Math.floor((Math.max(1, n) - 1) / pool.length);
  const idx = (Math.max(1, n) - 1) % pool.length;
  const rnd = seededRandom(1009 + round * 7919 + (level === 'adv' ? 31 : 0));
  const order = pool.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return pool[order[idx]!]!;
}

/** Rückmeldung zu einer falschen Antwort: häufige Fehler erkennen. */
export function quizFeedback(item: QuizItem, given: number): Localized | null {
  if (given === item.answer) return null;
  if (given === -item.answer) return L('Vorzeichen verwechselt?', 'Sign mixed up?');
  const r = oxidationByRules(item.formula);
  const n = r.formula.atoms[item.element] ?? 1;
  if (n > 1 && given === item.answer * n) return L(`Durch die Zahl der ${item.element}-Atome (${n}) teilen!`, `Divide by the number of ${item.element} atoms (${n})!`);
  if (r.formula.charge !== 0 && given === item.answer - r.formula.charge / n) return L('Die Ladung des Ions nicht vergessen: Summe = Ladung.', 'Don’t forget the charge of the ion: sum = charge.');
  if (r.conflict && r.conflict.element === item.element) return L('Hier gilt eine Ausnahme der Regeln.', 'An exception to the rules applies here.');
  return null;
}
