/**
 * Rechenlogik „Polykondensation und Polyaddition“: Polymere mit ihren
 * Monomeren und Massenbilanzen, Strukturformeln für die Verknüpfung,
 * Stufenwachstum (Carothers, Teilchenbild als Zufallslauf), Gleichgewicht der
 * Polykondensation (Wasser entfernen) und der Nylonseiltrick.
 */
import { molarMass } from '../../../sim-core/chem';

/** Zweisprachiger Text */
export type Localized = { de: string; en: string };
const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Polymere und Monomere                                               */
/* ------------------------------------------------------------------ */

export const POLYMERS = ['pet', 'pa66', 'pa6', 'pla', 'pu'] as const;
export type PolymerId = (typeof POLYMERS)[number];

export type LinkKind = 'ester' | 'amid' | 'urethan';

export interface MonomerInfo {
  name: Localized;
  /** Summenformel (Kern-Schreibweise) */
  formula: string;
  /** Kurzformel zum Anzeigen */
  short: string;
}

export interface PolymerInfo {
  id: PolymerId;
  name: Localized;
  short: string;
  /** Polykondensation oder Polyaddition */
  kind: 'kond' | 'add';
  /** ein Monomer (A–B) oder zwei (A–A + B–B) */
  monomers: MonomerInfo[];
  /** Summenformel der Wiederholungseinheit */
  repeat: string;
  /** abgespaltene Wassermoleküle je Wiederholungseinheit */
  water: number;
  link: LinkKind;
  use: Localized;
  /** typische molare Masse (g/mol) */
  mTypical: number;
  /** gezeichneter Gegenstand */
  item: 'flasche' | 'seil' | 'zahnrad' | 'becher' | 'schaum';
}

export const POLYMER: Record<PolymerId, PolymerInfo> = {
  pet: {
    id: 'pet',
    name: L('Polyethylenterephthalat', 'Polyethylene terephthalate'),
    short: 'PET',
    kind: 'kond',
    monomers: [
      { name: L('Terephthalsäure', 'Terephthalic acid'), formula: 'C8H6O4', short: 'HOOC–C₆H₄–COOH' },
      { name: L('Ethandiol', 'Ethane-1,2-diol'), formula: 'C2H6O2', short: 'HO–CH₂–CH₂–OH' },
    ],
    repeat: 'C10H8O4',
    water: 2,
    link: 'ester',
    use: L('Getränkeflaschen, Fasern (Fleece)', 'drinks bottles, fibres (fleece)'),
    mTypical: 25000,
    item: 'flasche',
  },
  pa66: {
    id: 'pa66',
    name: L('Polyamid 6,6 (Nylon)', 'Polyamide 6,6 (nylon)'),
    short: 'PA 6,6',
    kind: 'kond',
    monomers: [
      { name: L('Adipinsäure (Hexandisäure)', 'Adipic acid (hexanedioic acid)'), formula: 'C6H10O4', short: 'HOOC–(CH₂)₄–COOH' },
      { name: L('Hexamethylendiamin (Hexan-1,6-diamin)', 'Hexamethylenediamine (hexane-1,6-diamine)'), formula: 'C6H16N2', short: 'H₂N–(CH₂)₆–NH₂' },
    ],
    repeat: 'C12H22N2O2',
    water: 2,
    link: 'amid',
    use: L('Strümpfe, Seile, Zahnräder', 'stockings, ropes, gear wheels'),
    mTypical: 20000,
    item: 'seil',
  },
  pa6: {
    id: 'pa6',
    name: L('Polyamid 6 (Perlon)', 'Polyamide 6'),
    short: 'PA 6',
    kind: 'kond',
    monomers: [{ name: L('6-Aminohexansäure', '6-Aminohexanoic acid'), formula: 'C6H13NO2', short: 'H₂N–(CH₂)₅–COOH' }],
    repeat: 'C6H11NO',
    water: 1,
    link: 'amid',
    use: L('Zahnräder, Dübel, Fasern', 'gear wheels, wall plugs, fibres'),
    mTypical: 25000,
    item: 'zahnrad',
  },
  pla: {
    id: 'pla',
    name: L('Polymilchsäure (Polylactid)', 'Polylactic acid (polylactide)'),
    short: 'PLA',
    kind: 'kond',
    monomers: [{ name: L('Milchsäure', 'Lactic acid'), formula: 'C3H6O3', short: 'HO–CH(CH₃)–COOH' }],
    repeat: 'C3H4O2',
    water: 1,
    link: 'ester',
    use: L('Becher, 3D-Druck, Nahtmaterial (biologisch abbaubar)', 'cups, 3D printing, surgical sutures (biodegradable)'),
    mTypical: 50000,
    item: 'becher',
  },
  pu: {
    id: 'pu',
    name: L('Polyurethan', 'Polyurethane'),
    short: 'PU',
    kind: 'add',
    monomers: [
      { name: L('Hexamethylendiisocyanat', 'Hexamethylene diisocyanate'), formula: 'C8H12N2O2', short: 'O=C=N–(CH₂)₆–N=C=O' },
      { name: L('Butan-1,4-diol', 'Butane-1,4-diol'), formula: 'C4H10O2', short: 'HO–(CH₂)₄–OH' },
    ],
    repeat: 'C12H22N2O4',
    water: 0,
    link: 'urethan',
    use: L('Schaumstoff, Lacke, Schuhsohlen', 'foam, varnishes, shoe soles'),
    mTypical: 40000,
    item: 'schaum',
  },
};

/** Wiederholungseinheit als Text */
export const UNIT_TEXT: Record<PolymerId, string> = {
  pet: '–CO–C₆H₄–CO–O–CH₂–CH₂–O–',
  pa66: '–CO–(CH₂)₄–CO–NH–(CH₂)₆–NH–',
  pa6: '–NH–(CH₂)₅–CO–',
  pla: '–O–CH(CH₃)–CO–',
  pu: '–CO–NH–(CH₂)₆–NH–CO–O–(CH₂)₄–O–',
};

/** Molare Masse der Wiederholungseinheit (g/mol) */
export function repeatMass(id: PolymerId): number {
  return molarMass(POLYMER[id].repeat);
}

/** Summe der Monomermassen je Wiederholungseinheit (g/mol) */
export function monomerSum(id: PolymerId): number {
  return POLYMER[id].monomers.reduce((s, m) => s + molarMass(m.formula), 0);
}

/** Masse des abgespaltenen Wassers je Wiederholungseinheit (g/mol) */
export function waterMass(id: PolymerId): number {
  return POLYMER[id].water * molarMass('H2O');
}

/** Gleichung je Wiederholungseinheit (Kern-Schreibweise, für die Bilanz) */
export function repeatEquation(id: PolymerId): string {
  const p = POLYMER[id];
  const left = p.monomers.map((m) => m.formula).join(' + ');
  const right = p.water ? `${p.repeat} + ${p.water === 1 ? '' : `${p.water} `}H2O` : p.repeat;
  return `${left} -> ${right}`;
}

/** Zahl der Wiederholungseinheiten bei molarer Masse M (g/mol) */
export function repeatUnits(id: PolymerId, M: number): number {
  return M / repeatMass(id);
}

/** Polymerisationsgrad (Zahl der Monomerbausteine): bei A–A + B–B zwei je Wiederholungseinheit */
export function degreeOfPolymerization(id: PolymerId, M: number): number {
  return repeatUnits(id, M) * POLYMER[id].monomers.length;
}

/** Masse Polymer und Wasser aus Stoffmenge n (mol) Wiederholungseinheiten */
export function massBalance(id: PolymerId, n: number): { monomers: number; polymer: number; water: number } {
  return { monomers: n * monomerSum(id), polymer: n * repeatMass(id), water: n * waterMass(id) };
}

/* ------------------------------------------------------------------ */
/* Strukturformeln                                                     */
/* ------------------------------------------------------------------ */

/** Markierung eines Atoms: funktionelle Gruppe von A oder B, Verknüpfung, Nebenprodukt */
export type Tag = 'fA' | 'fB' | 'link' | 'leave';

export interface MAtom {
  label: string;
  /** Lage in Bindungslängen (y nach unten) */
  x: number;
  y: number;
  tag?: Tag;
}

export interface MBond {
  a: number;
  b: number;
  order: 1 | 2;
  state?: 'new' | 'break';
}

export interface Structure {
  atoms: MAtom[];
  bonds: MBond[];
}

/** Kleiner Baukasten für Strukturformeln */
class Builder {
  atoms: MAtom[] = [];
  bonds: MBond[] = [];
  add(label: string, x: number, y: number, tag?: Tag): number {
    this.atoms.push(tag ? { label, x, y, tag } : { label, x, y });
    return this.atoms.length - 1;
  }
  bond(a: number, b: number, order: 1 | 2 = 1, state?: 'new' | 'break'): void {
    this.bonds.push(state ? { a, b, order, state } : { a, b, order });
  }
  get s(): Structure {
    return { atoms: this.atoms, bonds: this.bonds };
  }
}

/** Endgruppe eines Monomers */
type End = 'cooh' | 'oh' | 'nh2' | 'nco';

interface MonomerShape {
  left: End;
  /** Mittelteil als Kette von Gruppen (Beschriftungen), optional mit Seitengruppe unten */
  core: { label: string; below?: string }[];
  right: End;
}

const SHAPES: Record<PolymerId, MonomerShape[]> = {
  pet: [
    { left: 'cooh', core: [{ label: 'C6H4' }], right: 'cooh' },
    { left: 'oh', core: [{ label: 'CH2' }, { label: 'CH2' }], right: 'oh' },
  ],
  pa66: [
    { left: 'cooh', core: [{ label: '(CH2)4' }], right: 'cooh' },
    { left: 'nh2', core: [{ label: '(CH2)6' }], right: 'nh2' },
  ],
  pa6: [
    { left: 'nh2', core: [{ label: '(CH2)5' }], right: 'cooh' },
    { left: 'nh2', core: [{ label: '(CH2)5' }], right: 'cooh' },
  ],
  pla: [
    { left: 'oh', core: [{ label: 'CH', below: 'CH3' }], right: 'cooh' },
    { left: 'oh', core: [{ label: 'CH', below: 'CH3' }], right: 'cooh' },
  ],
  pu: [
    { left: 'nco', core: [{ label: '(CH2)6' }], right: 'nco' },
    { left: 'oh', core: [{ label: '(CH2)4' }], right: 'oh' },
  ],
};

/** Atome einer Endgruppe; `inner` ist das Atom, das am Mittelteil hängt */
interface EndAtoms {
  /** Atom am Mittelteil */
  inner: number;
  /** Atom, das die neue Bindung bildet (C der Carboxygruppe, O der Hydroxygruppe, N der Aminogruppe, C der Isocyanatgruppe) */
  anchor: number;
  /** abgehende Atome (OH der Säure bzw. H von Alkohol/Amin) */
  leave: number[];
  /** Bindung, die bricht */
  breakBond: [number, number] | null;
  /** Doppelbindung N=C beim Isocyanat */
  nc?: [number, number];
}

/**
 * Endgruppe zeichnen. `dir` = +1: Gruppe zeigt nach rechts (beginnt bei x),
 * −1: nach links. Gibt Atome und die x-Ausdehnung zurück.
 */
function buildEnd(b: Builder, end: End, x: number, dir: 1 | -1, tag: Tag): { atoms: EndAtoms; extent: number } {
  if (end === 'cooh') {
    const c = b.add('C', x, 0, tag);
    const o2 = b.add('O', x, -1, tag);
    b.bond(c, o2, 2);
    const o = b.add('O', x + dir, 0, tag);
    const h = b.add('H', x + dir * 1.8, 0, tag);
    b.bond(c, o);
    b.bond(o, h);
    return { atoms: { inner: c, anchor: c, leave: [o, h], breakBond: [c, o] }, extent: 1.8 };
  }
  if (end === 'oh') {
    const o = b.add('O', x, 0, tag);
    const h = b.add('H', x + dir * 0.85, 0, tag);
    b.bond(o, h);
    return { atoms: { inner: o, anchor: o, leave: [h], breakBond: [o, h] }, extent: 0.85 };
  }
  if (end === 'nh2') {
    const n = b.add('N', x, 0, tag);
    const h1 = b.add('H', x, -0.85, tag);
    const h2 = b.add('H', x + dir * 0.85, 0, tag);
    b.bond(n, h1);
    b.bond(n, h2);
    return { atoms: { inner: n, anchor: n, leave: [h2], breakBond: [n, h2] }, extent: 0.85 };
  }
  // Isocyanat –N=C=O
  const n = b.add('N', x, 0, tag);
  const c = b.add('C', x + dir, 0, tag);
  const o = b.add('O', x + dir * 2, 0, tag);
  b.bond(n, c, 2);
  b.bond(c, o, 2);
  return { atoms: { inner: n, anchor: c, leave: [], breakBond: null, nc: [n, c] }, extent: 2 };
}

/** Breite einer Endgruppe in Bindungslängen */
function endWidth(end: End): number {
  return end === 'cooh' ? 1.8 : end === 'nco' ? 2 : 0.85;
}

/** Breite eines Mittelteils (Gruppen mit langer Beschriftung bekommen mehr Platz) */
function coreStep(label: string): number {
  return label.length > 3 ? 1.6 : 1.1;
}

interface Built {
  left: EndAtoms;
  right: EndAtoms;
  /** x der rechten Kante */
  xr: number;
}

/** Monomer von x0 an nach rechts aufbauen */
function buildMonomer(b: Builder, shape: MonomerShape, x0: number, tagL: Tag, tagR: Tag): Built {
  const wl = endWidth(shape.left);
  const left = buildEnd(b, shape.left, x0 + wl, -1, tagL).atoms;
  let prev = left.inner;
  let x = x0 + wl;
  for (const c of shape.core) {
    x += coreStep(c.label);
    const k = b.add(c.label, x, 0);
    b.bond(prev, k);
    if (c.below) {
      const s = b.add(c.below, x, 1);
      b.bond(k, s);
    }
    prev = k;
  }
  x += 1.1;
  const right = buildEnd(b, shape.right, x, 1, tagR).atoms;
  b.bond(prev, right.inner);
  return { left, right, xr: x + endWidth(shape.right) };
}

/** Lücke zwischen den beiden Monomeren vor der Reaktion */
const GAP = 1.4;

/**
 * Verknüpfungsschritt: links Monomer A (rechte Gruppe reagiert), rechts Monomer B
 * (linke Gruppe reagiert). `educts` mit brechenden Bindungen, `product` mit
 * neuer Bindung, Verknüpfungsgruppe und abgespaltenem Wasser (bei der
 * Polyaddition wandert nur ein H-Atom).
 */
export function linkStep(id: PolymerId): { educts: Structure; product: Structure; byproduct: string | null; split: number } {
  const [sa, sb] = SHAPES[id] as [MonomerShape, MonomerShape];
  // Edukte
  const e = new Builder();
  const A = buildMonomer(e, sa, 0, 'fA', 'fA');
  const B = buildMonomer(e, sb, A.xr + GAP, 'fB', 'fB');
  for (const end of [A.right, B.left]) {
    if (end.breakBond) {
      const bb = e.bonds.find((x) => (x.a === end.breakBond![0] && x.b === end.breakBond![1]) || (x.a === end.breakBond![1] && x.b === end.breakBond![0]));
      if (bb) bb.state = 'break';
    }
  }
  // Produkt: B rückt an A heran, abgehende Atome bilden Wasser darunter
  const p = new Builder();
  const PA = buildMonomer(p, sa, 0, 'fA', 'fA');
  // Anker von B genau eine Bindungslänge rechts vom Anker von A
  const ax = p.atoms[PA.right.anchor]!.x;
  const PB = buildMonomer(p, sb, ax + 1 - endWidth(sb.left), 'fB', 'fB');
  // reagierende Gruppen auf „Verknüpfung“ setzen
  const linkAtoms = new Set<number>([PA.right.inner, PA.right.anchor, PB.left.anchor]);
  const leaving = new Set<number>([...PA.right.leave, ...PB.left.leave]);
  let byproduct: string | null = null;
  // Atome der Carbonyl-Gruppe gehören zur Verknüpfung
  for (const bd of p.bonds) {
    if (bd.order === 2 && (bd.a === PA.right.anchor || bd.b === PA.right.anchor)) {
      linkAtoms.add(bd.a);
      linkAtoms.add(bd.b);
    }
  }
  if (id === 'pu') {
    // Polyaddition: H vom Alkohol wandert zum N, O bindet an C, N=C wird Einfachbindung
    const nc = PA.right.nc!;
    const ncBond = p.bonds.find((x) => x.a === nc[0] && x.b === nc[1])!;
    ncBond.order = 1;
    ncBond.state = 'new';
    const h = PB.left.leave[0]!;
    // Bindung O–H löschen, H an N setzen
    p.bonds = p.bonds.filter((x) => !(x.a === PB.left.anchor && x.b === h) && !(x.b === PB.left.anchor && x.a === h));
    const nAtom = p.atoms[nc[0]]!;
    p.atoms[h] = { label: 'H', x: nAtom.x, y: 0.85, tag: 'link' };
    p.bond(nc[0], h, 1, 'new');
    linkAtoms.add(nc[0]);
    linkAtoms.add(h);
    // C=O der Isocyanatgruppe gehört zur Verknüpfung; O als Carbonyl nach oben
    const o = p.bonds.find((x) => x.a === nc[1] && x.order === 2 && x.b !== nc[0]);
    if (o) {
      linkAtoms.add(o.b);
      const oa = p.atoms[o.b]!;
      p.atoms[o.b] = { ...oa, x: p.atoms[nc[1]]!.x, y: -1 };
    }
    leaving.clear();
  } else {
    // Bindungen zu den abgehenden Atomen lösen; Wasser darunter neu ordnen
    p.bonds = p.bonds.filter((x) => !(leaving.has(x.a) !== leaving.has(x.b)));
    const jx = (p.atoms[PA.right.anchor]!.x + p.atoms[PB.left.anchor]!.x) / 2;
    const ls = [...leaving];
    const oIdx = ls.find((k) => p.atoms[k]!.label === 'O')!;
    const hs = ls.filter((k) => k !== oIdx);
    p.atoms[oIdx] = { label: 'O', x: jx, y: 2.1, tag: 'leave' };
    hs.forEach((k, i) => (p.atoms[k] = { label: 'H', x: jx + (i === 0 ? -0.8 : 0.8), y: 2.6, tag: 'leave' }));
    for (const k of hs) if (!p.bonds.some((x) => (x.a === oIdx && x.b === k) || (x.b === oIdx && x.a === k))) p.bond(oIdx, k, 1, 'new');
    byproduct = 'H2O';
  }
  p.bond(PA.right.anchor, PB.left.anchor, 1, 'new');
  for (const k of linkAtoms) p.atoms[k] = { ...p.atoms[k]!, tag: 'link' };
  return { educts: e.s, product: p.s, byproduct, split: A.xr + GAP / 2 };
}

/** Wiederholungseinheit (offene Enden mit „~“ für die Klammern) */
export function repeatStructure(id: PolymerId): Structure {
  const b = new Builder();
  const shapes = SHAPES[id];
  const units = POLYMER[id].monomers.length;
  let x = 0;
  const startEdge = b.add('~', x, 0);
  let prev = startEdge;
  const pieces: { label: string; below?: string; up?: string; tag?: Tag }[] = [];
  // Für jede Einheit: Rest ohne die abgehenden Atome
  for (let u = 0; u < units; u++) {
    const s = shapes[u]!;
    const left = endPiece(s.left, true);
    const right = endPiece(s.right, false);
    pieces.push(...left, ...s.core, ...right);
  }
  for (const pc of pieces) {
    x += coreStep(pc.label);
    const k = b.add(pc.label, x, 0, pc.tag);
    b.bond(prev, k);
    if (pc.up) b.bond(k, b.add(pc.up, x, -1, pc.tag), pc.up === 'O' ? 2 : 1);
    if (pc.below) b.bond(k, b.add(pc.below, x, 1, pc.tag));
    prev = k;
  }
  x += 1.1;
  b.bond(prev, b.add('~', x, 0));
  return b.s;
}

/** Endgruppe in der Wiederholungseinheit (was nach der Abspaltung bleibt) */
function endPiece(end: End, isLeft: boolean): { label: string; up?: string; below?: string; tag?: Tag }[] {
  if (end === 'cooh') return [{ label: 'C', up: 'O', tag: 'link' }];
  if (end === 'oh') return [{ label: 'O', tag: 'link' }];
  if (end === 'nh2') return [{ label: 'N', up: 'H', tag: 'link' }];
  // Isocyanat im PU: –NH–C(=O)– (linke Seite: C(=O)–NH, rechte: NH–C(=O))
  return isLeft ? [{ label: 'C', up: 'O', tag: 'link' }, { label: 'N', below: 'H', tag: 'link' }] : [{ label: 'N', below: 'H', tag: 'link' }, { label: 'C', up: 'O', tag: 'link' }];
}

/** Monomer einzeln (zum Anzeigen der funktionellen Gruppen) */
export function monomerStructure(id: PolymerId, which: 0 | 1): Structure {
  const b = new Builder();
  const shapes = SHAPES[id];
  const tag: Tag = which === 0 ? 'fA' : 'fB';
  buildMonomer(b, shapes[which]!, 0, tag, tag);
  return b.s;
}

/** Summenformel einer Struktur (Gruppen wie „(CH2)4“ und „C6H4“ aufgelöst) */
export function structureFormula(s: Structure, only?: (a: MAtom) => boolean): Record<string, number> {
  const counts: Record<string, number> = {};
  const addGroup = (text: string, f: number) => {
    const m = /^\((.*)\)(\d+)$/.exec(text);
    if (m) return addGroup(m[1]!, f * Number(m[2]));
    for (const x of text.matchAll(/([A-Z][a-z]?)(\d*)/g)) counts[x[1]!] = (counts[x[1]!] ?? 0) + f * (x[2] ? Number(x[2]) : 1);
  };
  for (const a of s.atoms) {
    if (a.label === '~') continue;
    if (only && !only(a)) continue;
    addGroup(a.label, 1);
  }
  return counts;
}

/* ------------------------------------------------------------------ */
/* Stufenwachstum                                                      */
/* ------------------------------------------------------------------ */

/** Carothers: mittlerer Polymerisationsgrad bei Umsatz p und Mengenverhältnis r ≤ 1 */
export function carothers(p: number, r = 1): number {
  return (1 + r) / (1 + r - 2 * r * p);
}

/** Umsatz für einen gewünschten Polymerisationsgrad (r = 1) */
export function conversionFor(xn: number): number {
  return 1 - 1 / xn;
}

/** Größter Polymerisationsgrad bei p = 1 und Überschuss (r < 1) */
export function maxDegree(r: number): number {
  return r >= 1 ? Infinity : (1 + r) / (1 - r);
}

/** Zahl der Monomere im Teilchenbild (B–B immer 100, A–A nach r) */
export const STEP_B = 100;
/** Zeitschritte des Laufs */
export const STEP_STEPS = 300;

export interface StepEvent {
  /** Zeitschritt */
  t: number;
  /** verbundene Moleküle (Monomer-Indizes, die das Ende tragen) */
  a: number;
  b: number;
}

export interface StepRun {
  /** Typ je Monomer: 0 = A–A, 1 = B–B */
  type: number[];
  events: StepEvent[];
  /** Zahl der A-Gruppen zu Beginn */
  groupsA: number;
}

/**
 * Zufallslauf des Stufenwachstums: Jede Verknüpfung verbindet eine freie A-Gruppe
 * mit einer freien B-Gruppe eines anderen Moleküls (keine Ringe). Die Zeitpunkte
 * folgen einem Geschwindigkeitsgesetz zweiter Ordnung (Rate ∝ freie A · freie B),
 * auf STEP_STEPS Schritte so verteilt (Wurzel der Zeit), dass am Ende 99 % der A-Gruppen umgesetzt sind.
 */
export function stepRun(r: number, seed = 5): StepRun {
  const nA = Math.round(STEP_B * Math.min(1, r));
  const N = nA + STEP_B;
  const type = Array.from({ length: N }, (_, i) => (i < nA ? 0 : 1));
  const rand = rng(seed);
  // freie Gruppen je Monomer
  const free = type.map(() => 2);
  const parent = Array.from({ length: N }, (_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i]!)));
  const raw: { time: number; a: number; b: number }[] = [];
  let time = 0;
  for (;;) {
    const as: number[] = [];
    const bs: number[] = [];
    for (let i = 0; i < N; i++) for (let k = 0; k < free[i]!; k++) (type[i] === 0 ? as : bs).push(i);
    if (!as.length || !bs.length) break;
    // gültige Paare suchen (verschiedene Moleküle)
    let pair: [number, number] | null = null;
    for (let tries = 0; tries < 200 && !pair; tries++) {
      const a = as[Math.floor(rand() * as.length)]!;
      const b = bs[Math.floor(rand() * bs.length)]!;
      if (find(a) !== find(b)) pair = [a, b];
    }
    if (!pair) break;
    time += 1 / (as.length * bs.length);
    raw.push({ time, a: pair[0], b: pair[1] });
    free[pair[0]]!--;
    free[pair[1]]!--;
    parent[find(pair[0])] = find(pair[1]);
  }
  // Zeitachse: 99 % der A-Gruppen umgesetzt bei STEP_STEPS (zweite Ordnung: bei r = 1 ist 1/(1 − p) = 1 + k t)
  const gA = 2 * nA;
  const t99 = raw[Math.max(0, Math.min(raw.length - 1, Math.round(0.99 * gA) - 1))]?.time ?? 1;
  const scale = STEP_STEPS / t99;
  // Wurzel-Zeitachse: Der Anfang (Dimere, Trimere) ist sonst nach wenigen Schritten vorbei
  return { type, events: raw.map((e) => ({ t: Math.min(STEP_STEPS + 1, STEP_STEPS * Math.sqrt((e.time * scale) / STEP_STEPS)), a: e.a, b: e.b })), groupsA: gA };
}

export interface StepState {
  /** Umsatz der A-Gruppen */
  p: number;
  /** Molekülgrößen (Zahl der Monomere) */
  sizes: number[];
  /** Moleküle als geordnete Ketten (Monomer-Indizes) */
  chains: number[][];
  /** abgespaltenes Wasser */
  water: number;
}

/** Zustand des Laufs zur Zeit t */
export function stepStateAt(run: StepRun, t: number): StepState {
  const N = run.type.length;
  const adj: number[][] = Array.from({ length: N }, () => []);
  let k = 0;
  for (const e of run.events) {
    if (e.t > t) break;
    adj[e.a]!.push(e.b);
    adj[e.b]!.push(e.a);
    k++;
  }
  // Ketten ablaufen: an einem Ende (Grad ≤ 1) beginnen
  const seen = new Array<boolean>(N).fill(false);
  const chains: number[][] = [];
  for (let i = 0; i < N; i++) {
    if (seen[i] || adj[i]!.length > 1) continue;
    const ch: number[] = [];
    let prev = -1;
    let cur = i;
    while (cur >= 0 && !seen[cur]) {
      seen[cur] = true;
      ch.push(cur);
      const next = adj[cur]!.find((x) => x !== prev && !seen[x]);
      prev = cur;
      cur = next ?? -1;
    }
    chains.push(ch);
  }
  return { p: k / run.groupsA, sizes: chains.map((c) => c.length), chains, water: k };
}

/** Zahlenmittel des Polymerisationsgrads (Monomere je Molekül) */
export function meanDegree(s: StepState): number {
  return s.sizes.reduce((a, b) => a + b, 0) / Math.max(1, s.sizes.length);
}

/* ------------------------------------------------------------------ */
/* Gleichgewicht                                                       */
/* ------------------------------------------------------------------ */

export const SYSTEMS = { ester: 4, amid: 300 } as const;
export type SystemId = keyof typeof SYSTEMS;

/**
 * Gleichgewichtsumsatz: K = p · w_rest · p / (1 − p)², wobei w der Anteil des
 * gebildeten Wassers ist, der im Kolben bleibt (1 = geschlossen).
 * p/(1 − p) = √(K / w).
 */
export function equilibriumConversion(K: number, w: number): number {
  const q = Math.sqrt(K / Math.max(1e-12, w));
  return q / (1 + q);
}

/** X̄ₙ im Gleichgewicht = 1 + √(K / w) */
export function equilibriumDegree(K: number, w: number): number {
  return 1 / (1 - equilibriumConversion(K, w));
}

/** Nötiger Restwasser-Anteil für ein gewünschtes X̄ₙ */
export function waterFor(K: number, xn: number): number {
  return K / Math.pow(xn - 1, 2);
}

/* ------------------------------------------------------------------ */
/* Nylonseiltrick                                                      */
/* ------------------------------------------------------------------ */

export const NYLON = {
  /** Adipinsäuredichlorid */
  chloride: 'C6H8Cl2O2',
  /** Zeitkonstante des Fadenwachstums beim Ziehen (s) */
  tau: 45,
  /** Anteil, der ohne Ziehen als Haut an der Grenzfläche entsteht */
  skin: 0.03,
  /** Versuchsdauer (s) */
  duration: 180,
};

export const NYLON_EQUATION = 'C6H8Cl2O2 + C6H16N2 -> C12H22N2O2 + 2 HCl';

/** Stoffmenge Säurechlorid (mmol) aus Masse (g) */
export function chlorideMmol(g: number): number {
  return (g / molarMass(NYLON.chloride)) * 1000;
}

/** Höchstmögliche Masse Nylon (g) aus Masse Säurechlorid (Diamin im Überschuss) */
export function nylonMax(g: number): number {
  return (chlorideMmol(g) / 1000) * repeatMass('pa66');
}

/**
 * Umgesetzter Anteil des Säurechlorids nach t Sekunden. Beim Ziehen wird die
 * Grenzfläche immer wieder frei; ohne Ziehen bleibt es bei einer dünnen Haut.
 * Ohne Natronlauge bindet HCl die Hälfte des Amins als Ammoniumion (Modell: halbe Ausbeute).
 */
export function nylonYield(t: number, pull: boolean, naoh: boolean): number {
  const top = naoh ? 1 : 0.5;
  if (!pull) return top * NYLON.skin * (1 - Math.exp(-t / 5));
  return top * (1 - Math.exp(-t / NYLON.tau));
}

/** HCl (mmol), das bis t entstanden ist */
export function hclMmol(g: number, t: number, pull: boolean, naoh: boolean): number {
  return 2 * chlorideMmol(g) * nylonYield(t, pull, naoh);
}

/* ------------------------------------------------------------------ */
/* Zufall                                                              */
/* ------------------------------------------------------------------ */

export function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

export function rng(seed: number): () => number {
  let x = (seed * 2654435761) >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    return x / 4294967296;
  };
}
