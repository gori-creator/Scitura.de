/**
 * Rechenlogik „Isomerie“: Isomere gleicher Summenformel mit Strukturdaten
 * (Gitter- bzw. 120°-Koordinaten), Siedetemperaturen und Merkmalen
 * (Kohlenstoffgerüst, funktionelle Gruppe, Stellung, cis/trans), aus denen
 * die Art der Isomerie zweier Stoffe bestimmt wird; Aufgaben.
 *
 * Siedetemperaturen bei 1013 hPa, gerundet nach CRC Handbook of Chemistry and
 * Physics (97. Aufl.).
 */

const L = (de: string, en: string) => ({ de, en });
export type Loc = { de: string; en: string };

export type El = 'C' | 'O' | 'Cl';
export type FAtom = [el: El, x: number, y: number, hAngles?: number[]];
export type FBond = [a: number, b: number, order?: 1 | 2];

export interface Isomer {
  id: string;
  name: Loc;
  trivial?: Loc;
  bp: number;
  /** Stoffklasse für die Anzeige */
  cls: Loc;
  /** Merkmale für die Bestimmung der Isomerie-Art */
  skel: string;
  fg: string;
  pos: string;
  stereo: string;
  /** true: Gitter mit rechten Winkeln (Strukturformel wie im Schulbuch); false: 120°-Geometrie */
  grid: boolean;
  atoms: FAtom[];
  bonds: FBond[];
}

export interface IsomerSet {
  id: string;
  formula: string;
  name: Loc;
  list: Isomer[];
}

const chain = (els: El[]): { atoms: FAtom[]; bonds: FBond[] } => ({
  atoms: els.map((el, i) => [el, i, 0] as FAtom),
  bonds: els.slice(1).map((_, i) => [i, i + 1] as FBond),
});
const add = (base: { atoms: FAtom[]; bonds: FBond[] }, atom: FAtom, to: number, order: 1 | 2 = 1) => {
  base.atoms.push(atom);
  base.bonds.push([to, base.atoms.length - 1, order]);
  return base;
};

const ALKANE = L('Alkan', 'alkane');
const ALCOHOL = L('Alkohol', 'alcohol');
const ETHER = L('Ether', 'ether');
const ALKENE = L('Alken', 'alkene');
const ALDEHYDE = L('Aldehyd', 'aldehyde');
const KETONE = L('Keton', 'ketone');
const HALO = L('Halogenalken', 'haloalkene');

/** Alken-Gerüste in 120°-Geometrie */
const S3 = Math.sqrt(3) / 2;

export const SETS: IsomerSet[] = [
  {
    id: 'c4h10',
    formula: 'C₄H₁₀',
    name: L('Butan und Isobutan', 'butane and isobutane'),
    list: [
      { id: 'butan', name: L('Butan', 'butane'), bp: -0.5, cls: ALKANE, skel: 'n4', fg: 'alkan', pos: '', stereo: '', grid: true, ...chain(['C', 'C', 'C', 'C']) },
      { id: 'methylpropan', name: L('2-Methylpropan', '2-methylpropane'), trivial: L('Isobutan', 'isobutane'), bp: -11.7, cls: ALKANE, skel: 'iso4', fg: 'alkan', pos: '', stereo: '', grid: true, ...add(chain(['C', 'C', 'C']), ['C', 1, 2], 1) },
    ],
  },
  {
    id: 'c2h6o',
    formula: 'C₂H₆O',
    name: L('Ethanol und Dimethylether', 'ethanol and dimethyl ether'),
    list: [
      { id: 'ethanol', name: L('Ethanol', 'ethanol'), bp: 78.3, cls: ALCOHOL, skel: 'n2', fg: 'ol', pos: '1', stereo: '', grid: true, ...chain(['C', 'C', 'O']) },
      { id: 'dme', name: L('Methoxymethan', 'methoxymethane'), trivial: L('Dimethylether', 'dimethyl ether'), bp: -24, cls: ETHER, skel: 'COC', fg: 'ether', pos: '', stereo: '', grid: true, ...chain(['C', 'O', 'C']) },
    ],
  },
  {
    id: 'c3h8o',
    formula: 'C₃H₈O',
    name: L('Propanole und Ether', 'propanols and ether'),
    list: [
      { id: 'p1ol', name: L('Propan-1-ol', 'propan-1-ol'), bp: 97.2, cls: ALCOHOL, skel: 'n3', fg: 'ol', pos: '1', stereo: '', grid: true, ...chain(['C', 'C', 'C', 'O']) },
      { id: 'p2ol', name: L('Propan-2-ol', 'propan-2-ol'), trivial: L('Isopropanol', 'isopropanol'), bp: 82.3, cls: ALCOHOL, skel: 'n3', fg: 'ol', pos: '2', stereo: '', grid: true, ...add(chain(['C', 'C', 'C']), ['O', 1, -1], 1) },
      { id: 'meoet', name: L('Methoxyethan', 'methoxyethane'), trivial: L('Ethylmethylether', 'ethyl methyl ether'), bp: 7.4, cls: ETHER, skel: 'COCC', fg: 'ether', pos: '', stereo: '', grid: true, ...chain(['C', 'O', 'C', 'C']) },
    ],
  },
  {
    id: 'c3h6o',
    formula: 'C₃H₆O',
    name: L('Propanal und Aceton', 'propanal and acetone'),
    list: [
      { id: 'propanal', name: L('Propanal', 'propanal'), bp: 48, cls: ALDEHYDE, skel: 'n3', fg: 'al', pos: '1', stereo: '', grid: true, atoms: [['C', 0, 0], ['C', 1, 0], ['C', 2, 0, [0]], ['O', 2, -1]], bonds: [[0, 1], [1, 2], [2, 3, 2]] },
      { id: 'propanon', name: L('Propanon', 'propanone'), trivial: L('Aceton', 'acetone'), bp: 56, cls: KETONE, skel: 'n3', fg: 'on', pos: '2', stereo: '', grid: true, ...add(chain(['C', 'C', 'C']), ['O', 1, -1], 1, 2) },
    ],
  },
  {
    id: 'c4h8',
    formula: 'C₄H₈',
    name: L('Butene', 'butenes'),
    list: [
      { id: 'but1en', name: L('But-1-en', 'but-1-ene'), bp: -6.3, cls: ALKENE, skel: 'n4', fg: 'en', pos: '1', stereo: '', grid: false, atoms: [['C', 0, 0], ['C', S3, -0.5], ['C', 2 * S3, 0], ['C', 3 * S3, -0.5]], bonds: [[0, 1, 2], [1, 2], [2, 3]] },
      { id: 'cis2', name: L('cis-But-2-en', 'cis-but-2-ene'), bp: 3.7, cls: ALKENE, skel: 'n4', fg: 'en', pos: '2', stereo: 'cis', grid: false, atoms: [['C', -0.5, -S3], ['C', 0, 0], ['C', 1, 0], ['C', 1.5, -S3]], bonds: [[0, 1], [1, 2, 2], [2, 3]] },
      { id: 'trans2', name: L('trans-But-2-en', 'trans-but-2-ene'), bp: 0.9, cls: ALKENE, skel: 'n4', fg: 'en', pos: '2', stereo: 'trans', grid: false, atoms: [['C', -0.5, -S3], ['C', 0, 0], ['C', 1, 0], ['C', 1.5, S3]], bonds: [[0, 1], [1, 2, 2], [2, 3]] },
      { id: 'methylpropen', name: L('2-Methylpropen', '2-methylpropene'), trivial: L('Isobuten', 'isobutene'), bp: -6.9, cls: ALKENE, skel: 'iso4', fg: 'en', pos: '1', stereo: '', grid: false, atoms: [['C', 0, 0], ['C', 1, 0], ['C', 1.5, -S3], ['C', 1.5, S3]], bonds: [[0, 1, 2], [1, 2], [1, 3]] },
    ],
  },
  {
    id: 'c2h2cl2',
    formula: 'C₂H₂Cl₂',
    name: L('Dichlorethene', 'dichloroethenes'),
    list: [
      { id: 'dce11', name: L('1,1-Dichlorethen', '1,1-dichloroethene'), bp: 31.6, cls: HALO, skel: 'n2', fg: 'cl', pos: '1,1', stereo: '', grid: false, atoms: [['C', 0, 0], ['C', 1, 0], ['Cl', 1.5, -S3], ['Cl', 1.5, S3]], bonds: [[0, 1, 2], [1, 2], [1, 3]] },
      { id: 'dcecis', name: L('cis-1,2-Dichlorethen', 'cis-1,2-dichloroethene'), bp: 60.3, cls: HALO, skel: 'n2', fg: 'cl', pos: '1,2', stereo: 'cis', grid: false, atoms: [['C', 0, 0], ['C', 1, 0], ['Cl', -0.5, -S3], ['Cl', 1.5, -S3]], bonds: [[0, 1, 2], [0, 2], [1, 3]] },
      { id: 'dcetrans', name: L('trans-1,2-Dichlorethen', 'trans-1,2-dichloroethene'), bp: 47.5, cls: HALO, skel: 'n2', fg: 'cl', pos: '1,2', stereo: 'trans', grid: false, atoms: [['C', 0, 0], ['C', 1, 0], ['Cl', -0.5, -S3], ['Cl', 1.5, S3]], bonds: [[0, 1, 2], [0, 2], [1, 3]] },
    ],
  },
];

/**
 * Lage der Gitter-Isomere für die Skelettformel (Zickzack, 120°): in der geraden Lage
 * der Strukturformel wären C-Atome zwischen zwei gleich gerichteten Bindungen unsichtbar.
 * Reihenfolge wie `atoms`; verzweigtes C als „Y“, Carbonyl-C oben mit =O senkrecht darüber.
 */
const SKELETAL_XY: Record<string, [number, number][]> = {
  butan: [[0, 0], [S3, -0.5], [2 * S3, 0], [3 * S3, -0.5]],
  methylpropan: [[0, 0], [S3, -0.5], [2 * S3, 0], [S3, -1.5]],
  ethanol: [[0, 0], [S3, -0.5], [2 * S3, 0]],
  dme: [[0, 0], [S3, -0.5], [2 * S3, 0]],
  p1ol: [[0, 0], [S3, -0.5], [2 * S3, 0], [3 * S3, -0.5]],
  p2ol: [[0, 0], [S3, -0.5], [2 * S3, 0], [S3, -1.5]],
  meoet: [[0, 0], [S3, -0.5], [2 * S3, 0], [3 * S3, -0.5]],
  propanal: [[0, -0.5], [S3, 0], [2 * S3, -0.5], [2 * S3, -1.5]],
  propanon: [[0, 0], [S3, -0.5], [2 * S3, 0], [S3, -1.5]],
};

/** Atome in der Lage der Skelettformel (Nicht-Gitter-Isomere sind schon im Zickzack). */
export function skeletalAtoms(m: Isomer): FAtom[] {
  const xy = m.grid ? SKELETAL_XY[m.id] : undefined;
  return xy ? m.atoms.map(([el, , , h], i) => [el, xy[i]![0], xy[i]![1], ...(h ? [h] : [])] as FAtom) : m.atoms;
}

export const setById = (id: string): IsomerSet => SETS.find((s) => s.id === id) ?? SETS[0]!;

export type Relation = 'gleich' | 'funktion' | 'kette' | 'stellung' | 'cistrans';

/** Art der Isomerie zwischen zwei Stoffen gleicher Summenformel */
export function relation(a: Isomer, b: Isomer): Relation {
  if (a.id === b.id) return 'gleich';
  if (a.fg !== b.fg) return 'funktion';
  if (a.skel !== b.skel) return 'kette';
  if (a.pos !== b.pos) return 'stellung';
  return 'cistrans';
}

export const RELATION_NAME: Record<Relation, Loc> = {
  gleich: L('derselbe Stoff', 'the same substance'),
  funktion: L('Funktionsisomerie', 'functional group isomerism'),
  kette: L('Kettenisomerie (Gerüstisomerie)', 'chain isomerism (skeletal isomerism)'),
  stellung: L('Stellungsisomerie', 'positional isomerism'),
  cistrans: L('cis-trans-Isomerie', 'cis-trans isomerism'),
};

/** Oberbegriff: Konstitutions- oder Stereoisomerie */
export function family(r: Relation): 'konstitution' | 'stereo' | null {
  if (r === 'gleich') return null;
  return r === 'cistrans' ? 'stereo' : 'konstitution';
}

export const RELATION_TEXT: Record<Relation, Loc> = {
  gleich: L('Gleiche Atome, gleich verknüpft, gleich im Raum angeordnet.', 'Same atoms, linked in the same way, arranged the same way in space.'),
  funktion: L('Die Atome bilden verschiedene funktionelle Gruppen. Deshalb gehören die Stoffe zu verschiedenen Stoffklassen und haben sehr verschiedene Eigenschaften.', 'The atoms form different functional groups. The substances therefore belong to different classes and have very different properties.'),
  kette: L('Gleiche funktionelle Gruppe, aber das Kohlenstoffgerüst ist anders verzweigt. Verzweigte Moleküle sieden meist tiefer.', 'Same functional group, but the carbon skeleton is branched differently. Branched molecules usually boil lower.'),
  stellung: L('Gleiches Gerüst und gleiche funktionelle Gruppe, aber an einer anderen Stelle. Das sieht man an der Nummer im Namen.', 'Same skeleton and same functional group, but in a different position. This shows in the number in the name.'),
  cistrans: L('Gleiche Verknüpfung, aber andere räumliche Anordnung an der Doppelbindung. Weil sich die Doppelbindung nicht drehen lässt, sind es zwei verschiedene Stoffe.', 'Same connectivity, but a different arrangement in space at the double bond. Because the double bond cannot rotate, these are two different substances.'),
};

/** Zahl der H-Atome je Atom */
export function hCounts(m: Pick<Isomer, 'atoms' | 'bonds'>): number[] {
  return m.atoms.map(([el], i) => {
    const sum = m.bonds.reduce((s, [a, b, o]) => s + (a === i || b === i ? (o ?? 1) : 0), 0);
    return Math.max(0, (el === 'C' ? 4 : el === 'O' ? 2 : 1) - sum);
  });
}

export function sumFormula(m: Pick<Isomer, 'atoms' | 'bonds'>): string {
  const sub = (k: number) => (k === 1 ? '' : String(k).split('').map((d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]).join(''));
  const c = m.atoms.filter((a) => a[0] === 'C').length;
  const h = hCounts(m).reduce((s, x) => s + x, 0);
  const cl = m.atoms.filter((a) => a[0] === 'Cl').length;
  const o = m.atoms.filter((a) => a[0] === 'O').length;
  return `C${sub(c)}H${sub(h)}${cl ? `Cl${sub(cl)}` : ''}${o ? `O${sub(o)}` : ''}`;
}

/** Zahl der Konstitutionsisomere der Alkane CₙH₂ₙ₊₂ (OEIS A000602) */
export const ALKANE_ISOMERS = [1, 1, 1, 2, 3, 5, 9, 18, 35, 75];

/* ---------- Aufgaben ---------- */

export type TaskKind = 'relPos' | 'relFunc' | 'relChain' | 'relCisTrans' | 'countAlkane' | 'hasCisTrans' | 'bpBranch' | 'bpCisTrans' | 'sameFormula' | 'family' | 'countC3H8O' | 'propsFunc';
export const TASK_KINDS: TaskKind[] = ['relPos', 'relFunc', 'relChain', 'relCisTrans', 'countAlkane', 'hasCisTrans', 'bpBranch', 'bpCisTrans', 'sameFormula', 'family', 'countC3H8O', 'propsFunc'];

export interface IsoTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  tol: number;
  solution: Loc;
  pair?: [Isomer, Isomer];
}

const pick = <T>(r: () => number, a: readonly T[]): T => a[Math.floor(r() * a.length)]!;
const de = (x: number) => String(x).replace('.', ',').replace('-', '−');
const iso = (set: string, id: string): Isomer => setById(set).list.find((x) => x.id === id)!;

function shuffled(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

function relTask(kind: TaskKind, r: () => number, a: Isomer, b: Isomer): IsoTask {
  const rel = relation(a, b);
  const others = (['funktion', 'kette', 'stellung', 'cistrans'] as Relation[]).filter((x) => x !== rel);
  const wrong = [others[Math.floor(r() * others.length)]!];
  const rest = others.filter((x) => x !== wrong[0]);
  wrong.push(rest[Math.floor(r() * rest.length)]!);
  const s = shuffled(r, RELATION_NAME[rel], wrong.map((x) => RELATION_NAME[x]));
  return { kind, level: rel === 'cistrans' || rel === 'kette' ? 2 : 1, text: L(`Welche Art von Isomerie liegt bei ${a.name.de} und ${b.name.de} vor?`, `Which type of isomerism do ${a.name.en} and ${b.name.en} show?`), ...s, tol: 0, pair: [a, b], solution: L(`${RELATION_NAME[rel].de}: ${RELATION_TEXT[rel].de}`, `${RELATION_NAME[rel].en}: ${RELATION_TEXT[rel].en}`) };
}

export function makeTask(kind: TaskKind, r: () => number): IsoTask {
  switch (kind) {
    case 'relPos': {
      const p = pick(r, [['c3h8o', 'p1ol', 'p2ol'], ['c4h8', 'but1en', 'trans2']] as const);
      return relTask(kind, r, iso(p[0], p[1]), iso(p[0], p[2]));
    }
    case 'relFunc': {
      const p = pick(r, [['c2h6o', 'ethanol', 'dme'], ['c3h6o', 'propanal', 'propanon'], ['c3h8o', 'p2ol', 'meoet']] as const);
      return relTask(kind, r, iso(p[0], p[1]), iso(p[0], p[2]));
    }
    case 'relChain': {
      const p = pick(r, [['c4h10', 'butan', 'methylpropan'], ['c4h8', 'but1en', 'methylpropen']] as const);
      return relTask(kind, r, iso(p[0], p[1]), iso(p[0], p[2]));
    }
    case 'relCisTrans': {
      const p = pick(r, [['c4h8', 'cis2', 'trans2'], ['c2h2cl2', 'dcecis', 'dcetrans']] as const);
      return relTask(kind, r, iso(p[0], p[1]), iso(p[0], p[2]));
    }
    case 'countAlkane': {
      const n = pick(r, [4, 5, 6]);
      return { kind, level: n === 6 ? 2 : 1, text: L(`Wie viele verschiedene Alkane mit ${n} C-Atomen gibt es (Konstitutionsisomere)?`, `How many different alkanes with ${n} carbon atoms are there (constitutional isomers)?`), answer: ALKANE_ISOMERS[n - 1]!, tol: 0, solution: L(`${ALKANE_ISOMERS[n - 1]}. Die Zahl wächst schnell: Mit 10 C-Atomen sind es schon 75.`, `${ALKANE_ISOMERS[n - 1]}. The number grows quickly: with 10 carbon atoms there are already 75.`) };
    }
    case 'hasCisTrans': {
      const x = pick(r, [iso('c4h8', 'but1en'), iso('c4h8', 'methylpropen'), iso('c4h8', 'cis2'), iso('c2h2cl2', 'dce11')]);
      const yes = x.stereo !== '';
      const s = shuffled(r, yes ? L('ja', 'yes') : L('nein', 'no'), [yes ? L('nein', 'no') : L('ja', 'yes')]);
      const base = x.stereo ? (x.id === 'cis2' ? L('But-2-en', 'but-2-ene') : x.name) : x.name;
      return { kind, level: 2, text: L(`Gibt es von ${base.de} eine cis- und eine trans-Form?`, `Does ${base.en} exist as a cis and a trans form?`), ...s, tol: 0, solution: yes ? L('Ja: Jedes C-Atom der Doppelbindung trägt zwei verschiedene Gruppen.', 'Yes: each carbon atom of the double bond carries two different groups.') : L('Nein: Ein C-Atom der Doppelbindung trägt zwei gleiche Gruppen (zwei H-Atome oder zwei gleiche Reste).', 'No: one carbon atom of the double bond carries two identical groups (two H atoms or two identical groups).') };
    }
    case 'bpBranch': {
      const a = iso('c4h10', 'butan');
      const b = iso('c4h10', 'methylpropan');
      const s = shuffled(r, a.name, [b.name, L('beide gleich', 'both the same')]);
      return { kind, level: 1, text: L('Welches Isomer siedet höher: Butan oder 2-Methylpropan?', 'Which isomer boils higher: butane or 2-methylpropane?'), ...s, tol: 0, pair: [a, b], solution: L(`Butan (${de(a.bp)} °C gegenüber ${de(b.bp)} °C): Unverzweigte Moleküle berühren sich auf größerer Fläche, die Van-der-Waals-Kräfte sind stärker.`, `Butane (${a.bp} °C compared with ${b.bp} °C): unbranched molecules touch over a larger area, so the van der Waals forces are stronger.`) };
    }
    case 'bpCisTrans': {
      const a = iso('c2h2cl2', 'dcecis');
      const b = iso('c2h2cl2', 'dcetrans');
      const s = shuffled(r, a.name, [b.name, L('beide gleich', 'both the same')]);
      return { kind, level: 2, text: L('Welches Isomer siedet höher: cis- oder trans-1,2-Dichlorethen?', 'Which isomer boils higher: cis- or trans-1,2-dichloroethene?'), ...s, tol: 0, pair: [a, b], solution: L(`cis (${de(a.bp)} °C gegenüber ${de(b.bp)} °C): Im cis-Molekül liegen beide Cl-Atome auf einer Seite, das Molekül ist ein Dipol. Im trans-Molekül heben sich die Teilladungen auf.`, `cis (${a.bp} °C compared with ${b.bp} °C): in the cis molecule both Cl atoms are on one side, so the molecule is a dipole. In the trans molecule the partial charges cancel out.`) };
    }
    case 'sameFormula': {
      const s = shuffled(r, L('gleiche Summenformel, verschiedene Struktur', 'same molecular formula, different structure'), [L('gleiche Struktur, verschiedene Summenformel', 'same structure, different molecular formula'), L('gleiche Siedetemperatur', 'same boiling point')]);
      return { kind, level: 1, text: L('Was haben Isomere gemeinsam, was unterscheidet sie?', 'What do isomers have in common, and what distinguishes them?'), ...s, tol: 0, solution: L('Isomere haben dieselbe Summenformel, aber ihre Atome sind anders verknüpft oder anders im Raum angeordnet. Es sind verschiedene Stoffe.', 'Isomers have the same molecular formula, but their atoms are linked differently or arranged differently in space. They are different substances.') };
    }
    case 'family': {
      const s = shuffled(r, L('Stereoisomerie', 'stereoisomerism'), [L('Konstitutionsisomerie', 'constitutional isomerism'), L('Funktionsisomerie', 'functional group isomerism')]);
      return { kind, level: 2, text: L('Zu welcher Gruppe gehört die cis-trans-Isomerie?', 'Which group does cis-trans isomerism belong to?'), ...s, tol: 0, pair: [iso('c4h8', 'cis2'), iso('c4h8', 'trans2')], solution: L('Stereoisomerie: Die Atome sind gleich verknüpft, aber anders im Raum angeordnet. Bei Konstitutionsisomeren ist die Verknüpfung verschieden.', 'Stereoisomerism: the atoms are linked in the same way but arranged differently in space. In constitutional isomers the connectivity differs.') };
    }
    case 'countC3H8O': {
      return { kind, level: 2, text: L('Wie viele Isomere mit der Summenformel C₃H₈O gibt es?', 'How many isomers with the molecular formula C₃H₈O are there?'), answer: 3, tol: 0, solution: L('3: Propan-1-ol, Propan-2-ol und Methoxyethan (ein Ether).', '3: propan-1-ol, propan-2-ol and methoxyethane (an ether).') };
    }
    case 'propsFunc': {
      const a = iso('c2h6o', 'ethanol');
      const b = iso('c2h6o', 'dme');
      return { kind, level: 1, text: L('Um wie viel Grad Celsius siedet Ethanol höher als sein Isomer Dimethylether? (Siedetemperaturen in der Abbildung: 78 °C und −24 °C)', 'By how many degrees Celsius does ethanol boil higher than its isomer dimethyl ether? (Boiling points: 78 °C and −24 °C)'), answer: 102, tol: 1, pair: [a, b], solution: L('Um etwa 102 °C. Ethanol-Moleküle bilden über die OH-Gruppe Wasserstoffbrücken, Ether-Moleküle nicht.', 'By about 102 °C. Ethanol molecules form hydrogen bonds through the OH group, ether molecules do not.') };
    }
  }
}

export function taskFor(qn: number): IsoTask {
  const n = Math.max(1, Math.round(qn));
  let seed = (n * 7919 + 29) % 2147483647;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return makeTask(TASK_KINDS[(n - 1) % TASK_KINDS.length]!, r);
}

export function checkTask(t: IsoTask, raw: string): boolean | null {
  const v = Number(raw.trim().replace('−', '-').replace(',', '.'));
  if (raw.trim() === '' || !Number.isFinite(v)) return null;
  return Math.abs(v - t.answer) <= t.tol + 1e-9;
}
