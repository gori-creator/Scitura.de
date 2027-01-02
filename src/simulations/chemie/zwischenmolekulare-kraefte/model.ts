/**
 * Rechenlogik für „Zwischenmolekulare Kräfte und Siedetemperaturen“: Stoffdaten
 * (Siede- und Schmelztemperaturen bei 1013 hPa, gerundet), Art der Kräfte,
 * Molekülbilder in 2D, Reihen für Diagramme, Vergleiche, ein einfaches Modell
 * für Verdunsten und Sieden sowie Übungsaufgaben.
 */
import { elementBySymbol, molarMass, parseFormula } from '../../../sim-core/chem';

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/* ------------------------------------------------------------------ */
/* Molekülbilder (2D, 100 pm = 1)                                      */
/* ------------------------------------------------------------------ */

export interface Atom2 {
  el: string;
  x: number;
  y: number;
}

export interface Layout {
  atoms: Atom2[];
  bonds: [number, number, number][];
  /** H-Atome, die an N, O oder F gebunden sind (Donor) */
  donors: number[];
  /** N-, O- oder F-Atome mit freiem Elektronenpaar (Akzeptor) */
  acceptors: number[];
  /** Atom am negativen Ende (Dipol), −1 ohne Dipol */
  minus: number;
  /** Atome am positiven Ende */
  plus: number[];
  /** wenn true, werden die H-Atome nicht gezeichnet (Gerüst) */
  skeleton?: boolean;
}

const rad = (el: string) => (elementBySymbol(el)?.radius ?? 100) / 100;
const len = (a: string, b: string, order = 1) => (rad(a) + rad(b)) * (order === 2 ? 0.87 : 1);

function single(el: string): Layout {
  return { atoms: [{ el, x: 0, y: 0 }], bonds: [], donors: [], acceptors: [], minus: -1, plus: [] };
}

function diatomic(a: string, b: string, polar: boolean): Layout {
  const l = len(a, b);
  const atoms = [
    { el: a, x: -l / 2, y: 0 },
    { el: b, x: l / 2, y: 0 },
  ];
  const hb = a === 'H' && b === 'F';
  return { atoms, bonds: [[0, 1, 1]], donors: hb ? [0] : [], acceptors: hb ? [1] : [], minus: polar ? 1 : -1, plus: polar ? [0] : [] };
}

/** Zentralatom mit H-Atomen: 2 gewinkelt, 3 „Pyramide“ (drittes H vorn), 4 Kreuz */
function hydride(center: string, n: number, polar: boolean, hbond: boolean): Layout {
  const l = len(center, 'H');
  const angles = n === 2 ? [232, 308] : n === 3 ? [215, 325, 270] : [45, 135, 225, 315];
  const atoms: Atom2[] = [{ el: center, x: 0, y: 0 }];
  for (const a of angles) {
    const s = n === 3 && a === 270 ? 0.62 : 1;
    atoms.push({ el: 'H', x: Math.cos((a * Math.PI) / 180) * l * s, y: Math.sin((a * Math.PI) / 180) * l * s });
  }
  const hs = angles.map((_, i) => i + 1);
  return {
    atoms,
    bonds: hs.map((i) => [0, i, 1] as [number, number, number]),
    donors: hbond ? hs : [],
    acceptors: hbond ? [0] : [],
    minus: polar ? 0 : -1,
    plus: polar ? hs : [],
  };
}

/** Kette aus n C-Atomen (Zickzack, nur Gerüst); Verzweigungen als [an Atom, Richtung oben/unten] */
function chain(n: number, branches: [number, 1 | -1][] = []): Layout {
  const l = len('C', 'C');
  const dx = l * Math.cos((35 * Math.PI) / 180);
  const dy = l * Math.sin((35 * Math.PI) / 180);
  const atoms: Atom2[] = [];
  for (let i = 0; i < n; i++) atoms.push({ el: 'C', x: (i - (n - 1) / 2) * dx, y: i % 2 ? dy / 2 : -dy / 2 });
  const bonds: [number, number, number][] = [];
  for (let i = 1; i < n; i++) bonds.push([i - 1, i, 1]);
  for (const [at, dir] of branches) {
    const a = atoms[at]!;
    atoms.push({ el: 'C', x: a.x, y: a.y + dir * l });
    bonds.push([at, atoms.length - 1, 1]);
  }
  return { atoms, bonds, donors: [], acceptors: [], minus: -1, plus: [], skeleton: true };
}

/** Kette mit O-Atom; `oh` = O trägt ein H (Alkohol), `keto` = C=O an Atom `at` */
function oxygenChain(kind: 'alcohol' | 'ether' | 'ketone', nC: number): Layout {
  const l = len('C', 'C');
  const dx = l * Math.cos((35 * Math.PI) / 180);
  const dy = l * Math.sin((35 * Math.PI) / 180);
  const atoms: Atom2[] = [];
  const bonds: [number, number, number][] = [];
  if (kind === 'ketone') {
    // C–C(=O)–C
    atoms.push({ el: 'C', x: -dx, y: dy / 2 }, { el: 'C', x: 0, y: -dy / 2 }, { el: 'C', x: dx, y: dy / 2 }, { el: 'O', x: 0, y: -dy / 2 - len('C', 'O', 2) });
    bonds.push([0, 1, 1], [1, 2, 1], [1, 3, 2]);
    return { atoms, bonds, donors: [], acceptors: [3], minus: 3, plus: [1], skeleton: true };
  }
  const seq = kind === 'ether' ? ['C', 'O', 'C'] : [...Array.from({ length: nC }, () => 'C'), 'O'];
  seq.forEach((el, i) => atoms.push({ el, x: (i - (seq.length - 1) / 2) * dx, y: i % 2 ? dy / 2 : -dy / 2 }));
  for (let i = 1; i < seq.length; i++) bonds.push([i - 1, i, 1]);
  const o = seq.indexOf('O');
  if (kind === 'alcohol') {
    const O = atoms[o]!;
    atoms.push({ el: 'H', x: O.x + len('O', 'H') * 0.8, y: O.y + (o % 2 ? 1 : -1) * len('O', 'H') * 0.55 });
    bonds.push([o, atoms.length - 1, 1]);
    return { atoms, bonds, donors: [atoms.length - 1], acceptors: [o], minus: o, plus: [atoms.length - 1], skeleton: true };
  }
  return { atoms, bonds, donors: [], acceptors: [o], minus: o, plus: [0, 2], skeleton: true };
}

/* ------------------------------------------------------------------ */
/* Stoffe                                                              */
/* ------------------------------------------------------------------ */

export const SUBSTANCE_IDS = [
  'ch4',
  'sih4',
  'geh4',
  'snh4',
  'nh3',
  'ph3',
  'ash3',
  'sbh3',
  'h2o',
  'h2s',
  'h2se',
  'h2te',
  'hf',
  'hcl',
  'hbr',
  'hi',
  'c2h6',
  'c3h8',
  'c4h10',
  'c5h12',
  'c6h14',
  'c7h16',
  'c8h18',
  'c9h20',
  'c10h22',
  'ipentan',
  'neopentan',
  'f2',
  'cl2',
  'br2',
  'i2',
  'he',
  'ne',
  'ar',
  'kr',
  'xe',
  'ethanol',
  'dme',
  'aceton',
  'propanol',
] as const;
export type SubstanceId = (typeof SUBSTANCE_IDS)[number];

export type Force = 'vdw' | 'dipole' | 'hbond';

export interface Substance {
  id: SubstanceId;
  /** Formel zum Anzeigen (mit `_n`) */
  f: string;
  /** Summenformel zum Rechnen */
  calc: string;
  name: Loc;
  /** Siedetemperatur (°C, 1013 hPa) */
  bp: number;
  /** Schmelztemperatur (°C) */
  mp: number;
  /** Dipolmolekül? */
  polar: boolean;
  layout: Layout;
  note?: Loc;
}

const S = (id: SubstanceId, f: string, calc: string, name: Loc, bp: number, mp: number, polar: boolean, layout: Layout, note?: Loc): Substance => ({ id, f, calc, name, bp, mp, polar, layout, note });

export const SUBSTANCES: Readonly<Record<SubstanceId, Substance>> = {
  ch4: S('ch4', 'CH_4', 'CH4', L('Methan', 'methane'), -162, -182, false, hydride('C', 4, false, false)),
  sih4: S('sih4', 'SiH_4', 'SiH4', L('Silan', 'silane'), -112, -185, false, hydride('Si', 4, false, false)),
  geh4: S('geh4', 'GeH_4', 'GeH4', L('German', 'germane'), -88, -165, false, hydride('Ge', 4, false, false)),
  snh4: S('snh4', 'SnH_4', 'SnH4', L('Stannan', 'stannane'), -52, -146, false, hydride('Sn', 4, false, false)),
  nh3: S('nh3', 'NH_3', 'NH3', L('Ammoniak', 'ammonia'), -33, -78, true, hydride('N', 3, true, true), L('Wasserstoffbrücken: siedet höher als PH₃.', 'Hydrogen bonds: boils higher than PH₃.')),
  ph3: S('ph3', 'PH_3', 'PH3', L('Phosphan', 'phosphine'), -88, -133, true, hydride('P', 3, true, false)),
  ash3: S('ash3', 'AsH_3', 'AsH3', L('Arsan', 'arsine'), -62, -117, true, hydride('As', 3, true, false)),
  sbh3: S('sbh3', 'SbH_3', 'SbH3', L('Stiban', 'stibine'), -17, -88, true, hydride('Sb', 3, true, false)),
  h2o: S(
    'h2o',
    'H_2O',
    'H2O',
    L('Wasser', 'water'),
    100,
    0,
    true,
    hydride('O', 2, true, true),
    L('Bis zu vier Wasserstoffbrücken je Molekül: weit höher als erwartet.', 'Up to four hydrogen bonds per molecule: far higher than expected.'),
  ),
  h2s: S('h2s', 'H_2S', 'H2S', L('Schwefelwasserstoff', 'hydrogen sulfide'), -60, -86, true, hydride('S', 2, true, false)),
  h2se: S('h2se', 'H_2Se', 'H2Se', L('Selenwasserstoff', 'hydrogen selenide'), -41, -66, true, hydride('Se', 2, true, false)),
  h2te: S('h2te', 'H_2Te', 'H2Te', L('Tellurwasserstoff', 'hydrogen telluride'), -2, -49, true, hydride('Te', 2, true, false)),
  hf: S('hf', 'HF', 'HF', L('Fluorwasserstoff', 'hydrogen fluoride'), 20, -84, true, diatomic('H', 'F', true), L('Wasserstoffbrücken in Zickzack-Ketten.', 'Hydrogen bonds in zigzag chains.')),
  hcl: S('hcl', 'HCl', 'HCl', L('Chlorwasserstoff', 'hydrogen chloride'), -85, -114, true, diatomic('H', 'Cl', true)),
  hbr: S('hbr', 'HBr', 'HBr', L('Bromwasserstoff', 'hydrogen bromide'), -67, -87, true, diatomic('H', 'Br', true)),
  hi: S('hi', 'HI', 'HI', L('Iodwasserstoff', 'hydrogen iodide'), -35, -51, true, diatomic('H', 'I', true)),
  c2h6: S('c2h6', 'C_2H_6', 'C2H6', L('Ethan', 'ethane'), -89, -183, false, chain(2)),
  c3h8: S('c3h8', 'C_3H_8', 'C3H8', L('Propan', 'propane'), -42, -188, false, chain(3)),
  c4h10: S('c4h10', 'C_4H_10', 'C4H10', L('Butan', 'butane'), -1, -138, false, chain(4)),
  c5h12: S('c5h12', 'C_5H_12', 'C5H12', L('Pentan', 'pentane'), 36, -130, false, chain(5), L('Lange Kette, große Kontaktfläche.', 'Long chain, large contact area.')),
  c6h14: S('c6h14', 'C_6H_14', 'C6H14', L('Hexan', 'hexane'), 69, -95, false, chain(6)),
  c7h16: S('c7h16', 'C_7H_16', 'C7H16', L('Heptan', 'heptane'), 98, -91, false, chain(7)),
  c8h18: S('c8h18', 'C_8H_18', 'C8H18', L('Octan', 'octane'), 126, -57, false, chain(8)),
  c9h20: S('c9h20', 'C_9H_20', 'C9H20', L('Nonan', 'nonane'), 151, -54, false, chain(9)),
  c10h22: S('c10h22', 'C_10H_22', 'C10H22', L('Decan', 'decane'), 174, -30, false, chain(10)),
  ipentan: S('ipentan', 'C_5H_12', 'C5H12', L('2-Methylbutan', '2-methylbutane'), 28, -160, false, chain(4, [[1, -1]]), L('Eine Verzweigung: etwas kompakter.', 'One branch: a little more compact.')),
  neopentan: S(
    'neopentan',
    'C_5H_12',
    'C5H12',
    L('2,2-Dimethylpropan', '2,2-dimethylpropane'),
    10,
    -17,
    false,
    chain(3, [
      [1, -1],
      [1, 1],
    ]),
    L('Fast kugelig: kleine Kontaktfläche.', 'Almost spherical: small contact area.'),
  ),
  f2: S('f2', 'F_2', 'F2', L('Fluor', 'fluorine'), -188, -220, false, diatomic('F', 'F', false)),
  cl2: S('cl2', 'Cl_2', 'Cl2', L('Chlor', 'chlorine'), -34, -101, false, diatomic('Cl', 'Cl', false)),
  br2: S('br2', 'Br_2', 'Br2', L('Brom', 'bromine'), 59, -7, false, diatomic('Br', 'Br', false)),
  i2: S(
    'i2',
    'I_2',
    'I2',
    L('Iod', 'iodine'),
    184,
    114,
    false,
    diatomic('I', 'I', false),
    L('Viele Elektronen, große Wolke: bei Raumtemperatur fest.', 'Many electrons, large cloud: solid at room temperature.'),
  ),
  he: S(
    'he',
    'He',
    'He',
    L('Helium', 'helium'),
    -269,
    -272,
    false,
    single('He'),
    L('Nur zwei Elektronen: die kleinsten Van-der-Waals-Kräfte.', 'Only two electrons: the weakest van der Waals forces.'),
  ),
  ne: S('ne', 'Ne', 'Ne', L('Neon', 'neon'), -246, -249, false, single('Ne')),
  ar: S('ar', 'Ar', 'Ar', L('Argon', 'argon'), -186, -189, false, single('Ar')),
  kr: S('kr', 'Kr', 'Kr', L('Krypton', 'krypton'), -153, -157, false, single('Kr')),
  xe: S('xe', 'Xe', 'Xe', L('Xenon', 'xenon'), -108, -112, false, single('Xe')),
  ethanol: S('ethanol', 'C_2H_5OH', 'C2H6O', L('Ethanol', 'ethanol'), 78, -114, true, oxygenChain('alcohol', 2), L('O–H-Gruppe: Wasserstoffbrücken.', 'O–H group: hydrogen bonds.')),
  dme: S(
    'dme',
    'CH_3OCH_3',
    'C2H6O',
    L('Dimethylether', 'dimethyl ether'),
    -24,
    -141,
    true,
    oxygenChain('ether', 2),
    L('Polar, aber kein H am O: keine Wasserstoffbrücken untereinander.', 'Polar, but no H on the O: no hydrogen bonds between its molecules.'),
  ),
  aceton: S(
    'aceton',
    'CH_3COCH_3',
    'C3H6O',
    L('Aceton (Propanon)', 'acetone (propanone)'),
    56,
    -95,
    true,
    oxygenChain('ketone', 3),
    L('Stark polare C=O-Gruppe: Dipol-Dipol-Kräfte.', 'Strongly polar C=O group: dipole-dipole forces.'),
  ),
  propanol: S('propanol', 'C_3H_7OH', 'C3H8O', L('Propan-1-ol', 'propan-1-ol'), 97, -126, true, oxygenChain('alcohol', 3)),
};

/** Formel mit tiefgestellten Ziffern */
export function pretty(f: string): string {
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  return f.replace(/_(\d+)/g, (_, d: string) => [...d].map((c) => SUB[Number(c)]).join(''));
}

/** Molare Masse (g/mol) aus der Kern-Tabelle */
export const massOf = (s: Substance): number => molarMass(s.calc);

/** Zahl der Elektronen im Molekül (Summe der Ordnungszahlen) */
export function electronsOf(s: Substance): number {
  const f = parseFormula(s.calc);
  return Object.entries(f.atoms).reduce((acc, [el, n]) => acc + (elementBySymbol(el)?.z ?? 0) * n, 0);
}

/** Wirkende Kräfte (Van-der-Waals immer) */
export function forcesOf(s: Substance): Force[] {
  const out: Force[] = ['vdw'];
  if (s.polar) out.push('dipole');
  if (s.layout.donors.length > 0 && s.layout.acceptors.length > 0) out.push('hbond');
  return out;
}

/** Stärkste Art der Kraft (H-Brücke > Dipol > Van-der-Waals) */
export function mainForce(s: Substance): Force {
  const f = forcesOf(s);
  return f.includes('hbond') ? 'hbond' : f.includes('dipole') ? 'dipole' : 'vdw';
}

export const FORCE_NAMES: Readonly<Record<Force, Loc>> = {
  vdw: L('Van-der-Waals-Kräfte', 'van der Waals forces'),
  dipole: L('Dipol-Dipol-Kräfte', 'dipole-dipole forces'),
  hbond: L('Wasserstoffbrücken', 'hydrogen bonds'),
};

export const FORCE_SHORT: Readonly<Record<Force, string>> = { vdw: 'V', dipole: 'D', hbond: 'H' };

export const FORCE_EXPLAIN: Readonly<Record<Force, Loc>> = {
  vdw: L(
    'Die Elektronenwolke ist ständig in Bewegung. Für einen Augenblick entsteht ein Dipol, der im Nachbarmolekül einen Dipol hervorruft. Je mehr Elektronen und je größer die Kontaktfläche, desto stärker.',
    'The electron cloud is always moving. For an instant a dipole forms and induces a dipole in the neighbouring molecule. The more electrons and the larger the contact area, the stronger.',
  ),
  dipole: L('Dauerhafte Dipole ordnen sich so, dass δ+ und δ− benachbarter Moleküle zueinander zeigen.', 'Permanent dipoles line up so that δ+ and δ− of neighbouring molecules face each other.'),
  hbond: L(
    'Ein H-Atom an N, O oder F ist stark positiv. Es wird vom freien Elektronenpaar eines N-, O- oder F-Atoms im Nachbarmolekül angezogen.',
    'An H atom on N, O or F is strongly positive. It is attracted by the lone pair of an N, O or F atom in the neighbouring molecule.',
  ),
};

/** Typische Stärken (kJ/mol), ungefähre Bereiche; zum Vergleich die Elektronenpaarbindung */
export const STRENGTH: Readonly<Record<Force | 'covalent', [number, number]>> = {
  vdw: [0.5, 40],
  dipole: [2, 20],
  hbond: [10, 40],
  covalent: [150, 950],
};

/** Aggregatzustand bei einer Temperatur (°C) */
export function stateAt(s: Substance, t: number): 's' | 'l' | 'g' {
  if (t < s.mp) return 's';
  if (t < s.bp) return 'l';
  return 'g';
}

export const STATE_NAMES: Readonly<Record<'s' | 'l' | 'g', Loc>> = { s: L('fest', 'solid'), l: L('flüssig', 'liquid'), g: L('gasförmig', 'gaseous') };

/** Raumtemperatur (°C) */
export const ROOM = 20;

/* ------------------------------------------------------------------ */
/* Reihen für das Diagramm                                             */
/* ------------------------------------------------------------------ */

export const SERIES_IDS = ['hydride', 'alkane', 'halogen', 'edelgas', 'isomere'] as const;
export type SeriesId = (typeof SERIES_IDS)[number];

export interface Series {
  id: SeriesId;
  name: Loc;
  xLabel: Loc;
  /** Linien: Name und Stoffe in Reihenfolge der x-Werte */
  lines: { name: Loc; items: SubstanceId[] }[];
  /** x-Werte (gleich für alle Linien) und ihre Beschriftung */
  x: number[];
  xNames?: Loc[];
  lesson: Loc;
}

export const SERIES: Readonly<Record<SeriesId, Series>> = {
  hydride: {
    id: 'hydride',
    name: L('Wasserstoffverbindungen IV.–VII. HG', 'Hydrides of groups 14–17'),
    xLabel: L('Periode', 'period'),
    lines: [
      { name: L('IV. HG (CH₄ …)', 'group 14 (CH₄ …)'), items: ['ch4', 'sih4', 'geh4', 'snh4'] },
      { name: L('V. HG (NH₃ …)', 'group 15 (NH₃ …)'), items: ['nh3', 'ph3', 'ash3', 'sbh3'] },
      { name: L('VI. HG (H₂O …)', 'group 16 (H₂O …)'), items: ['h2o', 'h2s', 'h2se', 'h2te'] },
      { name: L('VII. HG (HF …)', 'group 17 (HF …)'), items: ['hf', 'hcl', 'hbr', 'hi'] },
    ],
    x: [2, 3, 4, 5],
    lesson: L(
      'Von Periode 3 an steigen alle Linien: mehr Elektronen, stärkere Van-der-Waals-Kräfte. NH₃, H₂O und HF fallen aus der Reihe – Wasserstoffbrücken. CH₄ nicht: Kohlenstoff ist zu wenig elektronegativ.',
      'From period 3 on all lines rise: more electrons, stronger van der Waals forces. NH₃, H₂O and HF break the pattern – hydrogen bonds. CH₄ does not: carbon is not electronegative enough.',
    ),
  },
  alkane: {
    id: 'alkane',
    name: L('Alkane (unverzweigt)', 'Alkanes (unbranched)'),
    xLabel: L('Zahl der C-Atome', 'number of C atoms'),
    lines: [{ name: L('Alkane', 'alkanes'), items: ['ch4', 'c2h6', 'c3h8', 'c4h10', 'c5h12', 'c6h14', 'c7h16', 'c8h18', 'c9h20', 'c10h22'] }],
    x: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    lesson: L(
      'Jede CH₂-Gruppe mehr verlängert die Kette: größere Kontaktfläche, mehr Elektronen, stärkere Van-der-Waals-Kräfte. Ab Pentan sind die Alkane bei Raumtemperatur flüssig.',
      'Each extra CH₂ group makes the chain longer: larger contact area, more electrons, stronger van der Waals forces. From pentane on the alkanes are liquid at room temperature.',
    ),
  },
  halogen: {
    id: 'halogen',
    name: L('Halogene', 'Halogens'),
    xLabel: L('Periode', 'period'),
    lines: [{ name: L('Halogene', 'halogens'), items: ['f2', 'cl2', 'br2', 'i2'] }],
    x: [2, 3, 4, 5],
    lesson: L(
      'Unpolare Moleküle, nur Van-der-Waals-Kräfte. Mit jeder Periode mehr Elektronen: Fluor und Chlor sind Gase, Brom ist flüssig, Iod fest.',
      'Nonpolar molecules, only van der Waals forces. Each period adds electrons: fluorine and chlorine are gases, bromine is liquid, iodine is solid.',
    ),
  },
  edelgas: {
    id: 'edelgas',
    name: L('Edelgase', 'Noble gases'),
    xLabel: L('Periode', 'period'),
    lines: [{ name: L('Edelgase', 'noble gases'), items: ['he', 'ne', 'ar', 'kr', 'xe'] }],
    x: [1, 2, 3, 4, 5],
    lesson: L(
      'Einzelne Atome, nur Van-der-Waals-Kräfte. Helium hat die tiefste Siedetemperatur aller Stoffe; mit jeder Schale mehr steigt sie.',
      'Single atoms, only van der Waals forces. Helium has the lowest boiling point of all substances; it rises with every extra shell.',
    ),
  },
  isomere: {
    id: 'isomere',
    name: L('Isomere C₅H₁₂', 'Isomers C₅H₁₂'),
    xLabel: L('Verzweigung', 'branching'),
    lines: [{ name: L('C₅H₁₂', 'C₅H₁₂'), items: ['c5h12', 'ipentan', 'neopentan'] }],
    x: [1, 2, 3],
    xNames: [L('keine', 'none'), L('eine', 'one'), L('zwei', 'two')],
    lesson: L(
      'Gleiche Summenformel, gleiche Masse – aber je kugeliger, desto kleiner die Kontaktfläche und desto tiefer die Siedetemperatur.',
      'Same molecular formula, same mass – but the more spherical, the smaller the contact area and the lower the boiling point.',
    ),
  },
};

/* ------------------------------------------------------------------ */
/* Vergleiche                                                          */
/* ------------------------------------------------------------------ */

export const COMPARE_IDS = ['m46', 'm58', 'isomere', 'gruppe6', 'halogen', 'hbr'] as const;
export type CompareId = (typeof COMPARE_IDS)[number];

export const COMPARES: Readonly<Record<CompareId, { name: Loc; items: SubstanceId[]; lesson: Loc }>> = {
  m46: {
    name: L('Propan · Dimethylether · Ethanol (≈ 45 g/mol)', 'Propane · dimethyl ether · ethanol (≈ 45 g/mol)'),
    items: ['c3h8', 'dme', 'ethanol'],
    lesson: L(
      'Fast gleiche Masse, sehr verschiedene Siedetemperaturen: Propan hat nur Van-der-Waals-Kräfte, Dimethylether zusätzlich Dipol-Dipol-Kräfte, Ethanol Wasserstoffbrücken.',
      'Almost the same mass, very different boiling points: propane has only van der Waals forces, dimethyl ether also dipole-dipole forces, ethanol hydrogen bonds.',
    ),
  },
  m58: {
    name: L('Butan · Aceton · Propan-1-ol (≈ 58 g/mol)', 'Butane · acetone · propan-1-ol (≈ 58 g/mol)'),
    items: ['c4h10', 'aceton', 'propanol'],
    lesson: L('Dieselbe Reihenfolge: Van-der-Waals < Dipol-Dipol < Wasserstoffbrücken.', 'The same order: van der Waals < dipole-dipole < hydrogen bonds.'),
  },
  isomere: {
    name: L('Pentan und seine Isomere', 'Pentane and its isomers'),
    items: ['c5h12', 'ipentan', 'neopentan'],
    lesson: SERIES.isomere.lesson,
  },
  gruppe6: {
    name: L('H₂O · H₂S · H₂Se', 'H₂O · H₂S · H₂Se'),
    items: ['h2o', 'h2s', 'h2se'],
    lesson: L(
      'H₂S und H₂Se folgen dem Trend „schwerer – höher“. Wasser ist das leichteste und siedet trotzdem am höchsten: Wasserstoffbrücken.',
      'H₂S and H₂Se follow the trend “heavier – higher”. Water is the lightest and still boils highest: hydrogen bonds.',
    ),
  },
  halogen: { name: L('Chlor · Brom · Iod', 'Chlorine · bromine · iodine'), items: ['cl2', 'br2', 'i2'], lesson: SERIES.halogen.lesson },
  hbr: {
    name: L('HF · HCl · HBr', 'HF · HCl · HBr'),
    items: ['hf', 'hcl', 'hbr'],
    lesson: L(
      'HCl ist polarer als HBr und siedet trotzdem tiefer: Bei HBr wiegen die stärkeren Van-der-Waals-Kräfte mehr. HF springt heraus – Wasserstoffbrücken.',
      'HCl is more polar than HBr and still boils lower: in HBr the stronger van der Waals forces count for more. HF stands out – hydrogen bonds.',
    ),
  },
};

/* ------------------------------------------------------------------ */
/* Verdunsten und Sieden (einfaches Modell)                            */
/* ------------------------------------------------------------------ */

export const EVAP_IDS = ['h2o', 'ethanol', 'aceton', 'c5h12', 'c7h16', 'propanol'] as const satisfies readonly SubstanceId[];
export type EvapId = (typeof EVAP_IDS)[number];

/** Teilchen im Gefäß zu Beginn */
export const EVAP_N = 60;

export interface GasParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface Bubble {
  x: number;
  y: number;
  r: number;
}

export interface EvapState {
  /** Teilchen in der Flüssigkeit */
  liquid: number;
  /** Teilchen über der Flüssigkeit (x, y in 0 … 1 des Gefäßes; y von unten) */
  gas: GasParticle[];
  bubbles: Bubble[];
  /** Temperatur der Flüssigkeit (°C) */
  t: number;
  /** schon entwichen */
  escaped: number;
  /** Zufallszahlen */
  rnd: () => number;
  /** angesammelte Verdunstung (Bruchteile) */
  acc: number;
  bubbleAcc: number;
}

export function evapStart(t: number, sub: Substance, seed = 1): EvapState {
  return { liquid: EVAP_N, gas: [], bubbles: [], t: Math.min(t, sub.bp), escaped: 0, rnd: rng(seed), acc: 0, bubbleAcc: 0 };
}

/** Füllhöhe der Flüssigkeit (0 … 1 des Gefäßes) */
export const levelOf = (st: Pick<EvapState, 'liquid'>): number => (0.62 * st.liquid) / EVAP_N;

/** Verdunstungsrate je Sekunde (Teilchen) bei Flüssigkeitstemperatur t */
export function evapRate(sub: Substance, t: number, liquid: number): number {
  if (liquid <= 0) return 0;
  const tk = t + 273.15;
  const bk = sub.bp + 273.15;
  const surface = Math.min(liquid, 10);
  return surface * 0.06 * Math.exp(Math.max(-40, 22 * (1 - bk / tk)));
}

/** Siedet die Flüssigkeit? (Heizung über der Siedetemperatur, Flüssigkeit hat sie erreicht) */
export const isBoiling = (sub: Substance, st: Pick<EvapState, 't' | 'liquid'>, heater: number): boolean => st.liquid > 0 && heater > sub.bp && st.t >= sub.bp - 0.05;

/** Ein Rechenschritt (dt in s) */
export function evapStep(st: EvapState, sub: Substance, heater: number, dt: number): void {
  // Temperatur der Flüssigkeit folgt der Heizung, höchstens bis zur Siedetemperatur
  const target = st.liquid > 0 ? Math.min(heater, sub.bp) : heater;
  // annähern: anfangs schnell, kurz vor dem Ziel mit mindestens 4 °C/s (erreicht es also wirklich)
  const diff = target - st.t;
  const change = Math.max(Math.abs(diff) * 0.8, 4) * dt;
  st.t = Math.abs(diff) <= change ? target : st.t + Math.sign(diff) * change;
  const level = levelOf(st);
  // Verdunsten an der Oberfläche
  st.acc += evapRate(sub, st.t, st.liquid) * dt;
  while (st.acc >= 1 && st.liquid > 0) {
    st.acc -= 1;
    st.liquid -= 1;
    st.gas.push({ x: 0.1 + 0.8 * st.rnd(), y: level + 0.01, vx: (st.rnd() - 0.5) * 0.3, vy: 0.25 + 0.3 * st.rnd() });
  }
  // Sieden: Blasen am Boden
  if (isBoiling(sub, st, heater)) {
    st.bubbleAcc += dt * (1 + (heater - sub.bp) / 20);
    while (st.bubbleAcc >= 1) {
      st.bubbleAcc -= 1;
      st.bubbles.push({ x: 0.15 + 0.7 * st.rnd(), y: 0.02, r: 0.012 });
    }
  } else st.bubbleAcc = 0;
  for (const b of st.bubbles) {
    b.y += dt * (0.25 + b.r * 6);
    b.r = Math.min(0.045, b.r + dt * 0.02);
  }
  const done = st.bubbles.filter((b) => b.y >= levelOf(st));
  st.bubbles = st.bubbles.filter((b) => b.y < levelOf(st));
  for (let k = 0; k < done.length; k++) {
    for (let i = 0; i < 1 && st.liquid > 0; i++) {
      st.liquid -= 1;
      st.gas.push({ x: done[k]!.x + (st.rnd() - 0.5) * 0.05, y: levelOf(st) + 0.01, vx: (st.rnd() - 0.5) * 0.4, vy: 0.4 + 0.3 * st.rnd() });
    }
  }
  // Gasteilchen fliegen, prallen an den Wänden ab, verlassen das Gefäß oben
  for (const p of st.gas) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.x < 0.03 || p.x > 0.97) {
      p.vx = -p.vx;
      p.x = Math.max(0.03, Math.min(0.97, p.x));
    }
  }
  const out = st.gas.filter((p) => p.y > 1.05).length;
  st.escaped += out;
  st.gas = st.gas.filter((p) => p.y <= 1.05);
}

/* ------------------------------------------------------------------ */
/* Aufgaben                                                            */
/* ------------------------------------------------------------------ */

export const TASK_KINDS = ['forcetype', 'alkane', 'boilbreak', 'hbondq', 'stateroom', 'predicth2o', 'order3', 'isomers', 'halogens', 'outlier', 'waterhf', 'predicti2'] as const;
export type TaskKind = (typeof TASK_KINDS)[number];

export interface ImfTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  solution: Loc;
  predict?: boolean;
  show?: SubstanceId[];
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

/** Name mit Formel */
const nameF = (s: Substance): Loc => L(`${s.name.de} (${pretty(s.f)})`, `${s.name.en} (${pretty(s.f)})`);
const deg = (x: number, lg: 'de' | 'en') => `${x < 0 ? '−' : ''}${Math.abs(x)} °C`.replace('.', lg === 'de' ? ',' : '.');

export function makeTask(n: number): ImfTask {
  const idx = Math.max(1, Math.round(n)) - 1;
  const kind = TASK_KINDS[idx % TASK_KINDS.length]!;
  const r = rng(n * 6151 + 17);
  const level: 1 | 2 = TASK_KINDS.indexOf(kind) < 6 ? 1 : 2;
  const forces: Force[] = ['vdw', 'dipole', 'hbond'];
  switch (kind) {
    case 'forcetype': {
      const s = SUBSTANCES[pickOf(r, ['c7h16', 'aceton', 'h2o', 'i2', 'hcl', 'nh3', 'ar', 'ethanol'] as const)];
      const m = mainForce(s);
      return {
        kind,
        level,
        text: L(`Welche Kräfte sind zwischen den Teilchen von ${s.name.de} (${pretty(s.f)}) am stärksten?`, `Which forces are strongest between the particles of ${s.name.en} (${pretty(s.f)})?`),
        choices: forces.map((f) => FORCE_NAMES[f]),
        answer: forces.indexOf(m) + 1,
        solution: L(`${FORCE_NAMES[m].de}. ${FORCE_EXPLAIN[m].de}`, `${FORCE_NAMES[m].en}. ${FORCE_EXPLAIN[m].en}`),
        show: [s.id],
      };
    }
    case 'alkane': {
      const pair = pickOf(r, [
        ['c3h8', 'c6h14'],
        ['c8h18', 'c4h10'],
        ['c2h6', 'c5h12'],
        ['c10h22', 'c7h16'],
      ] as [SubstanceId, SubstanceId][]);
      const [a, b] = pair.map((id) => SUBSTANCES[id]) as [Substance, Substance];
      const hi = a.bp > b.bp ? 1 : 2;
      return {
        kind,
        level,
        text: L(`Welches Alkan siedet höher?`, `Which alkane boils higher?`),
        choices: [nameF(a), nameF(b)],
        answer: hi,
        solution: L(
          `${(hi === 1 ? a : b).name.de}: längere Kette, mehr Elektronen, größere Kontaktfläche – stärkere Van-der-Waals-Kräfte (${a.name.de} ${deg(a.bp, 'de')}, ${b.name.de} ${deg(b.bp, 'de')}).`,
          `${(hi === 1 ? a : b).name.en}: longer chain, more electrons, larger contact area – stronger van der Waals forces (${a.name.en} ${deg(a.bp, 'en')}, ${b.name.en} ${deg(b.bp, 'en')}).`,
        ),
        show: [a.id, b.id],
      };
    }
    case 'boilbreak':
      return {
        kind,
        level,
        text: L('Was wird überwunden, wenn Wasser siedet?', 'What is overcome when water boils?'),
        choices: [
          L('die Kräfte zwischen den Wassermolekülen', 'the forces between the water molecules'),
          L('die O–H-Bindungen in den Molekülen', 'the O–H bonds inside the molecules'),
          L('beides', 'both'),
        ],
        answer: 1,
        solution: L(
          'Nur die Kräfte zwischen den Molekülen (vor allem Wasserstoffbrücken). Der Wasserdampf besteht weiter aus H₂O-Molekülen. Die O–H-Bindung ist etwa zwanzigmal stärker als eine Wasserstoffbrücke.',
          'Only the forces between the molecules (mainly hydrogen bonds). The steam still consists of H₂O molecules. The O–H bond is about twenty times stronger than a hydrogen bond.',
        ),
        show: ['h2o'],
      };
    case 'hbondq': {
      const s = SUBSTANCES[pickOf(r, ['nh3', 'ch4', 'hf', 'hcl', 'dme', 'ethanol', 'h2s'] as const)];
      const yes = forcesOf(s).includes('hbond');
      return {
        kind,
        level,
        text: L(`Bilden die Moleküle von ${s.name.de} (${pretty(s.f)}) untereinander Wasserstoffbrücken?`, `Do the molecules of ${s.name.en} (${pretty(s.f)}) form hydrogen bonds with each other?`),
        choices: [L('ja', 'yes'), L('nein', 'no')],
        answer: yes ? 1 : 2,
        solution: yes
          ? L('Ja. Es gibt ein H-Atom an N, O oder F und ein freies Elektronenpaar an N, O oder F.', 'Yes. There is an H atom on N, O or F and a lone pair on N, O or F.')
          : L(
              'Nein. Dafür braucht es ein H-Atom, das an N, O oder F gebunden ist, und ein freies Elektronenpaar an N, O oder F im Nachbarmolekül.',
              'No. That needs an H atom bonded to N, O or F and a lone pair on N, O or F in the neighbouring molecule.',
            ),
        show: [s.id],
      };
    }
    case 'stateroom': {
      const s = SUBSTANCES[pickOf(r, ['br2', 'i2', 'cl2', 'c5h12', 'c4h10', 'nh3'] as const)];
      const order: ('s' | 'l' | 'g')[] = ['s', 'l', 'g'];
      const st = stateAt(s, ROOM);
      return {
        kind,
        level,
        text: L(
          `${s.name.de} schmilzt bei ${deg(s.mp, 'de')} und siedet bei ${deg(s.bp, 'de')}. Welchen Aggregatzustand hat es bei 20 °C?`,
          `${s.name.en[0]!.toUpperCase()}${s.name.en.slice(1)} melts at ${deg(s.mp, 'en')} and boils at ${deg(s.bp, 'en')}. What is its state at 20 °C?`,
        ),
        choices: order.map((x) => STATE_NAMES[x]),
        answer: order.indexOf(st) + 1,
        solution: L(
          `${STATE_NAMES[st].de}. 20 °C liegt ${st === 's' ? 'unter der Schmelztemperatur' : st === 'l' ? 'zwischen Schmelz- und Siedetemperatur' : 'über der Siedetemperatur'}.`,
          `${STATE_NAMES[st].en}. 20 °C is ${st === 's' ? 'below the melting point' : st === 'l' ? 'between melting and boiling point' : 'above the boiling point'}.`,
        ),
        show: [s.id],
      };
    }
    case 'predicth2o':
      return {
        kind,
        level,
        predict: true,
        text: L(
          'Vermute zuerst: H₂S-Moleküle sind fast doppelt so schwer wie H₂O-Moleküle. Welcher Stoff siedet höher?',
          'Predict first: H₂S molecules are almost twice as heavy as H₂O molecules. Which substance boils higher?',
        ),
        choices: [L('H₂O', 'H₂O'), L('H₂S', 'H₂S'), L('beide gleich', 'both the same')],
        answer: 1,
        solution: L(
          'H₂O siedet bei 100 °C, H₂S schon bei −60 °C. Zwischen Wassermolekülen bilden sich Wasserstoffbrücken, zwischen H₂S-Molekülen nicht (Schwefel ist zu wenig elektronegativ).',
          'H₂O boils at 100 °C, H₂S already at −60 °C. Water molecules form hydrogen bonds with each other, H₂S molecules do not (sulfur is not electronegative enough).',
        ),
        show: ['h2o', 'h2s'],
      };
    case 'order3': {
      const set = pickOf(r, [COMPARES.m46.items, COMPARES.m58.items]);
      const subs = set.map((id) => SUBSTANCES[id]);
      const highest = subs.reduce((a, b) => (b.bp > a.bp ? b : a));
      return {
        kind,
        level,
        text: L(`Die drei Stoffe haben fast die gleiche molare Masse. Welcher siedet am höchsten?`, `The three substances have almost the same molar mass. Which boils highest?`),
        choices: subs.map(nameF),
        answer: subs.indexOf(highest) + 1,
        solution: L(
          `${highest.name.de}: Wasserstoffbrücken. Reihenfolge: ${subs.map((s) => `${s.name.de} ${deg(s.bp, 'de')}`).join(', ')}.`,
          `${highest.name.en}: hydrogen bonds. Order: ${subs.map((s) => `${s.name.en} ${deg(s.bp, 'en')}`).join(', ')}.`,
        ),
        show: set,
      };
    }
    case 'isomers': {
      const subs = COMPARES.isomere.items.map((id) => SUBSTANCES[id]);
      return {
        kind,
        level,
        text: L('Welches Pentan-Isomer siedet am tiefsten?', 'Which pentane isomer has the lowest boiling point?'),
        choices: subs.map((s) => s.name),
        answer: 3,
        solution: L(
          '2,2-Dimethylpropan (10 °C). Es ist fast kugelig, die Moleküle berühren sich nur auf kleiner Fläche. n-Pentan: 36 °C, 2-Methylbutan: 28 °C.',
          '2,2-dimethylpropane (10 °C). It is almost spherical; the molecules touch only over a small area. n-pentane: 36 °C, 2-methylbutane: 28 °C.',
        ),
        show: COMPARES.isomere.items,
      };
    }
    case 'halogens':
      return {
        kind,
        level,
        text: L('Warum ist Iod bei Raumtemperatur fest, Chlor aber gasförmig?', 'Why is iodine solid at room temperature but chlorine gaseous?'),
        choices: [
          L('I₂ hat viel mehr Elektronen: stärkere Van-der-Waals-Kräfte.', 'I₂ has many more electrons: stronger van der Waals forces.'),
          L('I₂ bildet Wasserstoffbrücken.', 'I₂ forms hydrogen bonds.'),
          L('I₂ ist polar, Cl₂ nicht.', 'I₂ is polar, Cl₂ is not.'),
        ],
        answer: 1,
        solution: L(
          'Beide Moleküle sind unpolar. Iod hat 106 Elektronen je Molekül, Chlor 34. Die größere, leichter verschiebbare Elektronenwolke ergibt stärkere Van-der-Waals-Kräfte.',
          'Both molecules are nonpolar. Iodine has 106 electrons per molecule, chlorine 34. The larger, more easily shifted electron cloud gives stronger van der Waals forces.',
        ),
        show: ['cl2', 'i2'],
      };
    case 'outlier': {
      const line = pickOf(r, [SERIES.hydride.lines[1]!, SERIES.hydride.lines[2]!, SERIES.hydride.lines[3]!]);
      const subs = line.items.map((id) => SUBSTANCES[id]);
      return {
        kind,
        level,
        text: L(`Welcher Stoff fällt aus der Reihe ${subs.map((s) => pretty(s.f)).join(', ')} heraus?`, `Which substance breaks the pattern in the series ${subs.map((s) => pretty(s.f)).join(', ')}?`),
        choices: subs.map((s) => L(pretty(s.f), pretty(s.f))),
        answer: 1,
        solution: L(
          `${pretty(subs[0]!.f)}: Es ist das leichteste Molekül, siedet aber ${subs[0]!.id === 'nh3' ? 'höher als PH₃ und AsH₃' : 'am höchsten'}. Grund: Wasserstoffbrücken.`,
          `${pretty(subs[0]!.f)}: it is the lightest molecule but boils ${subs[0]!.id === 'nh3' ? 'higher than PH₃ and AsH₃' : 'highest'}. Reason: hydrogen bonds.`,
        ),
        show: line.items,
      };
    }
    case 'waterhf':
      return {
        kind,
        level,
        text: L(
          'Wie viele Wasserstoffbrücken kann ein Wassermolekül höchstens bilden? (zwei H-Atome, zwei freie Elektronenpaare)',
          'At most how many hydrogen bonds can one water molecule form? (two H atoms, two lone pairs)',
        ),
        answer: 4,
        solution: L(
          'Vier: zwei über seine H-Atome, zwei über seine freien Elektronenpaare. HF hat ein H, aber drei freie Paare: im Mittel nur zwei. Deshalb siedet Wasser (100 °C) höher als HF (20 °C), obwohl F elektronegativer ist.',
          'Four: two through its H atoms, two through its lone pairs. HF has one H but three lone pairs: on average only two. That is why water (100 °C) boils higher than HF (20 °C), although F is more electronegative.',
        ),
        show: ['h2o', 'hf'],
      };
    case 'predicti2':
      return {
        kind,
        level,
        predict: true,
        text: L('Vermute zuerst: Brom siedet bei 59 °C. Wo liegt die Siedetemperatur von Iod?', 'Predict first: bromine boils at 59 °C. Where is the boiling point of iodine?'),
        choices: [L('unter 59 °C', 'below 59 °C'), L('etwa 59 °C', 'about 59 °C'), L('weit über 59 °C', 'far above 59 °C')],
        answer: 3,
        solution: L(
          'Weit darüber: 184 °C. Iod hat mehr Elektronen als Brom, die Van-der-Waals-Kräfte sind stärker.',
          'Far above: 184 °C. Iodine has more electrons than bromine; the van der Waals forces are stronger.',
        ),
        show: ['br2', 'i2'],
      };
  }
}

export function parseAnswer(input: string): number | null {
  const s = input.trim().replace(',', '.').replace('−', '-');
  if (!s) return null;
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: ImfTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  return Math.abs(x - task.answer) < 0.01;
}

/* ------------------------------------------------------------------ */
/* Anordnung im Feld (Ansicht Kräfte)                                  */
/* ------------------------------------------------------------------ */

export interface Placed {
  x: number;
  y: number;
  /** Drehwinkel (Bogenmaß) */
  a: number;
}

/** Atomlage nach Drehung und Verschiebung */
export function atomAt(l: Layout, i: number, p: Placed): { x: number; y: number } {
  const at = l.atoms[i]!;
  const c = Math.cos(p.a);
  const s = Math.sin(p.a);
  return { x: p.x + at.x * c - at.y * s, y: p.y + at.x * s + at.y * c };
}

/** Schwerpunkt einer Atomliste im Layout */
function centroid(l: Layout, ids: number[]): { x: number; y: number } {
  const n = Math.max(1, ids.length);
  return { x: ids.reduce((a, i) => a + l.atoms[i]!.x, 0) / n, y: ids.reduce((a, i) => a + l.atoms[i]!.y, 0) / n };
}

/** Halbe Ausdehnung eines Layouts (Einheiten) */
export function layoutExtent(l: Layout): { w: number; h: number } {
  let w = 0;
  let h = 0;
  for (const a of l.atoms) {
    w = Math.max(w, Math.abs(a.x) + rad(a.el) * 0.9);
    h = Math.max(h, Math.abs(a.y) + rad(a.el) * 0.9);
  }
  return { w, h };
}

/**
 * Moleküle in Reihen anordnen. Bei Wasserstoffbrücken zeigt ein Donor-H auf das
 * Akzeptor-Atom des nächsten Moleküls (Abstand H···A 1,8), bei Dipolen liegt das
 * δ+-Ende neben dem δ−-Ende des Vorgängers, sonst einfach mit Abstand.
 */
/** kleinster erlaubter Abstand zweier Atome verschiedener Moleküle (Einheiten, 100 pm) */
export const MIN_GAP = 0.9;

/** kleinster Abstand zwischen den Atomen zweier Moleküle */
export function pairGap(l: Layout, p: Placed, q: Placed): number {
  let d = Infinity;
  for (let a = 0; a < l.atoms.length; a++) {
    const u = atomAt(l, a, p);
    for (let b = 0; b < l.atoms.length; b++) {
      const v = atomAt(l, b, q);
      d = Math.min(d, Math.hypot(u.x - v.x, u.y - v.y));
    }
  }
  return d;
}

/** kleinster Abstand zwischen Atomen verschiedener Moleküle im ganzen Feld */
export function fieldGap(l: Layout, field: Placed[]): number {
  let d = Infinity;
  for (let i = 0; i < field.length; i++) for (let j = i + 1; j < field.length; j++) d = Math.min(d, pairGap(l, field[i]!, field[j]!));
  return d;
}

export function arrangeField(s: Substance, rows = 3, cols = 3): Placed[] {
  const l = s.layout;
  const f = mainForce(s);
  const ext = layoutExtent(l);
  const out: Placed[] = [];
  let a0 = 0;
  let step = { x: 2 * ext.w + 0.9, y: 0 };
  if (f === 'hbond') {
    // Drehen, sodass das erste Donor-H nach rechts zeigt; Nachfolger mit Akzeptor 1,8 rechts davon
    const d = l.donors[0]!;
    const h = l.atoms[d]!;
    const bonded = l.bonds.find(([i, j]) => i === d || j === d)!;
    const heavy = l.atoms[bonded[0] === d ? bonded[1] : bonded[0]]!;
    a0 = -Math.atan2(h.y - heavy.y, h.x - heavy.x);
    const P0: Placed = { x: 0, y: 0, a: a0 };
    const hp = atomAt(l, d, P0);
    const acc = atomAt(l, l.acceptors[0]!, P0);
    // Nachfolger: Akzeptor 1,8 vom H entfernt, zuerst genau rechts davon; stoßen Atome
    // zusammen (z. B. Kohlenstoffkette beim Alkohol), schräg nach oben oder unten ausweichen
    for (const deg of [0, 25, -25, 45, -45, 65, -65]) {
      const r = (deg * Math.PI) / 180;
      step = { x: hp.x + 1.8 * Math.cos(r) - acc.x, y: hp.y + 1.8 * Math.sin(r) - acc.y };
      if (pairGap(l, P0, { x: step.x, y: step.y, a: a0 }) >= MIN_GAP) break;
    }
  } else if (f === 'dipole' && l.minus >= 0) {
    const m = l.atoms[l.minus]!;
    const pc = centroid(l, l.plus);
    a0 = -Math.atan2(m.y - pc.y, m.x - pc.x);
    const P0: Placed = { x: 0, y: 0, a: a0 };
    const mm = atomAt(l, l.minus, P0);
    const pp = l.plus.map((i) => atomAt(l, i, P0));
    const pcx = pp.reduce((a, q) => a + q.x, 0) / pp.length;
    const pcy = pp.reduce((a, q) => a + q.y, 0) / pp.length;
    step = { x: mm.x + 1.7 - pcx, y: mm.y - pcy };
  }
  let rowGap = 2 * ext.h + 1.0;
  // Reihenabstand vergrößern, bis sich keine Atome verschiedener Moleküle zu nahe kommen
  for (let tries = 0; tries < 30; tries++) {
    out.length = 0;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        // jede zweite Reihe versetzt, damit es nicht wie ein Gitter aussieht
        const shift = r % 2 ? step.x * 0.35 : 0;
        out.push({ x: c * step.x + shift, y: r * rowGap + c * step.y, a: a0 });
      }
    if (fieldGap(l, out) >= MIN_GAP) break;
    rowGap += 0.25;
  }
  // Mitte auf (0, 0)
  const mx = out.reduce((a, p) => a + p.x, 0) / out.length;
  const my = out.reduce((a, p) => a + p.y, 0) / out.length;
  return out.map((p) => ({ ...p, x: p.x - mx, y: p.y - my }));
}

/** Wasserstoffbrücken im Feld: Donor-H (Molekül i) → Akzeptor (Molekül j), Abstand < maxD */
export function hbondPairs(s: Substance, field: Placed[], maxD = 2.3): { i: number; h: number; j: number; acc: number }[] {
  const l = s.layout;
  const out: { i: number; h: number; j: number; acc: number }[] = [];
  if (!forcesOf(s).includes('hbond')) return out;
  field.forEach((pi, i) => {
    for (const h of l.donors) {
      const hp = atomAt(l, h, pi);
      let best: { j: number; acc: number; d: number } | null = null;
      field.forEach((pj, j) => {
        if (i === j) return;
        for (const acc of l.acceptors) {
          const ap = atomAt(l, acc, pj);
          const d = Math.hypot(ap.x - hp.x, ap.y - hp.y);
          if (d < maxD && (!best || d < best.d)) best = { j, acc, d };
        }
      });
      if (best) out.push({ i, h, j: (best as { j: number }).j, acc: (best as { acc: number }).acc });
    }
  });
  return out;
}

/* ------------------------------------------------------------------ */
/* Alle Stoffe: Siedetemperatur gegen Elektronenzahl                   */
/* ------------------------------------------------------------------ */

/** Wert des Reihen-Reglers für das Streudiagramm aller Stoffe */
export const ALL = 'alle';

export const ALL_NAME: Loc = L('Alle Stoffe nach Elektronenzahl', 'All substances by electron count');

export const ALL_LESSON: Loc = L(
  'Gleich viele Elektronen, ganz verschiedene Siedetemperaturen: Bei gleicher Elektronenzahl liegen Stoffe mit Wasserstoffbrücken oben, dann Stoffe mit Dipolen, unten die unpolaren.',
  'Same number of electrons, very different boiling points: at equal electron count, substances with hydrogen bonds are at the top, then those with dipoles, the non-polar ones at the bottom.',
);

/** Alle Stoffe mit derselben Elektronenzahl wie s (einschließlich s), nach Siedetemperatur absteigend */
export function sameElectrons(s: Substance): Substance[] {
  const e = electronsOf(s);
  return SUBSTANCE_IDS.map((id) => SUBSTANCES[id])
    .filter((o) => electronsOf(o) === e)
    .sort((a, b) => b.bp - a.bp);
}

/** Rang von s unter den Stoffen gleicher Elektronenzahl (1 = höchste Siedetemperatur) und deren Anzahl */
export function rankAmongSame(s: Substance): { rank: number; of: number } {
  const list = sameElectrons(s);
  return { rank: list.findIndex((o) => o.id === s.id) + 1, of: list.length };
}

/** Bereich der Achsen im Streudiagramm (Elektronen, °C), auf runde Werte gebracht */
export function scatterRange(): { e: [number, number]; t: [number, number] } {
  let eMax = 0;
  let tMin = Infinity;
  let tMax = -Infinity;
  for (const id of SUBSTANCE_IDS) {
    const s = SUBSTANCES[id];
    eMax = Math.max(eMax, electronsOf(s));
    tMin = Math.min(tMin, s.bp);
    tMax = Math.max(tMax, s.bp);
  }
  return { e: [0, Math.ceil((eMax + 4) / 20) * 20], t: [Math.floor((tMin - 10) / 50) * 50, Math.ceil((tMax + 10) / 50) * 50] };
}

/* ------------------------------------------------------------------ */
/* Ein Molekül im Feld markieren                                       */
/* ------------------------------------------------------------------ */

/** Wasserstoffbrücken, an denen Molekül i beteiligt ist (als Donor oder Akzeptor) */
export function hbondsOf(s: Substance, field: Placed[], i: number): { i: number; h: number; j: number; acc: number }[] {
  return hbondPairs(s, field).filter((p) => p.i === i || p.j === i);
}

/** Nachbarn von Molekül i: Moleküle, deren Mittelpunkt näher als `reach` (Einheiten) liegt */
export function neighboursOf(field: Placed[], i: number, reach: number): number[] {
  const a = field[i];
  if (!a) return [];
  const out: number[] = [];
  field.forEach((b, j) => {
    if (j !== i && Math.hypot(b.x - a.x, b.y - a.y) <= reach) out.push(j);
  });
  return out;
}
