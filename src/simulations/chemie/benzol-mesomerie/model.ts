/**
 * Rechenlogik zu Benzol und Mesomerie: Isomerenzahl am Benzolring (Symmetrie),
 * mesomere Grenzformeln mit Elektronenpaar-Pfeilen und Regelprüfung,
 * gemittelte Bindungsordnungen und Teilladungen, Hydrierenthalpien und
 * Mesomerieenergie, Hückel-Regel mit Frost-Kreis, Modell des Versuchs mit
 * Bromwasser und die Übungsaufgaben.
 */
import { buildMolecule, checkBalance, lonePairCount, parseEquation, type Molecule } from '../../../sim-core/chem';

export type Localized = { de: string; en: string };
const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Benzolring: Positionen, Symmetrie, Isomere                          */
/* ------------------------------------------------------------------ */

/** Zahl der Ringpositionen. */
export const RING = 6;

/** Eine Symmetrieoperation als Abbildung der Positionen 0–5. */
export type Perm = readonly number[];

const mod6 = (i: number) => ((i % RING) + RING) % RING;

/** Alle 12 Symmetrieoperationen des regelmäßigen Sechsecks (6 Drehungen, 6 Spiegelungen). */
export const D6: readonly Perm[] = [
  ...Array.from({ length: RING }, (_, k) => Array.from({ length: RING }, (_, i) => mod6(i + k))),
  ...Array.from({ length: RING }, (_, k) => Array.from({ length: RING }, (_, i) => mod6(k - i))),
];

/** Bindung i verbindet die Positionen i und i + 1. */
export function bondAtoms(i: number): [number, number] {
  return [mod6(i), mod6(i + 1)];
}

/** Nummer der Bindung zwischen zwei benachbarten Positionen (oder −1). */
export function bondBetween(a: number, b: number): number {
  if (mod6(a + 1) === mod6(b)) return mod6(a);
  if (mod6(b + 1) === mod6(a)) return mod6(b);
  return -1;
}

/** Doppelbindungen der beiden Kekulé-Formeln (Bindungsnummern). */
export const KEKULE: readonly (readonly number[])[] = [
  [0, 2, 4],
  [1, 3, 5],
];

/** Bild einer Bindung unter einer Operation. */
function mapBond(p: Perm, bond: number): number {
  const [a, b] = bondAtoms(bond);
  return bondBetween(p[a]!, p[b]!);
}

/** Operationen, die eine starre Kekulé-Formel in sich selbst überführen (Doppelbindungen bleiben Doppelbindungen). */
export function kekuleGroup(k = 0): Perm[] {
  const doubles = new Set(KEKULE[k]!);
  return D6.filter((p) => KEKULE[k]!.every((b) => doubles.has(mapBond(p, b))));
}

/** Positionen als Bitmaske. */
export function maskOf(positions: readonly number[]): number {
  return positions.reduce((m, i) => m | (1 << mod6(i)), 0);
}

export function positionsOf(mask: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < RING; i++) if (mask & (1 << i)) out.push(i);
  return out;
}

export function popcount(mask: number): number {
  return positionsOf(mask).length;
}

function applyMask(p: Perm, mask: number): number {
  return maskOf(positionsOf(mask).map((i) => p[i]!));
}

/** Kleinster Vertreter der Bahn einer Maske unter einer Gruppe. */
export function canonical(mask: number, group: readonly Perm[]): number {
  let best = mask;
  for (const p of group) best = Math.min(best, applyMask(p, mask));
  return best;
}

/** Alle verschiedenen Isomere mit n Substituenten (kleinste Vertreter, sortiert). */
export function isomers(n: number, group: readonly Perm[] = D6): number[] {
  const seen = new Set<number>();
  for (let m = 0; m < 1 << RING; m++) if (popcount(m) === n) seen.add(canonical(m, group));
  return [...seen].sort((a, b) => a - b);
}

/** Zahl der Isomere mit n gleichen Substituenten am Benzolring bzw. an einer starren Kekulé-Formel. */
export function isomerCount(n: number, rigidKekule = false): number {
  return isomers(n, rigidKekule ? kekuleGroup(0) : D6).length;
}

/** Niedrigste Stellungsnummern (1-basiert) einer Maske, z. B. [1, 2, 4]. */
export function locants(mask: number): number[] {
  let best: number[] | null = null;
  for (const p of D6) {
    const l = positionsOf(applyMask(p, mask))
      .map((i) => i + 1)
      .sort((a, b) => a - b);
    if (!best || l.join(',') < best.join(',')) best = l;
  }
  return best ?? [];
}

/** Gleiche Isomere (Benzol): dieselben niedrigsten Stellungsnummern. */
export function sameIsomer(a: number, b: number): boolean {
  return canonical(a, D6) === canonical(b, D6);
}

const PREFIX = ['', '', 'Di', 'Tri', 'Tetra', 'Penta', 'Hexa'];
const PREFIX_EN = ['', '', 'di', 'tri', 'tetra', 'penta', 'hexa'];

/** Name des Brombenzols zu einer Maske, z. B. „1,3-Dibrombenzol (meta)“. */
export function isomerName(mask: number): Localized {
  const n = popcount(mask);
  if (n === 0) return L('Benzol', 'benzene');
  if (n === 1) return L('Brombenzol', 'bromobenzene');
  if (n === RING) return L('Hexabrombenzol', 'hexabromobenzene');
  const loc = locants(mask).join(',');
  const extra = n === 2 ? { '1,2': 'ortho', '1,3': 'meta', '1,4': 'para' }[loc] : undefined;
  const tail = extra ? ` (${extra})` : '';
  return L(`${loc}-${PREFIX[n]}brombenzol${tail}`, `${loc}-${PREFIX_EN[n]}bromobenzene${tail}`);
}

/**
 * Bei zwei benachbarten Substituenten an einer starren Kekulé-Formel:
 * Liegt zwischen ihnen eine Doppel- oder Einfachbindung? `null` sonst.
 */
export function orthoBond(mask: number, k: number): 'double' | 'single' | null {
  const pos = positionsOf(mask);
  if (pos.length !== 2) return null;
  const b = bondBetween(pos[0]!, pos[1]!);
  if (b < 0) return null;
  return KEKULE[k]!.includes(b) ? 'double' : 'single';
}

/** Gemessene und gedachte Bindungslängen (pm, gerundete Lehrbuchwerte). */
export const BOND_LENGTHS = [
  { id: 'ethan', name: L('C–C in Ethan', 'C–C in ethane'), pm: 154 },
  { id: 'benzol', name: L('C–C in Benzol', 'C–C in benzene'), pm: 139 },
  { id: 'ethen', name: L('C=C in Ethen', 'C=C in ethene'), pm: 134 },
] as const;

/* ------------------------------------------------------------------ */
/* Grenzformeln                                                         */
/* ------------------------------------------------------------------ */

export type SpeciesId = 'benzol' | 'carbonat' | 'nitrat' | 'acetat' | 'ozon' | 'allyl' | 'phenolat';
export const SPECIES_IDS: readonly SpeciesId[] = ['benzol', 'carbonat', 'nitrat', 'acetat', 'ozon', 'allyl', 'phenolat'];

/** Schweratom eines Teilchens (feste Lage in allen Grenzformeln). */
export interface BaseAtom {
  el: string;
  x: number;
  y: number;
  /** Zahl der H-Atome */
  h: number;
  /** Richtungen der H-Atome (Grad, y nach unten) */
  hAngles?: number[];
}

/** Eine Grenzformel: Bindungsordnungen zwischen Schweratomen und Formalladungen. */
export interface Structure {
  bonds: readonly (readonly [number, number, 1 | 2 | 3])[];
  /** Formalladung je Schweratom (fehlend = 0) */
  charges: Readonly<Record<number, number>>;
  /** Abweichende H-Zahlen (nur für falsche Vorschläge) */
  h?: Readonly<Record<number, number>>;
}

/** Ziel oder Ursprung eines Elektronenpaar-Pfeils. */
export type ArrowEnd = { lp: number } | { bond: readonly [number, number] } | { atom: number };

export interface ResArrow {
  from: { lp: number } | { bond: readonly [number, number] };
  to: { bond: readonly [number, number] } | { atom: number };
}

export interface Proposal {
  structure: Structure;
  title: Localized;
}

export interface Species {
  id: SpeciesId;
  name: Localized;
  formula: string;
  charge: number;
  atoms: readonly BaseAtom[];
  structures: readonly Structure[];
  /** Pfeile von Grenzformel k zu k + 1 */
  arrows: readonly (readonly ResArrow[])[];
  /** Gemessene Bindungslänge der delokalisierten Bindungen (pm) */
  measured: { pair: string; pm: number; single: number; double: number } | null;
  /** Falscher Vorschlag für die Regelprüfung */
  proposal: Proposal;
  note: Localized;
  /** Grenzformeln etwa gleich gewichtig (sonst keine Zahlen für das Mittel) */
  equalWeights: boolean;
}

const ringPos = (k: number, r = 1): [number, number] => {
  const a = ((-90 + 60 * k) * Math.PI) / 180;
  return [r * Math.cos(a), r * Math.sin(a)];
};
const ringAtom = (k: number, h = 1): BaseAtom => {
  const [x, y] = ringPos(k);
  return { el: 'C', x, y, h, hAngles: h ? [-90 + 60 * k] : [] };
};
const kekBonds = (doubles: readonly number[]): [number, number, 1 | 2][] =>
  Array.from({ length: RING }, (_, i) => [i, mod6(i + 1), doubles.includes(i) ? 2 : 1] as [number, number, 1 | 2]);

const trigonal = (center: string, outer: string): BaseAtom[] => [
  { el: center, x: 0, y: 0, h: 0 },
  { el: outer, x: 0, y: -1, h: 0 },
  { el: outer, x: -0.866, y: 0.5, h: 0 },
  { el: outer, x: 0.866, y: 0.5, h: 0 },
];

export const SPECIES: Readonly<Record<SpeciesId, Species>> = {
  benzol: {
    id: 'benzol',
    name: L('Benzol', 'benzene'),
    formula: 'C6H6',
    charge: 0,
    atoms: Array.from({ length: RING }, (_, k) => ringAtom(k)),
    structures: [
      { bonds: kekBonds([0, 2, 4]), charges: {} },
      { bonds: kekBonds([1, 3, 5]), charges: {} },
    ],
    arrows: [
      [
        { from: { bond: [0, 1] }, to: { bond: [1, 2] } },
        { from: { bond: [2, 3] }, to: { bond: [3, 4] } },
        { from: { bond: [4, 5] }, to: { bond: [5, 0] } },
      ],
    ],
    measured: { pair: 'C–C', pm: 139, single: 154, double: 134 },
    proposal: {
      structure: { bonds: [...kekBonds([0, 4]), [2, 5, 1]], charges: {} },
      title: L('Bindung quer durch den Ring (Dewar-Benzol)', 'bond across the ring (Dewar benzene)'),
    },
    note: L('Sechs π-Elektronen verteilen sich gleichmäßig über den Ring: alle C–C-Bindungen haben die Ordnung 1,5.', 'Six π electrons spread evenly around the ring: every C–C bond has order 1.5.'),
    equalWeights: true,
  },
  carbonat: {
    id: 'carbonat',
    name: L('Carbonat-Ion', 'carbonate ion'),
    formula: 'CO3^2-',
    charge: -2,
    atoms: trigonal('C', 'O'),
    structures: [
      { bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1]], charges: { 2: -1, 3: -1 } },
      { bonds: [[0, 1, 1], [0, 2, 2], [0, 3, 1]], charges: { 1: -1, 3: -1 } },
      { bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 2]], charges: { 1: -1, 2: -1 } },
    ],
    arrows: [
      [
        { from: { lp: 2 }, to: { bond: [0, 2] } },
        { from: { bond: [0, 1] }, to: { atom: 1 } },
      ],
      [
        { from: { lp: 3 }, to: { bond: [0, 3] } },
        { from: { bond: [0, 2] }, to: { atom: 2 } },
      ],
    ],
    measured: { pair: 'C–O', pm: 129, single: 143, double: 123 },
    proposal: {
      structure: { bonds: [[0, 1, 2], [0, 2, 2], [0, 3, 1]], charges: { 3: -1 } },
      title: L('zwei Doppelbindungen am C-Atom', 'two double bonds at the carbon'),
    },
    note: L('Die zwei negativen Ladungen verteilen sich auf alle drei O-Atome (je −⅔); die drei C–O-Bindungen sind gleich lang.', 'The two negative charges are shared by all three O atoms (−⅔ each); the three C–O bonds are equally long.'),
    equalWeights: true,
  },
  nitrat: {
    id: 'nitrat',
    name: L('Nitrat-Ion', 'nitrate ion'),
    formula: 'NO3^-',
    charge: -1,
    atoms: trigonal('N', 'O'),
    structures: [
      { bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1]], charges: { 0: 1, 2: -1, 3: -1 } },
      { bonds: [[0, 1, 1], [0, 2, 2], [0, 3, 1]], charges: { 0: 1, 1: -1, 3: -1 } },
      { bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 2]], charges: { 0: 1, 1: -1, 2: -1 } },
    ],
    arrows: [
      [
        { from: { lp: 2 }, to: { bond: [0, 2] } },
        { from: { bond: [0, 1] }, to: { atom: 1 } },
      ],
      [
        { from: { lp: 3 }, to: { bond: [0, 3] } },
        { from: { bond: [0, 2] }, to: { atom: 2 } },
      ],
    ],
    measured: { pair: 'N–O', pm: 124, single: 145, double: 120 },
    proposal: {
      structure: { bonds: [[0, 1, 2], [0, 2, 2], [0, 3, 1]], charges: { 0: 1, 3: -1 } },
      title: L('N-Atom mit zwei Doppelbindungen (zehn Elektronen)', 'nitrogen with two double bonds (ten electrons)'),
    },
    note: L('Das N-Atom trägt in jeder Grenzformel +1; die Ladung −2 der O-Atome verteilt sich auf alle drei (je −⅔).', 'Nitrogen carries +1 in every structure; the −2 on the oxygens is shared by all three (−⅔ each).'),
    equalWeights: true,
  },
  acetat: {
    id: 'acetat',
    name: L('Acetat-Ion', 'acetate ion'),
    formula: 'CH3COO^-',
    charge: -1,
    atoms: [
      { el: 'C', x: 0, y: 0, h: 0 },
      { el: 'O', x: 0.866, y: -0.5, h: 0 },
      { el: 'O', x: 0.866, y: 0.5, h: 0 },
      { el: 'C', x: -1, y: 0, h: 3, hAngles: [180, 90, -90] },
    ],
    structures: [
      { bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1]], charges: { 2: -1 } },
      { bonds: [[0, 1, 1], [0, 2, 2], [0, 3, 1]], charges: { 1: -1 } },
    ],
    arrows: [
      [
        { from: { lp: 2 }, to: { bond: [0, 2] } },
        { from: { bond: [0, 1] }, to: { atom: 1 } },
      ],
    ],
    measured: { pair: 'C–O', pm: 126, single: 143, double: 123 },
    proposal: {
      structure: { bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 2]], charges: { 2: -1 }, h: { 1: 1, 3: 2 } },
      title: L('H-Atom vom C an das O gewandert (Tautomerie)', 'H atom moved from C to O (tautomerism)'),
    },
    note: L('Beide C–O-Bindungen sind gleich (Ordnung 1,5), jedes O-Atom trägt −½. Deshalb ist die Carboxygruppe sauer: Das Anion ist mesomeriestabilisiert.', 'Both C–O bonds are equal (order 1.5), each O carries −½. This is why the carboxy group is acidic: the anion is resonance-stabilised.'),
    equalWeights: true,
  },
  ozon: {
    id: 'ozon',
    name: L('Ozon', 'ozone'),
    formula: 'O3',
    charge: 0,
    atoms: [
      { el: 'O', x: -0.85, y: 0.28, h: 0 },
      { el: 'O', x: 0, y: -0.27, h: 0 },
      { el: 'O', x: 0.85, y: 0.28, h: 0 },
    ],
    structures: [
      { bonds: [[0, 1, 2], [1, 2, 1]], charges: { 1: 1, 2: -1 } },
      { bonds: [[0, 1, 1], [1, 2, 2]], charges: { 0: -1, 1: 1 } },
    ],
    arrows: [
      [
        { from: { lp: 2 }, to: { bond: [1, 2] } },
        { from: { bond: [0, 1] }, to: { atom: 0 } },
      ],
    ],
    measured: { pair: 'O–O', pm: 128, single: 148, double: 121 },
    proposal: {
      structure: { bonds: [[0, 1, 1], [1, 2, 1], [0, 2, 1]], charges: {} },
      title: L('Dreiring aus O-Atomen', 'three-membered ring of oxygens'),
    },
    note: L('Das mittlere O-Atom ist positiv, die Außenatome tragen je −½; beide O–O-Bindungen sind gleich lang.', 'The central oxygen is positive, the outer atoms carry −½ each; both O–O bonds are equally long.'),
    equalWeights: true,
  },
  allyl: {
    id: 'allyl',
    name: L('Allyl-Kation', 'allyl cation'),
    formula: 'C3H5^+',
    charge: 1,
    atoms: [
      { el: 'C', x: -0.866, y: 0.25, h: 2, hAngles: [90, 210] },
      { el: 'C', x: 0, y: -0.25, h: 1, hAngles: [-90] },
      { el: 'C', x: 0.866, y: 0.25, h: 2, hAngles: [90, -30] },
    ],
    structures: [
      { bonds: [[0, 1, 2], [1, 2, 1]], charges: { 2: 1 } },
      { bonds: [[0, 1, 1], [1, 2, 2]], charges: { 0: 1 } },
    ],
    arrows: [[{ from: { bond: [0, 1] }, to: { bond: [1, 2] } }]],
    measured: null,
    proposal: {
      structure: { bonds: [[0, 1, 1], [1, 2, 1]], charges: { 1: 1 } },
      title: L('Ladung am mittleren C-Atom', 'charge on the middle carbon'),
    },
    note: L('Die positive Ladung verteilt sich auf die beiden äußeren C-Atome (je +½), nie auf das mittlere. Das erklärt die Stabilität von Allyl-Kationen.', 'The positive charge is shared by the two outer carbons (+½ each), never the middle one. This explains why allyl cations are stable.'),
    equalWeights: true,
  },
  phenolat: {
    id: 'phenolat',
    name: L('Phenolat-Ion', 'phenoxide ion'),
    formula: 'C6H5O^-',
    charge: -1,
    atoms: [...Array.from({ length: RING }, (_, k) => ringAtom(k, k === 0 ? 0 : 1)), { el: 'O', x: 0, y: -2, h: 0 }],
    structures: [
      { bonds: [...kekBonds([0, 2, 4]), [0, 6, 1]], charges: { 6: -1 } },
      { bonds: [...kekBonds([2, 4]), [0, 6, 2]], charges: { 1: -1 } },
      { bonds: [...kekBonds([1, 4]), [0, 6, 2]], charges: { 3: -1 } },
      { bonds: [...kekBonds([1, 3]), [0, 6, 2]], charges: { 5: -1 } },
    ],
    arrows: [
      [
        { from: { lp: 6 }, to: { bond: [0, 6] } },
        { from: { bond: [0, 1] }, to: { atom: 1 } },
      ],
      [
        { from: { lp: 1 }, to: { bond: [1, 2] } },
        { from: { bond: [2, 3] }, to: { atom: 3 } },
      ],
      [
        { from: { lp: 3 }, to: { bond: [3, 4] } },
        { from: { bond: [4, 5] }, to: { atom: 5 } },
      ],
    ],
    measured: null,
    proposal: {
      structure: { bonds: [...kekBonds([4]), [0, 6, 2]], charges: { 2: -1 } },
      title: L('Ladung in meta-Stellung', 'charge in the meta position'),
    },
    note: L('Die negative Ladung erreicht nur das O-Atom und die ortho- und para-C-Atome, nie die meta-Stellung. Phenol ist deshalb saurer als Alkohole.', 'The negative charge reaches only the oxygen and the ortho and para carbons, never the meta position. That is why phenol is more acidic than alcohols.'),
    equalWeights: false,
  },
};

export function species(id: string): Species {
  return SPECIES[(SPECIES_IDS as readonly string[]).includes(id) ? (id as SpeciesId) : 'benzol'];
}

/** Bindungsordnung zwischen zwei Schweratomen in einer Grenzformel (0 = keine Bindung). */
export function bondOrder(s: Structure, a: number, b: number): number {
  for (const [x, y, o] of s.bonds) if ((x === a && y === b) || (x === b && y === a)) return o;
  return 0;
}

/** H-Zahl eines Schweratoms in einer Grenzformel. */
export function hCount(sp: Species, s: Structure, i: number): number {
  return s.h?.[i] ?? sp.atoms[i]!.h;
}

/** Molekül (mit H-Atomen) einer Grenzformel zum Zeichnen. */
export function structureMolecule(sp: Species, s: Structure): Molecule {
  return buildMolecule({
    id: sp.id,
    name: sp.name,
    formula: sp.formula,
    atoms: sp.atoms.map((a, i) => {
      const h = hCount(sp, s, i);
      const charge = s.charges[i] ?? 0;
      const fixed = a.hAngles && a.hAngles.length >= h ? a.hAngles.slice(0, h) : undefined;
      return [a.el, a.x, a.y, { h, ...(charge ? { charge } : {}), ...(fixed ? { hAngles: fixed } : {}) }];
    }),
    bonds: s.bonds.map(([a, b, o]) => [a, b, o]),
  });
}

const VALENCE: Readonly<Record<string, number>> = { H: 1, C: 4, N: 5, O: 6 };

/** Bindungsordnungs-Summe eines Schweratoms (mit H). */
export function bondSum(sp: Species, s: Structure, i: number): number {
  let sum = hCount(sp, s, i);
  for (const [a, b, o] of s.bonds) if (a === i || b === i) sum += o;
  return sum;
}

/** Freie Elektronenpaare eines Schweratoms. */
export function lonePairsAt(sp: Species, s: Structure, i: number): number {
  return lonePairCount(sp.atoms[i]!.el, s.charges[i] ?? 0, bondSum(sp, s, i));
}

/** Elektronen um ein Atom (bindend und frei). */
export function electronsAround(sp: Species, s: Structure, i: number): number {
  return 2 * bondSum(sp, s, i) + 2 * lonePairsAt(sp, s, i);
}

/** Valenzelektronen des Teilchens (Summe der Atome minus Ladung). */
export function valenceElectronTotal(sp: Species): number {
  let n = -sp.charge;
  sp.atoms.forEach((a) => {
    n += VALENCE[a.el]! + a.h * VALENCE.H!;
  });
  return n;
}

/** Elektronen einer Grenzformel: 2 je Bindung (mit C–H) und 2 je freiem Paar. */
export function structureElectrons(sp: Species, s: Structure): number {
  let n = 0;
  sp.atoms.forEach((_, i) => {
    n += 2 * lonePairsAt(sp, s, i) + 2 * hCount(sp, s, i);
  });
  for (const [, , o] of s.bonds) n += 2 * o;
  return n;
}

export type RuleId = 'atoms' | 'electrons' | 'charge' | 'octet';
export const RULES: readonly RuleId[] = ['atoms', 'electrons', 'charge', 'octet'];

/** Prüft eine Grenzformel gegen die erste: gleiches σ-Gerüst und H, Elektronenzahl, Gesamtladung, Oktett. */
export function checkStructure(sp: Species, s: Structure): Record<RuleId, boolean> {
  const ref = sp.structures[0]!;
  const pairs = (t: Structure) =>
    t.bonds
      .map(([a, b]) => (a < b ? `${a}-${b}` : `${b}-${a}`))
      .sort()
      .join(' ');
  const sameH = sp.atoms.every((_, i) => hCount(sp, s, i) === hCount(sp, ref, i));
  const charge = Object.values(s.charges).reduce((a, b) => a + b, 0);
  const octet = sp.atoms.every((a, i) => electronsAround(sp, s, i) <= (a.el === 'H' ? 2 : 8));
  return {
    atoms: pairs(s) === pairs(ref) && sameH,
    electrons: structureElectrons(sp, s) === valenceElectronTotal(sp),
    charge: charge === sp.charge,
    octet,
  };
}

export function structureValid(sp: Species, s: Structure): boolean {
  const c = checkStructure(sp, s);
  return RULES.every((r) => c[r]);
}

const key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);

/**
 * Wendet Elektronenpaar-Pfeile auf eine Grenzformel an: freies Paar → Bindung
 * (Ordnung +1, Ursprung +1), Bindung → Atom (Ordnung −1, Ziel −1, anderes Atom +1),
 * Bindung → Bindung (Ordnungen −1/+1, Ladungen an den Enden).
 */
export function applyArrows(s: Structure, arrows: readonly ResArrow[]): Structure {
  const orders = new Map<string, [number, number, number]>();
  for (const [a, b, o] of s.bonds) orders.set(key(a, b), [a, b, o]);
  const charges: Record<number, number> = { ...s.charges };
  const add = (i: number, d: number) => {
    charges[i] = (charges[i] ?? 0) + d;
  };
  const change = (a: number, b: number, d: number) => {
    const k = key(a, b);
    const cur = orders.get(k) ?? [Math.min(a, b), Math.max(a, b), 0];
    orders.set(k, [cur[0], cur[1], cur[2] + d]);
  };
  for (const ar of arrows) {
    if ('lp' in ar.from) {
      const src = ar.from.lp;
      if (!('bond' in ar.to)) continue;
      const [a, b] = ar.to.bond;
      change(a, b, 1);
      add(src, 1);
      add(a === src ? b : a, -1);
    } else {
      const [a, b] = ar.from.bond;
      change(a, b, -1);
      if ('atom' in ar.to) {
        const dst = ar.to.atom;
        add(dst, -1);
        add(dst === a ? b : a, 1);
      } else {
        const [c, d] = ar.to.bond;
        change(c, d, 1);
        // gemeinsames Atom bleibt neutral: Ursprung +1, fernes Ende −1
        const shared = a === c || a === d ? a : b;
        const origin = shared === a ? b : a;
        const far = shared === c ? d : c;
        add(origin, 1);
        add(far, -1);
      }
    }
  }
  const out: Record<number, number> = {};
  for (const [i, c] of Object.entries(charges)) if (c !== 0) out[Number(i)] = c;
  return {
    bonds: [...orders.values()].filter(([, , o]) => o > 0).map(([a, b, o]) => [a, b, o as 1 | 2 | 3] as const),
    charges: out,
    ...(s.h ? { h: s.h } : {}),
  };
}

/** Gleiche Bindungsordnungen und Ladungen? */
export function sameStructure(a: Structure, b: Structure): boolean {
  const bonds = (s: Structure) =>
    s.bonds
      .map(([x, y, o]) => `${key(x, y)}:${o}`)
      .sort()
      .join(' ');
  const charges = (s: Structure) =>
    Object.entries(s.charges)
      .filter(([, c]) => c !== 0)
      .map(([i, c]) => `${i}:${c}`)
      .sort()
      .join(' ');
  return bonds(a) === bonds(b) && charges(a) === charges(b);
}

/** Mittlere Bindungsordnung je Bindung (alle Grenzformeln gleich gewichtet). */
export function averageBondOrders(sp: Species): { a: number; b: number; order: number }[] {
  const ref = sp.structures[0]!;
  return ref.bonds.map(([a, b]) => ({ a, b, order: sp.structures.reduce((s, st) => s + bondOrder(st, a, b), 0) / sp.structures.length }));
}

/** Mittlere Ladung je Schweratom. */
export function averageCharges(sp: Species): number[] {
  return sp.atoms.map((_, i) => sp.structures.reduce((s, st) => s + (st.charges[i] ?? 0), 0) / sp.structures.length);
}

/** Mittlere Ordnung der delokalisierten Bindungen (jene, deren Ordnung zwischen den Grenzformeln wechselt). */
export function delocalizedOrder(sp: Species): number {
  const changing = averageBondOrders(sp).filter((b) => Math.abs(b.order - Math.round(b.order)) > 1e-9);
  if (changing.length === 0) return 1;
  return changing.reduce((s, b) => s + b.order, 0) / changing.length;
}

/** Zahl der delokalisierten π-Elektronen (aus den Pfeilen: jede Pfeilkette verschiebt ein Paar). */
export function delocalizedAtoms(sp: Species): number[] {
  const avg = averageBondOrders(sp);
  const set = new Set<number>();
  for (const b of avg) {
    if (Math.abs(b.order - Math.round(b.order)) > 1e-9) {
      set.add(b.a);
      set.add(b.b);
    }
  }
  averageCharges(sp).forEach((c, i) => {
    if (Math.abs(c - Math.round(c)) > 1e-9) set.add(i);
  });
  return [...set].sort((a, b) => a - b);
}

/* ------------------------------------------------------------------ */
/* Energie: Hydrierenthalpien                                           */
/* ------------------------------------------------------------------ */

export type HydId = 'cyclohexen' | 'dien14' | 'dien13' | 'trien' | 'benzol';
export const HYD_IDS: readonly HydId[] = ['cyclohexen', 'dien14', 'dien13', 'trien', 'benzol'];

export interface Hydrogenation {
  id: HydId;
  name: Localized;
  formula: string;
  /** Zahl der C=C-Doppelbindungen (Kekulé) */
  doubles: number;
  /** Hydrierenthalpie zu Cyclohexan (kJ/mol); gedacht bei „trien“ */
  dH: number;
  hypothetical: boolean;
  equation: string;
}

/** Hydrierenthalpie je isolierter C=C-Doppelbindung im Sechsring (kJ/mol). */
export const H_PER_DOUBLE = -120;

export const HYDROGENATIONS: Readonly<Record<HydId, Hydrogenation>> = {
  cyclohexen: { id: 'cyclohexen', name: L('Cyclohexen', 'cyclohexene'), formula: 'C6H10', doubles: 1, dH: -120, hypothetical: false, equation: 'C6H10 + H2 -> C6H12' },
  dien14: { id: 'dien14', name: L('Cyclohexa-1,4-dien', 'cyclohexa-1,4-diene'), formula: 'C6H8', doubles: 2, dH: -240, hypothetical: false, equation: 'C6H8 + 2 H2 -> C6H12' },
  dien13: { id: 'dien13', name: L('Cyclohexa-1,3-dien', 'cyclohexa-1,3-diene'), formula: 'C6H8', doubles: 2, dH: -232, hypothetical: false, equation: 'C6H8 + 2 H2 -> C6H12' },
  trien: { id: 'trien', name: L('„Cyclohexatrien“ (gedacht)', '“cyclohexatriene” (imagined)'), formula: 'C6H6', doubles: 3, dH: -360, hypothetical: true, equation: 'C6H6 + 3 H2 -> C6H12' },
  benzol: { id: 'benzol', name: L('Benzol', 'benzene'), formula: 'C6H6', doubles: 3, dH: -208, hypothetical: false, equation: 'C6H6 + 3 H2 -> C6H12' },
};

export function hydrogenation(id: string): Hydrogenation {
  return HYDROGENATIONS[(HYD_IDS as readonly string[]).includes(id) ? (id as HydId) : 'benzol'];
}

/** Erwartete Hydrierenthalpie aus der Zahl isolierter Doppelbindungen. */
export function expectedHydrogenation(doubles: number): number {
  return doubles * H_PER_DOUBLE;
}

/** Stabilisierung gegenüber isolierten Doppelbindungen (kJ/mol, positiv = stabiler). */
export function stabilization(id: HydId): number {
  const h = HYDROGENATIONS[id];
  return h.dH - expectedHydrogenation(h.doubles);
}

/** Mesomerieenergie des Benzols: 3 · 120 − 208 = 152 kJ/mol. */
export function resonanceEnergy(): number {
  return stabilization('benzol');
}

/** Konjugationsenergie: Cyclohexa-1,3-dien gegen Cyclohexa-1,4-dien (8 kJ/mol). */
export function conjugationEnergy(): number {
  return HYDROGENATIONS.dien13.dH - HYDROGENATIONS.dien14.dH;
}

export function hydrogenationBalanced(id: HydId): boolean {
  return checkBalance(parseEquation(HYDROGENATIONS[id].equation)).balanced;
}

/* ------------------------------------------------------------------ */
/* Orbitale und Hückel-Regel                                            */
/* ------------------------------------------------------------------ */

export type AromaId = 'benzol' | 'cyclobutadien' | 'cot' | 'cp-anion' | 'cp' | 'tropylium' | 'pyridin' | 'furan' | 'naphthalin';
export const AROMA_IDS: readonly AromaId[] = ['benzol', 'cyclobutadien', 'cot', 'cp-anion', 'cp', 'tropylium', 'pyridin', 'furan', 'naphthalin'];

export interface AromaCase {
  id: AromaId;
  name: Localized;
  formula: string;
  /** Ringgröße (Atome im Ring); Naphthalin: 10 (zwei Ringe) */
  ring: number;
  piElectrons: number;
  cyclic: boolean;
  planar: boolean;
  /** jedes Ringatom hat ein p-Orbital im π-System */
  conjugated: boolean;
  /** Ringatom-Elemente (für die Zeichnung), Index 0 oben */
  atoms: readonly string[];
  /** Beitrag jedes Ringatoms zum π-System (Elektronen) */
  contributions: readonly number[];
  /** einfacher Ring (Frost-Kreis anwendbar) */
  monocycle: boolean;
  explain: Localized;
}

const cs = (n: number, el = 'C') => Array.from({ length: n }, () => el);

export const AROMA: Readonly<Record<AromaId, AromaCase>> = {
  benzol: {
    id: 'benzol', name: L('Benzol', 'benzene'), formula: 'C6H6', ring: 6, piElectrons: 6, cyclic: true, planar: true, conjugated: true,
    atoms: cs(6), contributions: [1, 1, 1, 1, 1, 1], monocycle: true,
    explain: L('Sechs sp²-C-Atome, je ein Elektron im p-Orbital: 6 = 4 · 1 + 2.', 'Six sp² carbons, one electron each in a p orbital: 6 = 4 · 1 + 2.'),
  },
  cyclobutadien: {
    id: 'cyclobutadien', name: L('Cyclobutadien', 'cyclobutadiene'), formula: 'C4H4', ring: 4, piElectrons: 4, cyclic: true, planar: true, conjugated: true,
    atoms: cs(4), contributions: [1, 1, 1, 1], monocycle: true,
    explain: L('Eben und durchgehend konjugiert, aber 4 π-Elektronen (4n): zwei Elektronen bleiben ungepaart – antiaromatisch, sehr instabil.', 'Planar and fully conjugated, but 4 π electrons (4n): two electrons stay unpaired – antiaromatic, very unstable.'),
  },
  cot: {
    id: 'cot', name: L('Cyclooctatetraen', 'cyclooctatetraene'), formula: 'C8H8', ring: 8, piElectrons: 8, cyclic: true, planar: false, conjugated: true,
    atoms: cs(8), contributions: [1, 1, 1, 1, 1, 1, 1, 1], monocycle: true,
    explain: L('8 π-Elektronen (4n). Das Molekül weicht aus und ist wannenförmig, nicht eben – es verhält sich wie ein gewöhnliches Alken (entfärbt Bromwasser).', '8 π electrons (4n). The molecule escapes by being tub-shaped, not planar – it behaves like an ordinary alkene (decolourises bromine water).'),
  },
  'cp-anion': {
    id: 'cp-anion', name: L('Cyclopentadienyl-Anion', 'cyclopentadienyl anion'), formula: 'C5H5^-', ring: 5, piElectrons: 6, cyclic: true, planar: true, conjugated: true,
    atoms: cs(5), contributions: [2, 1, 1, 1, 1], monocycle: true,
    explain: L('Das negativ geladene C-Atom bringt ein freies Elektronenpaar ein: 4 + 2 = 6 π-Elektronen – aromatisch.', 'The negatively charged carbon contributes a lone pair: 4 + 2 = 6 π electrons – aromatic.'),
  },
  cp: {
    id: 'cp', name: L('Cyclopentadien', 'cyclopentadiene'), formula: 'C5H6', ring: 5, piElectrons: 4, cyclic: true, planar: true, conjugated: false,
    atoms: cs(5), contributions: [0, 1, 1, 1, 1], monocycle: true,
    explain: L('Das CH₂-Atom ist sp³-hybridisiert und hat kein p-Orbital: Der Ring ist nicht durchgehend konjugiert – nicht aromatisch.', 'The CH₂ carbon is sp³ and has no p orbital: the ring is not fully conjugated – not aromatic.'),
  },
  tropylium: {
    id: 'tropylium', name: L('Tropylium-Kation', 'tropylium cation'), formula: 'C7H7^+', ring: 7, piElectrons: 6, cyclic: true, planar: true, conjugated: true,
    atoms: cs(7), contributions: [0, 1, 1, 1, 1, 1, 1], monocycle: true,
    explain: L('Sieben p-Orbitale, aber nur 6 Elektronen (das C⁺ bringt ein leeres p-Orbital ein) – aromatisch.', 'Seven p orbitals but only 6 electrons (the C⁺ contributes an empty p orbital) – aromatic.'),
  },
  pyridin: {
    id: 'pyridin', name: L('Pyridin', 'pyridine'), formula: 'C5H5N', ring: 6, piElectrons: 6, cyclic: true, planar: true, conjugated: true,
    atoms: ['N', 'C', 'C', 'C', 'C', 'C'], contributions: [1, 1, 1, 1, 1, 1], monocycle: true,
    explain: L('Das N-Atom bringt ein Elektron ins π-System; sein freies Elektronenpaar liegt in der Ringebene und zählt nicht mit: 6 π-Elektronen.', 'Nitrogen contributes one electron; its lone pair lies in the ring plane and does not count: 6 π electrons.'),
  },
  furan: {
    id: 'furan', name: L('Furan', 'furan'), formula: 'C4H4O', ring: 5, piElectrons: 6, cyclic: true, planar: true, conjugated: true,
    atoms: ['O', 'C', 'C', 'C', 'C'], contributions: [2, 1, 1, 1, 1], monocycle: true,
    explain: L('Ein freies Elektronenpaar des O-Atoms gehört zum π-System: 4 + 2 = 6 π-Elektronen – aromatisch (schwächer als Benzol).', 'One oxygen lone pair belongs to the π system: 4 + 2 = 6 π electrons – aromatic (weaker than benzene).'),
  },
  naphthalin: {
    id: 'naphthalin', name: L('Naphthalin', 'naphthalene'), formula: 'C10H8', ring: 10, piElectrons: 10, cyclic: true, planar: true, conjugated: true,
    atoms: cs(10), contributions: Array.from({ length: 10 }, () => 1), monocycle: false,
    explain: L('Zwei verbundene Ringe, eben, 10 π-Elektronen = 4 · 2 + 2 – aromatisch. Die Hückel-Regel gilt streng nur für einfache Ringe.', 'Two fused rings, planar, 10 π electrons = 4 · 2 + 2 – aromatic. Strictly, Hückel’s rule applies only to single rings.'),
  },
};

export function aromaCase(id: string): AromaCase {
  return AROMA[(AROMA_IDS as readonly string[]).includes(id) ? (id as AromaId) : 'benzol'];
}

/** Erfüllt die Elektronenzahl 4n + 2? Liefert n oder null. */
export function hueckelN(pi: number): number | null {
  if (pi < 2 || (pi - 2) % 4 !== 0) return null;
  return (pi - 2) / 4;
}

export type AromaVerdict = 'aromatic' | 'antiaromatic' | 'nonaromatic';

export function aromaVerdict(c: AromaCase): AromaVerdict {
  if (!c.cyclic || !c.planar || !c.conjugated) return 'nonaromatic';
  if (hueckelN(c.piElectrons) !== null) return 'aromatic';
  if (c.piElectrons % 4 === 0) return 'antiaromatic';
  return 'nonaromatic';
}

/** π-Elektronen als Summe der Beiträge. */
export function piFromContributions(c: AromaCase): number {
  return c.contributions.reduce((a, b) => a + b, 0);
}

/**
 * Frost-Kreis (einfache Hückel-Näherung): Energien der π-Orbitale eines Rings
 * aus N Atomen als x in E = α + x · β (β < 0, also großes x = tief = bindend),
 * x_k = 2 · cos(2πk/N), absteigend sortiert.
 */
export function frostLevels(n: number): number[] {
  return Array.from({ length: n }, (_, k) => 2 * Math.cos((2 * Math.PI * k) / n)).sort((a, b) => b - a);
}

/** Besetzung der Frost-Orbitale (Aufbauprinzip, bei Entartung zuerst einfach – Hund). */
export function fillLevels(levels: readonly number[], electrons: number): number[] {
  const occ = levels.map(() => 0);
  let left = electrons;
  let i = 0;
  while (i < levels.length && left > 0) {
    let j = i;
    while (j + 1 < levels.length && Math.abs(levels[j + 1]! - levels[i]!) < 1e-9) j++;
    const group = j - i + 1;
    if (left >= 2 * group) {
      for (let k = i; k <= j; k++) occ[k] = 2;
      left -= 2 * group;
    } else {
      // Hund: erst jedes Orbital einfach, dann paaren
      for (let k = i; k <= j && left > 0; k++, left--) occ[k] = 1;
      for (let k = i; k <= j && left > 0; k++, left--) occ[k] = 2;
    }
    i = j + 1;
  }
  return occ;
}

/** Zahl ungepaarter Elektronen in einer Besetzung. */
export function unpaired(occ: readonly number[]): number {
  return occ.filter((o) => o === 1).length;
}

/** π-Energie in Einheiten von β (Summe x · Besetzung), ohne den α-Anteil. */
export function piEnergy(levels: readonly number[], occ: readonly number[]): number {
  return levels.reduce((s, x, i) => s + x * occ[i]!, 0);
}

/** Delokalisierungsenergie in |β| gegenüber isolierten Doppelbindungen (je 2β für 2 Elektronen). */
export function delocalizationEnergy(n: number, electrons: number): number {
  const lv = frostLevels(n);
  return piEnergy(lv, fillLevels(lv, electrons)) - electrons;
}

/* ------------------------------------------------------------------ */
/* Versuch: Bromwasser mit Hexan, Cyclohexen, Benzol                    */
/* ------------------------------------------------------------------ */

export type TubeKind = 'hexan' | 'cyclohexen' | 'benzol' | 'kat';
export const TUBE_KINDS: readonly TubeKind[] = ['hexan', 'cyclohexen', 'benzol', 'kat'];

export const TUBE_NAMES: Readonly<Record<TubeKind, Localized>> = {
  hexan: L('Hexan', 'hexane'),
  cyclohexen: L('Cyclohexen', 'cyclohexene'),
  benzol: L('Benzol', 'benzene'),
  kat: L('Benzol + FeBr₃', 'benzene + FeBr₃'),
};

/** Volumen der Phasen (mL): organische Flüssigkeit oben, Bromwasser unten. */
export const V_ORG = 1;
export const V_AQ = 2;
/** Verteilungskoeffizient von Brom (Konzentration organisch : wässrig), Modellwert. */
export const K_PART = 25;
/** Übergang zwischen den Phasen (1/s) beim Schütteln bzw. in Ruhe. */
export const K_MIX_SHAKE = 2;
export const K_MIX_REST = 0.015;
/** Addition von Brom an Cyclohexen in der organischen Phase (1/s). */
export const K_ADD = 3;
/** Substitution am Benzol mit Katalysator (1/s), kalt bzw. warm. */
export const K_SUB_COLD = 0.012;
export const K_SUB_WARM = 0.1;
/** Dauer eines Schüttelns (s). */
export const SHAKE_TIME = 3;

export interface Tube {
  kind: TubeKind;
  added: boolean;
  /** Brom in der wässrigen bzw. organischen Phase (Anteil der zugegebenen Menge) */
  aq: number;
  org: number;
  /** umgesetztes Brom (Anteil) */
  reacted: number;
  /** entstandener Bromwasserstoff (Anteil) */
  hbr: number;
  /** verbleibende Schüttelzeit (s) */
  shake: number;
}

export interface Bench {
  tubes: Tube[];
  t: number;
  warm: boolean;
}

export function newBench(warm = false): Bench {
  return { tubes: TUBE_KINDS.map((kind) => ({ kind, added: false, aq: 0, org: 0, reacted: 0, hbr: 0, shake: 0 })), t: 0, warm };
}

/** Bromwasser (Glas 1–3) bzw. Brom (Glas 4, ohne Wasser) zugeben. */
export function addBromine(b: Bench, i: number): void {
  const t = b.tubes[i];
  if (!t || t.added) return;
  t.added = true;
  if (t.kind === 'kat') t.org = 1;
  else t.aq = 1;
}

export function shakeTube(b: Bench, i: number): void {
  const t = b.tubes[i];
  if (t?.added) t.shake = SHAKE_TIME;
}

export function hasWater(kind: TubeKind): boolean {
  return kind !== 'kat';
}

/** Anteil des Broms in der organischen Phase im Verteilungsgleichgewicht. */
export function equilibriumOrgFraction(): number {
  return (K_PART * V_ORG) / (K_PART * V_ORG + V_AQ);
}

function reactionRate(kind: TubeKind, warm: boolean): number {
  if (kind === 'cyclohexen') return K_ADD;
  if (kind === 'kat') return warm ? K_SUB_WARM : K_SUB_COLD;
  return 0;
}

/** Ein Zeitschritt für alle Gläser (dt in s, intern in kleinen Schritten). */
export function stepBench(b: Bench, dt: number): void {
  const n = Math.max(1, Math.ceil(dt / 0.02));
  const h = dt / n;
  const fEq = equilibriumOrgFraction();
  for (let s = 0; s < n; s++) {
    for (const t of b.tubes) {
      if (!t.added) continue;
      if (hasWater(t.kind)) {
        const k = t.shake > 0 ? K_MIX_SHAKE : K_MIX_REST;
        const total = t.aq + t.org;
        const move = (fEq * total - t.org) * (1 - Math.exp(-k * h));
        t.org += move;
        t.aq -= move;
      }
      const r = reactionRate(t.kind, b.warm);
      if (r > 0 && t.org > 0) {
        const d = t.org * (1 - Math.exp(-r * h));
        t.org -= d;
        t.reacted += d;
        if (t.kind === 'kat') t.hbr += d;
      }
      if (t.shake > 0) t.shake = Math.max(0, t.shake - h);
    }
    b.t += h;
  }
}

/** Bromgehalt der Phasen als Farbstärke 0–1 (bezogen auf frisches Bromwasser). */
export function phaseStrength(t: Tube): { aq: number; org: number } {
  // Konzentration relativ zum frischen Bromwasser (1 Anteil in V_AQ)
  const c0 = 1 / V_AQ;
  const aq = t.aq / V_AQ / c0;
  // organische Phase: dunkler, weil konzentrierter; auf 1 begrenzt mit sanftem Übergang
  const org = (t.org / V_ORG / c0) * (t.kind === 'kat' ? 0.5 : 1);
  return { aq: Math.min(1, aq), org: Math.min(1, 1 - Math.exp(-org * 0.9)) };
}

export type Observation = 'empty' | 'waterOrange' | 'topOrange' | 'decolorized' | 'decolorizing' | 'katSlow' | 'katGas';

/** Beobachtung in einem Glas. */
export function observation(t: Tube): Observation {
  if (!t.added) return 'empty';
  const left = t.aq + t.org;
  if (t.kind === 'kat') {
    if (left < 0.08) return 'katGas';
    return t.hbr > 0.05 ? 'katGas' : 'katSlow';
  }
  if (left < 0.04) return 'decolorized';
  if (t.reacted > 0.05) return 'decolorizing';
  return t.org > t.aq ? 'topOrange' : 'waterOrange';
}

/** Feuchtes Indikatorpapier über dem Glas: Rotfärbung durch HBr (0–1). */
export function indicatorRed(t: Tube): number {
  return Math.max(0, Math.min(1, (t.hbr - 0.03) / 0.25));
}

export const EXP_EQUATIONS: Readonly<Record<TubeKind, string | null>> = {
  hexan: null,
  cyclohexen: 'C6H10 + Br2 -> C6H10Br2',
  benzol: null,
  kat: 'C6H6 + Br2 -> C6H5Br + HBr',
};

export function equationBalanced(eq: string): boolean {
  return checkBalance(parseEquation(eq)).balanced;
}

/* ------------------------------------------------------------------ */
/* Aufgaben                                                             */
/* ------------------------------------------------------------------ */

export const TASK_COUNT = 14;

export interface BzTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Localized;
  options: Localized[] | null;
  answer: number;
  tolerance?: number;
  unit?: string;
  solution: Localized;
}

function rng(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

function shuffled<T>(items: readonly T[], correct: number, rand: () => number): { items: T[]; answer: number } {
  const idx = items.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  return { items: idx.map((i) => items[i]!), answer: idx.indexOf(correct) };
}

const pick = <T,>(items: readonly T[], rand: () => number): T => items[Math.floor(rand() * items.length) % items.length]!;

const de = (v: number, d = 0) => v.toFixed(d).replace('.', ',').replace('-', '−');
const en = (v: number, d = 0) => v.toFixed(d).replace('-', '−');

/** Aufgabe Nummer n (1, 2, … ; nach 14 beginnt die Reihe mit neuen Zahlen von vorn). */
export function makeTask(n: number): BzTask {
  const nn = Math.max(1, Math.round(n));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = rng(nn * 31 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): BzTask => {
    const s = shuffled(opts, correct, rand);
    return { n: nn, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): BzTask => ({ n: nn, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1:
      return choice(
        L('Wie lang ist eine C–C-Bindung im Benzol-Molekül?', 'How long is a C–C bond in the benzene molecule?'),
        [
          L('139 pm – zwischen Einfach- (154 pm) und Doppelbindung (134 pm)', '139 pm – between a single (154 pm) and a double bond (134 pm)'),
          L('abwechselnd 154 pm und 134 pm', 'alternately 154 pm and 134 pm'),
          L('154 pm wie in Ethan', '154 pm as in ethane'),
          L('120 pm wie eine Dreifachbindung', '120 pm like a triple bond'),
        ],
        0,
        L('Röntgenstrukturanalyse: Alle sechs C–C-Bindungen sind gleich lang (139 pm). Das passt zu keiner Kekulé-Formel, aber zur gemittelten Bindungsordnung 1,5.', 'X-ray analysis: all six C–C bonds are equally long (139 pm). This fits no Kekulé formula, but it fits the averaged bond order 1.5.'),
      );
    case 2: {
      const n2 = pick([2, 3], rand);
      const count = isomerCount(n2);
      const word = n2 === 2 ? L('Dibrombenzole (C₆H₄Br₂)', 'dibromobenzenes (C₆H₄Br₂)') : L('Tribrombenzole (C₆H₃Br₃)', 'tribromobenzenes (C₆H₃Br₃)');
      return numeric(
        L(`Wie viele verschiedene ${word.de} gibt es?`, `How many different ${word.en} are there?`),
        count,
        0,
        '',
        n2 === 2
          ? L('Drei: 1,2- (ortho), 1,3- (meta) und 1,4-Dibrombenzol (para). Gäbe es feste Doppelbindungen, müsste es zwei 1,2-Isomere geben.', 'Three: 1,2- (ortho), 1,3- (meta) and 1,4-dibromobenzene (para). With fixed double bonds there would be two 1,2 isomers.')
          : L('Drei: 1,2,3-, 1,2,4- und 1,3,5-Tribrombenzol – alle anderen Stellungen lassen sich durch Drehen oder Wenden des Rings darauf zurückführen.', 'Three: 1,2,3-, 1,2,4- and 1,3,5-tribromobenzene – every other arrangement turns into one of these by rotating or flipping the ring.'),
      );
    }
    case 3:
      return choice(
        L('Was ändert sich zwischen zwei mesomeren Grenzformeln?', 'What changes between two resonance structures?'),
        [
          L('nur die Lage von π-Elektronen und freien Elektronenpaaren', 'only the position of π electrons and lone pairs'),
          L('die Lage der Atome', 'the position of the atoms'),
          L('die Zahl der Elektronen', 'the number of electrons'),
          L('die Summenformel', 'the molecular formula'),
        ],
        0,
        L('Atome und σ-Bindungen bleiben, Elektronenzahl und Ladung bleiben gleich. Nur Elektronenpaare werden gedanklich verschoben (gebogene Pfeile).', 'Atoms and σ bonds stay, the number of electrons and the charge stay the same. Only electron pairs are moved in our minds (curly arrows).'),
      );
    case 4:
      return choice(
        L('Welcher Pfeil steht zwischen mesomeren Grenzformeln?', 'Which arrow is written between resonance structures?'),
        [L('↔ (Mesomeriepfeil)', '↔ (resonance arrow)'), L('⇌ (Gleichgewichtspfeil)', '⇌ (equilibrium arrow)'), L('→ (Reaktionspfeil)', '→ (reaction arrow)'), L('gar keiner', 'none at all')],
        0,
        L('Der Doppelpfeil ↔ zeigt: Beide Formeln beschreiben dasselbe Teilchen. Es gibt keine Umwandlung und kein Gleichgewicht – das Teilchen liegt dazwischen.', 'The double-headed arrow ↔ shows that both formulas describe the same particle. There is no conversion and no equilibrium – the particle lies in between.'),
      );
    case 5:
      return choice(
        L('Bromwasser wird zu Benzol gegeben und geschüttelt. Was beobachtet man (ohne Katalysator, im Dunkeln)?', 'Bromine water is added to benzene and shaken. What do you observe (no catalyst, in the dark)?'),
        [
          L('Die obere (organische) Phase färbt sich orange, die wässrige wird heller – keine Entfärbung.', 'The upper (organic) layer turns orange, the aqueous layer gets paler – no decolourisation.'),
          L('Beide Phasen werden sofort farblos.', 'Both layers turn colourless at once.'),
          L('Es bildet sich ein Gas.', 'A gas forms.'),
          L('Die Mischung wird blau.', 'The mixture turns blue.'),
        ],
        0,
        L('Brom löst sich besser in Benzol als in Wasser und geht in die obere Phase über. Es reagiert aber nicht – Benzol addiert kein Brom.', 'Bromine dissolves better in benzene than in water and moves into the upper layer. But it does not react – benzene does not add bromine.'),
      );
    case 6: {
      const sp = pick(['carbonat', 'nitrat', 'acetat', 'ozon'] as const, rand);
      const s = SPECIES[sp];
      return numeric(
        L(`Wie viele gleichwertige Grenzformeln hat das ${s.name.de} (${s.formula.replace('^', '').replace('3', '₃').replace('2-', '²⁻').replace('-', '⁻')})?`, `How many equivalent resonance structures does the ${s.name.en} have?`),
        s.structures.length,
        0,
        '',
        L(`${s.structures.length}: Die Doppelbindung kann an jedem der ${s.structures.length} O-Atome (bzw. Außenatome) stehen.`, `${s.structures.length}: the double bond can sit at each of the ${s.structures.length} oxygen (or outer) atoms.`),
      );
    }
    case 7: {
      const benz = -208 + [0, 0, -2, 2][round % 4]!;
      const per = -120 + [0, 1, -1, 1][round % 4]!;
      const e = benz - 3 * per;
      return numeric(
        L(`Die Hydrierung von Cyclohexen liefert ${de(per)} kJ/mol, die von Benzol ${de(benz)} kJ/mol. Wie groß ist die Mesomerieenergie des Benzols?`, `Hydrogenating cyclohexene releases ${en(per)} kJ/mol, benzene ${en(benz)} kJ/mol. What is the resonance energy of benzene?`),
        e,
        2,
        'kJ/mol',
        L(`Erwartet: 3 · (${de(per)}) = ${de(3 * per)} kJ/mol. Gemessen: ${de(benz)} kJ/mol. Benzol ist um ${de(e)} kJ/mol stabiler.`, `Expected: 3 · (${en(per)}) = ${en(3 * per)} kJ/mol. Measured: ${en(benz)} kJ/mol. Benzene is ${en(e)} kJ/mol more stable.`),
      );
    }
    case 8: {
      const sp = pick(['carbonat', 'acetat', 'benzol', 'ozon'] as const, rand);
      const s = SPECIES[sp];
      const o = delocalizedOrder(s);
      return numeric(
        L(`Wie groß ist die mittlere Bindungsordnung der ${s.measured?.pair ?? ''}-Bindungen im ${s.name.de}? (auf zwei Dezimalen)`, `What is the average bond order of the ${s.measured?.pair ?? ''} bonds in ${s.name.en}? (two decimals)`),
        Math.round(o * 100) / 100,
        0.02,
        '',
        L(`Mittel über ${s.structures.length} Grenzformeln: ${de(o, 2)}.`, `Average over ${s.structures.length} structures: ${en(o, 2)}.`),
      );
    }
    case 9: {
      const sp = pick(['carbonat', 'acetat', 'nitrat'] as const, rand);
      const s = SPECIES[sp];
      const q = averageCharges(s)[1]!;
      return numeric(
        L(`Welche mittlere Ladung trägt ein O-Atom im ${s.name.de}? (Dezimalzahl, z. B. −0,5)`, `What average charge does an oxygen carry in the ${s.name.en}? (decimal, e.g. −0.5)`),
        Math.round(q * 100) / 100,
        0.02,
        '',
        L(`Ladung der O-Atome zusammen ÷ Zahl der O-Atome: ${de(q, 2)}.`, `Total charge on the oxygens ÷ number of oxygens: ${en(q, 2)}.`),
      );
    }
    case 10: {
      const id = pick(['benzol', 'cyclobutadien', 'cot', 'cp-anion', 'cp', 'tropylium', 'pyridin', 'furan'] as const, rand);
      const c = AROMA[id];
      const v = aromaVerdict(c);
      return choice(
        L(`Ist ${c.name.de} aromatisch?`, `Is ${c.name.en} aromatic?`),
        [L('aromatisch', 'aromatic'), L('antiaromatisch', 'antiaromatic'), L('nicht aromatisch', 'not aromatic')],
        v === 'aromatic' ? 0 : v === 'antiaromatic' ? 1 : 2,
        c.explain,
      );
    }
    case 11: {
      const id = pick(['cp-anion', 'tropylium', 'furan', 'pyridin', 'naphthalin'] as const, rand);
      const c = AROMA[id];
      return numeric(L(`Wie viele π-Elektronen hat ${c.name.de}?`, `How many π electrons does ${c.name.en} have?`), c.piElectrons, 0, '', c.explain);
    }
    case 12:
      return choice(
        L('Benzol reagiert mit Brom und Eisen(III)-bromid. Welches Gas zeigt das feuchte Indikatorpapier an?', 'Benzene reacts with bromine and iron(III) bromide. Which gas does the moist indicator paper show?'),
        [L('Bromwasserstoff (HBr)', 'hydrogen bromide (HBr)'), L('Wasserstoff (H₂)', 'hydrogen (H₂)'), L('Sauerstoff (O₂)', 'oxygen (O₂)'), L('Kohlenstoffdioxid (CO₂)', 'carbon dioxide (CO₂)')],
        0,
        L('C₆H₆ + Br₂ → C₆H₅Br + HBr. Ein H-Atom wird gegen Br ausgetauscht (Substitution); das abgespaltene HBr ist sauer und färbt das Papier rot. Bei einer Addition entstünde kein HBr.', 'C₆H₆ + Br₂ → C₆H₅Br + HBr. One H atom is exchanged for Br (substitution); the released HBr is acidic and turns the paper red. An addition would give no HBr.'),
      );
    case 13: {
      const rigid = round % 2 === 1;
      return numeric(
        rigid
          ? L('Wie viele 1,2-Dibrombenzole müsste es geben, wenn Benzol eine starre Kekulé-Formel mit festen Doppelbindungen hätte?', 'How many 1,2-dibromobenzenes would exist if benzene had a rigid Kekulé structure with fixed double bonds?')
          : L('Wie viele Isomere hat C₆H₄Cl₂ mit Benzolring?', 'How many isomers with a benzene ring does C₆H₄Cl₂ have?'),
        rigid ? 2 : isomerCount(2),
        0,
        '',
        rigid
          ? L('Zwei: Zwischen den beiden Br-Atomen läge einmal eine Doppel-, einmal eine Einfachbindung. Man findet nur eines.', 'Two: between the two Br atoms there would be a double bond in one and a single bond in the other. Only one is found.')
          : L('Drei – ortho, meta, para, wie bei den Dibrombenzolen.', 'Three – ortho, meta, para, as with the dibromobenzenes.'),
      );
    }
    default: {
      const d14 = -240 + [0, -1, 1, 0][round % 4]!;
      const d13 = -232 + [0, 1, 0, -1][round % 4]!;
      return numeric(
        L(`Hydrierenthalpien: Cyclohexa-1,4-dien ${de(d14)} kJ/mol, Cyclohexa-1,3-dien ${de(d13)} kJ/mol. Wie groß ist die Stabilisierung durch Konjugation?`, `Hydrogenation enthalpies: cyclohexa-1,4-diene ${en(d14)} kJ/mol, cyclohexa-1,3-diene ${en(d13)} kJ/mol. How large is the stabilisation by conjugation?`),
        d13 - d14,
        1,
        'kJ/mol',
        L(`${de(d13)} − (${de(d14)}) = ${de(d13 - d14)} kJ/mol: Konjugierte Doppelbindungen stabilisieren sich nur wenig – viel weniger als im Benzol (152 kJ/mol).`, `${en(d13)} − (${en(d14)}) = ${en(d13 - d14)} kJ/mol: conjugated double bonds stabilise each other only slightly – far less than in benzene (152 kJ/mol).`),
      );
    }
  }
}

export function checkTask(task: BzTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  const s = raw.trim().replace(/\s+/g, '').replace(/kJ\/mol$/i, '').replace('−', '-').replace(',', '.');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
