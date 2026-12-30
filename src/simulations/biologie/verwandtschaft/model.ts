/**
 * Stammbäume und Verwandtschaft: Baum der Wirbeltiere, Sequenzvergleich, UPGMA,
 * molekulare Uhr, Merkmale und Homologie. Alle Zahlen sind gerundete Richtwerte
 * aus dem Steckbrief, die Sequenzen sind ausgedacht.
 */

/* ---------- Baum ---------- */

export type Species = 'forelle' | 'frosch' | 'eidechse' | 'amsel' | 'maus' | 'mensch';
/** Zusatzart nur für die Gruppenprüfung („Reptilien“) */
export type Leaf = Species | 'krokodil';
export const SPECIES: readonly Species[] = ['forelle', 'frosch', 'eidechse', 'amsel', 'maus', 'mensch'];

export type NodeId = 'wirbel' | 'land' | 'amnion' | 'rep' | 'saeuger' | 'arch';
export interface Node {
  id: NodeId | Leaf;
  /** Zeit der Trennung in Millionen Jahren (Blätter: 0) */
  age: number;
  children?: readonly Node[];
}

const leaf = (id: Leaf): Node => ({ id, age: 0 });
const node = (id: NodeId, age: number, ...children: Node[]): Node => ({ id, age, children });

/** (Forelle, (Frosch, ((Eidechse, Amsel), (Maus, Mensch)))) */
export const TREE: Node = node('wirbel', 430, leaf('forelle'), node('land', 350, leaf('frosch'), node('amnion', 320, node('rep', 280, leaf('eidechse'), leaf('amsel')), node('saeuger', 90, leaf('maus'), leaf('mensch')))));

/** Derselbe Baum mit Krokodil als nächstem Verwandten der Amsel (Richtwert 250 Mio. Jahre) */
export const TREE_CROC: Node = node(
  'wirbel',
  430,
  leaf('forelle'),
  node('land', 350, leaf('frosch'), node('amnion', 320, node('rep', 280, leaf('eidechse'), node('arch', 250, leaf('krokodil'), leaf('amsel'))), node('saeuger', 90, leaf('maus'), leaf('mensch')))),
);

/** Knoten, die man drehen kann: Bit i von `dreh` */
export const FLIP_NODES: readonly NodeId[] = ['wirbel', 'land', 'amnion', 'rep', 'saeuger'];

export const isLeaf = (n: Node): boolean => !n.children;

export function childrenOf(n: Node, flips: number): readonly Node[] {
  const i = FLIP_NODES.indexOf(n.id as NodeId);
  const c = n.children ?? [];
  return i >= 0 && flips & (1 << i) ? [...c].reverse() : c;
}

export function leaves(n: Node, flips = 0): Leaf[] {
  return isLeaf(n) ? [n.id as Leaf] : childrenOf(n, flips).flatMap((c) => leaves(c, flips));
}

export function findNode(id: string, tree: Node = TREE): Node | null {
  if (tree.id === id) return tree;
  for (const c of tree.children ?? []) {
    const f = findNode(id, c);
    if (f) return f;
  }
  return null;
}

/** Weg von der Wurzel zum Knoten (einschließlich) */
export function lineage(id: string, tree: Node = TREE): Node[] {
  if (tree.id === id) return [tree];
  for (const c of tree.children ?? []) {
    const p = lineage(id, c);
    if (p.length) return [tree, ...p];
  }
  return [];
}

/** Letzter gemeinsamer Vorfahr (bei gleicher Art die Art selbst) */
export function lca(a: string, b: string, tree: Node = TREE): Node {
  const pa = lineage(a, tree);
  const pb = lineage(b, tree);
  let last = tree;
  for (let i = 0; i < Math.min(pa.length, pb.length) && pa[i] === pb[i]; i++) last = pa[i]!;
  return last;
}

/** Arten, die vom Knoten abstammen */
export const clade = (id: string, tree: Node = TREE): Leaf[] => {
  const n = findNode(id, tree);
  return n ? leaves(n) : [];
};

/** Monophyletisch: genau ein Vorfahr mit allen seinen Nachkommen */
export function isMonophyletic(group: readonly Leaf[], tree: Node = TREE): boolean {
  if (!group.length) return false;
  let n = lca(group[0]!, group[0]!, tree);
  for (const g of group) {
    const l = lca(n.id, g, tree);
    n = l;
  }
  const all = leaves(n);
  return all.length === group.length && all.every((x) => group.includes(x));
}

/* ---------- Gruppen zum Prüfen ---------- */

export type GroupId = 'land' | 'saeuger' | 'amnion' | 'rept' | 'warm';
export const GROUPS: Record<GroupId, readonly Leaf[]> = {
  land: ['frosch', 'eidechse', 'amsel', 'maus', 'mensch'],
  amnion: ['eidechse', 'amsel', 'maus', 'mensch'],
  saeuger: ['maus', 'mensch'],
  rept: ['eidechse', 'krokodil'],
  warm: ['amsel', 'maus', 'mensch'],
};
export const GROUP_IDS: readonly GroupId[] = ['land', 'amnion', 'saeuger', 'rept', 'warm'];
export const groupTree = (g: GroupId): Node => (g === 'rept' ? TREE_CROC : TREE);

/* ---------- Merkmale ---------- */

export type TraitId = 'wirbel' | 'glieder' | 'amnion' | 'haare' | 'federn';
export const TRAITS: readonly TraitId[] = ['wirbel', 'glieder', 'amnion', 'haare', 'federn'];
export const HAS: Record<TraitId, readonly Species[]> = {
  wirbel: ['forelle', 'frosch', 'eidechse', 'amsel', 'maus', 'mensch'],
  glieder: ['frosch', 'eidechse', 'amsel', 'maus', 'mensch'],
  amnion: ['eidechse', 'amsel', 'maus', 'mensch'],
  haare: ['maus', 'mensch'],
  federn: ['amsel'],
};
/** Ast, auf dem das Merkmal neu entstand (Ast = der, der zu diesem Knoten führt; 'wirbel' = Stamm) */
export const ORIGIN: Record<TraitId, NodeId | Species> = { wirbel: 'wirbel', glieder: 'land', amnion: 'amnion', haare: 'saeuger', federn: 'amsel' };
/** Äste, auf die man ein Merkmal setzen kann */
export const BRANCHES: readonly (NodeId | Species)[] = ['wirbel', 'forelle', 'land', 'frosch', 'amnion', 'rep', 'eidechse', 'amsel', 'saeuger', 'maus', 'mensch'];

/* ---------- DNA-Vergleich ---------- */

export type SeqId = 'A' | 'B' | 'C' | 'D';
export const SEQ_IDS: readonly SeqId[] = ['A', 'B', 'C', 'D'];
export const SEQ_LENGTH = 20;
/** Ausgedachte Ausgangssequenz */
const ROOT_SEQ = 'ATGGCTAACGTCCGATTGAC';
/** Austausch je Base (Modell: immer derselbe Partner) */
const SWAP: Record<string, string> = { A: 'G', G: 'A', C: 'T', T: 'C' };
const change = (s: string, at: readonly number[]): string => [...s].map((b, i) => (at.includes(i) ? SWAP[b]! : b)).join('');
/** Änderungen entlang des Baums (((A, B), C), D): jede Stelle nur einmal */
const ANC_ABC = change(ROOT_SEQ, [4, 13]);
const ANC_AB = change(ANC_ABC, [6, 15]);
export const SEQUENCES: Record<SeqId, string> = {
  A: change(ANC_AB, [3]),
  B: change(ANC_AB, [11]),
  C: change(ANC_ABC, [1, 9, 17]),
  D: change(ROOT_SEQ, [0, 7, 10, 16, 19]),
};

export const diffPositions = (a: string, b: string): number[] => [...a].flatMap((x, i) => (x !== b[i] ? [i] : []));
export const distance = (a: SeqId, b: SeqId): number => diffPositions(SEQUENCES[a], SEQUENCES[b]).length;
export const pairKey = (a: SeqId, b: SeqId): string => (a < b ? `${a}${b}` : `${b}${a}`);
export const PAIRS: readonly (readonly [SeqId, SeqId])[] = [
  ['A', 'B'],
  ['A', 'C'],
  ['B', 'C'],
  ['A', 'D'],
  ['B', 'D'],
  ['C', 'D'],
];

/* ---------- UPGMA ---------- */

export interface Cluster {
  name: string;
  members: string[];
  /** Höhe des Knotens (halber Abstand); Blatt: 0 */
  height: number;
  parts?: [Cluster, Cluster];
}
export interface UpgmaStep {
  clusters: Cluster[];
  /** Abstände zwischen den Gruppen dieses Schritts */
  matrix: number[][];
  /** Indizes des kleinsten Abstands (beim letzten Schritt null) */
  next: [number, number] | null;
}

/** UPGMA: kleinsten Abstand zusammenfassen, Abstände als Mittelwert aller Paare */
export function upgma(names: readonly string[], dist: (a: string, b: string) => number): UpgmaStep[] {
  let clusters: Cluster[] = names.map((n) => ({ name: n, members: [n], height: 0 }));
  const steps: UpgmaStep[] = [];
  const between = (a: Cluster, b: Cluster): number => {
    let s = 0;
    for (const x of a.members) for (const y of b.members) s += dist(x, y);
    return s / (a.members.length * b.members.length);
  };
  for (;;) {
    const matrix = clusters.map((a) => clusters.map((b) => (a === b ? 0 : between(a, b))));
    let next: [number, number] | null = null;
    for (let i = 0; i < clusters.length; i++) for (let j = i + 1; j < clusters.length; j++) if (!next || matrix[i]![j]! < matrix[next[0]]![next[1]]!) next = [i, j];
    steps.push({ clusters, matrix, next });
    if (!next) return steps;
    const [i, j] = next;
    const a = clusters[i]!;
    const b = clusters[j]!;
    const merged: Cluster = { name: a.name + b.name, members: [...a.members, ...b.members], height: matrix[i]![j]! / 2, parts: [a, b] };
    clusters = [merged, ...clusters.filter((c) => c !== a && c !== b)];
  }
}

export const seqSteps = (): UpgmaStep[] => upgma(SEQ_IDS, (a, b) => distance(a as SeqId, b as SeqId));

/* ---------- Molekulare Uhr ---------- */

/** Fossil zum Eichen (ausgedacht): Trennung vor 10 Mio. Jahren, 10 % Unterschiede */
export const FOSSIL = { age: 10, diff: 10 } as const;
/** Unsicherheit des abgelesenen Alters (± 25 %) */
export const SPREAD = 0.25;
/** Unterschiede in % = 2 · Rate · Zeit (Rate je Linie in % je Million Jahre) */
export const clockDiff = (time: number, rate: number): number => 2 * rate * time;
export const clockAge = (diff: number, rate: number): number => diff / (2 * rate);
export const clockRange = (diff: number, rate: number): [number, number] => {
  const t = clockAge(diff, rate);
  return [t * (1 - SPREAD), t * (1 + SPREAD)];
};
export const calibratedRate = (): number => FOSSIL.diff / (2 * FOSSIL.age);

/* ---------- Homologie und Analogie ---------- */

export type PairId = 'arm' | 'bein' | 'insekt' | 'form' | 'grab' | 'fluegel';
export type Kinship = 'homolog' | 'analog';
export const PAIR_IDS: readonly PairId[] = ['arm', 'bein', 'insekt', 'form', 'grab', 'fluegel'];
/** Fragen je Paar: beim Vogel-Fledermaus-Paar zwei (Knochen und Flugfläche) */
export const JUDGE: Record<PairId, readonly { key: string; right: Kinship }[]> = {
  arm: [{ key: 'q_bau', right: 'homolog' }],
  bein: [{ key: 'q_bau', right: 'homolog' }],
  insekt: [{ key: 'q_fluegel', right: 'analog' }],
  form: [{ key: 'q_form', right: 'analog' }],
  grab: [{ key: 'q_grab', right: 'analog' }],
  fluegel: [
    { key: 'q_knochen', right: 'homolog' },
    { key: 'q_flaeche', right: 'analog' },
  ],
};

export type Bone = 'oberarm' | 'elle' | 'speiche' | 'wurzel' | 'mittel' | 'finger';
export const BONES: readonly Bone[] = ['oberarm', 'elle', 'speiche', 'wurzel', 'mittel', 'finger'];

export type CritId = 'lage' | 'kontinuitaet' | 'qualitaet';
export const CRIT_IDS: readonly CritId[] = ['lage', 'kontinuitaet', 'qualitaet'];

/** Vorderfuß in der Pferdereihe (stark vereinfacht; Entwicklung war verzweigt) */
export const HORSES = [
  { id: 'ur', age: 55, toes: 4 },
  { id: 'meso', age: 35, toes: 3 },
  { id: 'mery', age: 17, toes: 3 },
  { id: 'equus', age: 0, toes: 1 },
] as const;
