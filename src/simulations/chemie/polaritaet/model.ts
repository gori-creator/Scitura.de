/**
 * Rechenlogik für „Elektronegativität und Polarität“: EN-Werte (Pauling, aus der
 * gemeinsamen Elementtabelle des Kerns), ΔEN und Bindungsart, Ionencharakter
 * (Näherung nach Pauling), Bindungsdipole und ihre Vektorsumme, Ladungs-
 * schwerpunkte, Flüssigkeitsstrahl im elektrischen Feld und Übungsaufgaben.
 */
import { elementBySymbol } from '../../../sim-core/chem';

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/* ------------------------------------------------------------------ */
/* Vektoren                                                            */
/* ------------------------------------------------------------------ */

export type Vec = [number, number, number];
export const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec, s: number): Vec => [a[0] * s, a[1] * s, a[2] * s];
export const norm = (a: Vec): number => Math.hypot(a[0], a[1], a[2]);
export function unit(a: Vec): Vec {
  const n = norm(a);
  return n < 1e-12 ? [0, 0, 0] : scale(a, 1 / n);
}

/** Drehung um die y-Achse (yaw), dann um die x-Achse (pitch) */
export function rotate(v: Vec, yaw: number, pitch: number): Vec {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x1 = v[0] * cy + v[2] * sy;
  const z1 = -v[0] * sy + v[2] * cy;
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  return [x1, v[1] * cp - z1 * sp, v[1] * sp + z1 * cp];
}

/* ------------------------------------------------------------------ */
/* Elektronegativität                                                  */
/* ------------------------------------------------------------------ */

/** Ausschnitt des Periodensystems: Hauptgruppen I–VIII, Periode 1–6 (null = leer) */
export const TABLE: readonly (readonly (string | null)[])[] = [
  ['H', null, null, null, null, null, null, 'He'],
  ['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'],
  ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'],
  ['K', 'Ca', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr'],
  ['Rb', 'Sr', 'In', 'Sn', 'Sb', 'Te', 'I', 'Xe'],
  ['Cs', 'Ba', 'Tl', 'Pb', 'Bi', 'Po', 'At', 'Rn'],
];

/** EN nach Pauling (Kern-Tabelle); null bei Edelgasen ohne Wert */
export function en(symbol: string): number | null {
  return elementBySymbol(symbol)?.electronegativity ?? null;
}

/** Alle Elemente der Tabelle, die einen EN-Wert haben (in Tabellenreihenfolge) */
export const EN_ELEMENTS: readonly string[] = TABLE.flat().filter((s): s is string => s !== null && en(s) !== null);

/** Elementname zweisprachig */
export function elementName(symbol: string): Loc {
  const e = elementBySymbol(symbol);
  return e ? { de: e.name.de, en: e.name.en } : { de: symbol, en: symbol };
}

/** Lage eines Elements in der Tabelle (Zeile, Spalte) */
export function tablePos(symbol: string): { row: number; col: number } | null {
  for (let r = 0; r < TABLE.length; r++) {
    const c = TABLE[r]!.indexOf(symbol);
    if (c >= 0) return { row: r, col: c };
  }
  return null;
}

/** Ist das Element ein Metall? (für die Ausnahme „zwei Nichtmetalle“) */
export function isMetal(symbol: string): boolean {
  const c = elementBySymbol(symbol)?.category;
  return c === 'alkali' || c === 'alkaline-earth' || c === 'transition' || c === 'post-transition';
}

/** ΔEN auf zwei Stellen gerundet (vermeidet Rundungsreste wie 0,9600000001) */
export function deltaEN(a: string, b: string): number {
  const x = en(a);
  const y = en(b);
  if (x === null || y === null) return 0;
  return Math.round(Math.abs(x - y) * 100) / 100;
}

/** Faustregel-Grenzen */
export const LIMIT_POLAR = 0.4;
export const LIMIT_IONIC = 1.7;

export type BondKind = 'unpolar' | 'polar' | 'ionic';

export const KIND_NAMES: Readonly<Record<BondKind, Loc>> = {
  unpolar: L('unpolare Elektronenpaarbindung', 'nonpolar covalent bond'),
  polar: L('polare Elektronenpaarbindung', 'polar covalent bond'),
  ionic: L('Ionenbindung', 'ionic bond'),
};

export const KIND_SHORT: Readonly<Record<BondKind, Loc>> = {
  unpolar: L('unpolar', 'nonpolar'),
  polar: L('polar', 'polar'),
  ionic: L('ionisch', 'ionic'),
};

/** Bindungsart nach der Faustregel (nur ΔEN) */
export function kindByRule(d: number): BondKind {
  if (d < LIMIT_POLAR) return 'unpolar';
  if (d <= LIMIT_IONIC) return 'polar';
  return 'ionic';
}

export interface BondInfo {
  a: string;
  b: string;
  enA: number;
  enB: number;
  d: number;
  /** nach der Faustregel */
  rule: BondKind;
  /** wie die Simulation die Bindung zeigt (zwei Nichtmetalle bleiben eine Elektronenpaarbindung) */
  kind: BondKind;
  /** Index des elektronegativeren Atoms (0 = a, 1 = b, −1 = gleich) */
  negative: -1 | 0 | 1;
  /** Ionencharakter 0 … 1 (Näherung nach Pauling) */
  ionicity: number;
  note: Loc | null;
}

/** Ionencharakter nach Pauling: 1 − e^(−ΔEN²/4) */
export function ionicCharacter(d: number): number {
  return 1 - Math.exp(-(d * d) / 4);
}

/** Alle Angaben zu einer Bindung A–B */
export function bondInfo(a: string, b: string): BondInfo {
  const enA = en(a) ?? 0;
  const enB = en(b) ?? 0;
  const d = deltaEN(a, b);
  const rule = kindByRule(d);
  let kind = rule;
  let note: Loc | null = null;
  const bothNonmetal = !isMetal(a) && !isMetal(b);
  if (isMetal(a) && isMetal(b)) {
    note = L('Zwei Metalle bilden keine Elektronenpaarbindung, sondern eine Metallbindung.', 'Two metals do not form a covalent bond but a metallic bond.');
  } else if (rule === 'ionic' && bothNonmetal) {
    kind = 'polar';
    // Halbmetalle wie B und Si sind keine Nichtmetalle
    const semi = [a, b].some((s) => elementBySymbol(s)?.category === 'metalloid');
    note = L(
      `Die Faustregel sagt „ionisch“, aber ${semi ? 'keines der beiden ist ein Metall' : 'beide sind Nichtmetalle'}: Es bleibt eine stark polare Elektronenpaarbindung (wie in H–F).`,
      `The rule of thumb says “ionic”, but ${semi ? 'neither of the two is a metal' : 'both are non-metals'}: it stays a strongly polar covalent bond (as in H–F).`,
    );
  } else if (rule !== 'ionic' && isMetal(a) !== isMetal(b) && d >= 1.2) {
    note = L('Metall und Nichtmetall, ΔEN knapp unter 1,7: Übergangsbereich, z. B. Aluminiumchlorid.', 'Metal and non-metal, ΔEN just below 1.7: transition zone, e.g. aluminium chloride.');
  } else if (rule === 'unpolar' && d > 0) {
    note = L('Kleine Differenz: Die Bindung gilt als (fast) unpolar.', 'Small difference: the bond counts as (almost) nonpolar.');
  }
  const negative: -1 | 0 | 1 = Math.abs(enA - enB) < 1e-9 ? -1 : enA > enB ? 0 : 1;
  return { a, b, enA, enB, d, rule, kind, negative, ionicity: ionicCharacter(d), note };
}

/**
 * Lage des bindenden Elektronenpaars zwischen A (0) und B (1).
 * 0,5 = genau in der Mitte; zum elektronegativeren Atom verschoben; bei
 * Ionenbindung ganz beim Anion.
 */
export function pairPosition(info: Pick<BondInfo, 'enA' | 'enB' | 'kind' | 'd'>): number {
  if (info.kind === 'ionic') return info.enB > info.enA ? 1 : 0;
  const s = 0.42 * Math.min(1, info.d / 1.9);
  return info.enB > info.enA ? 0.5 + s : 0.5 - s;
}

/** Lage auf der ΔEN-Skala 0 … 3,3 als Anteil */
export const SCALE_MAX = 3.3;
export const scaleFrac = (d: number): number => Math.max(0, Math.min(1, d / SCALE_MAX));

/** EN-Trend für die Tabelle: Anteil zwischen kleinstem und größtem Wert der Tabelle */
export function enFrac(symbol: string): number | null {
  const x = en(symbol);
  if (x === null) return null;
  const vals = EN_ELEMENTS.map((s) => en(s)!);
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  return (x - lo) / (hi - lo);
}

/** Werte einer Periode oder Gruppe (für das Balkendiagramm) */
export function trendRow(kind: 'period' | 'group', index: number): { s: string; en: number }[] {
  const cells = kind === 'period' ? (TABLE[index] ?? []) : TABLE.map((row) => row[index] ?? null);
  return cells.filter((s): s is string => s !== null && en(s) !== null).map((s) => ({ s, en: en(s)! }));
}

/* ------------------------------------------------------------------ */
/* Moleküle                                                            */
/* ------------------------------------------------------------------ */

export interface MolAtom {
  el: string;
  pos: Vec;
}

export interface Molecule {
  id: MoleculeId;
  f: string;
  name: Loc;
  atoms: MolAtom[];
  /** Bindungen als Atom-Indizes */
  bonds: [number, number, number?][];
  /** Richtungen freier Elektronenpaare am Zentralatom (Atom 0) */
  lone: Vec[];
  /** gemessenes Dipolmoment in Debye (Gasphase) */
  dipole: number;
  shape: Loc;
  note?: Loc;
}

export const MOLECULE_IDS = ['h2', 'cl2', 'hf', 'hcl', 'hbr', 'hi', 'h2o', 'nh3', 'ch4', 'co2', 'bf3', 'ccl4', 'chcl3', 'ch2cl2', 'ch3cl', 'so2'] as const;
export type MoleculeId = (typeof MOLECULE_IDS)[number];

const RAD = Math.PI / 180;
/** Tetraederrichtungen: eine nach oben, drei nach unten */
const TET: Vec[] = [
  [0, 1, 0],
  [Math.sqrt(8 / 9), -1 / 3, 0],
  [-Math.sqrt(2 / 9), -1 / 3, Math.sqrt(2 / 3)],
  [-Math.sqrt(2 / 9), -1 / 3, -Math.sqrt(2 / 3)],
];

/** Bindungslänge in Modelleinheiten (grob aus Kovalenzradien, 100 pm = 1) */
export function bondLen(a: string, b: string, order = 1): number {
  const r = (s: string) => elementBySymbol(s)?.radius ?? 75;
  const shrink = order === 2 ? 0.87 : order === 3 ? 0.78 : 1;
  return ((r(a) + r(b)) / 100) * shrink;
}

/** Zweiatomiges Molekül längs x */
function diatomic(a: string, b: string): MolAtom[] {
  const l = bondLen(a, b);
  return [
    { el: a, pos: [-l / 2, 0, 0] },
    { el: b, pos: [l / 2, 0, 0] },
  ];
}

/** Tetraedrisches Molekül: Zentralatom und vier Liganden (der erste nach oben) */
function tetra(center: string, ligands: string[]): MolAtom[] {
  return [{ el: center, pos: [0, 0, 0] }, ...ligands.map((el, i) => ({ el, pos: scale(TET[i]!, bondLen(center, el)) }))];
}

/** Gewinkeltes Molekül in der xy-Ebene, Liganden unten, Winkel in Grad */
function bent(center: string, lig: string, angle: number, order = 1): MolAtom[] {
  const h = (angle / 2) * RAD;
  const l = bondLen(center, lig, order);
  return [
    { el: center, pos: [0, 0, 0] },
    { el: lig, pos: [-Math.sin(h) * l, -Math.cos(h) * l, 0] },
    { el: lig, pos: [Math.sin(h) * l, -Math.cos(h) * l, 0] },
  ];
}

/** Pyramide: drei Liganden unten mit Winkel θ untereinander */
function pyramid(center: string, lig: string, angle: number): MolAtom[] {
  const c = Math.sqrt(Math.max(0, (2 * Math.cos(angle * RAD) + 1) / 3));
  const s = Math.sqrt(1 - c * c);
  const l = bondLen(center, lig);
  return [{ el: center, pos: [0, 0, 0] }, ...[0, 1, 2].map((i) => ({ el: lig, pos: scale([s * Math.cos(0.3 + (i * 2 * Math.PI) / 3), -c, s * Math.sin(0.3 + (i * 2 * Math.PI) / 3)] as Vec, l) }))];
}

function trigonal(center: string, lig: string): MolAtom[] {
  const l = bondLen(center, lig);
  return [{ el: center, pos: [0, 0, 0] }, ...[90, 210, 330].map((a) => ({ el: lig, pos: [Math.cos(a * RAD) * l, Math.sin(a * RAD) * l, 0] as Vec }))];
}

const star = (n: number): [number, number][] => Array.from({ length: n }, (_, i) => [0, i + 1] as [number, number]);

export const MOLECULES: Readonly<Record<MoleculeId, Molecule>> = {
  h2: { id: 'h2', f: 'H_2', name: L('Wasserstoff', 'hydrogen'), atoms: diatomic('H', 'H'), bonds: [[0, 1]], lone: [], dipole: 0, shape: L('zweiatomig', 'diatomic') },
  cl2: { id: 'cl2', f: 'Cl_2', name: L('Chlor', 'chlorine'), atoms: diatomic('Cl', 'Cl'), bonds: [[0, 1]], lone: [], dipole: 0, shape: L('zweiatomig', 'diatomic') },
  hf: { id: 'hf', f: 'HF', name: L('Fluorwasserstoff', 'hydrogen fluoride'), atoms: diatomic('H', 'F'), bonds: [[0, 1]], lone: [], dipole: 1.83, shape: L('zweiatomig', 'diatomic') },
  hcl: { id: 'hcl', f: 'HCl', name: L('Chlorwasserstoff', 'hydrogen chloride'), atoms: diatomic('H', 'Cl'), bonds: [[0, 1]], lone: [], dipole: 1.11, shape: L('zweiatomig', 'diatomic') },
  hbr: { id: 'hbr', f: 'HBr', name: L('Bromwasserstoff', 'hydrogen bromide'), atoms: diatomic('H', 'Br'), bonds: [[0, 1]], lone: [], dipole: 0.83, shape: L('zweiatomig', 'diatomic') },
  hi: { id: 'hi', f: 'HI', name: L('Iodwasserstoff', 'hydrogen iodide'), atoms: diatomic('H', 'I'), bonds: [[0, 1]], lone: [], dipole: 0.45, shape: L('zweiatomig', 'diatomic') },
  h2o: {
    id: 'h2o',
    f: 'H_2O',
    name: L('Wasser', 'water'),
    atoms: bent('O', 'H', 104.5),
    bonds: star(2),
    lone: [unit([0, 0.55, 0.8]), unit([0, 0.55, -0.8])],
    dipole: 1.85,
    shape: L('gewinkelt', 'bent'),
    note: L('Gewinkelt: Die beiden O–H-Dipole zeigen schräg nach oben, sie heben sich nicht auf.', 'Bent: the two O–H dipoles point obliquely upwards; they do not cancel.'),
  },
  nh3: {
    id: 'nh3',
    f: 'NH_3',
    name: L('Ammoniak', 'ammonia'),
    atoms: pyramid('N', 'H', 107),
    bonds: star(3),
    lone: [[0, 1, 0]],
    dipole: 1.47,
    shape: L('trigonal-pyramidal', 'trigonal pyramidal'),
    note: L('Pyramide: Die Summe der N–H-Dipole zeigt zur Spitze, zum N-Atom.', 'Pyramid: the sum of the N–H dipoles points to the apex, to the N atom.'),
  },
  ch4: {
    id: 'ch4',
    f: 'CH_4',
    name: L('Methan', 'methane'),
    atoms: tetra('C', ['H', 'H', 'H', 'H']),
    bonds: star(4),
    lone: [],
    dipole: 0,
    shape: L('tetraedrisch', 'tetrahedral'),
    note: L('C–H ist kaum polar, und die vier gleichen Dipole heben sich im Tetraeder auf.', 'C–H is hardly polar, and the four equal dipoles cancel in the tetrahedron.'),
  },
  co2: {
    id: 'co2',
    f: 'CO_2',
    name: L('Kohlenstoffdioxid', 'carbon dioxide'),
    atoms: [
      { el: 'C', pos: [0, 0, 0] },
      { el: 'O', pos: [-bondLen('C', 'O', 2), 0, 0] },
      { el: 'O', pos: [bondLen('C', 'O', 2), 0, 0] },
    ],
    bonds: [
      [0, 1, 2],
      [0, 2, 2],
    ],
    lone: [],
    dipole: 0,
    shape: L('linear', 'linear'),
    note: L('Zwei polare Bindungen, aber genau entgegengesetzt: Die Summe ist null.', 'Two polar bonds, but exactly opposite: the sum is zero.'),
  },
  bf3: {
    id: 'bf3',
    f: 'BF_3',
    name: L('Bortrifluorid', 'boron trifluoride'),
    atoms: trigonal('B', 'F'),
    bonds: star(3),
    lone: [],
    dipole: 0,
    shape: L('trigonal-planar', 'trigonal planar'),
    note: L('Drei stark polare Bindungen im Dreieck mit 120°: Sie heben sich auf.', 'Three strongly polar bonds in a triangle at 120°: they cancel.'),
  },
  ccl4: {
    id: 'ccl4',
    f: 'CCl_4',
    name: L('Tetrachlormethan', 'tetrachloromethane'),
    atoms: tetra('C', ['Cl', 'Cl', 'Cl', 'Cl']),
    bonds: star(4),
    lone: [],
    dipole: 0,
    shape: L('tetraedrisch', 'tetrahedral'),
    note: L('Vier gleiche polare C–Cl-Bindungen im Tetraeder: Die Summe ist null.', 'Four equal polar C–Cl bonds in a tetrahedron: the sum is zero.'),
  },
  chcl3: {
    id: 'chcl3',
    f: 'CHCl_3',
    name: L('Trichlormethan', 'trichloromethane'),
    atoms: tetra('C', ['H', 'Cl', 'Cl', 'Cl']),
    bonds: star(4),
    lone: [],
    dipole: 1.04,
    shape: L('tetraedrisch (verzerrt)', 'tetrahedral (distorted)'),
    note: L('Ein H statt Cl: Die Symmetrie ist gestört, es bleibt ein Dipol.', 'One H instead of Cl: the symmetry is broken, a dipole remains.'),
  },
  ch2cl2: {
    id: 'ch2cl2',
    f: 'CH_2Cl_2',
    name: L('Dichlormethan', 'dichloromethane'),
    atoms: tetra('C', ['H', 'H', 'Cl', 'Cl']),
    bonds: star(4),
    lone: [],
    dipole: 1.6,
    shape: L('tetraedrisch (verzerrt)', 'tetrahedral (distorted)'),
  },
  ch3cl: {
    id: 'ch3cl',
    f: 'CH_3Cl',
    name: L('Chlormethan', 'chloromethane'),
    atoms: tetra('C', ['Cl', 'H', 'H', 'H']),
    bonds: star(4),
    lone: [],
    dipole: 1.89,
    shape: L('tetraedrisch (verzerrt)', 'tetrahedral (distorted)'),
  },
  so2: {
    id: 'so2',
    f: 'SO_2',
    name: L('Schwefeldioxid', 'sulfur dioxide'),
    atoms: bent('S', 'O', 119, 2),
    bonds: [
      [0, 1, 2],
      [0, 2, 2],
    ],
    lone: [[0, 1, 0]],
    dipole: 1.63,
    shape: L('gewinkelt', 'bent'),
    note: L('Gewinkelt wie Wasser: Die S–O-Dipole heben sich nicht auf.', 'Bent like water: the S–O dipoles do not cancel.'),
  },
};

/** Formel mit hochgestellten Ziffern als Unicode (für Listen) */
export function pretty(f: string): string {
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  return f.replace(/_(\d+)/g, (_, d: string) => [...d].map((c) => SUB[Number(c)]).join(''));
}

export interface BondDipole {
  /** Atom am positiven Ende */
  from: number;
  /** Atom am negativen Ende */
  to: number;
  d: number;
  /** Vektor vom positiven zum negativen Ende, Länge ∝ ΔEN */
  v: Vec;
}

/** Pfeil-Länge je ΔEN in Modelleinheiten */
export const ARROW_SCALE = 0.75;

/** Bindungsdipole eines Moleküls (zum elektronegativeren Atom zeigend) */
export function bondDipoles(m: Molecule): BondDipole[] {
  const out: BondDipole[] = [];
  for (const [i, j] of m.bonds) {
    const a = m.atoms[i]!;
    const b = m.atoms[j]!;
    const d = deltaEN(a.el, b.el);
    if (d === 0) continue;
    const [from, to] = (en(b.el) ?? 0) > (en(a.el) ?? 0) ? [i, j] : [j, i];
    const dir = unit(sub(m.atoms[to]!.pos, m.atoms[from]!.pos));
    out.push({ from, to, d, v: scale(dir, d * ARROW_SCALE) });
  }
  return out;
}

/** Summe der Bindungsdipole */
export function dipoleSum(m: Molecule): Vec {
  return bondDipoles(m).reduce<Vec>((acc, b) => add(acc, b.v), [0, 0, 0]);
}

/** Betrag der Summe in ΔEN-Einheiten (auf drei Stellen) */
export function dipoleSize(m: Molecule): number {
  return Math.round((norm(dipoleSum(m)) / ARROW_SCALE) * 1000) / 1000;
}

/** Dipolmolekül nach der Vektorsumme? */
export const isDipole = (m: Molecule): boolean => dipoleSize(m) > 0.02;

/** Hat das Molekül mindestens eine polare Bindung? */
export const hasPolarBond = (m: Molecule): boolean => m.bonds.some(([i, j]) => deltaEN(m.atoms[i]!.el, m.atoms[j]!.el) >= LIMIT_POLAR);

/**
 * Partialladungen der Atome (Modell): Jede Bindung verschiebt eine Ladung q = Ionen-
 * charakter zum elektronegativeren Atom. Summe ist immer null.
 */
export function partialCharges(m: Molecule): number[] {
  const q = m.atoms.map(() => 0);
  for (const b of bondDipoles(m)) {
    const c = ionicCharacter(b.d);
    q[b.to]! -= c;
    q[b.from]! += c;
  }
  return q;
}

/** Ladungsschwerpunkte (positiv und negativ); null, wenn es keine Partialladungen gibt */
export function chargeCenters(m: Molecule): { plus: Vec; minus: Vec } | null {
  const q = partialCharges(m);
  let qp = 0;
  let qm = 0;
  let p: Vec = [0, 0, 0];
  let n: Vec = [0, 0, 0];
  q.forEach((x, i) => {
    if (x > 1e-9) {
      qp += x;
      p = add(p, scale(m.atoms[i]!.pos, x));
    } else if (x < -1e-9) {
      qm += -x;
      n = add(n, scale(m.atoms[i]!.pos, -x));
    }
  });
  if (qp < 1e-9 || qm < 1e-9) return null;
  return { plus: scale(p, 1 / qp), minus: scale(n, 1 / qm) };
}

/** Abstand der Ladungsschwerpunkte (Modelleinheiten); 0 = fallen zusammen */
export function centerGap(m: Molecule): number {
  const c = chargeCenters(m);
  return c ? Math.round(norm(sub(c.plus, c.minus)) * 1000) / 1000 : 0;
}

/**
 * Lage eines Pfeils beim Aneinanderhängen: Anfangspunkt des k-ten Pfeils, wenn alle
 * vorigen Kopf an Fuß gehängt sind (Start im Zentralatom bzw. Molekülmitte).
 */
export function chainStart(m: Molecule, k: number): Vec {
  const ds = bondDipoles(m);
  let p = moleculeCenter(m);
  for (let i = 0; i < k && i < ds.length; i++) p = add(p, ds[i]!.v);
  return p;
}

/** Mitte des Moleküls (Mittelwert der Atome; bei Zentralatom genau das Zentralatom) */
export function moleculeCenter(m: Molecule): Vec {
  if (m.atoms.length > 2) return m.atoms[0]!.pos;
  return scale(
    m.atoms.reduce<Vec>((a, x) => add(a, x.pos), [0, 0, 0]),
    1 / m.atoms.length,
  );
}

/** Ausdehnung (für das Einpassen) */
export function extent(m: Molecule): number {
  let r = 0.6;
  for (const a of m.atoms) r = Math.max(r, norm(sub(a.pos, moleculeCenter(m))));
  return r + 0.55;
}

/* ------------------------------------------------------------------ */
/* Flüssigkeitsstrahl                                                  */
/* ------------------------------------------------------------------ */

export const LIQUID_IDS = ['wasser', 'ethanol', 'aceton', 'heptan', 'cyclohexan'] as const;
export type LiquidId = (typeof LIQUID_IDS)[number];

export type Glyph = 'water' | 'ethanol' | 'acetone' | 'zigzag' | 'ring';

export interface Liquid {
  id: LiquidId;
  name: Loc;
  f: string;
  /** Dipolmoment eines Moleküls (Debye, Gasphase) */
  dipole: number;
  /** relative Ablenkung im Versuch (qualitativ, Wasser = 1) */
  deflect: number;
  glyph: Glyph;
  note: Loc;
}

export const LIQUIDS: Readonly<Record<LiquidId, Liquid>> = {
  wasser: { id: 'wasser', name: L('Wasser', 'water'), f: 'H_2O', dipole: 1.85, deflect: 1, glyph: 'water', note: L('Dipolmoleküle: deutlich abgelenkt.', 'Dipole molecules: clearly deflected.') },
  ethanol: {
    id: 'ethanol',
    name: L('Ethanol', 'ethanol'),
    f: 'C_2H_5OH',
    dipole: 1.69,
    deflect: 0.7,
    glyph: 'ethanol',
    note: L('Polare O–H-Gruppe, unpolarer Rest: abgelenkt, etwas schwächer als Wasser.', 'Polar O–H group, nonpolar rest: deflected, a little less than water.'),
  },
  aceton: {
    id: 'aceton',
    name: L('Aceton (Propanon)', 'acetone (propanone)'),
    f: 'C_3H_6O',
    dipole: 2.88,
    deflect: 0.85,
    glyph: 'acetone',
    note: L('Stark polare C=O-Gruppe: deutlich abgelenkt.', 'Strongly polar C=O group: clearly deflected.'),
  },
  heptan: {
    id: 'heptan',
    name: L('Heptan', 'heptane'),
    f: 'C_7H_16',
    dipole: 0,
    deflect: 0.04,
    glyph: 'zigzag',
    note: L('Nur C–C- und C–H-Bindungen: keine Dipolmoleküle, praktisch keine Ablenkung.', 'Only C–C and C–H bonds: no dipole molecules, practically no deflection.'),
  },
  cyclohexan: {
    id: 'cyclohexan',
    name: L('Cyclohexan', 'cyclohexane'),
    f: 'C_6H_12',
    dipole: 0,
    deflect: 0.04,
    glyph: 'ring',
    note: L('Unpolarer Ring: praktisch keine Ablenkung.', 'Nonpolar ring: practically no deflection.'),
  },
};

export type Charge = 'plus' | 'minus' | 'aus';

/** Größte seitliche Auslenkung des Strahls (px bei Abstand `dist` cm), immer zum Stab hin */
export function jetDeflection(l: Liquid, charge: Charge, dist: number): number {
  if (charge === 'aus') return 0;
  const d = Math.max(1, dist);
  return Math.min(70, 52 * l.deflect * (3 / d) ** 2);
}

/** Seitliche Auslenkung des Strahls in der Höhe y (0 = Bürettenspitze), Stab bei yRod */
export function jetOffset(y: number, yRod: number, max: number, width = 26): number {
  if (max === 0) return 0;
  const s = 1 / (1 + Math.exp(-(y - yRod) / width));
  // unterhalb des Stabs fliegt der Strahl schräg weiter
  const past = Math.max(0, y - yRod) / 400;
  return max * (s + past * 0.6);
}

/** Wie stark die Moleküle ausgerichtet sind (0 … 1), abhängig von Dipol und Feld */
export function alignment(l: Liquid, charge: Charge, dist: number): number {
  if (charge === 'aus' || l.dipole === 0) return 0;
  return Math.min(0.92, 0.25 + 0.5 * (l.dipole / 1.85) * (3 / Math.max(1, dist)));
}

/* ------------------------------------------------------------------ */
/* Aufgaben                                                            */
/* ------------------------------------------------------------------ */

export const TASK_KINDS = ['deltaen', 'bondtype', 'negend', 'mosten', 'dipole', 'predictjet', 'order', 'ccl4', 'shape', 'charge', 'noflow', 'predicthx'] as const;
export type TaskKind = (typeof TASK_KINDS)[number];

export interface PolTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  /** erlaubte Abweichung */
  tol: number;
  solution: Loc;
  predict?: boolean;
  /** Molekül, das nach dem Lösen gezeigt wird */
  show?: MoleculeId;
  /** Bindung, die nach dem Lösen gezeigt wird */
  bond?: [string, string];
}

/** Pseudozufall mit Startwert */
export function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function pickOf<T>(r: () => number, xs: readonly T[]): T {
  return xs[Math.floor(r() * xs.length) % xs.length]!;
}

function shuffle(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

/** Zahl mit Komma (de) bzw. Punkt (en), zwei Stellen */
export function num(x: number, lang: 'de' | 'en', digits = 2): string {
  const t = x.toFixed(digits);
  return lang === 'de' ? t.replace('.', ',') : t;
}

const both = (f: (lang: 'de' | 'en') => string): Loc => ({ de: f('de'), en: f('en') });

/** Bindungspaare für Aufgaben */
const PAIRS: [string, string][] = [
  ['H', 'Cl'],
  ['O', 'H'],
  ['C', 'H'],
  ['Na', 'Cl'],
  ['N', 'H'],
  ['C', 'O'],
  ['H', 'Br'],
  ['K', 'F'],
  ['C', 'Cl'],
  ['Mg', 'O'],
  ['Cl', 'Cl'],
  ['S', 'H'],
];

export function makeTask(n: number): PolTask {
  const idx = Math.max(1, Math.round(n)) - 1;
  const kind = TASK_KINDS[idx % TASK_KINDS.length]!;
  const r = rng(n * 7907 + 29);
  const level: 1 | 2 = TASK_KINDS.indexOf(kind) < 6 ? 1 : 2;
  switch (kind) {
    case 'deltaen': {
      const [a, b] = pickOf(
        r,
        PAIRS.filter(([x, y]) => x !== y),
      );
      const d = deltaEN(a, b);
      return {
        kind,
        level,
        text: both((lg) =>
          lg === 'de'
            ? `Berechne ΔEN für die Bindung ${a}–${b}. (EN: ${a} ${num(en(a)!, lg)}, ${b} ${num(en(b)!, lg)})`
            : `Calculate ΔEN for the bond ${a}–${b}. (EN: ${a} ${num(en(a)!, lg)}, ${b} ${num(en(b)!, lg)})`,
        ),
        answer: d,
        tol: 0.006,
        solution: both((lg) =>
          lg === 'de'
            ? `ΔEN = |${num(en(a)!, lg)} − ${num(en(b)!, lg)}| = ${num(d, lg)}. Man zieht immer den kleineren vom größeren Wert ab.`
            : `ΔEN = |${num(en(a)!, lg)} − ${num(en(b)!, lg)}| = ${num(d, lg)}. Always subtract the smaller from the larger value.`,
        ),
        bond: [a, b],
      };
    }
    case 'bondtype': {
      const [a, b] = pickOf(r, PAIRS);
      const info = bondInfo(a, b);
      const order: BondKind[] = ['unpolar', 'polar', 'ionic'];
      return {
        kind,
        level,
        text: both((lg) => (lg === 'de' ? `Welche Bindung liegt zwischen ${a} und ${b} vor? (ΔEN = ${num(info.d, lg)})` : `Which bond forms between ${a} and ${b}? (ΔEN = ${num(info.d, lg)})`)),
        choices: order.map((k) => KIND_NAMES[k]),
        answer: order.indexOf(info.kind) + 1,
        tol: 0.01,
        solution: both((lg) => {
          const k = KIND_NAMES[info.kind][lg];
          return lg === 'de'
            ? `ΔEN = ${num(info.d, lg)}: ${k}. Faustregel: unter 0,4 unpolar, 0,4 bis 1,7 polar, darüber ionisch (zwischen Metall und Nichtmetall).`
            : `ΔEN = ${num(info.d, lg)}: ${k}. Rule of thumb: below 0.4 nonpolar, 0.4 to 1.7 polar, above that ionic (between a metal and a non-metal).`;
        }),
        bond: [a, b],
      };
    }
    case 'negend': {
      const [a, b] = pickOf(
        r,
        PAIRS.filter(([x, y]) => deltaEN(x, y) >= LIMIT_POLAR && kindByRule(deltaEN(x, y)) !== 'ionic'),
      );
      const neg = en(a)! > en(b)! ? 1 : 2;
      const negEl = neg === 1 ? a : b;
      return {
        kind,
        level,
        text: L(`Welches Atom trägt in der Bindung ${a}–${b} die negative Teilladung δ−?`, `Which atom carries the negative partial charge δ− in the bond ${a}–${b}?`),
        choices: [L(`${a} (${elementName(a).de})`, `${a} (${elementName(a).en})`), L(`${b} (${elementName(b).de})`, `${b} (${elementName(b).en})`)],
        answer: neg,
        tol: 0.01,
        solution: L(
          `${negEl} hat die größere Elektronegativität. Es zieht das bindende Elektronenpaar stärker an und erhält δ−.`,
          `${negEl} has the higher electronegativity. It attracts the bonding pair more strongly and gets δ−.`,
        ),
        bond: [a, b],
      };
    }
    case 'mosten': {
      const sets: string[][] = [
        ['N', 'O', 'C'],
        ['Cl', 'Br', 'I'],
        ['Na', 'Mg', 'Al'],
        ['S', 'Cl', 'P'],
        ['H', 'C', 'F'],
      ];
      const set = pickOf(r, sets);
      const best = set.reduce((x, y) => (en(y)! > en(x)! ? y : x));
      const choices = set.map((s) => L(`${s} (${elementName(s).de})`, `${s} (${elementName(s).en})`));
      return {
        kind,
        level,
        text: L(`Welches Element hat die größte Elektronegativität: ${set.join(', ')}?`, `Which element has the highest electronegativity: ${set.join(', ')}?`),
        choices,
        answer: set.indexOf(best) + 1,
        tol: 0.01,
        solution: L(
          `${best}. Im Periodensystem steigt die Elektronegativität nach rechts (mehr Protonen bei gleicher Schalenzahl) und nach oben (Elektronen näher am Kern).`,
          `${best}. In the periodic table electronegativity increases to the right (more protons, same number of shells) and upwards (electrons closer to the nucleus).`,
        ),
      };
    }
    case 'dipole': {
      const id = pickOf(r, ['h2o', 'co2', 'ccl4', 'nh3', 'bf3', 'hcl'] as const);
      const m = MOLECULES[id];
      const yes = isDipole(m);
      return {
        kind,
        level,
        text: L(`Ist ${pretty(m.f)} (${m.name.de}) ein Dipolmolekül?`, `Is ${pretty(m.f)} (${m.name.en}) a dipole molecule?`),
        choices: [L('ja', 'yes'), L('nein', 'no')],
        answer: yes ? 1 : 2,
        tol: 0.01,
        solution: yes
          ? L(
              `Ja. Die Bindungen sind polar, und die Gestalt (${m.shape.de}) lässt die Dipole nicht verschwinden.`,
              `Yes. The bonds are polar and the shape (${m.shape.en}) does not let the dipoles cancel.`,
            )
          : L(
              `Nein. Die Bindungen sind polar, aber die Gestalt (${m.shape.de}) ist symmetrisch: Die Dipole heben sich auf.`,
              `No. The bonds are polar, but the shape (${m.shape.en}) is symmetrical: the dipoles cancel.`,
            ),
        show: id,
      };
    }
    case 'predictjet':
      return {
        kind,
        level,
        predict: true,
        text: L(
          'Vermute zuerst: Ein Wasserstrahl läuft an einem positiv geladenen Glasstab vorbei. Was passiert?',
          'Predict first: a jet of water runs past a positively charged glass rod. What happens?',
        ),
        choices: [
          L('Der Strahl wird zum Stab hin abgelenkt.', 'The jet is bent towards the rod.'),
          L('Der Strahl wird vom Stab weggedrückt.', 'The jet is pushed away from the rod.'),
          L('Nichts, Wasser ist ungeladen.', 'Nothing, water is uncharged.'),
        ],
        answer: 1,
        tol: 0.01,
        solution: L(
          'Er wird angezogen – wie beim negativ geladenen Stab. Die Wassermoleküle drehen ihre δ−-Seite zum Stab. Die nahe Seite wird stärker angezogen, als die ferne abgestoßen wird.',
          'It is attracted – just as with a negatively charged rod. The water molecules turn their δ− side towards the rod. The near side is attracted more strongly than the far side is repelled.',
        ),
        show: 'h2o',
      };
    case 'order': {
      const set: [string, string][] = pickOf(r, [
        [
          ['H', 'F'],
          ['H', 'Cl'],
          ['H', 'I'],
        ],
        [
          ['C', 'H'],
          ['N', 'H'],
          ['O', 'H'],
        ],
        [
          ['C', 'O'],
          ['C', 'Cl'],
          ['C', 'H'],
        ],
      ] as [string, string][][]);
      const best = set.reduce((x, y) => (deltaEN(y[0], y[1]) > deltaEN(x[0], x[1]) ? y : x));
      return {
        kind,
        level,
        text: L(`Welche Bindung ist am stärksten polar: ${set.map(([a, b]) => `${a}–${b}`).join(', ')}?`, `Which bond is most polar: ${set.map(([a, b]) => `${a}–${b}`).join(', ')}?`),
        choices: set.map(([a, b]) => L(`${a}–${b}`, `${a}–${b}`)),
        answer: set.indexOf(best) + 1,
        tol: 0.01,
        solution: both((lg) => {
          const list = set.map(([a, b]) => `${a}–${b} ${num(deltaEN(a, b), lg)}`).join(', ');
          return lg === 'de' ? `Größte Differenz gewinnt: ${list}.` : `Largest difference wins: ${list}.`;
        }),
        bond: best,
      };
    }
    case 'ccl4':
      return {
        kind,
        level,
        text: L('Welches der beiden Moleküle ist ein Dipolmolekül: CCl₄ oder CHCl₃?', 'Which of the two molecules is a dipole molecule: CCl₄ or CHCl₃?'),
        choices: [L('CCl₄', 'CCl₄'), L('CHCl₃', 'CHCl₃'), L('beide', 'both'), L('keines', 'neither')],
        answer: 2,
        tol: 0.01,
        solution: L(
          'CHCl₃. In CCl₄ zeigen vier gleiche Dipole in die Ecken eines Tetraeders und heben sich auf. In CHCl₃ ist eine Ecke ein H-Atom – die Symmetrie ist gestört.',
          'CHCl₃. In CCl₄ four equal dipoles point to the corners of a tetrahedron and cancel. In CHCl₃ one corner is an H atom – the symmetry is broken.',
        ),
        show: 'chcl3',
      };
    case 'shape':
      return {
        kind,
        level,
        text: L('BF₃ und NH₃ haben je drei polare Bindungen. Warum ist nur NH₃ ein Dipolmolekül?', 'BF₃ and NH₃ both have three polar bonds. Why is only NH₃ a dipole molecule?'),
        choices: [
          L('NH₃ ist pyramidal, BF₃ eben mit 120°.', 'NH₃ is pyramidal, BF₃ is flat with 120°.'),
          L('N–H ist polarer als B–F.', 'N–H is more polar than B–F.'),
          L('BF₃ hat keine polaren Bindungen.', 'BF₃ has no polar bonds.'),
        ],
        answer: 1,
        tol: 0.01,
        solution: L(
          'Die Gestalt entscheidet. In BF₃ liegen die drei Dipole in einer Ebene mit 120° und heben sich auf. NH₃ ist eine Pyramide, die Dipole zeigen alle etwas nach oben zum N-Atom. (B–F ist sogar polarer als N–H.)',
          'The shape decides. In BF₃ the three dipoles lie in a plane at 120° and cancel. NH₃ is a pyramid; all dipoles point a little upwards to the N atom. (B–F is even more polar than N–H.)',
        ),
        show: 'nh3',
      };
    case 'charge':
      return {
        kind,
        level,
        text: L(
          'Ein Wassermolekül hat δ− am O-Atom und δ+ an beiden H-Atomen. Wie groß ist die Gesamtladung des Moleküls?',
          'A water molecule has δ− on the O atom and δ+ on both H atoms. What is the total charge of the molecule?',
        ),
        answer: 0,
        tol: 0.01,
        solution: L(
          '0. Die Teilladungen gleichen sich aus: Das Molekül ist neutral, aber die Ladung ist ungleich verteilt. Ein Dipolmolekül ist kein Ion.',
          '0. The partial charges balance: the molecule is neutral, but the charge is unevenly distributed. A dipole molecule is not an ion.',
        ),
        show: 'h2o',
      };
    case 'noflow': {
      const ids: LiquidId[] = pickOf(r, [
        ['wasser', 'heptan', 'ethanol'],
        ['aceton', 'wasser', 'cyclohexan'],
        ['heptan', 'ethanol', 'aceton'],
      ] as LiquidId[][]);
      const none = ids.find((id) => LIQUIDS[id].dipole === 0)!;
      return {
        kind,
        level,
        text: L(`Welcher Flüssigkeitsstrahl wird von einem geladenen Stab kaum abgelenkt?`, `Which liquid jet is hardly deflected by a charged rod?`),
        choices: ids.map((id) => LIQUIDS[id].name),
        answer: ids.indexOf(none) + 1,
        tol: 0.01,
        solution: L(`${LIQUIDS[none].name.de}. ${LIQUIDS[none].note.de}`, `${LIQUIDS[none].name.en}. ${LIQUIDS[none].note.en}`),
      };
    }
    case 'predicthx':
      return {
        kind,
        level,
        predict: true,
        text: L('Vermute zuerst: Welches Molekül hat den größten Bindungsdipol?', 'Predict first: which molecule has the largest bond dipole?'),
        choices: [L('HF', 'HF'), L('HCl', 'HCl'), L('HBr', 'HBr'), L('HI', 'HI')],
        answer: 1,
        tol: 0.01,
        solution: both((lg) => {
          const list = ['F', 'Cl', 'Br', 'I'].map((x) => `H–${x} ${num(deltaEN('H', x), lg)}`).join(', ');
          return lg === 'de'
            ? `HF. Die EN nimmt in der Gruppe von oben nach unten ab: ${list}. Gemessen: HF 1,83 D, HCl 1,11 D, HBr 0,83 D, HI 0,45 D.`
            : `HF. EN decreases down the group: ${list}. Measured: HF 1.83 D, HCl 1.11 D, HBr 0.83 D, HI 0.45 D.`;
        }),
        show: 'hf',
      };
  }
}

export function parseAnswer(input: string): number | null {
  const s = input.trim().replace(',', '.').replace('−', '-');
  if (!s) return null;
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: PolTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  return Math.abs(x - task.answer) < task.tol;
}
