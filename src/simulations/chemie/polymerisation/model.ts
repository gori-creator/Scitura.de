/**
 * Rechenlogik „Polymerisation“: Monomere und Polymere (Strukturausschnitt,
 * Polymerisationsgrad, Bilanz, Reaktionsenthalpie aus Bindungsenthalpien),
 * Mechanismus der radikalischen Polymerisation (Schritte mit Atomen, Bindungen,
 * Radikalen und Halbpfeilen), stochastisches Kettenwachstum im Teilchenbild und
 * Kinetik der Styrol-Polymerisation mit Dibenzoylperoxid.
 */
import { GAS_CONSTANT, MEAN_BOND_ENTHALPY, molarMass } from '../../../sim-core/chem';

export type Localized = { de: string; en: string };
const L = (de: string, en: string): Localized => ({ de, en });

/** 0 °C in K */
export const K0 = 273.15;

/* ------------------------------------------------------------------ */
/* Monomere                                                            */
/* ------------------------------------------------------------------ */

export const MONOMERS = ['ethen', 'propen', 'vinylchlorid', 'styrol', 'tfe', 'mma'] as const;
export type MonomerId = (typeof MONOMERS)[number];

export interface Monomer {
  id: MonomerId;
  name: Localized;
  /** Summenformel (Kern-Schreibweise) */
  formula: string;
  /** Substituenten am C1 (oben, unten) und C2 (oben, unten); „C1“ ist die CH₂-Seite */
  sub: [string, string, string, string];
  polymer: Localized;
  /** Kurzzeichen des Polymers */
  short: string;
  use: Localized;
  /** Polymerisationsenthalpie (kJ/mol), Literatur gerundet */
  dHlit: number;
  /** typische molare Masse des Polymers (g/mol) */
  mTypical: number;
  /** Farbe der Probe */
  color: string;
}

export const MONOMER: Record<MonomerId, Monomer> = {
  ethen: {
    id: 'ethen',
    name: L('Ethen', 'Ethene'),
    formula: 'C2H4',
    sub: ['H', 'H', 'H', 'H'],
    polymer: L('Polyethen', 'Polyethene'),
    short: 'PE',
    use: L('Folien, Tüten, Flaschen', 'films, bags, bottles'),
    dHlit: -93,
    mTypical: 28000,
    color: '#e8eef0',
  },
  propen: {
    id: 'propen',
    name: L('Propen', 'Propene'),
    formula: 'C3H6',
    sub: ['H', 'H', 'H', 'CH3'],
    polymer: L('Polypropen', 'Polypropene'),
    short: 'PP',
    use: L('Verschlüsse, Dosen, Fasern', 'caps, containers, fibres'),
    dHlit: -84,
    mTypical: 42000,
    color: '#f3efe2',
  },
  vinylchlorid: {
    id: 'vinylchlorid',
    name: L('Vinylchlorid (Chlorethen)', 'Vinyl chloride (chloroethene)'),
    formula: 'C2H3Cl',
    sub: ['H', 'H', 'H', 'Cl'],
    polymer: L('Polyvinylchlorid', 'Polyvinyl chloride'),
    short: 'PVC',
    use: L('Rohre, Fensterrahmen, Kabelisolierung', 'pipes, window frames, cable insulation'),
    dHlit: -72,
    mTypical: 62500,
    color: '#dfe4e8',
  },
  styrol: {
    id: 'styrol',
    name: L('Styrol (Phenylethen)', 'Styrene (phenylethene)'),
    formula: 'C8H8',
    sub: ['H', 'H', 'H', 'C6H5'],
    polymer: L('Polystyrol', 'Polystyrene'),
    short: 'PS',
    use: L('Joghurtbecher, Styropor, CD-Hüllen', 'yoghurt pots, foam packaging, CD cases'),
    dHlit: -73,
    mTypical: 104150,
    color: '#f4f6f7',
  },
  tfe: {
    id: 'tfe',
    name: L('Tetrafluorethen', 'Tetrafluoroethene'),
    formula: 'C2F4',
    sub: ['F', 'F', 'F', 'F'],
    polymer: L('Polytetrafluorethen', 'Polytetrafluoroethene'),
    short: 'PTFE',
    use: L('Pfannenbeschichtung, Dichtband', 'non-stick coating, sealing tape'),
    dHlit: -163,
    mTypical: 100000,
    color: '#f2f2f0',
  },
  mma: {
    id: 'mma',
    name: L('Methylmethacrylat', 'Methyl methacrylate'),
    formula: 'C5H8O2',
    sub: ['H', 'H', 'CH3', 'COOCH3'],
    polymer: L('Polymethylmethacrylat (Plexiglas)', 'Polymethyl methacrylate (acrylic glass)'),
    short: 'PMMA',
    use: L('Acrylglas, Brillengläser, Rücklichter', 'acrylic glass, lenses, tail lights'),
    dHlit: -56,
    mTypical: 100100,
    color: '#e3f1f4',
  },
};

/** Molare Masse des Monomers (g/mol) */
export function monomerMass(id: MonomerId): number {
  return molarMass(MONOMER[id].formula);
}

/** Polymerisationsgrad aus der molaren Masse des Polymers */
export function degreeOfPolymerization(id: MonomerId, mPolymer: number): number {
  return mPolymer / monomerMass(id);
}

/** Reaktionsenthalpie je Monomer aus mittleren Bindungsenthalpien: eine C=C wird zu zwei C–C */
export function bondEnthalpyEstimate(): number {
  return MEAN_BOND_ENTHALPY['C=C']! - 2 * MEAN_BOND_ENTHALPY['C-C']!;
}

/** Massenanteil eines Elements im Monomer (gleich im Polymer) */
export function massFraction(id: MonomerId, element: string): number {
  const f = MONOMER[id].formula;
  const m = /([A-Z][a-z]?)(\d*)/g;
  let n = 0;
  for (const x of f.matchAll(m)) if (x[1] === element) n += x[2] ? Number(x[2]) : 1;
  const el = molarMass(element);
  return (n * el) / monomerMass(id);
}

/** Taktizität: Seite des Substituenten je Einheit (+1 oben, −1 unten) */
export type Tacticity = 'iso' | 'syndio' | 'ata';
export function tacticSides(t: Tacticity, n: number, seed = 7): number[] {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => (t === 'iso' ? 1 : t === 'syndio' ? (i % 2 === 0 ? 1 : -1) : r() < 0.5 ? 1 : -1));
}

/* ------------------------------------------------------------------ */
/* Mechanismus                                                         */
/* ------------------------------------------------------------------ */

/** Atom eines Mechanismus-Bilds (Koordinaten in Bindungslängen) */
export interface MAtom {
  label: string;
  x: number;
  y: number;
  /** Zahl der Radikal-Elektronen */
  radical?: number;
  /** Initiatorbruchstück (Endgruppe) hervorheben */
  initiator?: boolean;
}
export interface MBond {
  a: number;
  b: number;
  order: 1 | 2;
  /** neu gebildet / gleich gebrochen */
  state?: 'new' | 'break';
}
/** Halbpfeil: von Atom oder Bindungsmitte zu Atom oder Bindungsmitte */
export interface MArrow {
  from: { atom: number } | { bond: [number, number] };
  to: { atom: number } | { bond: [number, number] } | { between: [number, number] };
  bend: number;
}
export interface MechStep {
  id: string;
  title: Localized;
  text: Localized;
  /** Gleichung (Kern-Schreibweise ohne Radikalpunkte, für die Bilanz) */
  equation: string;
  atoms: MAtom[];
  bonds: MBond[];
  arrows: MArrow[];
}

/** Substituenten für die Formel des Monomers: X (am C2 unten), Y (am C2 oben) */
function subsOf(id: MonomerId): { a1: string; a2: string; b1: string; b2: string } {
  const s = MONOMER[id].sub;
  return { a1: s[0], a2: s[1], b1: s[2], b2: s[3] };
}

/** Summenformel eines Kettenstücks aus Startgruppe R–O (R = C6H5COO → vereinfacht „RO“) */
function unitFormula(id: MonomerId, n: number): string {
  // Elemente des Monomers n-mal
  const counts: Record<string, number> = {};
  for (const x of MONOMER[id].formula.matchAll(/([A-Z][a-z]?)(\d*)/g)) counts[x[1]!] = (counts[x[1]!] ?? 0) + n * (x[2] ? Number(x[2]) : 1);
  return Object.entries(counts)
    .map(([e, k]) => `${e}${k === 1 ? '' : k}`)
    .join('');
}

/** Initiator Dibenzoylperoxid und seine Bruchstücke (Benzoyloxy-Radikal C6H5COO•) */
export const INITIATOR_FORMULA = 'C14H10O4';
export const INITIATOR_RADICAL = 'C7H5O2';

/**
 * Schritte des Mechanismus für ein Monomer. Die Startgruppe ist das
 * Benzoyloxy-Radikal, gezeichnet als „R–O“ mit R = C₆H₅CO.
 */
export function mechanismSteps(id: MonomerId, termination: 'rek' | 'disp'): MechStep[] {
  const { a1, a2, b1, b2 } = subsOf(id);
  const mono = MONOMER[id].formula;
  const steps: MechStep[] = [];
  // 0: Zerfall des Initiators
  steps.push({
    id: 'zerfall',
    title: L('Start: Der Initiator zerfällt', 'Initiation: the initiator decomposes'),
    text: L(
      'Beim Erwärmen bricht die schwache O–O-Bindung des Dibenzoylperoxids homolytisch: Jedes O-Atom behält ein Elektron. Es entstehen zwei Radikale R–O•.',
      'On warming, the weak O–O bond of dibenzoyl peroxide breaks homolytically: each O atom keeps one electron. Two radicals R–O• form.',
    ),
    equation: `${INITIATOR_FORMULA} -> 2 ${INITIATOR_RADICAL}`,
    atoms: [
      { label: 'R', x: 0, y: 0, initiator: true },
      { label: 'O', x: 1, y: 0, initiator: true },
      { label: 'O', x: 2, y: 0, initiator: true },
      { label: 'R', x: 3, y: 0, initiator: true },
    ],
    bonds: [
      { a: 0, b: 1, order: 1 },
      { a: 1, b: 2, order: 1, state: 'break' },
      { a: 2, b: 3, order: 1 },
    ],
    arrows: [
      { from: { bond: [1, 2] }, to: { atom: 1 }, bend: 0.6 },
      { from: { bond: [1, 2] }, to: { atom: 2 }, bend: -0.6 },
    ],
  });
  // 1: Kettenstart
  const start: MAtom[] = [
    { label: 'R', x: 0, y: 0, initiator: true },
    { label: 'O', x: 1, y: 0, radical: 1, initiator: true },
    { label: 'C', x: 2.3, y: 0 },
    { label: 'C', x: 3.5, y: 0 },
  ];
  steps.push({
    id: 'kettenstart',
    title: L('Start: Das Radikal greift die Doppelbindung an', 'Initiation: the radical attacks the double bond'),
    text: L(
      'Das Radikal R–O• bildet mit einem Elektron der π-Bindung eine neue Bindung zum C-Atom. Das zweite π-Elektron bleibt am anderen C-Atom: Das Kettenende ist wieder ein Radikal.',
      'The radical R–O• forms a new bond to the C atom with one electron of the π bond. The second π electron stays on the other C atom: the chain end is a radical again.',
    ),
    equation: `${INITIATOR_RADICAL} + ${mono} -> ${addFormula(INITIATOR_RADICAL, unitFormula(id, 1))}`,
    atoms: [...start, ...subAtoms(2.3, 0, a1, a2), ...subAtoms(3.5, 0, b1, b2)],
    bonds: [
      { a: 0, b: 1, order: 1 },
      { a: 2, b: 3, order: 2, state: 'break' },
      ...subBonds(2, 4),
      ...subBonds(3, 6),
    ],
    arrows: [
      { from: { atom: 1 }, to: { between: [1, 2] }, bend: -0.7 },
      { from: { bond: [2, 3] }, to: { between: [1, 2] }, bend: 0.7 },
      { from: { bond: [2, 3] }, to: { atom: 3 }, bend: 0.7 },
    ],
  });
  // 2 und 3: Kettenwachstum
  for (let k = 1; k <= 2; k++) {
    const atoms: MAtom[] = [
      { label: 'R', x: 0, y: 0, initiator: true },
      { label: 'O', x: 1, y: 0, initiator: true },
    ];
    const bonds: MBond[] = [{ a: 0, b: 1, order: 1 }];
    // vorhandene Kette: k Einheiten = 2k C-Atome, das letzte trägt das Radikal
    let prev = 1;
    const cIdx: number[] = [];
    for (let i = 0; i < 2 * k; i++) {
      atoms.push({ label: 'C', x: 2.3 + i * 1.2, y: 0, radical: i === 2 * k - 1 ? 1 : 0 });
      cIdx.push(atoms.length - 1);
      bonds.push({ a: prev, b: atoms.length - 1, order: 1 });
      prev = atoms.length - 1;
    }
    const lastC = cIdx[cIdx.length - 1]!;
    const xLast = atoms[lastC]!.x;
    // neues Monomer rechts
    atoms.push({ label: 'C', x: xLast + 1.4, y: 0 });
    const m1 = atoms.length - 1;
    atoms.push({ label: 'C', x: xLast + 2.6, y: 0 });
    const m2 = atoms.length - 1;
    bonds.push({ a: m1, b: m2, order: 2, state: 'break' });
    // Substituenten der Kette und des Monomers
    for (let i = 0; i < cIdx.length; i++) {
      const c = cIdx[i]!;
      const [s1, s2] = i % 2 === 0 ? [a1, a2] : [b1, b2];
      const sub = subAtoms(atoms[c]!.x, 0, s1, s2);
      const base = atoms.length;
      atoms.push(...sub);
      bonds.push(...subBonds(c, base));
    }
    for (const [c, s1, s2] of [[m1, a1, a2], [m2, b1, b2]] as const) {
      const base = atoms.length;
      atoms.push(...subAtoms(atoms[c]!.x, 0, s1, s2));
      bonds.push(...subBonds(c, base));
    }
    steps.push({
      id: `wachstum${k}`,
      title: k === 1 ? L('Kettenwachstum', 'Propagation') : L('Kettenwachstum geht weiter', 'Propagation continues'),
      text:
        k === 1
          ? L(
              'Das Radikal am Kettenende greift das nächste Monomer genauso an. Die Kette wird um eine Einheit länger, und das neue Kettenende ist wieder ein Radikal.',
              'The radical at the chain end attacks the next monomer in the same way. The chain grows by one unit and the new chain end is a radical again.',
            )
          : L(
              'Dieser Schritt wiederholt sich tausendfach in Bruchteilen einer Sekunde. Aus jeder C=C-Doppelbindung werden zwei C–C-Einfachbindungen.',
              'This step repeats thousands of times in a fraction of a second. Each C=C double bond becomes two C–C single bonds.',
            ),
      equation: `${addFormula(INITIATOR_RADICAL, unitFormula(id, k))} + ${mono} -> ${addFormula(INITIATOR_RADICAL, unitFormula(id, k + 1))}`,
      atoms,
      bonds,
      arrows: [
        { from: { atom: lastC }, to: { between: [lastC, m1] }, bend: -0.7 },
        { from: { bond: [m1, m2] }, to: { between: [lastC, m1] }, bend: 0.7 },
        { from: { bond: [m1, m2] }, to: { atom: m2 }, bend: 0.7 },
      ],
    });
  }
  // 4: Abbruch
  const atoms: MAtom[] = [
    { label: '~', x: 0, y: 0 },
    { label: 'C', x: 1.1, y: 0 },
    { label: 'C', x: 2.3, y: 0, radical: 1 },
    { label: 'C', x: 3.7, y: 0, radical: 1 },
    { label: 'C', x: 4.9, y: 0 },
    { label: '~', x: 6.0, y: 0 },
  ];
  const bonds: MBond[] = [
    { a: 0, b: 1, order: 1 },
    { a: 1, b: 2, order: 1 },
    { a: 3, b: 4, order: 1 },
    { a: 4, b: 5, order: 1 },
  ];
  for (const [c, s1, s2] of [[1, a1, a2], [2, b1, b2], [3, b2, b1], [4, a2, a1]] as const) {
    const base = atoms.length;
    atoms.push(...subAtoms(atoms[c]!.x, 0, s1, s2));
    bonds.push(...subBonds(c, base));
  }
  const chain = (n: number) => addFormula(INITIATOR_RADICAL, unitFormula(id, n));
  // Disproportionierung braucht ein H-Atom am C neben dem Radikal (bei PTFE nicht vorhanden)
  const hIdx = atoms.findIndex((a, i) => i >= 6 && a.label === 'H' && Math.abs(a.x - atoms[4]!.x) < 1e-9);
  if (termination === 'rek' || hIdx < 0) {
    steps.push({
      id: 'abbruch',
      title: L('Abbruch: Zwei Radikale vereinigen sich (Rekombination)', 'Termination: two radicals combine (recombination)'),
      text: L(
        'Treffen zwei Kettenenden mit Radikal aufeinander, bilden ihre beiden einzelnen Elektronen eine Bindung. Die Kette wächst nicht weiter; an beiden Enden sitzt ein Initiatorbruchstück.',
        'When two radical chain ends meet, their two single electrons form a bond. The chain stops growing; there is an initiator fragment at each end.',
      ),
      equation: `${chain(3)} + ${chain(3)} -> ${addFormula(addFormula(INITIATOR_RADICAL, INITIATOR_RADICAL), unitFormula(id, 6))}`,
      atoms,
      bonds,
      arrows: [
        { from: { atom: 2 }, to: { between: [2, 3] }, bend: -0.8 },
        { from: { atom: 3 }, to: { between: [2, 3] }, bend: 0.8 },
      ],
    });
  } else {
    // Disproportionierung: H am C neben dem rechten Radikal wandert nach links
    steps.push({
      id: 'abbruch',
      title: L('Abbruch: Disproportionierung', 'Termination: disproportionation'),
      text: L(
        'Ein Kettenende reißt dem anderen ein H-Atom vom benachbarten C-Atom ab. Die eine Kette endet gesättigt, die andere mit einer C=C-Doppelbindung. Beide wachsen nicht weiter.',
        'One chain end pulls an H atom off the neighbouring C atom of the other. One chain ends saturated, the other with a C=C double bond. Neither grows further.',
      ),
      equation: `${chain(3)} + ${chain(3)} -> ${addFormula(chain(3), 'H')} + ${subtractH(chain(3))}`,
      atoms,
      bonds: bonds.map((b) => (b.b === hIdx ? { ...b, state: 'break' as const } : b)),
      arrows: [
        { from: { atom: 2 }, to: { between: [2, hIdx] }, bend: -0.5 },
        { from: { bond: [4, hIdx] }, to: { between: [2, hIdx] }, bend: 0.5 },
        { from: { bond: [4, hIdx] }, to: { between: [3, 4] }, bend: -0.6 },
        { from: { atom: 3 }, to: { between: [3, 4] }, bend: 0.6 },
      ],
    });
  }
  return steps;
}

/**
 * Produkt eines Schritts aus den Halbpfeilen: gebrochene Bindungen fallen weg
 * (Doppelbindung wird einfach), zwischen den Atomen eines Ziels „between“ entsteht
 * eine neue Bindung, Radikale wandern vom Startatom zum Zielatom. Getrennte
 * Bruchstücke rücken auseinander; ein wanderndes H-Atom rückt zu seinem neuen Partner.
 */
export function productOf(step: MechStep): { atoms: MAtom[]; bonds: MBond[] } {
  const atoms = step.atoms.map((a) => ({ ...a, radical: a.radical ?? 0 }));
  let bonds: MBond[] = [];
  for (const b of step.bonds) {
    if (b.state === 'break') {
      if (b.order === 2) bonds.push({ a: b.a, b: b.b, order: 1 });
    } else bonds.push({ a: b.a, b: b.b, order: b.order });
  }
  const formed = new Set<string>();
  for (const ar of step.arrows) {
    if ('atom' in ar.from) atoms[ar.from.atom]!.radical = Math.max(0, atoms[ar.from.atom]!.radical! - 1);
    if ('atom' in ar.to) atoms[ar.to.atom]!.radical! += 1;
    if ('between' in ar.to) {
      const [a, b] = ar.to.between;
      const key = `${Math.min(a, b)}-${Math.max(a, b)}`;
      if (!formed.has(key)) {
        formed.add(key);
        const old = bonds.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
        if (old) old.order = 2;
        else bonds.push({ a, b, order: 1, state: 'new' });
      }
    }
    // Halbpfeil aus einer Bindung zur Bindungsmitte einer anderen: das andere Elektron bleibt (Disproportionierung)
  }
  // wandernde Atome (neue Bindung, alte Bindung zu einem anderen Partner gebrochen)
  for (const b of bonds) {
    if (b.state !== 'new') continue;
    for (const [h, partner] of [[b.a, b.b], [b.b, b.a]] as const) {
      const lost = step.bonds.some((x) => x.state === 'break' && x.order === 1 && (x.a === h || x.b === h)) && atoms[h]!.label === 'H';
      if (lost) {
        atoms[h]!.x = atoms[partner]!.x + 0.7;
        atoms[h]!.y = 0.9;
      }
    }
  }
  bonds = bonds.filter((b) => b.a !== b.b);
  // Bruchstücke auseinanderrücken
  const comp = components(atoms.length, bonds);
  const ids = [...new Set(comp)].sort((p, q) => Math.min(...atoms.filter((_, i) => comp[i] === p).map((a) => a.x)) - Math.min(...atoms.filter((_, i) => comp[i] === q).map((a) => a.x)));
  if (ids.length > 1) atoms.forEach((a, i) => (a.x += ids.indexOf(comp[i]!) * 0.9));
  return { atoms, bonds };
}

/** Zusammenhangskomponenten (Index je Atom) */
export function components(n: number, bonds: readonly MBond[]): number[] {
  const c = Array.from({ length: n }, (_, i) => i);
  const find = (i: number): number => (c[i] === i ? i : (c[i] = find(c[i]!)));
  for (const b of bonds) c[find(b.a)] = find(b.b);
  return c.map((_, i) => find(i));
}

/** Substituenten über (y −1) und unter (y +1) einem C-Atom */
function subAtoms(x: number, y: number, top: string, bottom: string): MAtom[] {
  return [
    { label: top, x, y: y - 1 },
    { label: bottom, x, y: y + 1 },
  ];
}
function subBonds(c: number, base: number): MBond[] {
  return [
    { a: c, b: base, order: 1 },
    { a: c, b: base + 1, order: 1 },
  ];
}

/** Summenformeln addieren (Elementzählung) */
export function addFormula(a: string, b: string): string {
  const counts: Record<string, number> = {};
  for (const f of [a, b]) for (const x of f.matchAll(/([A-Z][a-z]?)(\d*)/g)) counts[x[1]!] = (counts[x[1]!] ?? 0) + (x[2] ? Number(x[2]) : 1);
  return Object.entries(counts)
    .map(([e, k]) => `${e}${k === 1 ? '' : k}`)
    .join('');
}
function subtractH(a: string): string {
  return a.replace(/H(\d*)/, (_, d: string) => {
    const n = (d ? Number(d) : 1) - 1;
    return n === 0 ? '' : n === 1 ? 'H' : `H${n}`;
  });
}

/* ------------------------------------------------------------------ */
/* Kettenwachstum im Teilchenbild (stochastisch)                       */
/* ------------------------------------------------------------------ */

export const INITIATOR_LEVELS = { wenig: 3, mittel: 10, viel: 30 } as const;
export type InitiatorLevel = keyof typeof INITIATOR_LEVELS;

/** Zahl der Monomere im Teilchenbild */
export const PARTICLES = 320;
/** Zahl der Zeitschritte eines Laufs */
export const CHAIN_STEPS = 400;

export interface Chain {
  /** Startzeit (Initiator zerfallen, Radikal entsteht) */
  start: number;
  /** Zeitpunkte, zu denen ein Monomer angelagert wird */
  adds: number[];
  /** Monomer-Indizes in der Reihenfolge der Anlagerung */
  monomers: number[];
  /** Abbruchzeit und Partner (Rekombination) oder null */
  end: number | null;
  partner: number | null;
}
export interface ChainRun {
  chains: Chain[];
  /** Zeitschritt, zu dem jedes Monomer verbraucht wird (oder Infinity) */
  used: number[];
}

/**
 * Stochastischer Lauf: Initiatormoleküle zerfallen mit fester Wahrscheinlichkeit
 * je Schritt in zwei Radikale; jedes aktive Kettenende lagert mit einer
 * Wahrscheinlichkeit proportional zum Monomer-Anteil ein Monomer an; je Paar
 * aktiver Enden gibt es eine kleine Abbruchwahrscheinlichkeit (Rekombination).
 */
export function chainRun(level: InitiatorLevel, seed = 3, o: { pDecay?: number; pAdd?: number; pTerm?: number } = {}): ChainRun {
  const rand = rng(seed * 97 + INITIATOR_LEVELS[level]);
  const pDecay = o.pDecay ?? 0.012;
  const pAdd = o.pAdd ?? 0.9;
  const pTerm = o.pTerm ?? 0.0025;
  let initiators = INITIATOR_LEVELS[level];
  const chains: Chain[] = [];
  const used: number[] = Array.from({ length: PARTICLES }, () => Infinity);
  // freie Monomere in zufälliger Reihenfolge
  const order = Array.from({ length: PARTICLES }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  let next = 0;
  for (let t = 1; t <= CHAIN_STEPS; t++) {
    // Zerfall: jedes Initiatormolekül liefert zwei Radikale
    let decays = 0;
    for (let i = 0; i < initiators; i++) if (rand() < pDecay) decays++;
    initiators -= decays;
    for (let i = 0; i < 2 * decays; i++) chains.push({ start: t, adds: [], monomers: [], end: null, partner: null });
    const active = chains.map((c, i) => (c.end === null ? i : -1)).filter((i) => i >= 0);
    // Wachstum
    for (const i of active) {
      const free = (PARTICLES - next) / PARTICLES;
      if (next < PARTICLES && rand() < pAdd * free) {
        const m = order[next++]!;
        used[m] = t;
        chains[i]!.adds.push(t);
        chains[i]!.monomers.push(m);
      }
    }
    // Abbruch: Paare aktiver Enden
    const alive = active.filter((i) => chains[i]!.end === null);
    for (let a = 0; a < alive.length; a++) {
      const ia = alive[a]!;
      if (chains[ia]!.end !== null) continue;
      for (let b = a + 1; b < alive.length; b++) {
        const ib = alive[b]!;
        if (chains[ib]!.end !== null) continue;
        if (rand() < pTerm) {
          chains[ia]!.end = t;
          chains[ib]!.end = t;
          chains[ia]!.partner = ib;
          chains[ib]!.partner = ia;
          break;
        }
      }
    }
  }
  return { chains, used };
}

export interface ChainState {
  /** Zahl der verbrauchten Monomere */
  consumed: number;
  /** Zahl der aktiven Kettenenden (Radikale) */
  radicals: number;
  /** fertige Polymermoleküle (Längen, nach Rekombination addiert) */
  dead: number[];
  /** wachsende Ketten (Längen) */
  growing: number[];
  /** noch nicht zerfallene Initiatormoleküle */
  initiators: number;
}

/** Zustand des Laufs zum Zeitschritt t */
export function chainStateAt(run: ChainRun, level: InitiatorLevel, t: number): ChainState {
  const len = (c: Chain) => c.adds.filter((x) => x <= t).length;
  const dead: number[] = [];
  const growing: number[] = [];
  let started = 0;
  run.chains.forEach((c, i) => {
    if (c.start > t) return;
    started++;
    if (c.end !== null && c.end <= t) {
      // Paar nur einmal zählen
      if (c.partner !== null && c.partner > i) dead.push(len(c) + len(run.chains[c.partner]!));
    } else growing.push(len(c));
  });
  return {
    consumed: run.used.filter((x) => x <= t).length,
    radicals: growing.length,
    dead,
    growing,
    initiators: INITIATOR_LEVELS[level] - started / 2,
  };
}

/** Zahlenmittel des Polymerisationsgrads aller Moleküle (fertig und wachsend) */
export function meanLength(s: ChainState): number {
  const all = [...s.dead, ...s.growing].filter((x) => x > 0);
  return all.length ? all.reduce((a, b) => a + b, 0) / all.length : 0;
}

/** Histogramm in Klassen der Breite w */
export function histogram(lengths: readonly number[], w: number, bins: number): number[] {
  const h = Array.from({ length: bins }, () => 0);
  for (const x of lengths) if (x > 0) h[Math.min(bins - 1, Math.floor((x - 1) / w))]!++;
  return h;
}

/* ------------------------------------------------------------------ */
/* Kinetik: Styrol mit Dibenzoylperoxid                                */
/* ------------------------------------------------------------------ */

/** Kinetische Daten (Literatur, gerundet; Konvention R_t = 2 k_t [R•]²) */
export const STYRENE = {
  /** Wachstum: A (L/(mol·s)) und E_A (kJ/mol) */
  aP: 4.27e7,
  eaP: 32.5,
  /** Abbruch bei 60 °C (L/(mol·s)) und E_A */
  kt60: 6e7,
  eaT: 8,
  /** Zerfall Dibenzoylperoxid: Halbwertszeit 10 h bei 73 °C, 1 h bei 92 °C */
  kd73: Math.LN2 / 36000,
  kd92: Math.LN2 / 3600,
  /** Radikalausbeute */
  f: 0.6,
  /** Dichte Styrol (g/mL) und molare Masse Dibenzoylperoxid */
  rho: 0.906,
  mI: 242.23,
};

/** E_A des Initiatorzerfalls aus den zwei Halbwertszeiten (kJ/mol) */
export function eaDecay(): number {
  const T1 = 73 + K0;
  const T2 = 92 + K0;
  return (GAS_CONSTANT * Math.log(STYRENE.kd92 / STYRENE.kd73)) / (1 / T1 - 1 / T2) / 1000;
}

export interface Rates {
  kp: number;
  kt: number;
  kd: number;
}

/** Geschwindigkeitskonstanten bei T (K) */
export function ratesAt(T: number): Rates {
  const R = GAS_CONSTANT;
  return {
    kp: STYRENE.aP * Math.exp((-STYRENE.eaP * 1000) / (R * T)),
    kt: STYRENE.kt60 * Math.exp(((-STYRENE.eaT * 1000) / R) * (1 / T - 1 / (60 + K0))),
    kd: STYRENE.kd92 * Math.exp(((-eaDecay() * 1000) / R) * (1 / T - 1 / (92 + K0))),
  };
}

/** Anfangskonzentrationen in reinem Styrol mit w % Initiator (mol/L) */
export function initialConc(wPercent: number): { M: number; I: number } {
  const M = (STYRENE.rho * 1000) / molarMass('C8H8');
  // w % bezogen auf die Masse des Styrols
  const I = ((STYRENE.rho * 1000 * wPercent) / 100 / STYRENE.mI);
  return { M, I };
}

/** Wachstumsgeschwindigkeit R_p (mol/(L·s)) bei [M], [I] */
export function polymerizationRate(r: Rates, M: number, I: number): number {
  return r.kp * M * Math.sqrt((STYRENE.f * r.kd * I) / r.kt);
}

/** Kinetische Kettenlänge ν = k_p [M] / (2 √(f k_d k_t [I])) */
export function kineticChainLength(r: Rates, M: number, I: number): number {
  return (r.kp * M) / (2 * Math.sqrt(STYRENE.f * r.kd * r.kt * I));
}

/** Umsatz nach t Sekunden (geschlossene Lösung mit zerfallendem Initiator) */
export function conversionAt(T: number, wPercent: number, t: number): number {
  const r = ratesAt(T);
  const { I } = initialConc(wPercent);
  const a = 2 * r.kp * Math.sqrt((STYRENE.f * I) / (r.kd * r.kt));
  return 1 - Math.exp(-a * (1 - Math.exp((-r.kd * t) / 2)));
}

/** Umsatz numerisch (RK4) zum Vergleich mit der geschlossenen Lösung */
export function conversionNumeric(T: number, wPercent: number, t: number, steps = 2000): number {
  const r = ratesAt(T);
  const c0 = initialConc(wPercent);
  let M = c0.M;
  let I = c0.I;
  const h = t / steps;
  const f = (m: number, i: number) => [-r.kp * m * Math.sqrt((STYRENE.f * r.kd * Math.max(0, i)) / r.kt), -r.kd * i];
  for (let k = 0; k < steps; k++) {
    const k1 = f(M, I);
    const k2 = f(M + (h / 2) * k1[0]!, I + (h / 2) * k1[1]!);
    const k3 = f(M + (h / 2) * k2[0]!, I + (h / 2) * k2[1]!);
    const k4 = f(M + h * k3[0]!, I + h * k3[1]!);
    M += (h / 6) * (k1[0]! + 2 * k2[0]! + 2 * k3[0]! + k4[0]!);
    I += (h / 6) * (k1[1]! + 2 * k2[1]! + 2 * k3[1]! + k4[1]!);
  }
  return 1 - M / c0.M;
}

/** Höchster erreichbarer Umsatz, wenn der Initiator ganz zerfallen ist */
export function deadEndConversion(T: number, wPercent: number): number {
  return conversionAt(T, wPercent, Infinity);
}

/** Zahlenmittel des Polymerisationsgrads am Anfang (Abbruch durch Rekombination: P_n = 2ν) */
export function initialDegree(T: number, wPercent: number): number {
  const c = initialConc(wPercent);
  return 2 * kineticChainLength(ratesAt(T), c.M, c.I);
}

/** Zeit (s) bis zum Umsatz x, oder null */
export function timeToConversion(T: number, wPercent: number, x: number): number | null {
  if (x >= deadEndConversion(T, wPercent)) return null;
  const r = ratesAt(T);
  const { I } = initialConc(wPercent);
  const a = 2 * r.kp * Math.sqrt((STYRENE.f * I) / (r.kd * r.kt));
  // 1 − x = exp(−a (1 − e^(−kd t/2)))
  return (-2 / r.kd) * Math.log(1 + Math.log(1 - x) / a);
}

/**
 * Relative Zähigkeit für die Kugelfallprobe (qualitatives Modell):
 * lg(η/η₀) wächst mit dem Umsatz und der Kettenlänge; ab etwa 10⁶ ist die Masse fest.
 */
export function relativeViscosity(x: number, degree: number): number {
  return Math.pow(10, 7 * Math.pow(Math.max(0, x), 1.5) * Math.sqrt(Math.max(1, degree) / 500));
}

/** Zustand der Probe aus der Zähigkeit */
export function sampleState(eta: number): 'fluessig' | 'zaeh' | 'fest' {
  return eta < 30 ? 'fluessig' : eta < 1e5 ? 'zaeh' : 'fest';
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
