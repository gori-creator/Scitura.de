/**
 * Oxidation von Alkoholen: Stoffdaten, Strukturen (Gitter-Koordinaten für die
 * Strukturformel), Oxidationszahlen, Produkte und Nachweisreaktionen.
 * Siedetemperaturen bei 1013 hPa (gerundete Literaturwerte).
 */
const L = (de: string, en: string) => ({ de, en });
export type Loc = { de: string; en: string };

export type Cls = 'prim' | 'sek' | 'tert' | 'methanol' | 'aldehyd' | 'keton' | 'saeure';

/** Atom: Element, x, y (Gitter, y nach unten), optional feste H-Richtungen in Grad */
export type FAtom = [el: 'C' | 'O', x: number, y: number, hAngles?: number[]];
export type FBond = [a: number, b: number, order?: 1 | 2];

export interface Compound {
  id: string;
  name: Loc;
  formula: string;
  cls: Cls;
  bp: number;
  /** Index des C-Atoms, das die funktionelle Gruppe trägt */
  fc: number;
  atoms: FAtom[];
  bonds: FBond[];
  /** Trivialname */
  trivial?: Loc;
}

const chain = (n: number): { atoms: FAtom[]; bonds: FBond[] } => ({
  atoms: Array.from({ length: n }, (_, i) => ['C', i, 0] as FAtom),
  bonds: Array.from({ length: n - 1 }, (_, i) => [i, i + 1] as FBond),
});

/** Primärer Alkohol: Kette mit OH am Ende (waagerecht) */
function primAlc(n: number): { atoms: FAtom[]; bonds: FBond[] } {
  const c = chain(n);
  return { atoms: [...c.atoms, ['O', n, 0]], bonds: [...c.bonds, [n - 1, n]] };
}
/** Aldehyd: Kette, am letzten C das O nach oben (Doppelbindung), H nach rechts */
function aldehyde(n: number): { atoms: FAtom[]; bonds: FBond[] } {
  const c = chain(n);
  const atoms = c.atoms.map((a, i) => (i === n - 1 ? (['C', i, 0, n === 1 ? [180, 0] : [0]] as FAtom) : a));
  return { atoms: [...atoms, ['O', n - 1, -1]], bonds: [...c.bonds, [n - 1, n, 2]] };
}
/** Carbonsäure: Kette, am letzten C =O nach oben und –OH nach rechts */
function acid(n: number): { atoms: FAtom[]; bonds: FBond[] } {
  const c = chain(n);
  return { atoms: [...c.atoms, ['O', n - 1, -1], ['O', n, 0]], bonds: [...c.bonds, [n - 1, n, 2], [n - 1, n + 1]] };
}
/** Sekundär: Kette, am C Nr. k das O nach oben (einfach = Alkohol, doppelt = Keton) */
function midO(n: number, k: number, order: 1 | 2): { atoms: FAtom[]; bonds: FBond[] } {
  const c = chain(n);
  return { atoms: [...c.atoms, ['O', k, -1]], bonds: [...c.bonds, [k, n, order]] };
}

export const COMPOUNDS: Record<string, Compound> = {
  methanol: { id: 'methanol', name: L('Methanol', 'methanol'), formula: 'CH₃OH', cls: 'methanol', bp: 64.7, fc: 0, ...primAlc(1) },
  ethanol: { id: 'ethanol', name: L('Ethanol', 'ethanol'), formula: 'C₂H₅OH', cls: 'prim', bp: 78.3, fc: 1, ...primAlc(2) },
  propan1ol: { id: 'propan1ol', name: L('Propan-1-ol', 'propan-1-ol'), formula: 'C₃H₇OH', cls: 'prim', bp: 97.2, fc: 2, ...primAlc(3) },
  propan2ol: { id: 'propan2ol', name: L('Propan-2-ol', 'propan-2-ol'), formula: 'C₃H₇OH', cls: 'sek', bp: 82.3, fc: 1, ...midO(3, 1, 1) },
  butan2ol: { id: 'butan2ol', name: L('Butan-2-ol', 'butan-2-ol'), formula: 'C₄H₉OH', cls: 'sek', bp: 99.5, fc: 1, ...midO(4, 1, 1) },
  tbutanol: {
    id: 'tbutanol',
    name: L('2-Methylpropan-2-ol', '2-methylpropan-2-ol'),
    formula: 'C₄H₉OH',
    cls: 'tert',
    bp: 82.4,
    fc: 1,
    atoms: [['C', 0, 0], ['C', 1, 0], ['C', 2, 0], ['C', 1, 2], ['O', 1, -1]],
    bonds: [[0, 1], [1, 2], [1, 3], [1, 4]],
  },
  methanal: { id: 'methanal', name: L('Methanal', 'methanal'), trivial: L('Formaldehyd', 'formaldehyde'), formula: 'HCHO', cls: 'aldehyd', bp: -19, fc: 0, ...aldehyde(1) },
  ethanal: { id: 'ethanal', name: L('Ethanal', 'ethanal'), trivial: L('Acetaldehyd', 'acetaldehyde'), formula: 'CH₃CHO', cls: 'aldehyd', bp: 20.2, fc: 1, ...aldehyde(2) },
  propanal: { id: 'propanal', name: L('Propanal', 'propanal'), formula: 'C₂H₅CHO', cls: 'aldehyd', bp: 48, fc: 2, ...aldehyde(3) },
  propanon: { id: 'propanon', name: L('Propanon', 'propanone'), trivial: L('Aceton', 'acetone'), formula: 'CH₃COCH₃', cls: 'keton', bp: 56, fc: 1, ...midO(3, 1, 2) },
  butanon: { id: 'butanon', name: L('Butanon', 'butanone'), formula: 'CH₃COC₂H₅', cls: 'keton', bp: 79.6, fc: 1, ...midO(4, 1, 2) },
  methansaeure: { id: 'methansaeure', name: L('Methansäure', 'methanoic acid'), trivial: L('Ameisensäure', 'formic acid'), formula: 'HCOOH', cls: 'saeure', bp: 100.8, fc: 0, ...acid(1) },
  ethansaeure: { id: 'ethansaeure', name: L('Ethansäure', 'ethanoic acid'), trivial: L('Essigsäure', 'acetic acid'), formula: 'CH₃COOH', cls: 'saeure', bp: 118, fc: 1, ...acid(2) },
  propansaeure: { id: 'propansaeure', name: L('Propansäure', 'propanoic acid'), formula: 'C₂H₅COOH', cls: 'saeure', bp: 141, fc: 2, ...acid(3) },
};

// Methanal: H-Atome links und unten statt nur rechts
COMPOUNDS.methanal!.atoms[0] = ['C', 0, 0, [180, 90]];
// Methansäure: H am C nach links
COMPOUNDS.methansaeure!.atoms[0] = ['C', 0, 0, [180]];

/**
 * Lage für die Skelettformel: Kette als Zickzack (120°), an jedem Knick und an den Enden
 * ein C-Atom. Das C mit der funktionellen Gruppe liegt oben; O, das in der geraden Lage
 * nach oben zeigt, zeigt am Knick senkrecht nach außen, O rechts setzt den Zickzack fort.
 * Verzweigt (2-Methylpropan-2-ol): das C mit den vier Nachbarn steht als „Y“, zwei C unten
 * links und unten rechts (120°), die Gruppe oben (OH) und die dritte Methylgruppe unten.
 */
export function zigzagAtoms(c: Pick<Compound, 'atoms' | 'bonds' | 'fc'>): FAtom[] {
  const zx = Math.sqrt(3) / 2;
  if (c.atoms.some(([, , y]) => y > 0)) {
    // gerade Lage ist ein Kreuz um das C-Atom fc: Richtung jedes Nachbarn auf das „Y“ abbilden
    const [, cx, cy] = c.atoms[c.fc]!;
    const nb = new Map<number, [number, number]>();
    for (const [a, b] of c.bonds) {
      if (a !== c.fc && b !== c.fc) continue;
      const j = a === c.fc ? b : a;
      const dx = c.atoms[j]![1] - cx;
      const dy = c.atoms[j]![2] - cy;
      nb.set(j, dy < 0 ? [0, -1] : dy > 0 ? [0, 1] : dx < 0 ? [-zx, 0.5] : [zx, 0.5]);
    }
    return c.atoms.map((a, i) => {
      if (i === c.fc) return [a[0], 0, 0] as FAtom;
      const d = nb.get(i)!;
      return [a[0], d[0], d[1]] as FAtom;
    });
  }
  const up = (p: number) => (p - c.fc) % 2 === 0;
  const pos = (p: number): [number, number] => [p * zx, up(p) ? -0.5 : 0];
  return c.atoms.map((a, i) => {
    const [el, x, y] = a;
    if (el === 'C') return [el, ...pos(x)] as FAtom;
    const b = c.bonds.find((bd) => bd[0] === i || bd[1] === i)!;
    const p = c.atoms[b[0] === i ? b[1] : b[0]]![1];
    const [px, py] = pos(p);
    // y = −1: senkrecht vom Knick weg; y = 0: rechts als nächster Zickzack-Schritt
    return (y < 0 ? [el, px, py + (up(p) ? -1 : 1)] : [el, px + zx, py + (up(p) ? 0.5 : -0.5)]) as FAtom;
  });
}

/** Oxidationsreihe je Alkohol: Alkohol → erstes Produkt → zweites Produkt (oder null) */
export const ALCOHOLS = ['methanol', 'ethanol', 'propan1ol', 'propan2ol', 'butan2ol', 'tbutanol'] as const;
export type AlcoholId = (typeof ALCOHOLS)[number];

export const OXIDATION_CHAIN: Record<AlcoholId, [string, string | null, string | null]> = {
  methanol: ['methanol', 'methanal', 'methansaeure'],
  ethanol: ['ethanol', 'ethanal', 'ethansaeure'],
  propan1ol: ['propan1ol', 'propanal', 'propansaeure'],
  propan2ol: ['propan2ol', 'propanon', null],
  butan2ol: ['butan2ol', 'butanon', null],
  tbutanol: ['tbutanol', null, null],
};

/** Stoff nach `step` Oxidationsschritten (0–2); bleibt beim letzten möglichen Produkt stehen */
export function productAt(alc: AlcoholId, step: number): { compound: Compound; reacted: boolean } {
  const ch = OXIDATION_CHAIN[alc];
  const s = Math.max(0, Math.min(2, Math.round(step)));
  let k = 0;
  for (let i = 1; i <= s; i++) if (ch[i]) k = i;
  return { compound: COMPOUNDS[ch[k]!]!, reacted: s === 0 ? true : k === s };
}

/** Zahl der H-Atome je Atom (C: 4, O: 2 minus Bindungen) */
export function hCounts(c: Pick<Compound, 'atoms' | 'bonds'>): number[] {
  return c.atoms.map(([el], i) => {
    const sum = c.bonds.reduce((s, [a, b, o]) => s + (a === i || b === i ? (o ?? 1) : 0), 0);
    return Math.max(0, (el === 'C' ? 4 : 2) - sum);
  });
}

/** Oxidationszahl eines C-Atoms: +1 je Bindung zu O, −1 je H, 0 je C */
export function oxidationNumber(c: Pick<Compound, 'atoms' | 'bonds'>, i: number): number {
  let ox = -hCounts(c)[i]!;
  for (const [a, b, o] of c.bonds) {
    if (a !== i && b !== i) continue;
    const j = a === i ? b : a;
    if (c.atoms[j]![0] === 'O') ox += o ?? 1;
  }
  return ox;
}

/** Oxidationszahl als römische Zahl mit Vorzeichen (−I, 0, +III) */
export function roman(n: number): string {
  if (n === 0) return '0';
  const r = ['', 'I', 'II', 'III', 'IV'][Math.abs(n)] ?? String(Math.abs(n));
  return (n < 0 ? '−' : '+') + r;
}

/** Summenformel-Zählung (für Tests und Gleichungen) */
export function countAtoms(c: Pick<Compound, 'atoms' | 'bonds'>): { C: number; H: number; O: number } {
  const h = hCounts(c).reduce((s, x) => s + x, 0);
  return { C: c.atoms.filter((a) => a[0] === 'C').length, H: h, O: c.atoms.filter((a) => a[0] === 'O').length };
}

export const CLASS_NAME: Record<Cls, Loc> = {
  prim: L('primärer Alkohol', 'primary alcohol'),
  sek: L('sekundärer Alkohol', 'secondary alcohol'),
  tert: L('tertiärer Alkohol', 'tertiary alcohol'),
  methanol: L('Alkohol (Sonderfall Methanol)', 'alcohol (special case methanol)'),
  aldehyd: L('Aldehyd', 'aldehyde'),
  keton: L('Keton', 'ketone'),
  saeure: L('Carbonsäure', 'carboxylic acid'),
};

export const GROUP_NAME: Record<Cls, Loc> = {
  prim: L('Hydroxygruppe –OH', 'hydroxy group –OH'),
  sek: L('Hydroxygruppe –OH', 'hydroxy group –OH'),
  tert: L('Hydroxygruppe –OH', 'hydroxy group –OH'),
  methanol: L('Hydroxygruppe –OH', 'hydroxy group –OH'),
  aldehyd: L('Aldehydgruppe –CHO', 'aldehyde group –CHO'),
  keton: L('Ketogruppe C=O', 'keto group C=O'),
  saeure: L('Carboxygruppe –COOH', 'carboxy group –COOH'),
};

/* ---------- Animation des Oxidationsschritts ---------- */

/** Art eines Oxidationsschritts: H-Abgabe (Alkohol → Aldehyd/Keton), O-Einschub (Aldehyd → Säure), keine Reaktion */
export type OxKind = 'dehydro' | 'insertO' | 'none';

export interface OxStep {
  kind: OxKind;
  from: Compound;
  to: Compound;
  /** Index des O-Atoms an der funktionellen Gruppe in `from` (bei `dehydro`: das O der OH-Gruppe), sonst −1 */
  oxygen: number;
  /** Index des neu eingeschobenen O-Atoms in `to` (nur `insertO`), sonst −1 */
  newO: number;
}

/** Der Schritt, der zum Zustand `step` (1–2) führt; `null` für den Ausgangsstoff (Schritt 0) */
export function oxStepInfo(alc: AlcoholId, step: number): OxStep | null {
  const s = Math.max(0, Math.min(2, Math.round(step)));
  if (s === 0) return null;
  const from = productAt(alc, s - 1).compound;
  const cur = productAt(alc, s);
  const to = cur.compound;
  const oxygen = from.bonds.map(([a, b]) => (a === from.fc ? b : b === from.fc ? a : -1)).find((j) => j >= 0 && from.atoms[j]![0] === 'O') ?? -1;
  if (!cur.reacted) return { kind: 'none', from, to: from, oxygen, newO: -1 };
  if (to.cls === 'saeure') return { kind: 'insertO', from, to, oxygen, newO: from.atoms.length };
  return { kind: 'dehydro', from, to, oxygen, newO: -1 };
}

/** Zeitfenster (Sekunden) der Teilvorgänge; alle liegen im Intervall [0, total] */
export type OxWin = 'in' | 'pulse' | 'fly1' | 'fly2' | 'bond' | 'hop1' | 'hop2' | 'join' | 'float' | 'wire' | 'ox' | 'cross' | 'out';
// Bewusst langsam: Die Bewegungen selbst (wohin fliegen H-Atome, O-Atom und Elektronen,
// wie wächst die Doppelbindung) dauern je 3–5 s, damit man sie im Unterricht verfolgen kann.
// Die Wartezeiten davor sind kurz. Ein Durchlauf dauert 8–21 s.
export const OX_TIMELINE: Record<OxKind, { total: number; win: Partial<Record<OxWin, readonly [number, number]>> }> = {
  dehydro: {
    total: 20.3,
    win: { in: [0, 0.6], pulse: [0.5, 2.0], fly1: [2.0, 7.0], fly2: [2.5, 7.5], bond: [7.8, 11.0], ox: [9.5, 11.5], hop1: [11.8, 15.3], hop2: [12.6, 16.1], join: [16.1, 17.3], wire: [15.5, 17.5], float: [17.3, 19.3], out: [19.5, 20.3] },
  },
  insertO: {
    total: 17.8,
    win: { in: [0, 0.6], pulse: [0.5, 2.0], fly1: [2.0, 7.0], bond: [2.0, 7.0], fly2: [5.0, 8.0], ox: [8.3, 10.3], hop1: [10.8, 14.3], hop2: [11.6, 15.1], wire: [14.5, 16.3], out: [17.0, 17.8] },
  },
  none: {
    total: 8.2,
    win: { in: [0, 0.6], pulse: [0.5, 4.0], cross: [4.0, 5.0], out: [7.4, 8.2] },
  },
};

/** Kurzer Zeitlupen-Moment direkt vor dem Bindungsbruch: [von, bis, Tempo] in Animationszeit */
export const OX_SLOWMO: Record<OxKind, readonly [number, number, number] | null> = {
  dehydro: [1.6, 2.0, 0.4],
  insertO: [1.6, 2.0, 0.4],
  none: null,
};

/** Tempofaktor der Animationszeit (1 = normal) */
export function oxTimeScale(kind: OxKind, t: number): number {
  const s = OX_SLOWMO[kind];
  return s && t >= s[0] && t < s[1] ? s[2] : 1;
}

/** Anteil (0–1) des Teilvorgangs `key` zur Zeit `t`; ein fehlendes Fenster zählt als abgeschlossen */
export function oxWin(kind: OxKind, key: OxWin, t: number): number {
  const w = OX_TIMELINE[kind].win[key];
  if (!w) return 1;
  return Math.max(0, Math.min(1, (t - w[0]) / (w[1] - w[0])));
}

/** Gesamtdauer der Animation in Sekunden */
export const oxTotal = (kind: OxKind): number => OX_TIMELINE[kind].total;

/** Oxidationszahl während der Animation: zählt in Einerschritten von `from` nach `to` (k = 0…1) */
export function oxAt(from: number, to: number, k: number): number {
  const n = Math.abs(to - from);
  if (n === 0) return from;
  const done = Math.min(n, Math.floor(Math.max(0, Math.min(1, k)) * (n + 1)));
  return from + Math.sign(to - from) * done;
}

/** Textzeilen der Phasen (Beginn in Sekunden) – die zuletzt begonnene ist die aktuelle */
export function oxPhases(info: OxStep): { at: number; text: Loc }[] {
  if (info.kind === 'dehydro') {
    return [
      { at: 0.5, text: L('2 H-Atome werden abgegeben', '2 H atoms are given off') },
      { at: 7.8, text: L('Doppelbindung C=O entsteht', 'C=O double bond forms') },
      { at: 11.8, text: L('Cu²⁺ nimmt 2 Elektronen auf, H₂O entsteht', 'Cu²⁺ takes up 2 electrons, H₂O forms') },
    ];
  }
  if (info.kind === 'insertO') {
    return [
      { at: 0.5, text: L('Ein O-Atom löst sich vom CuO', 'An O atom leaves the CuO') },
      { at: 4.5, text: L('O schiebt sich zwischen C und H: C–O–H', 'O slides between C and H: C–O–H') },
      { at: 10.8, text: L('Cu²⁺ nimmt 2 Elektronen auf', 'Cu²⁺ takes up 2 electrons') },
    ];
  }
  return [
    { at: 0.5, text: L('Der Kupferoxid-Draht wird eingetaucht', 'The copper oxide wire is dipped in') },
    { at: 2.5, text: info.from.cls === 'keton' ? L('Am C-Atom der Ketogruppe sitzt kein H-Atom', 'The carbon atom of the keto group has no H atom') : L('Am C-Atom mit der OH-Gruppe sitzt kein H-Atom', 'The carbon atom with the OH group has no H atom') },
    { at: 4.0, text: L('Keine Reaktion: Das CuO bleibt schwarz', 'No reaction: the CuO stays black') },
  ];
}

/** Nummer (0-basiert) der Phase zur Zeit t; −1 vor der ersten */
export function oxPhaseIndex(info: OxStep, t: number): number {
  let k = -1;
  oxPhases(info).forEach((ph, i) => {
    if (t >= ph.at) k = i;
  });
  return k;
}

/* ---------- Nachweise ---------- */

export const TESTS = ['fehling', 'tollens', 'schiff'] as const;
export type TestId = (typeof TESTS)[number];
export const TEST_SUBSTANCES = ['ethanal', 'propanal', 'propanon', 'butanon'] as const;

/** Positives Ergebnis: Aldehyde reagieren, Ketone nicht. Fehling und Tollens brauchen Wärme. */
export function testResult(test: TestId, substance: string, warm: boolean): 'positiv' | 'negativ' | 'warten' {
  const ald = COMPOUNDS[substance]?.cls === 'aldehyd';
  if (!ald) return 'negativ';
  if (test !== 'schiff' && !warm) return 'warten';
  return 'positiv';
}

/** Ionengleichung des positiven Nachweises (R = Rest) */
export const TEST_EQUATION: Record<TestId, string> = {
  fehling: 'R–CHO + 2 Cu²⁺ + 5 OH⁻ → R–COO⁻ + Cu₂O + 3 H₂O',
  tollens: 'R–CHO + 2 Ag⁺ + 3 OH⁻ → R–COO⁻ + 2 Ag + 2 H₂O',
  schiff: '',
};

/** Reaktionsgleichung mit Kupferoxid (Summenformeln) */
export function cuoEquation(from: Compound, to: Compound): string {
  return `${from.formula} + CuO → ${to.formula} + Cu${to.cls === 'saeure' ? '' : ' + H₂O'}`;
}

/* ---------- Aufgaben ---------- */

export type TaskKind = 'product' | 'productCls' | 'tert' | 'oxPrim' | 'oxAld' | 'oxKet' | 'fehling' | 'tollensAg' | 'cuColor' | 'secondStep' | 'acidName' | 'cuoMol';
export const TASK_KINDS: TaskKind[] = ['product', 'productCls', 'tert', 'oxPrim', 'oxAld', 'oxKet', 'fehling', 'tollensAg', 'cuColor', 'secondStep', 'acidName', 'cuoMol'];

export interface OxTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  tol: number;
  solution: Loc;
  show?: Compound;
}

const pick = <T>(r: () => number, a: readonly T[]): T => a[Math.floor(r() * a.length)]!;

/** Mischt Antworten deterministisch und gibt die neue Nummer der richtigen zurück (1-basiert) */
function shuffled(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

export function makeTask(kind: TaskKind, r: () => number): OxTask {
  const C = COMPOUNDS;
  switch (kind) {
    case 'product': {
      const a = pick(r, ['ethanol', 'propan1ol', 'propan2ol', 'butan2ol'] as const);
      const p = C[OXIDATION_CHAIN[a][1]!]!;
      const wrong = Object.values(C).filter((x) => x.id !== p.id && x.cls !== 'prim' && x.cls !== 'sek' && x.cls !== 'tert' && x.cls !== 'methanol').slice(0, 6);
      const w = [pick(r, wrong.filter((x) => x.cls !== p.cls)), pick(r, wrong.filter((x) => x.cls === p.cls && x.id !== p.id))].filter((x, i, arr) => x && arr.indexOf(x) === i);
      const s = shuffled(r, p.name, w.map((x) => x.name));
      return { kind, level: 1, text: L(`Welcher Stoff entsteht, wenn man ${C[a]!.name.de} mit heißem Kupferoxid oxidiert?`, `Which substance is formed when ${C[a]!.name.en} is oxidised with hot copper oxide?`), ...s, tol: 0, show: C[a], solution: L(`${p.name.de}: ${CLASS_NAME[C[a]!.cls].de} → ${CLASS_NAME[p.cls].de}.`, `${p.name.en}: ${CLASS_NAME[C[a]!.cls].en} → ${CLASS_NAME[p.cls].en}.`) };
    }
    case 'productCls': {
      const a = pick(r, ['prim', 'sek'] as const);
      const right = a === 'prim' ? CLASS_NAME.aldehyd : CLASS_NAME.keton;
      const s = shuffled(r, right, [a === 'prim' ? CLASS_NAME.keton : CLASS_NAME.aldehyd, L('keine Reaktion', 'no reaction')]);
      return { kind, level: 1, text: L(`Was entsteht bei der milden Oxidation eines ${CLASS_NAME[a].de}s?`, `What is formed by the mild oxidation of a ${CLASS_NAME[a].en}?`), ...s, tol: 0, solution: a === 'prim' ? L('Ein Aldehyd: Das C-Atom mit der OH-Gruppe trägt danach noch ein H-Atom.', 'An aldehyde: afterwards the C atom with the OH group still carries one H atom.') : L('Ein Keton: Das C-Atom mit der OH-Gruppe hat danach kein H-Atom mehr.', 'A ketone: afterwards the C atom with the OH group has no H atom left.') };
    }
    case 'tert': {
      const s = shuffled(r, L('Es reagiert nicht.', 'It does not react.'), [L('Es entsteht ein Keton.', 'A ketone is formed.'), L('Es entsteht ein Aldehyd.', 'An aldehyde is formed.')]);
      return { kind, level: 1, text: L('Was passiert, wenn man 2-Methylpropan-2-ol mit heißem Kupferoxid zusammenbringt?', 'What happens when 2-methylpropan-2-ol meets hot copper oxide?'), ...s, tol: 0, show: C.tbutanol, solution: L('Keine Reaktion: Am C-Atom mit der OH-Gruppe sitzt kein H-Atom, das abgegeben werden könnte. Das Kupferoxid bleibt schwarz.', 'No reaction: the C atom with the OH group has no H atom that could be removed. The copper oxide stays black.') };
    }
    case 'oxPrim': {
      const a = pick(r, ['ethanol', 'propan1ol'] as const);
      const c = C[a]!;
      return { kind, level: 2, text: L(`Welche Oxidationszahl hat das C-Atom mit der OH-Gruppe in ${c.name.de}? (z. B. −1)`, `What is the oxidation number of the C atom with the OH group in ${c.name.en}? (e.g. −1)`), answer: oxidationNumber(c, c.fc), tol: 0, show: c, solution: L('−I: eine Bindung zu O (+1), zwei H-Atome (je −1), die Bindung zum C zählt 0.', '−I: one bond to O (+1), two H atoms (−1 each), the bond to C counts 0.') };
    }
    case 'oxAld': {
      const c = pick(r, [C.ethanal!, C.propanal!]);
      return { kind, level: 2, text: L(`Welche Oxidationszahl hat das C-Atom der Aldehydgruppe in ${c.name.de}?`, `What is the oxidation number of the C atom of the aldehyde group in ${c.name.en}?`), answer: oxidationNumber(c, c.fc), tol: 0, show: c, solution: L('+I: Doppelbindung zu O (+2), ein H-Atom (−1).', '+I: double bond to O (+2), one H atom (−1).') };
    }
    case 'oxKet': {
      const c = pick(r, [C.propanon!, C.butanon!]);
      return { kind, level: 2, text: L(`Welche Oxidationszahl hat das C-Atom der Ketogruppe in ${c.name.de}?`, `What is the oxidation number of the C atom of the keto group in ${c.name.en}?`), answer: oxidationNumber(c, c.fc), tol: 0, show: c, solution: L('+II: Doppelbindung zu O (+2), kein H-Atom, zwei C-Nachbarn (je 0).', '+II: double bond to O (+2), no H atom, two C neighbours (0 each).') };
    }
    case 'fehling': {
      const c = pick(r, [C.ethanal!, C.propanon!, C.propanal!, C.butanon!]);
      const pos = c.cls === 'aldehyd';
      const s = shuffled(r, pos ? L('ziegelroter Niederschlag', 'brick-red precipitate') : L('bleibt blau', 'stays blue'), [pos ? L('bleibt blau', 'stays blue') : L('ziegelroter Niederschlag', 'brick-red precipitate'), L('Silberspiegel', 'silver mirror')]);
      return { kind, level: 1, text: L(`${c.name.de} wird mit Fehling-Lösung erwärmt. Was beobachtest du?`, `${c.name.en} is warmed with Fehling's solution. What do you observe?`), ...s, tol: 0, show: c, solution: pos ? L('Aldehyde reduzieren Cu²⁺ zu rotem Kupfer(I)-oxid Cu₂O und werden selbst zur Carbonsäure oxidiert.', 'Aldehydes reduce Cu²⁺ to red copper(I) oxide Cu₂O and are themselves oxidised to the carboxylic acid.') : L('Ketone lassen sich nicht weiter oxidieren; die Lösung bleibt tiefblau.', 'Ketones cannot be oxidised further; the solution stays deep blue.') };
    }
    case 'tollensAg': {
      const n = pick(r, [1, 2, 3]);
      return { kind, level: 2, text: L(`Wie viele Silber-Atome entstehen bei der Tollens-Probe aus ${n} Ethanal-Molekül${n > 1 ? 'en' : ''}?`, `How many silver atoms are formed in the Tollens test from ${n} ethanal molecule${n > 1 ? 's' : ''}?`), answer: 2 * n, tol: 0, show: C.ethanal, solution: L(`${2 * n}: Jedes Aldehyd-Molekül gibt 2 Elektronen ab, jedes Ag⁺ nimmt 1 auf.`, `${2 * n}: each aldehyde molecule releases 2 electrons, each Ag⁺ takes up 1.`) };
    }
    case 'cuColor': {
      const s = shuffled(r, L('von schwarz nach kupferrot', 'from black to copper red'), [L('von rot nach schwarz', 'from red to black'), L('von blau nach farblos', 'from blue to colourless')]);
      return { kind, level: 1, text: L('Ein heißer, schwarzer Kupferdraht wird in Ethanol getaucht. Wie ändert sich seine Farbe?', 'A hot black copper wire is dipped into ethanol. How does its colour change?'), ...s, tol: 0, show: C.ethanol, solution: L('Kupferoxid CuO (schwarz) wird zu Kupfer (rot) reduziert, Ethanol wird zu Ethanal oxidiert.', 'Copper oxide CuO (black) is reduced to copper (red); ethanol is oxidised to ethanal.') };
    }
    case 'secondStep': {
      const c = pick(r, [C.ethanal!, C.propanon!]);
      const right = c.cls === 'aldehyd' ? L('ja, zur Carbonsäure', 'yes, to the carboxylic acid') : L('nein', 'no');
      const s = shuffled(r, right, [c.cls === 'aldehyd' ? L('nein', 'no') : L('ja, zur Carbonsäure', 'yes, to the carboxylic acid'), L('ja, zum Alkohol', 'yes, to the alcohol')]);
      return { kind, level: 1, text: L(`Lässt sich ${c.name.de} weiter oxidieren?`, `Can ${c.name.en} be oxidised further?`), ...s, tol: 0, show: c, solution: c.cls === 'aldehyd' ? L('Ja: Das H-Atom der Aldehydgruppe wird durch OH ersetzt, es entsteht Ethansäure.', 'Yes: the H atom of the aldehyde group is replaced by OH; ethanoic acid is formed.') : L('Nein: Am C-Atom der Ketogruppe sitzt kein H-Atom mehr; man müsste eine C–C-Bindung brechen.', 'No: the C atom of the keto group has no H atom left; a C–C bond would have to be broken.') };
    }
    case 'acidName': {
      const a = pick(r, ['methanol', 'ethanol', 'propan1ol'] as const);
      const p = C[OXIDATION_CHAIN[a][2]!]!;
      const others = ['methansaeure', 'ethansaeure', 'propansaeure'].filter((x) => x !== p.id).map((x) => C[x]!.name);
      const s = shuffled(r, p.name, others);
      return { kind, level: 1, text: L(`Welche Carbonsäure entsteht, wenn ${C[a]!.name.de} vollständig oxidiert wird (ohne Verbrennung)?`, `Which carboxylic acid is formed when ${C[a]!.name.en} is fully oxidised (without combustion)?`), ...s, tol: 0, show: C[a], solution: L(`${p.name.de}${p.trivial ? ` (${p.trivial.de})` : ''}: Die Zahl der C-Atome bleibt gleich.`, `${p.name.en}${p.trivial ? ` (${p.trivial.en})` : ''}: the number of C atoms stays the same.`) };
    }
    case 'cuoMol': {
      const n = pick(r, [0.5, 1, 2]);
      return { kind, level: 2, text: L(`Wie viel Mol Kupfer entstehen, wenn ${String(n).replace('.', ',')} mol Ethanol mit Kupferoxid zu Ethanal oxidiert werden?`, `How many moles of copper are formed when ${n} mol of ethanol is oxidised to ethanal with copper oxide?`), answer: n, tol: 0.001, show: C.ethanol, solution: L(`${String(n).replace('.', ',')} mol: C₂H₅OH + CuO → CH₃CHO + Cu + H₂O, Verhältnis 1 : 1.`, `${n} mol: C₂H₅OH + CuO → CH₃CHO + Cu + H₂O, ratio 1 : 1.`) };
    }
  }
}

export function checkTask(t: OxTask, raw: string): boolean | null {
  const v = Number(raw.trim().replace('−', '-').replace(',', '.').replace(/^\+/, ''));
  if (raw.trim() === '' || !Number.isFinite(v)) return null;
  return Math.abs(v - t.answer) <= t.tol + 1e-9;
}

/** Aufgabe Nr. qn (1–999): Art reihum, Zahlen aus einem festen Zufallsstrom */
export function taskFor(qn: number): OxTask {
  const n = Math.max(1, Math.round(qn));
  let seed = (n * 7919 + 13) % 2147483647;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const kind = TASK_KINDS[(n - 1) % TASK_KINDS.length]!;
  const t = makeTask(kind, r);
  return { ...t, level: n > TASK_KINDS.length && t.level === 1 && kind === 'product' ? 1 : t.level };
}
