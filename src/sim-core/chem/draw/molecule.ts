/**
 * Gemeinsame Beschreibung eines Moleküls (Atome, Bindungen, 2D-Koordinaten,
 * optional Tiefe z) für alle vier Darstellungen (Strukturformel, Skelettformel,
 * Kugel-Stab-Modell, Kalottenmodell).
 *
 * Koordinaten in Bindungslängen (1 = eine Bindung), y nach unten wie auf dem
 * Canvas. Wasserstoffatome werden beim Aufbau ergänzt, wenn sie nicht ausdrücklich
 * angegeben sind (Bindigkeit wie in der Schule: H 1, C 4, N 3, O 2 …); freie
 * Elektronenpaare und Partialladungen werden aus den Elementdaten berechnet.
 */
import type { Localized } from '../../../i18n/config';
import { elementBySymbol, valenceElectrons } from '../elements';

export type BondOrder = 1 | 2 | 3;

export interface MolAtom {
  /** Elementsymbol */
  el: string;
  x: number;
  y: number;
  /** Tiefe (positiv = nach vorn), nur für Kugel-Stab- und Kalottenmodell */
  z?: number;
  /** Formalladung */
  charge?: number;
  /** Zahl der ungepaarten Elektronen (Radikal, z. B. 1 für Cl· und CH₃·) */
  radical?: number;
}

export interface MolBond {
  a: number;
  b: number;
  order: BondOrder;
  /**
   * Nur für Animationen: Anteil 0 … 1, zu dem die Bindung schon gezeichnet ist. Der Strich wächst von
   * Atom a nach Atom b; bei einer Doppelbindung wächst die zweite Linie (die erste liegt schon).
   */
  grow?: number;
}

export interface Molecule {
  id: string;
  name: Localized;
  /** Summen- oder Halbstrukturformel in `subText`-Schreibweise, z. B. „CH_3COOH“, „NH_4⁺“. */
  formula: string;
  atoms: MolAtom[];
  bonds: MolBond[];
}

/* ------------------------------------------------------------------ */
/* Aufbau mit Wasserstoff-Ergänzung                                    */
/* ------------------------------------------------------------------ */

/** Übliche Bindigkeit (Wertigkeit) eines Elements mit Formalladung. */
export function usualValence(symbol: string, charge = 0): number | null {
  const element = elementBySymbol(symbol);
  if (!element) return null;
  const ve = valenceElectrons(element);
  if (ve === null) return null;
  if (symbol === 'H') return 1 - Math.abs(charge);
  if (ve <= 3) return ve - charge;
  if (ve === 4) return 4 - Math.abs(charge);
  // Gruppe 15–17: Bindigkeit 8 − Valenzelektronen, Kation eine mehr, Anion eine weniger
  return 8 - ve + charge;
}

/** `h`: Zahl der H-Atome (sonst aus der Bindigkeit); `hAngles`: feste Richtungen der H-Atome in Grad (sonst in die freien Lücken). */
export type AtomSpec = [el: string, x: number, y: number, opts?: { charge?: number; h?: number; z?: number; hAngles?: number[]; radical?: number }];
export type BondSpec = [a: number, b: number, order?: BondOrder];

export interface MoleculeSpec {
  id: string;
  name: Localized;
  formula: string;
  atoms: AtomSpec[];
  bonds: BondSpec[];
}

/** Bindungsordnungen je Atom summiert. */
function bondSums(atoms: readonly MolAtom[], bonds: readonly MolBond[]): number[] {
  const sums = atoms.map(() => 0);
  for (const b of bonds) {
    sums[b.a]! += b.order;
    sums[b.b]! += b.order;
  }
  return sums;
}

/** Richtungen (Winkel, Bogenmaß) zu den Nachbarn eines Atoms. */
export function neighborAngles(mol: Pick<Molecule, 'atoms' | 'bonds'>, index: number): number[] {
  const a = mol.atoms[index]!;
  const out: number[] = [];
  for (const b of mol.bonds) {
    const other = b.a === index ? b.b : b.b === index ? b.a : -1;
    if (other < 0) continue;
    const o = mol.atoms[other]!;
    out.push(Math.atan2(o.y - a.y, o.x - a.x));
  }
  return out;
}

/**
 * Verteilt `count` Richtungen gleichmäßig in die Lücken zwischen den gegebenen
 * Winkeln: immer in die Lücke, in der der Abstand danach am größten bleibt.
 * Ohne Winkel beginnt die Verteilung bei `start`.
 */
export function freeDirections(taken: readonly number[], count: number, start = 0): number[] {
  if (count <= 0) return [];
  const TAU = Math.PI * 2;
  if (taken.length === 0) return Array.from({ length: count }, (_, i) => start + (i * TAU) / count);
  // Ein Nachbar, drei weitere Richtungen (sp³, z. B. CH₃–, –Cl, –OH mit 2 Paaren):
  // Fächer im Abstand von 120° wie in der Projektion eines Tetraeders
  if (taken.length === 1 && count === 3) return [taken[0]! + (2 * Math.PI) / 3, taken[0]! + Math.PI, taken[0]! + (4 * Math.PI) / 3];
  const sorted = taken.map((t) => ((t % TAU) + TAU) % TAU).sort((p, q) => p - q);
  const gaps = sorted.map((t, i) => ({ from: t, size: i + 1 < sorted.length ? sorted[i + 1]! - t : sorted[0]! + TAU - t, n: 0 }));
  for (let k = 0; k < count; k++) {
    let best = gaps[0]!;
    for (const gap of gaps) {
      const s = gap.size / (gap.n + 1);
      const sb = best.size / (best.n + 1);
      if (s > sb + 1e-9 || (Math.abs(s - sb) <= 1e-9 && gap.size > best.size)) best = gap;
    }
    best.n++;
  }
  const out: number[] = [];
  for (const gap of gaps) for (let j = 1; j <= gap.n; j++) out.push(gap.from + (gap.size * j) / (gap.n + 1));
  return out;
}

/** Baut ein Molekül aus einer knappen Beschreibung und ergänzt fehlende H-Atome. */
export function buildMolecule(spec: MoleculeSpec): Molecule {
  const atoms: MolAtom[] = spec.atoms.map(([el, x, y, o]) => ({ el, x, y, ...(o?.z !== undefined ? { z: o.z } : {}), ...(o?.charge ? { charge: o.charge } : {}), ...(o?.radical ? { radical: o.radical } : {}) }));
  const bonds: MolBond[] = spec.bonds.map(([a, b, order]) => ({ a, b, order: order ?? 1 }));
  const sums = bondSums(atoms, bonds);
  const heavy = atoms.length;
  for (let i = 0; i < heavy; i++) {
    const a = atoms[i]!;
    if (a.el === 'H') continue;
    // Ein ungepaartes Elektron besetzt eine Bindungsstelle (CH₃· hat drei H, Cl· keins)
    const radical = a.radical ?? 0;
    const wanted = spec.atoms[i]![3]?.h ?? Math.max(0, (usualValence(a.el, a.charge ?? 0) ?? 0) - sums[i]! - radical);
    if (wanted <= 0) continue;
    // H, freie Elektronenpaare und das Einzelelektron teilen sich den Platz um das Atom (H zuerst)
    const pairs = lonePairCount(a.el, a.charge ?? 0, sums[i]! + wanted, radical);
    const fixed = spec.atoms[i]![3]?.hAngles?.map((deg) => (deg * Math.PI) / 180);
    const dirs = fixed && fixed.length === wanted ? fixed : freeDirections(neighborAngles({ atoms, bonds }, i), wanted + pairs + radical, Math.PI);
    // Radikale am C (CH₃·) sind eben gebaut, deshalb kein Tetraeder-Versatz
    const tetra = radical === 0 && sums[i]! + wanted + pairs === 4 && wanted >= 2 && sums[i]! >= 1;
    dirs.slice(0, wanted).forEach((angle, k) => {
      const z = (a.z ?? 0) + (tetra ? (k % 2 === 0 ? 0.55 : -0.55) : 0);
      atoms.push({ el: 'H', x: a.x + Math.cos(angle), y: a.y + Math.sin(angle), ...(z !== 0 ? { z } : {}) });
      bonds.push({ a: i, b: atoms.length - 1, order: 1 });
    });
  }
  return { id: spec.id, name: spec.name, formula: spec.formula, atoms, bonds };
}

/* ------------------------------------------------------------------ */
/* Abgeleitete Größen                                                  */
/* ------------------------------------------------------------------ */

/** Freie Elektronenpaare: (Valenzelektronen − bindende Elektronen − Ladung − ungepaarte Elektronen) / 2. */
export function lonePairCount(symbol: string, charge: number, bondOrderSum: number, radical = 0): number {
  const element = elementBySymbol(symbol);
  const ve = element ? valenceElectrons(element) : null;
  if (ve === null || symbol === 'H') return 0;
  return Math.max(0, Math.floor((ve - bondOrderSum - charge - radical) / 2));
}

/** Freie Elektronenpaare jedes Atoms. */
export function lonePairs(mol: Molecule): number[] {
  const sums = bondSums(mol.atoms, mol.bonds);
  return mol.atoms.map((a, i) => lonePairCount(a.el, a.charge ?? 0, sums[i]!, a.radical ?? 0));
}

/** Richtungen der freien Elektronenpaare eines Atoms (in die Lücken zwischen den Bindungen). */
export function lonePairDirections(mol: Molecule, index: number, count = lonePairs(mol)[index]!): number[] {
  return freeDirections(neighborAngles(mol, index), count, -Math.PI / 2);
}

/** Ungepaarte Elektronen jedes Atoms (0 für Nicht-Radikale). */
export function radicalElectrons(mol: Molecule): number[] {
  return mol.atoms.map((a) => a.radical ?? 0);
}

/** true, wenn das Teilchen ein Radikal ist (mindestens ein ungepaartes Elektron). */
export function isRadical(mol: Molecule): boolean {
  return mol.atoms.some((a) => (a.radical ?? 0) > 0);
}

/**
 * Richtungen der nichtbindenden Elektronen eines Radikal-Atoms: Einzelelektronen
 * und freie Elektronenpaare teilen sich die Lücken zwischen den Bindungen; das
 * Einzelelektron bekommt die erste (ohne Bindungen: oben, wie in Cl·).
 * Für Atome ohne Einzelelektron sind die Paare dieselben wie bei `lonePairDirections`.
 */
export function electronSlots(mol: Molecule, index: number): { radicals: number[]; pairs: number[] } {
  const n = mol.atoms[index]!.radical ?? 0;
  const pairCount = lonePairs(mol)[index]!;
  if (n <= 0) return { radicals: [], pairs: lonePairDirections(mol, index, pairCount) };
  const slots = freeDirections(neighborAngles(mol, index), n + pairCount, -Math.PI / 2);
  return { radicals: slots.slice(0, n), pairs: slots.slice(n) };
}

/** Richtungen der ungepaarten Elektronen eines Atoms (siehe `electronSlots`). */
export function radicalDirections(mol: Molecule, index: number): number[] {
  return electronSlots(mol, index).radicals;
}

/** Bindungsordnungen je Atom (Summe). */
export function bondOrderSums(mol: Molecule): number[] {
  return bondSums(mol.atoms, mol.bonds);
}

/**
 * Partialladungen aus der Elektronegativität (Pauling): Summe der
 * EN-Differenzen zu den Nachbarn; polar ab ΔEN ≥ 0,4 (C–H mit 0,35 gilt als unpolar).
 * Ergebnis je Atom: +1 (δ+), −1 (δ−) oder 0. Ionen bekommen kein δ.
 */
export function partialCharges(mol: Molecule, threshold = 0.4): (-1 | 0 | 1)[] {
  const sum = mol.atoms.map(() => 0);
  for (const b of mol.bonds) {
    const ea = elementBySymbol(mol.atoms[b.a]!.el)?.electronegativity;
    const eb = elementBySymbol(mol.atoms[b.b]!.el)?.electronegativity;
    if (ea == null || eb == null) continue;
    const d = ea - eb;
    if (Math.abs(d) < threshold) continue;
    sum[b.a]! += d;
    sum[b.b]! -= d;
  }
  // In Ionen nur die Formalladung zeigen, keine δ
  if (totalCharge(mol) !== 0) return mol.atoms.map(() => 0);
  return sum.map((s) => (s > 1e-9 ? -1 : s < -1e-9 ? 1 : 0));
}

/** Gesamtladung. */
export function totalCharge(mol: Molecule): number {
  return mol.atoms.reduce((s, a) => s + (a.charge ?? 0), 0);
}

/** Anzahl jedes Elements im Molekül. */
export function elementCounts(mol: Molecule): Record<string, number> {
  const out: Record<string, number> = {};
  for (const a of mol.atoms) out[a.el] = (out[a.el] ?? 0) + 1;
  return out;
}

/**
 * Zählt die Elemente einer Formel in `subText`-Schreibweise („CH_3COOH“,
 * „(CH_3)_3CCl“, „NH_4⁺“, „CH_3·“). Ladungszeichen und Radikalpunkte werden übergangen.
 */
export function formulaCounts(formula: string): Record<string, number> {
  const clean = formula.replace(/[_{}]/g, '').replace(/[⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹+−-]/g, '').replace(/[·•∙]/g, '');
  let i = 0;
  const group = (): Record<string, number> => {
    const out: Record<string, number> = {};
    const add = (k: string, n: number) => (out[k] = (out[k] ?? 0) + n);
    while (i < clean.length && clean[i] !== ')') {
      if (clean[i] === '(') {
        i++;
        const inner = group();
        i++; // „)“
        const n = readNumber();
        for (const [k, v] of Object.entries(inner)) add(k, v * n);
        continue;
      }
      const m = /^[A-Z][a-z]?/.exec(clean.slice(i));
      if (!m) throw new Error(`Formel nicht lesbar: ${formula}`);
      i += m[0].length;
      add(m[0], readNumber());
    }
    return out;
  };
  const readNumber = (): number => {
    const m = /^\d+/.exec(clean.slice(i));
    if (!m) return 1;
    i += m[0].length;
    return Number(m[0]);
  };
  return group();
}

/** Benachbarte Atome. */
export function neighbors(mol: Pick<Molecule, 'bonds'>, index: number): number[] {
  const out: number[] = [];
  for (const b of mol.bonds) {
    if (b.a === index) out.push(b.b);
    else if (b.b === index) out.push(b.a);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Bibliothek                                                          */
/* ------------------------------------------------------------------ */

// Zickzack-Kette: Schritt 0,866 nach rechts, abwechselnd 0,5 hoch/runter (120°-Winkel)
const ZX = Math.sqrt(3) / 2;
/** Wasser: H–O–H 104,5° */
const WX = Math.sin((104.5 / 2) * (Math.PI / 180));
const WY = Math.cos((104.5 / 2) * (Math.PI / 180));

const SPECS: MoleculeSpec[] = [
  { id: 'hydrogen', name: { de: 'Wasserstoff', en: 'Hydrogen' }, formula: 'H_2', atoms: [['H', 0, 0], ['H', 1, 0]], bonds: [[0, 1]] },
  { id: 'oxygen', name: { de: 'Sauerstoff', en: 'Oxygen' }, formula: 'O_2', atoms: [['O', 0, 0], ['O', 1, 0]], bonds: [[0, 1, 2]] },
  { id: 'nitrogen', name: { de: 'Stickstoff', en: 'Nitrogen' }, formula: 'N_2', atoms: [['N', 0, 0], ['N', 1, 0]], bonds: [[0, 1, 3]] },
  { id: 'chlorine', name: { de: 'Chlor', en: 'Chlorine' }, formula: 'Cl_2', atoms: [['Cl', 0, 0], ['Cl', 1.3, 0]], bonds: [[0, 1]] },
  { id: 'hydrogen-chloride', name: { de: 'Chlorwasserstoff', en: 'Hydrogen chloride' }, formula: 'HCl', atoms: [['H', 0, 0], ['Cl', 1.15, 0]], bonds: [[0, 1]] },
  { id: 'bromine', name: { de: 'Brom', en: 'Bromine' }, formula: 'Br_2', atoms: [['Br', 0, 0], ['Br', 1.4, 0]], bonds: [[0, 1]] },
  { id: 'hydrogen-bromide', name: { de: 'Bromwasserstoff', en: 'Hydrogen bromide' }, formula: 'HBr', atoms: [['H', 0, 0], ['Br', 1.25, 0]], bonds: [[0, 1]] },
  // Radikale (ein ungepaartes Elektron, ungeladen)
  { id: 'hydrogen-atom', name: { de: 'Wasserstoff-Atom', en: 'Hydrogen atom' }, formula: 'H·', atoms: [['H', 0, 0, { radical: 1 }]], bonds: [] },
  { id: 'chlorine-atom', name: { de: 'Chlor-Atom (Radikal)', en: 'Chlorine atom (radical)' }, formula: 'Cl·', atoms: [['Cl', 0, 0, { radical: 1 }]], bonds: [] },
  { id: 'bromine-atom', name: { de: 'Brom-Atom (Radikal)', en: 'Bromine atom (radical)' }, formula: 'Br·', atoms: [['Br', 0, 0, { radical: 1 }]], bonds: [] },
  {
    id: 'water',
    name: { de: 'Wasser', en: 'Water' },
    formula: 'H_2O',
    atoms: [['O', 0, 0], ['H', -WX, WY], ['H', WX, WY]],
    bonds: [[0, 1], [0, 2]],
  },
  {
    id: 'ammonia',
    name: { de: 'Ammoniak', en: 'Ammonia' },
    formula: 'NH_3',
    atoms: [['N', 0, 0], ['H', -0.94, 0.33, { z: -0.3 }], ['H', 0.94, 0.33, { z: -0.3 }], ['H', 0, 0.94, { z: 0.6 }]],
    bonds: [[0, 1], [0, 2], [0, 3]],
  },
  { id: 'carbon-dioxide', name: { de: 'Kohlenstoffdioxid', en: 'Carbon dioxide' }, formula: 'CO_2', atoms: [['O', -1, 0], ['C', 0, 0], ['O', 1, 0]], bonds: [[0, 1, 2], [1, 2, 2]] },
  { id: 'methane', name: { de: 'Methan', en: 'Methane' }, formula: 'CH_4', atoms: [['C', 0, 0]], bonds: [] },
  // Methyl-Radikal: eben, H links, rechts und unten, Einzelelektron oben
  { id: 'methyl-radical', name: { de: 'Methyl-Radikal', en: 'Methyl radical' }, formula: 'CH_3·', atoms: [['C', 0, 0, { radical: 1, hAngles: [180, 0, 90] }]], bonds: [] },
  { id: 'ethane', name: { de: 'Ethan', en: 'Ethane' }, formula: 'C_2H_6', atoms: [['C', 0, 0], ['C', 1, 0]], bonds: [[0, 1]] },
  { id: 'propane', name: { de: 'Propan', en: 'Propane' }, formula: 'C_3H_8', atoms: [['C', 0, 0], ['C', ZX, -0.5], ['C', 2 * ZX, 0]], bonds: [[0, 1], [1, 2]] },
  {
    id: 'butane',
    name: { de: 'Butan', en: 'Butane' },
    formula: 'C_4H_10',
    atoms: [['C', 0, 0], ['C', ZX, -0.5], ['C', 2 * ZX, 0], ['C', 3 * ZX, -0.5]],
    bonds: [[0, 1], [1, 2], [2, 3]],
  },
  { id: 'ethene', name: { de: 'Ethen', en: 'Ethene' }, formula: 'C_2H_4', atoms: [['C', 0, 0], ['C', 1, 0]], bonds: [[0, 1, 2]] },
  { id: 'ethyne', name: { de: 'Ethin', en: 'Ethyne' }, formula: 'C_2H_2', atoms: [['C', 0, 0], ['C', 1, 0]], bonds: [[0, 1, 3]] },
  { id: 'chloromethane', name: { de: 'Chlormethan', en: 'Chloromethane' }, formula: 'CH_3Cl', atoms: [['C', 0, 0], ['Cl', 1.15, 0]], bonds: [[0, 1]] },
  { id: 'dichloromethane', name: { de: 'Dichlormethan', en: 'Dichloromethane' }, formula: 'CH_2Cl_2', atoms: [['C', 0, 0], ['Cl', -1.15, 0], ['Cl', 1.15, 0]], bonds: [[0, 1], [0, 2]] },
  {
    id: 'trichloromethane',
    name: { de: 'Trichlormethan (Chloroform)', en: 'Trichloromethane (chloroform)' },
    formula: 'CHCl_3',
    atoms: [['C', 0, 0], ['Cl', -1.15, 0], ['Cl', 1.15, 0], ['Cl', 0, 1.15, { z: 0.5 }]],
    bonds: [[0, 1], [0, 2], [0, 3]],
  },
  {
    id: 'tetrachloromethane',
    name: { de: 'Tetrachlormethan', en: 'Tetrachloromethane' },
    formula: 'CCl_4',
    atoms: [['C', 0, 0], ['Cl', -1.15, 0], ['Cl', 1.15, 0], ['Cl', 0, 1.15, { z: 0.5 }], ['Cl', 0, -1.15, { z: -0.5 }]],
    bonds: [[0, 1], [0, 2], [0, 3], [0, 4]],
  },
  { id: 'bromomethane', name: { de: 'Brommethan', en: 'Bromomethane' }, formula: 'CH_3Br', atoms: [['C', 0, 0], ['Br', 1.25, 0]], bonds: [[0, 1]] },
  {
    id: '1-chloropropane',
    name: { de: '1-Chlorpropan', en: '1-Chloropropane' },
    formula: 'CH_3CH_2CH_2Cl',
    atoms: [['C', 0, 0], ['C', ZX, -0.5], ['C', 2 * ZX, 0], ['Cl', -ZX * 1.15, -0.5 * 1.15]],
    bonds: [[0, 1], [1, 2], [0, 3]],
  },
  {
    id: '2-chloropropane',
    name: { de: '2-Chlorpropan', en: '2-Chloropropane' },
    formula: 'CH_3CHClCH_3',
    atoms: [['C', 0, 0], ['C', ZX, -0.5], ['C', 2 * ZX, 0], ['Cl', ZX, -1.65]],
    bonds: [[0, 1], [1, 2], [1, 3]],
  },
  {
    id: '1-bromopropane',
    name: { de: '1-Brompropan', en: '1-Bromopropane' },
    formula: 'CH_3CH_2CH_2Br',
    atoms: [['C', 0, 0], ['C', ZX, -0.5], ['C', 2 * ZX, 0], ['Br', -ZX * 1.25, -0.5 * 1.25]],
    bonds: [[0, 1], [1, 2], [0, 3]],
  },
  {
    id: '2-bromopropane',
    name: { de: '2-Brompropan', en: '2-Bromopropane' },
    formula: 'CH_3CHBrCH_3',
    atoms: [['C', 0, 0], ['C', ZX, -0.5], ['C', 2 * ZX, 0], ['Br', ZX, -1.75]],
    bonds: [[0, 1], [1, 2], [1, 3]],
  },
  // Alkylradikale: primär, sekundär, tertiär
  {
    id: 'propyl-radical',
    name: { de: 'Propyl-Radikal (primär)', en: 'Propyl radical (primary)' },
    formula: 'CH_3CH_2CH_2·',
    atoms: [['C', 0, 0, { radical: 1 }], ['C', ZX, -0.5], ['C', 2 * ZX, 0]],
    bonds: [[0, 1], [1, 2]],
  },
  {
    id: 'isopropyl-radical',
    name: { de: '2-Propyl-Radikal (sekundär)', en: '2-Propyl radical (secondary)' },
    formula: '(CH_3)_2CH·',
    atoms: [['C', 0, 0], ['C', ZX, -0.5, { radical: 1 }], ['C', 2 * ZX, 0]],
    bonds: [[0, 1], [1, 2]],
  },
  {
    id: '2-methylpropane',
    name: { de: '2-Methylpropan (Isobutan)', en: '2-Methylpropane (isobutane)' },
    formula: '(CH_3)_3CH',
    atoms: [
      ['C', 0, 0],
      ['C', -1, 0, { hAngles: [135, 180, 225] }],
      ['C', 1, 0, { hAngles: [-45, 0, 45] }],
      ['C', 0, 1, { z: 0.5, hAngles: [45, 90, 135] }],
    ],
    bonds: [[0, 1], [0, 2], [0, 3]],
  },
  {
    id: 'tert-butyl-radical',
    name: { de: 'tert-Butyl-Radikal (tertiär)', en: 'tert-Butyl radical (tertiary)' },
    formula: '(CH_3)_3C·',
    atoms: [
      ['C', 0, 0, { radical: 1 }],
      ['C', -1, 0, { hAngles: [135, 180, 225] }],
      ['C', 1, 0, { hAngles: [-45, 0, 45] }],
      ['C', 0, 1, { hAngles: [45, 90, 135] }],
    ],
    bonds: [[0, 1], [0, 2], [0, 3]],
  },
  {
    id: 'tert-butyl-chloride',
    name: { de: '2-Chlor-2-methylpropan', en: '2-Chloro-2-methylpropane' },
    formula: '(CH_3)_3CCl',
    atoms: [
      ['C', 0, 0],
      ['C', -1, 0, { hAngles: [135, 180, 225] }],
      ['C', 1, 0, { hAngles: [-45, 0, 45] }],
      ['C', 0, 1, { z: 0.5, hAngles: [45, 90, 135] }],
      ['Cl', 0, -1.15, { z: -0.3 }],
    ],
    bonds: [[0, 1], [0, 2], [0, 3], [0, 4]],
  },
  { id: 'methanol', name: { de: 'Methanol', en: 'Methanol' }, formula: 'CH_3OH', atoms: [['C', 0, 0], ['O', 1, 0]], bonds: [[0, 1]] },
  { id: 'ethanol', name: { de: 'Ethanol', en: 'Ethanol' }, formula: 'C_2H_5OH', atoms: [['C', 0, 0], ['C', ZX, -0.5], ['O', 2 * ZX, 0]], bonds: [[0, 1], [1, 2]] },
  {
    id: 'propan-1-ol',
    name: { de: 'Propan-1-ol', en: 'Propan-1-ol' },
    formula: 'C_3H_7OH',
    atoms: [['C', 0, 0], ['C', ZX, -0.5], ['C', 2 * ZX, 0], ['O', 3 * ZX, -0.5]],
    bonds: [[0, 1], [1, 2], [2, 3]],
  },
  { id: 'methanal', name: { de: 'Methanal', en: 'Methanal' }, formula: 'HCHO', atoms: [['C', 0, 0], ['O', 1, 0]], bonds: [[0, 1, 2]] },
  {
    id: 'ethanal',
    name: { de: 'Ethanal', en: 'Ethanal' },
    formula: 'CH_3CHO',
    atoms: [['C', 0, 0], ['C', ZX, -0.5], ['O', 2 * ZX, 0]],
    bonds: [[0, 1], [1, 2, 2]],
  },
  {
    id: 'propanone',
    name: { de: 'Propanon (Aceton)', en: 'Propanone (acetone)' },
    formula: 'CH_3COCH_3',
    atoms: [['C', 0, 0], ['C', ZX, -0.5], ['C', 2 * ZX, 0], ['O', ZX, -1.5]],
    bonds: [[0, 1], [1, 2], [1, 3, 2]],
  },
  {
    id: 'methanoic-acid',
    name: { de: 'Methansäure (Ameisensäure)', en: 'Methanoic acid (formic acid)' },
    formula: 'HCOOH',
    atoms: [['C', 0, 0], ['O', ZX, -0.5], ['O', ZX, 0.5]],
    bonds: [[0, 1, 2], [0, 2]],
  },
  {
    id: 'ethanoic-acid',
    name: { de: 'Ethansäure (Essigsäure)', en: 'Ethanoic acid (acetic acid)' },
    formula: 'CH_3COOH',
    atoms: [['C', 0, 0], ['C', ZX, -0.5], ['O', ZX, -1.5], ['O', 2 * ZX, 0]],
    bonds: [[0, 1], [1, 2, 2], [1, 3]],
  },
  {
    id: 'ethyl-ethanoate',
    name: { de: 'Ethansäureethylester (Ethylacetat)', en: 'Ethyl ethanoate (ethyl acetate)' },
    formula: 'CH_3COOC_2H_5',
    atoms: [['C', 0, 0], ['C', ZX, -0.5], ['O', ZX, -1.5], ['O', 2 * ZX, 0], ['C', 3 * ZX, -0.5], ['C', 4 * ZX, 0]],
    bonds: [[0, 1], [1, 2, 2], [1, 3], [3, 4], [4, 5]],
  },
  {
    id: 'methyl-methanoate',
    name: { de: 'Methansäuremethylester (Methylformiat)', en: 'Methyl methanoate (methyl formate)' },
    formula: 'HCOOCH_3',
    atoms: [['C', 0, 0], ['O', 0, -1], ['O', ZX, 0.5], ['C', 2 * ZX, 0]],
    bonds: [[0, 1, 2], [0, 2], [2, 3]],
  },
  {
    id: 'benzene',
    name: { de: 'Benzol', en: 'Benzene' },
    formula: 'C_6H_6',
    atoms: Array.from({ length: 6 }, (_, k): AtomSpec => ['C', Math.cos(-Math.PI / 2 + (k * Math.PI) / 3), Math.sin(-Math.PI / 2 + (k * Math.PI) / 3)]),
    bonds: [[0, 1, 2], [1, 2], [2, 3, 2], [3, 4], [4, 5, 2], [5, 0]],
  },
  {
    id: 'oxonium',
    name: { de: 'Oxonium-Ion', en: 'Hydronium ion' },
    formula: 'H_3O⁺',
    atoms: [['O', 0, 0, { charge: 1 }], ['H', -0.94, 0.33, { z: -0.3 }], ['H', 0.94, 0.33, { z: -0.3 }], ['H', 0, 0.94, { z: 0.6 }]],
    bonds: [[0, 1], [0, 2], [0, 3]],
  },
  { id: 'ammonium', name: { de: 'Ammonium-Ion', en: 'Ammonium ion' }, formula: 'NH_4⁺', atoms: [['N', 0, 0, { charge: 1 }]], bonds: [] },
  { id: 'hydroxide', name: { de: 'Hydroxid-Ion', en: 'Hydroxide ion' }, formula: 'OH⁻', atoms: [['O', 0, 0, { charge: -1 }], ['H', 1, 0]], bonds: [[0, 1]] },
];

/** Moleküle und mehratomige Ionen für Strukturformeln und Modelle. */
export const MOLECULES: readonly Molecule[] = SPECS.map(buildMolecule);

const BY_ID = new Map(MOLECULES.map((m) => [m.id, m]));

/** Molekül aus der Bibliothek, z. B. `moleculeById('ethanol')`. */
export function moleculeById(id: string): Molecule | undefined {
  return BY_ID.get(id);
}
