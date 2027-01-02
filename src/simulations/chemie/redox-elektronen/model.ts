/**
 * Rechenlogik „Redoxreaktion als Elektronenübergang“ (ohne Zeichnen).
 *
 * - Reaktionen Metall + Nichtmetall: Ionenladungen, Teilgleichungen,
 *   Elektronenausgleich über das kleinste gemeinsame Vielfache, Gesamtgleichung.
 * - Teilchenszene: Atome, wandernde Elektronen, Ionengitter (Einheit 100 pm).
 * - Metall in Salzlösung: Fortschritt, Belag, Teilchenausschnitt der Oberfläche.
 * - Übungsaufgaben.
 *
 * Gleichungen werden als ASCII-Text für das Formel-Werkzeug des Kerns
 * (`parseEquation`) erzeugt; angezeigt werden sie mit `equationText`.
 */
import { particleRadius } from '../../../sim-core/chem';

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/* ------------------------------------------------------------------ */
/* Hilfen                                                              */
/* ------------------------------------------------------------------ */

export function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) [a, b] = [b, a % b];
  return a;
}

export function lcm(a: number, b: number): number {
  return (Math.abs(a * b) / gcd(a, b)) | 0;
}

export const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/** Weiches Ein- und Ausblenden 0 → 1 */
export const ease = (u: number): number => {
  const x = clamp(u, 0, 1);
  return x * x * (3 - 2 * x);
};

/** Reproduzierbarer Zufall (Mulberry32) */
export function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Koeffizient vor einem Teilchen: 1 wird weggelassen */
export const coef = (n: number, s: string): string => (n === 1 ? s : `${n} ${s}`);

/** Ion als ASCII-Formel: Na+, Mg^2+, Cl-, O^2- */
export function ionFormula(sym: string, charge: number): string {
  const n = Math.abs(charge);
  const sign = charge > 0 ? '+' : '-';
  return n === 1 ? `${sym}${sign}` : `${sym}^${n}${sign}`;
}

/** Elektronen: „e-“ bzw. „2 e-“ */
export const electrons = (n: number): string => coef(n, 'e-');

/* ------------------------------------------------------------------ */
/* Reaktionen Metall + Nichtmetall                                     */
/* ------------------------------------------------------------------ */

export type MetalSym = 'Na' | 'Mg' | 'Al' | 'Fe' | 'Cu' | 'Zn';
export type NonmetalSym = 'Cl' | 'O' | 'S';

/** Versuchsaufbau auf der Stoffebene */
export type Setup = 'jar' | 'ribbon' | 'tube' | 'flame' | 'plate' | 'spoon';

/** Aussehen eines Stoffes (Farbe aus dem Theme) */
export type Look = 'silver' | 'grey' | 'copper' | 'yellowgreen' | 'yellow' | 'colourless' | 'white' | 'black' | 'brown' | 'paleyellow';

export interface Reaction {
  id: string;
  metal: MetalSym;
  /** Ladung des Metall-Ions */
  a: number;
  /** Außenelektronen, die als Schale gezeichnet werden (null: Nebengruppenmetall, nur die abgegebenen) */
  valence: number | null;
  nonmetal: NonmetalSym;
  /** Atome je Teilchen des Nichtmetalls (Cl₂, O₂: 2; S: 1) */
  k: number;
  /** Betrag der Ladung des Nichtmetall-Ions */
  b: number;
  /** Außenelektronen des Nichtmetallatoms */
  valenceX: number;
  /** Produkt als ASCII-Formel */
  product: string;
  name: Loc;
  metalName: Loc;
  nonmetalName: Loc;
  productName: Loc;
  setup: Setup;
  looks: { metal: Look; nonmetal: Look; product: Look };
  observation: Loc;
  /** Lehrerversuch im Abzug */
  hood: boolean;
}

export const REACTION_IDS = ['na-cl', 'na-o', 'mg-o', 'mg-cl', 'al-o', 'fe-s', 'fe-cl', 'cu-o', 'zn-s'] as const;
export type ReactionId = (typeof REACTION_IDS)[number];

const METAL_NAMES: Record<MetalSym, Loc> = {
  Na: L('Natrium', 'sodium'),
  Mg: L('Magnesium', 'magnesium'),
  Al: L('Aluminium', 'aluminium'),
  Fe: L('Eisen', 'iron'),
  Cu: L('Kupfer', 'copper'),
  Zn: L('Zink', 'zinc'),
};

const NONMETAL_NAMES: Record<NonmetalSym, Loc> = {
  Cl: L('Chlor', 'chlorine'),
  O: L('Sauerstoff', 'oxygen'),
  S: L('Schwefel', 'sulfur'),
};

/** Name des Nichtmetall-Ions */
export const ANION_NAMES: Record<NonmetalSym, Loc> = {
  Cl: L('Chlorid-Ion', 'chloride ion'),
  O: L('Oxid-Ion', 'oxide ion'),
  S: L('Sulfid-Ion', 'sulfide ion'),
};

const VALENCE_X: Record<NonmetalSym, number> = { Cl: 7, O: 6, S: 6 };
const ATOMS_PER_PARTICLE: Record<NonmetalSym, number> = { Cl: 2, O: 2, S: 1 };
const ANION_CHARGE: Record<NonmetalSym, number> = { Cl: 1, O: 2, S: 2 };
const NONMETAL_LOOK: Record<NonmetalSym, Look> = { Cl: 'yellowgreen', O: 'colourless', S: 'yellow' };

function reaction(
  id: ReactionId,
  metal: MetalSym,
  a: number,
  valence: number | null,
  nonmetal: NonmetalSym,
  product: string,
  productName: Loc,
  setup: Setup,
  looks: { metal: Look; product: Look },
  observation: Loc,
  hood: boolean,
): Reaction {
  const metalName = METAL_NAMES[metal];
  const nonmetalName = NONMETAL_NAMES[nonmetal];
  return {
    id,
    metal,
    a,
    valence,
    nonmetal,
    k: ATOMS_PER_PARTICLE[nonmetal],
    b: ANION_CHARGE[nonmetal],
    valenceX: VALENCE_X[nonmetal],
    product,
    name: L(`${metalName.de} und ${nonmetalName.de}`, `${metalName.en} and ${nonmetalName.en}`),
    metalName,
    nonmetalName,
    productName,
    setup,
    looks: { metal: looks.metal, nonmetal: NONMETAL_LOOK[nonmetal], product: looks.product },
    observation,
    hood,
  };
}

export const REACTIONS: Readonly<Record<ReactionId, Reaction>> = {
  'na-cl': reaction(
    'na-cl',
    'Na',
    1,
    1,
    'Cl',
    'NaCl',
    L('Natriumchlorid', 'sodium chloride'),
    'jar',
    { metal: 'silver', product: 'white' },
    L(
      'Geschmolzenes Natrium verbrennt im gelbgrünen Chlorgas mit gelber Flamme; weißer Rauch und weißer Feststoff (Kochsalz).',
      'Molten sodium burns in yellow-green chlorine with a yellow flame; white smoke and a white solid (table salt).',
    ),
    true,
  ),
  'na-o': reaction(
    'na-o',
    'Na',
    1,
    1,
    'O',
    'Na2O',
    L('Natriumoxid', 'sodium oxide'),
    'spoon',
    { metal: 'silver', product: 'white' },
    L('Natrium verbrennt an der Luft mit gelber Flamme zu einem weißen Feststoff.', 'Sodium burns in air with a yellow flame to a white solid.'),
    true,
  ),
  'mg-o': reaction(
    'mg-o',
    'Mg',
    2,
    2,
    'O',
    'MgO',
    L('Magnesiumoxid', 'magnesium oxide'),
    'ribbon',
    { metal: 'silver', product: 'white' },
    L('Magnesiumband verbrennt mit grell weißem Licht zu weißem Pulver.', 'Magnesium ribbon burns with a dazzling white light to a white powder.'),
    false,
  ),
  'mg-cl': reaction(
    'mg-cl',
    'Mg',
    2,
    2,
    'Cl',
    'MgCl2',
    L('Magnesiumchlorid', 'magnesium chloride'),
    'jar',
    { metal: 'silver', product: 'white' },
    L('Brennendes Magnesiumband brennt im Chlorgas weiter; es entsteht ein weißer Feststoff.', 'Burning magnesium ribbon keeps burning in chlorine; a white solid forms.'),
    true,
  ),
  'al-o': reaction(
    'al-o',
    'Al',
    3,
    3,
    'O',
    'Al2O3',
    L('Aluminiumoxid', 'aluminium oxide'),
    'flame',
    { metal: 'silver', product: 'white' },
    L('Aluminiumpulver, in die Flamme geblasen, verbrennt mit hellen Funken zu weißem Aluminiumoxid.', 'Aluminium powder blown into a flame burns with bright sparks to white aluminium oxide.'),
    false,
  ),
  'fe-s': reaction(
    'fe-s',
    'Fe',
    2,
    null,
    'S',
    'FeS',
    L('Eisensulfid', 'iron sulfide'),
    'tube',
    { metal: 'grey', product: 'black' },
    L(
      'Das graugelbe Gemisch aus Eisen und Schwefel glüht nach kurzem Erhitzen von selbst weiter; es entsteht schwarzes, nicht magnetisches Eisensulfid.',
      'The grey-yellow mixture of iron and sulfur keeps glowing by itself after brief heating; black, non-magnetic iron sulfide forms.',
    ),
    true,
  ),
  'fe-cl': reaction(
    'fe-cl',
    'Fe',
    3,
    null,
    'Cl',
    'FeCl3',
    L('Eisenchlorid', 'iron chloride'),
    'jar',
    { metal: 'grey', product: 'brown' },
    L('Erhitzte Eisenwolle glüht im Chlorgas auf; brauner Rauch und brauner Feststoff.', 'Heated iron wool glows in chlorine; brown smoke and a brown solid.'),
    true,
  ),
  'cu-o': reaction(
    'cu-o',
    'Cu',
    2,
    null,
    'O',
    'CuO',
    L('Kupferoxid', 'copper oxide'),
    'flame',
    { metal: 'copper', product: 'black' },
    L('Ein Kupferblech in der Brennerflamme läuft an und wird schwarz (Kupferoxid).', 'A copper sheet in the burner flame tarnishes and turns black (copper oxide).'),
    false,
  ),
  'zn-s': reaction(
    'zn-s',
    'Zn',
    2,
    null,
    'S',
    'ZnS',
    L('Zinksulfid', 'zinc sulfide'),
    'plate',
    { metal: 'grey', product: 'paleyellow' },
    L(
      'Das Gemisch aus Zinkpulver und Schwefel reagiert nach dem Zünden heftig; es bleibt blassgelbes Zinksulfid.',
      'The mixture of zinc powder and sulfur reacts violently after ignition; pale yellow zinc sulfide remains.',
    ),
    true,
  ),
};

/** Formel des Nichtmetalls als Edukt: Cl2, O2, S */
export const nonmetalFormula = (r: Reaction): string => (r.k === 1 ? r.nonmetal : `${r.nonmetal}${r.k}`);

/** Ladungen und Faktoren der Redoxreaktion */
export interface Factors {
  /** Faktor der Oxidation = Zahl der Metallatome */
  fo: number;
  /** Faktor der Reduktion = Zahl der Nichtmetall-Teilchen */
  fr: number;
  /** übertragene Elektronen (kgV) */
  n: number;
  /** Indizes im Produkt M_p X_q */
  p: number;
  q: number;
  /** Formeleinheiten des Produkts */
  units: number;
}

export function factors(r: Reaction): Factors {
  const ox = r.a;
  const red = r.k * r.b;
  const n = lcm(ox, red);
  const g = gcd(r.a, r.b);
  const p = r.b / g;
  const q = r.a / g;
  const fo = n / ox;
  return { fo, fr: n / red, n, p, q, units: fo / p };
}

/** Oxidation je Metallatom: Na -> Na+ + e- */
export function halfOx(r: Reaction, f = 1): string {
  return `${coef(f, r.metal)} -> ${coef(f, ionFormula(r.metal, r.a))} + ${electrons(f * r.a)}`;
}

/** Reduktion je Nichtmetall-Teilchen: Cl2 + 2 e- -> 2 Cl- */
export function halfRed(r: Reaction, f = 1): string {
  return `${coef(f, nonmetalFormula(r))} + ${electrons(f * r.k * r.b)} -> ${coef(f * r.k, ionFormula(r.nonmetal, -r.b))}`;
}

/** Gesamtgleichung: 4 Al + 3 O2 -> 2 Al2O3 */
export function totalEq(r: Reaction): string {
  const f = factors(r);
  return `${coef(f.fo, r.metal)} + ${coef(f.fr, nonmetalFormula(r))} -> ${coef(f.units, r.product)}`;
}

/** Ionenschreibweise: 2 Na + Cl2 -> 2 Na+ + 2 Cl- */
export function ionEq(r: Reaction): string {
  const f = factors(r);
  return `${coef(f.fo, r.metal)} + ${coef(f.fr, nonmetalFormula(r))} -> ${coef(f.fo, ionFormula(r.metal, r.a))} + ${coef(f.fr * r.k, ionFormula(r.nonmetal, -r.b))}`;
}

/** Bilanz bei frei gewählten Faktoren */
export interface ElectronBalance {
  given: number;
  taken: number;
  /** abgegeben − aufgenommen (> 0: Elektronen blieben übrig, < 0: fehlen) */
  diff: number;
  balanced: boolean;
  /** ausgeglichen mit den kleinsten Faktoren */
  smallest: boolean;
  /** Zahl der Metall- und Nichtmetallatome */
  metalAtoms: number;
  nonmetalAtoms: number;
}

export function electronBalance(r: Reaction, fo: number, fr: number): ElectronBalance {
  const given = fo * r.a;
  const taken = fr * r.k * r.b;
  const f = factors(r);
  return {
    given,
    taken,
    diff: given - taken,
    balanced: given === taken,
    smallest: fo === f.fo && fr === f.fr,
    metalAtoms: fo,
    nonmetalAtoms: fr * r.k,
  };
}

/** Gesamtgleichung bei frei gewählten (ausgeglichenen) Faktoren, z. B. 4 Na + 2 Cl2 -> 4 NaCl */
export function totalEqWith(r: Reaction, fo: number, fr: number): string | null {
  if (!electronBalance(r, fo, fr).balanced) return null;
  const f = factors(r);
  const units = fo / f.p;
  if (!Number.isInteger(units)) return null;
  return `${coef(fo, r.metal)} + ${coef(fr, nonmetalFormula(r))} -> ${coef(units, r.product)}`;
}

/** Vergleichspaare: dasselbe Metall mit zwei Partnern */
export const PAIR_IDS = ['mg', 'na', 'fe'] as const;
export type PairId = (typeof PAIR_IDS)[number];
export const PAIRS: Readonly<Record<PairId, readonly [ReactionId, ReactionId]>> = {
  mg: ['mg-o', 'mg-cl'],
  na: ['na-o', 'na-cl'],
  fe: ['fe-s', 'fe-cl'],
};

/** Alter Redoxbegriff: Oxidation = Reaktion mit Sauerstoff */
export const oldOxidation = (r: Reaction): boolean => r.nonmetal === 'O';

/* ------------------------------------------------------------------ */
/* Teilchenszene                                                       */
/* ------------------------------------------------------------------ */

/** Breite und Höhe der Szene in Einheiten von 100 pm */
export const SCENE = { w: 26, h: 15 } as const;
/**
 * Abstandsfaktor: Teilchen werden so weit auseinander gelegt, dass die gezeichneten
 * Außenschalen (etwa 1,3-facher Radius) Platz haben.
 */
export const SHELL_GAP = 1.32;
/** Darstellungsmaßstab der Radien (Einheiten je 100 pm) */
export const R_SCALE = 1;
/** Zusatzabstand im Ionengitter */
export const LATTICE_AIR = 1.22;

/** Radius in Szenen-Einheiten (Kovalenz- bzw. Ionenradius aus dem Kern) */
export function radiusOf(sym: string, charge = 0): number {
  const pm = particleRadius(sym, charge) ?? particleRadius(sym) ?? 100;
  return (pm / 100) * R_SCALE;
}

export interface Pt {
  x: number;
  y: number;
}

export interface SceneElectron {
  /** Index des Metallatoms */
  from: number;
  /** Index des Nichtmetallatoms */
  to: number;
  /** Startverzögerung im Abschnitt 0 → 1 */
  delay: number;
  /** Winkel am Metallatom und am Nichtmetallatom */
  angFrom: number;
  angTo: number;
}

export interface Scene {
  r: Reaction;
  metals: Pt[];
  nonmetals: Pt[];
  /** Molekül-Nummer je Nichtmetallatom und Richtung, in die es beim Trennen ausweicht */
  molOf: number[];
  splitDir: Pt[];
  latticeMetals: Pt[];
  latticeNonmetals: Pt[];
  /** x-Lage auf der Bahn beim Ordnen */
  laneXMetals: number[];
  laneXNonmetals: number[];
  /** Gittermitte und Bahnen beim Ordnen */
  center: Pt;
  lanes: Lanes;
  electrons: SceneElectron[];
}

/** Dauer einer Elektronenbahn im Abschnitt 0 → 1 */
export const FLIGHT = 0.6;

/** Zellen eines kleinen Ionengitters (Zeilen × Spalten) für n Ionen */
export function latticeGrid(n: number): { rows: number; cols: number } {
  if (n <= 4) return { rows: 1, cols: n };
  return { rows: 2, cols: Math.ceil(n / 2) };
}

/**
 * Ionengitter: die seltenere Ionensorte gleichmäßig auf eine Schachbrett-Farbe verteilen,
 * damit sich gleich geladene Ionen möglichst nicht berühren.
 */
export function latticeLayout(nCat: number, nAn: number, rc: number, ra: number, center: Pt): { cations: Pt[]; anions: Pt[]; d: number } {
  const n = nCat + nAn;
  const { rows, cols } = latticeGrid(n);
  // gleich geladene Nachbarn (die häufigere Sorte) dürfen sich nicht überlappen
  const rMajor = nCat > nAn ? rc : ra;
  // etwas Luft über SHELL_GAP hinaus, damit Schalen-Elektronen und Ladungen der Nachbarn frei bleiben
  const d = Math.max((rc + ra) * SHELL_GAP, nCat !== nAn ? 2 * rMajor * SHELL_GAP : 0) * LATTICE_AIR;
  const cells: (Pt & { par: number })[] = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      if (cells.length >= n) break;
      cells.push({ x: center.x + (i - (cols - 1) / 2) * d, y: center.y + (j - (rows - 1) / 2) * d, par: (i + j) % 2 });
    }
  const minorIsCat = nCat <= nAn;
  const m = minorIsCat ? nCat : nAn;
  const par0 = cells.filter((c) => c.par === 0);
  const par1 = cells.filter((c) => c.par === 1);
  // Schachbrett-Farbe mit genug Plätzen, deren Zahl am nächsten an m liegt
  const opts = [par0, par1].filter((c) => c.length >= m).sort((u, v) => u.length - v.length);
  const pool = opts[0] ?? cells;
  const chosen = new Set<number>();
  for (let j = 0; j < m; j++) chosen.add(Math.min(pool.length - 1, Math.round(((j + 0.5) * pool.length) / m - 0.5)));
  const minor: Pt[] = [];
  const major: Pt[] = [];
  const minorCells = new Set([...chosen].map((k) => pool[k]!));
  for (const c of cells) (minorCells.has(c) ? minor : major).push({ x: c.x, y: c.y });
  return minorIsCat ? { cations: minor, anions: major, d } : { cations: major, anions: minor, d };
}

/** Teilchen dicht gepackt in einem Bereich anordnen (Reihen), Mittelpunkt center */
function packed(count: number, r: number, center: Pt, maxCols: number): Pt[] {
  const cols = Math.min(maxCols, count);
  const rows = Math.ceil(count / cols);
  const d = 2 * r * SHELL_GAP;
  const out: Pt[] = [];
  for (let j = 0; j < rows; j++) {
    const inRow = Math.min(cols, count - j * cols);
    const shift = j % 2 ? r * 0.5 : 0;
    for (let i = 0; i < inRow; i++) out.push({ x: center.x + (i - (inRow - 1) / 2) * d + shift, y: center.y + (j - (rows - 1) / 2) * d });
  }
  return out;
}

export function buildScene(r: Reaction): Scene {
  const f = factors(r);
  const rm = radiusOf(r.metal);
  const rx = radiusOf(r.nonmetal);
  // Metall links (dicht gepackt wie im Metallgitter)
  const metals = packed(f.fo, rm, { x: SCENE.w * 0.25, y: SCENE.h * 0.5 }, f.fo > 2 ? 2 : 1);
  // Nichtmetall rechts: Moleküle X₂ (Atome überlappen wie bei einer Bindung) oder einzelne Atome
  const nonmetals: Pt[] = [];
  const molOf: number[] = [];
  const splitDir: Pt[] = [];
  const bond = rx * 2;
  const mols = f.fr;
  const rowsM = mols > 2 ? Math.ceil(mols / 2) : mols;
  const colsM = mols > 2 ? 2 : 1;
  // Abstände nach dem größeren Anion, denn die Atome wachsen beim Elektroneneinbau
  const ra = radiusOf(r.nonmetal, -r.b);
  const stepY = ra * 2 * SHELL_GAP + 0.4;
  const pushEnd = splitPush(ra, ra, rx);
  const stepX = r.k === 2 ? bond + 2 * pushEnd + ra * 2 * SHELL_GAP + 0.4 : ra * 2 * SHELL_GAP + 0.4;
  for (let m = 0; m < mols; m++) {
    const col = m % colsM;
    const row = Math.floor(m / colsM);
    const cx = SCENE.w * 0.73 + (col - (colsM - 1) / 2) * stepX;
    const cy = SCENE.h * 0.5 + (row - (rowsM - 1) / 2) * stepY;
    if (r.k === 2) {
      nonmetals.push({ x: cx - bond / 2, y: cy }, { x: cx + bond / 2, y: cy });
      molOf.push(m, m);
      splitDir.push({ x: -1, y: 0 }, { x: 1, y: 0 });
    } else {
      nonmetals.push({ x: cx, y: cy });
      molOf.push(m);
      splitDir.push({ x: 0, y: 0 });
    }
  }
  // Ionengitter in der Mitte
  const center = { x: SCENE.w / 2, y: SCENE.h / 2 };
  const lat = latticeLayout(f.fo, f.fr * r.k, radiusOf(r.metal, r.a), radiusOf(r.nonmetal, -r.b), center);
  const lanes = laneSetup(radiusOf(r.metal, r.a), radiusOf(r.nonmetal, -r.b), lat.d);
  // Plätze so verteilen, dass sich die Wege beim Ordnen nicht kreuzen: nach Bahn (y), dann nach x
  const byLane = (sign: number) => (u: Pt, v: Pt) => laneY(u, center, lanes, sign) - laneY(v, center, lanes, sign) || u.x - v.x;
  const byStart = (u: Pt, v: Pt) => u.y - v.y || u.x - v.x;
  const latticeMetals = assignSpots(metals, lat.cations, byStart, byLane(-1), (q) => laneY(q, center, lanes, -1));
  const startX = nonmetals.map((q, i) => ({ x: q.x + splitDir[i]!.x * pushEnd, y: q.y }));
  const latticeNonmetals = assignSpots(startX, lat.anions, byStart, byLane(1), (q) => laneY(q, center, lanes, 1));
  const laneXMetals = laneStarts(metals, latticeMetals, center, lanes, -1, radiusOf(r.metal, r.a));
  const laneXNonmetals = laneStarts(startX, latticeNonmetals, center, lanes, 1, ra);
  // Elektronen: Elektron i vom Metallatom ⌊i/a⌋ zum Nichtmetallatom ⌊i/b⌋
  const electronsList: SceneElectron[] = [];
  for (let i = 0; i < f.n; i++) {
    const from = Math.floor(i / r.a);
    const to = Math.floor(i / r.b);
    const kFrom = i % r.a;
    const kTo = i % r.b;
    const base = Math.atan2(nonmetals[to]!.y - metals[from]!.y, nonmetals[to]!.x - metals[from]!.x);
    electronsList.push({
      from,
      to,
      delay: f.n > 1 ? (i / (f.n - 1)) * (1 - FLIGHT) : 0,
      angFrom: base + (kFrom - (r.a - 1) / 2) * 0.55,
      angTo: base + Math.PI + (kTo - (r.b - 1) / 2) * 0.55,
    });
  }
  return { r, metals, nonmetals, molOf, splitDir, latticeMetals, latticeNonmetals, laneXMetals, laneXNonmetals, center, lanes, electrons: electronsList };
}

/**
 * Bahnen beim Ordnen zum Gitter: Das Gitter wird zuerst um den Faktor k gestreckt; Kationen laufen
 * eine halbe Bahnbreite über, Anionen unter ihrer Gitterreihe. So kreuzen sich die Wege nicht.
 */
export interface Lanes {
  k: number;
  delta: number;
}

export function laneSetup(rc: number, ra: number, d: number): Lanes {
  // Abstände mit Platz für die gezeichneten Schalen (SHELL_GAP)
  const delta = ((rc + ra) / 2) * SHELL_GAP * 1.05;
  const k = Math.max(1.25, (2 * delta + (rc + ra) * SHELL_GAP * 1.05) / d, (2 * Math.max(rc, ra) * SHELL_GAP * 1.05) / d);
  return { k, delta };
}

/** Bahnhöhe eines Gitterplatzes (sign −1: Kationen, +1: Anionen) */
export function laneY(q: Pt, center: Pt, lanes: Lanes, sign: number): number {
  return center.y + (q.y - center.y) * lanes.k + sign * lanes.delta;
}

/**
 * x-Lage auf der eigenen Bahn: Teilchen derselben Bahn rücken in Zielreihenfolge auseinander,
 * damit sie beim Einschwenken auf die Bahn nicht zusammenstoßen.
 */
function laneStarts(starts: Pt[], spots: Pt[], center: Pt, lanes: Lanes, sign: number, rad: number): number[] {
  const out = starts.map((q) => q.x);
  const groups = new Map<number, number[]>();
  spots.forEach((q, i) => {
    const key = Math.round(laneY(q, center, lanes, sign) * 100);
    groups.set(key, [...(groups.get(key) ?? []), i]);
  });
  for (const idx of groups.values()) {
    if (idx.length < 2) continue;
    idx.sort((i, j) => spots[i]!.x - spots[j]!.x);
    const mean = idx.reduce((u, i) => u + starts[i]!.x, 0) / idx.length;
    const gap = 2 * rad * SHELL_GAP * 1.12;
    idx.forEach((i, n) => (out[i] = mean + (n - (idx.length - 1) / 2) * gap));
  }
  return out;
}

/** Teilchen (nach start sortiert) den Plätzen (nach spot sortiert) zuordnen; Rückgabe in Teilchen-Reihenfolge */
function assignSpots(starts: Pt[], spots: Pt[], byStart: (u: Pt, v: Pt) => number, bySpot: (u: Pt, v: Pt) => number, laneKey: (q: Pt) => number): Pt[] {
  const order = starts.map((_, i) => i).sort((i, j) => byStart(starts[i]!, starts[j]!));
  const sorted = [...spots].sort(bySpot);
  const out: Pt[] = new Array(starts.length);
  // je Bahn: Teilchen und Plätze von links nach rechts, damit sich auf der Bahn niemand überholt
  let n = 0;
  while (n < sorted.length) {
    let e = n;
    while (e < sorted.length && Math.abs(laneKey(sorted[e]!) - laneKey(sorted[n]!)) < 1e-6) e++;
    const who = order.slice(n, e).sort((i, j) => starts[i]!.x - starts[j]!.x);
    who.forEach((i, m) => (out[i] = sorted[n + m]!));
    n = e;
  }
  return out;
}

/**
 * Position auf dem Weg zum Gitter (lat ∈ [0, 1]) in drei Abschnitten:
 * senkrecht auf die eigene Bahn, waagrecht unter/über den Zielplatz des gestreckten Gitters,
 * dann zusammenziehen auf den Gitterplatz.
 */
export function latticePath(start: Pt, laneX: number, spot: Pt, center: Pt, lanes: Lanes, sign: number, lat: number): Pt {
  const ly = laneY(spot, center, lanes, sign);
  const ex = center.x + (spot.x - center.x) * lanes.k;
  if (lat <= 0) return { ...start };
  if (lat < 0.3) {
    const u = ease(lat / 0.3);
    return { x: lerp(start.x, laneX, u), y: lerp(start.y, ly, u) };
  }
  if (lat < 0.65) return { x: lerp(laneX, ex, ease((lat - 0.3) / 0.35)), y: ly };
  const u = ease((lat - 0.65) / 0.35);
  return { x: lerp(ex, spot.x, u), y: lerp(ly, spot.y, u) };
}

/** Weg, um den jedes Atom eines Moleküls ausweicht, damit zwei Teilchen mit Radien r1, r2 samt Schalen Platz haben (Bindungslänge 2·rx) */
export function splitPush(r1: number, r2: number, rx: number): number {
  return Math.max(0, (r1 + r2) * SHELL_GAP * 1.02 - 2 * rx) / 2;
}

/** Fortschritt eines Elektrons (0: am Metall, 1: am Nichtmetall) bei Szenenfortschritt s ∈ [0, 2] */
export function electronProgress(e: SceneElectron, s: number): number {
  return ease((s - e.delay) / FLIGHT);
}

export interface SceneParticle {
  sym: string;
  x: number;
  y: number;
  /** Ladung, die das Teilchen gerade erreicht hat (ganzzahlig) */
  charge: number;
  /** Anteil der Umwandlung Atom → Ion (0 … 1, für weiche Radien) */
  conv: number;
  r: number;
  /** verbleibende Außenelektronen (Metall) bzw. vorhandene (Nichtmetall), null: nicht gezeichnet */
  shell: number | null;
  kind: 'metal' | 'nonmetal';
}

export interface SceneElectronState extends Pt {
  /** 0: noch am Metall, 1: angekommen */
  t: number;
  moving: boolean;
}

export interface SceneState {
  particles: SceneParticle[];
  electrons: SceneElectronState[];
  /** übertragene Elektronen (ganz angekommen) */
  transferred: number;
  total: number;
  /** Anteil Gitter (0: Ausgangslage, 1: Ionengitter) */
  lattice: number;
}

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Zustand der Szene bei Fortschritt s ∈ [0, 2] */
export function sceneAt(sc: Scene, s: number): SceneState {
  const r = sc.r;
  s = clamp(s, 0, 2);
  const lat = ease(s - 1);
  const prog = sc.electrons.map((e) => electronProgress(e, s));
  const leftOf = sc.metals.map(() => 0);
  const arrivedAt = sc.nonmetals.map(() => 0);
  sc.electrons.forEach((e, i) => {
    if (prog[i]! > 0.02) leftOf[e.from]! += 1;
    if (prog[i]! >= 0.98) arrivedAt[e.to]! += 1;
  });
  const convM = sc.metals.map((_, m) => {
    const own = sc.electrons.map((e, i) => (e.from === m ? prog[i]! : -1)).filter((v) => v >= 0);
    return own.length ? Math.min(1, own.reduce((u, v) => u + Math.min(1, v * 3), 0) / own.length) : 0;
  });
  const convX = sc.nonmetals.map((_, k) => {
    const own = sc.electrons.map((e, i) => (e.to === k ? prog[i]! : -1)).filter((v) => v >= 0);
    return own.length ? own.reduce((u, v) => u + ease((v - 0.6) / 0.4), 0) / own.length : 0;
  });
  const particles: SceneParticle[] = [];
  sc.metals.forEach((p, m) => {
    const q = sc.latticeMetals[m]!;
    const c = convM[m]!;
    const pos = latticePath(p, sc.laneXMetals[m]!, q, sc.center, sc.lanes, -1, lat);
    particles.push({
      sym: r.metal,
      x: pos.x,
      y: pos.y,
      charge: leftOf[m]!,
      conv: c,
      r: lerp(radiusOf(r.metal), radiusOf(r.metal, r.a), c),
      shell: r.valence === null ? null : r.valence - leftOf[m]!,
      kind: 'metal',
    });
  });
  const radX = sc.nonmetals.map((_, k) => lerp(radiusOf(r.nonmetal), radiusOf(r.nonmetal, -r.b), convX[k]!));
  sc.nonmetals.forEach((p, k) => {
    const q = sc.latticeNonmetals[k]!;
    const c = convX[k]!;
    const rr = radX[k]!;
    // Moleküle trennen sich, sobald Elektronen ankommen, damit die größeren Ionen (mit Schale) nicht überlappen
    const d = sc.splitDir[k]!;
    const mate = r.k === 2 ? (k % 2 === 0 ? k + 1 : k - 1) : k;
    const push = r.k === 2 ? Math.min(1, Math.max(c, convX[mate]!) * 3) * splitPush(rr, radX[mate]!, radiusOf(r.nonmetal)) : 0;
    const pos = latticePath({ x: p.x + d.x * push, y: p.y + d.y * push }, sc.laneXNonmetals[k]!, q, sc.center, sc.lanes, 1, lat);
    particles.push({
      sym: r.nonmetal,
      x: pos.x,
      y: pos.y,
      charge: -arrivedAt[k]!,
      conv: c,
      r: rr,
      shell: r.valenceX + arrivedAt[k]!,
      kind: 'nonmetal',
    });
  });
  const nM = sc.metals.length;
  const electronsOut: SceneElectronState[] = sc.electrons.map((e, i) => {
    const t = prog[i]!;
    const a = particles[e.from]!;
    const b = particles[nM + e.to]!;
    const start = { x: a.x + Math.cos(e.angFrom) * radiusOf(r.metal) * 1.15, y: a.y + Math.sin(e.angFrom) * radiusOf(r.metal) * 1.15 };
    const end = { x: b.x + Math.cos(e.angTo) * b.r * 1.15, y: b.y + Math.sin(e.angTo) * b.r * 1.15 };
    // Bogen nach oben, damit sich die Bahnen nicht mit den Atomen decken
    const lift = Math.min(3, Math.hypot(end.x - start.x, end.y - start.y) * 0.25);
    const mx = (start.x + end.x) / 2;
    const my = Math.min(start.y, end.y) - lift - (i % 3) * 0.5;
    const u = t;
    const x = (1 - u) * (1 - u) * start.x + 2 * (1 - u) * u * mx + u * u * end.x;
    const y = (1 - u) * (1 - u) * start.y + 2 * (1 - u) * u * my + u * u * end.y;
    return { x, y, t, moving: t > 0.02 && t < 0.98 };
  });
  const transferred = prog.filter((v) => v >= 0.98).length;
  return { particles, electrons: electronsOut, transferred, total: sc.electrons.length, lattice: lat };
}

/** Kleinster Abstand zweier Ionen im fertigen Gitter, bezogen auf die Summe der Radien (≥ 1: keine Überlappung) */
export function latticeClearance(sc: Scene): number {
  const st = sceneAt(sc, 2);
  let best = Infinity;
  for (let i = 0; i < st.particles.length; i++)
    for (let j = i + 1; j < st.particles.length; j++) {
      const a = st.particles[i]!;
      const b = st.particles[j]!;
      best = Math.min(best, Math.hypot(a.x - b.x, a.y - b.y) / (a.r + b.r));
    }
  return best;
}

/** Umriss aller Lagen der Szene (Ausgangslage, Gitter, Elektronenbahnen) mit Platz für die Schalen */
export function sceneBounds(sc: Scene): { x0: number; y0: number; x1: number; y1: number } {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  const add = (x: number, y: number, r: number) => {
    x0 = Math.min(x0, x - r);
    x1 = Math.max(x1, x + r);
    y0 = Math.min(y0, y - r);
    y1 = Math.max(y1, y + r);
  };
  for (const s of [0, 0.5, 1, 1.15, 1.3, 1.45, 1.6, 1.8, 2]) {
    const st = sceneAt(sc, s);
    for (const q of st.particles) add(q.x, q.y, q.r * SHELL_GAP + 0.25);
    for (const e of st.electrons) add(e.x, e.y, 0.4);
  }
  return { x0, y0, x1, y1 };
}

/** Abschnitt der Szene als Text */
export function stageName(s: number): Loc {
  if (s < 0.02) return L('Ausgangsstoffe: Atome bzw. Moleküle', 'Reactants: atoms or molecules');
  if (s < 1) return L('Elektronenübergang: Oxidation und Reduktion zugleich', 'Electron transfer: oxidation and reduction at once');
  if (s < 1.98) return L('Ionen ordnen sich zum Gitter', 'Ions arrange into a lattice');
  return L('Produkt: Ionenverbindung (Salz)', 'Product: ionic compound (salt)');
}

/* ------------------------------------------------------------------ */
/* Metall in Salzlösung                                                */
/* ------------------------------------------------------------------ */

export const SALT_IDS = ['zn-cu', 'fe-cu', 'cu-zn'] as const;
export type SaltId = (typeof SALT_IDS)[number];

export interface SaltExperiment {
  id: SaltId;
  /** Metall des Blechs */
  metal: 'Zn' | 'Fe' | 'Cu';
  /** Metall der Ionen in Lösung */
  ion: 'Cu' | 'Zn';
  salt: string;
  name: Loc;
  saltName: Loc;
  reacts: boolean;
  /** Farbton der Lösung vorher und der Ionen, die entstehen */
  tintBefore: 'blue' | 'none';
  tintAfter: 'none' | 'paleGreen';
  /** Zeitkonstante in Minuten (anschaulich) */
  tau: number;
  observation: Loc;
}

export const SALTS: Readonly<Record<SaltId, SaltExperiment>> = {
  'zn-cu': {
    id: 'zn-cu',
    metal: 'Zn',
    ion: 'Cu',
    salt: 'CuSO4',
    name: L('Zink in Kupfersulfatlösung', 'Zinc in copper sulfate solution'),
    saltName: L('Kupfersulfatlösung', 'copper sulfate solution'),
    reacts: true,
    tintBefore: 'blue',
    tintAfter: 'none',
    tau: 12,
    observation: L(
      'Auf dem Zinkblech bildet sich ein rotbrauner Belag aus Kupfer, die blaue Lösung wird heller; sie erwärmt sich leicht.',
      'A red-brown coating of copper forms on the zinc sheet, the blue solution becomes paler; it warms up slightly.',
    ),
  },
  'fe-cu': {
    id: 'fe-cu',
    metal: 'Fe',
    ion: 'Cu',
    salt: 'CuSO4',
    name: L('Eisennagel in Kupfersulfatlösung', 'Iron nail in copper sulfate solution'),
    saltName: L('Kupfersulfatlösung', 'copper sulfate solution'),
    reacts: true,
    tintBefore: 'blue',
    tintAfter: 'paleGreen',
    tau: 20,
    observation: L(
      'Der Eisennagel überzieht sich mit Kupfer, die Lösung wird heller und grünlich (Eisen-Ionen).',
      'The iron nail is coated with copper, the solution becomes paler and greenish (iron ions).',
    ),
  },
  'cu-zn': {
    id: 'cu-zn',
    metal: 'Cu',
    ion: 'Zn',
    salt: 'ZnSO4',
    name: L('Kupfer in Zinksulfatlösung', 'Copper in zinc sulfate solution'),
    saltName: L('Zinksulfatlösung', 'zinc sulfate solution'),
    reacts: false,
    tintBefore: 'none',
    tintAfter: 'none',
    tau: Infinity,
    observation: L('Keine Veränderung: Das Kupferblech bleibt blank, die farblose Lösung bleibt farblos.', 'No change: the copper sheet stays shiny, the colourless solution stays colourless.'),
  },
};

/** Umsatz 0 … 1 nach t Minuten (anschaulich, nicht gemessen) */
export function saltExtent(x: SaltExperiment, minutes: number): number {
  if (!x.reacts) return 0;
  return 1 - Math.exp(-Math.max(0, minutes) / x.tau);
}

/** Gleichungen des Salzversuchs (nur, wenn eine Reaktion abläuft) */
export function saltEquations(x: SaltExperiment): { ox: string; red: string; ionic: string; total: string } | null {
  if (!x.reacts) return null;
  return {
    ox: halfOxMetal(x.metal, 2),
    red: `${ionFormula(x.ion, 2)} + 2 e- -> ${x.ion}`,
    ionic: `${x.metal} + ${ionFormula(x.ion, 2)} -> ${ionFormula(x.metal, 2)} + ${x.ion}`,
    total: `${x.metal} + ${x.salt} -> ${x.metal}SO4 + ${x.ion}`,
  };
}

const halfOxMetal = (m: string, a: number): string => `${m} -> ${ionFormula(m, a)} + ${electrons(a)}`;

/** Teilchenausschnitt der Metalloberfläche (Einheit 100 pm) */
export const ZOOM = { w: 20, h: 12 } as const;
export const ZOOM_COLS = 8;
/** Ereignisse (ein Metallatom geht, ein Kupfer-Ion setzt sich ab) im Ausschnitt */
export const ZOOM_EVENTS = 6;
/** Minuten je Ereignis im Ausschnitt */
export const ZOOM_MIN_PER_EVENT = 3;

const SURFACE_Y = 9.4;
const LEAVE_COL = [1, 6, 3, 4, 0, 7];
/** abgeschiedene Atome sitzen in den Mulden zwischen zwei Oberflächenatomen (Spalte c und c + 1), nie über einem Atom, das später noch in Lösung geht */
const DEPOSIT_COL = [1, 5, 2, 3, 4, 0];
const DEPOSIT_DY = 2.05;

export const surfaceX = (col: number): number => 1.6 + col * 2.4;

export interface ZoomParticle extends Pt {
  sym: string;
  charge: number;
  /** Rolle: Metall des Blechs, Ion in Lösung, abgeschiedenes Atom, Zuschauer-Ion */
  role: 'lattice' | 'leaving' | 'dissolved' | 'ion' | 'arriving' | 'deposit' | 'spectator';
}

export interface ZoomState {
  particles: ZoomParticle[];
  electrons: Pt[];
  /** abgeschlossene Ereignisse */
  done: number;
}

/** Höhe, bis zu der sich Teilchen an der Oberfläche senkrecht bewegen (über den abgeschiedenen Atomen) */
const GATE_Y = SURFACE_Y - 4.1;

/** Weg a → gate → b, gleichmäßig nach Weglänge (t ∈ [0, 1]) */
function viaGate(a: Pt, gate: Pt, b: Pt, t: number): Pt {
  const l1 = Math.hypot(gate.x - a.x, gate.y - a.y);
  const l2 = Math.hypot(b.x - gate.x, b.y - gate.y);
  const d = t * (l1 + l2);
  if (d <= l1) {
    const u = l1 > 0 ? d / l1 : 1;
    return { x: lerp(a.x, gate.x, u), y: lerp(a.y, gate.y, u) };
  }
  const u = l2 > 0 ? (d - l1) / l2 : 1;
  return { x: lerp(gate.x, b.x, u), y: lerp(gate.y, b.y, u) };
}

/** Plätze in der Lösung: 6 Spalten × 3 Reihen, versetzt; je Sorte eigene Plätze, damit sich nichts überdeckt */
export const SLOT_COLS = 6;
export function slotPos(k: number): Pt {
  const row = Math.floor(k / SLOT_COLS);
  const col = k % SLOT_COLS;
  return { x: 1.5 + col * 3.25 + (row % 2) * 1.1, y: 1.3 + row * 1.9 };
}
/** Plätze der Ionen aus der Salzlösung, der Sulfat-Ionen und der neu gelösten Metall-Ionen (so gewählt, dass sich die Wege kaum berühren; geprüft in den Tests) */
export const ION_SLOT = [7, 15, 17, 8, 9, 2];
export const SULFATE_SLOT = [4, 1, 0, 5, 11, 3];
export const DISSOLVED_SLOT = [6, 10, 13, 14, 12, 16];

/**
 * Teilchenausschnitt zur Zeit t (Minuten). Je Ereignis: ein Metallatom der Oberfläche gibt
 * zwei Elektronen ab und geht als Ion in Lösung; die Elektronen wandern durch das Metall
 * zu einem Kupfer-Ion, das sich als Atom an der Oberfläche absetzt.
 */
export function zoomAt(x: SaltExperiment, minutes: number): ZoomState {
  const ev = x.reacts ? Math.min(ZOOM_EVENTS, Math.max(0, minutes) / ZOOM_MIN_PER_EVENT) : 0;
  const done = Math.floor(ev);
  const phase = ev - done;
  const particles: ZoomParticle[] = [];
  const electronsOut: Pt[] = [];
  const wob = (j: number) => ({ x: Math.sin(minutes * 0.9 + j * 1.7) * 0.2, y: Math.cos(minutes * 0.7 + j * 2.3) * 0.15 });
  // untere Reihe des Metalls (bleibt)
  for (let c = 0; c < ZOOM_COLS - 1; c++) particles.push({ sym: x.metal, charge: 0, x: surfaceX(c) + 1.2, y: SURFACE_Y + 2.1, role: 'lattice' });
  // Oberfläche
  for (let c = 0; c < ZOOM_COLS; c++) {
    const j = LEAVE_COL.indexOf(c);
    const home = { x: surfaceX(c), y: SURFACE_Y };
    if (j < 0 || j >= ZOOM_EVENTS || j > done || (j === done && !x.reacts)) {
      particles.push({ sym: x.metal, charge: 0, ...home, role: 'lattice' });
      continue;
    }
    const target = slotPos(DISSOLVED_SLOT[j]!);
    const t = j < done ? 1 : ease(phase / 0.4);
    if (t <= 0.001) {
      particles.push({ sym: x.metal, charge: 0, ...home, role: 'lattice' });
      continue;
    }
    const w = wob(j + 20);
    // erst senkrecht aus der Oberfläche heraus, dann zum Platz in der Lösung
    const pos = viaGate(home, { x: home.x, y: GATE_Y }, { x: target.x + (j < done ? w.x : 0), y: target.y + (j < done ? w.y : 0) }, t);
    particles.push({ sym: x.metal, charge: t > 0.15 ? 2 : 0, ...pos, role: t >= 1 ? 'dissolved' : 'leaving' });
  }
  // Ionen in der Lösung (Kupfer-Ionen bzw. Zink-Ionen bei Kupferblech) und Zuschauer-Ionen
  for (let j = 0; j < ZOOM_EVENTS; j++) {
    const spot = slotPos(ION_SLOT[j]!);
    const w = wob(j);
    const dep = { x: surfaceX(DEPOSIT_COL[j]!) + 1.2, y: SURFACE_Y - DEPOSIT_DY };
    // das Ion startet erst, wenn das gelöste Metall-Ion die Oberfläche verlassen hat (Wege kreuzen sich nicht)
    if (!x.reacts || j > done || (j === done && phase < 0.4)) {
      particles.push({ sym: x.ion, charge: 2, x: spot.x + w.x, y: spot.y + w.y, role: 'ion' });
    } else {
      const t = j < done ? 1 : ease((phase - 0.4) / 0.45);
      // zuerst über die Mulde, dann senkrecht hinein
      const pos = viaGate({ x: spot.x + w.x, y: spot.y + w.y }, { x: dep.x, y: GATE_Y }, dep, t);
      particles.push({ sym: x.ion, charge: t >= 0.98 ? 0 : 2, ...pos, role: t >= 0.98 ? 'deposit' : 'arriving' });
    }
    const sp = slotPos(SULFATE_SLOT[j]!);
    const ws = wob(j + 40);
    particles.push({ sym: 'SO4', charge: -2, x: sp.x + ws.x, y: sp.y + ws.y, role: 'spectator' });
  }
  // zwei Elektronen wandern im laufenden Ereignis durch das Metall
  if (x.reacts && done < ZOOM_EVENTS && phase > 0.12 && phase < 0.82) {
    const from = surfaceX(LEAVE_COL[done]!);
    const to = surfaceX(DEPOSIT_COL[done]!) + 1.2;
    const u = ease((phase - 0.12) / 0.7);
    for (let k = 0; k < 2; k++) {
      const uk = clamp(u - k * 0.08, 0, 1);
      electronsOut.push({ x: lerp(from, to, uk), y: SURFACE_Y + 0.9 - k * 0.5 + Math.sin(uk * Math.PI) * -0.6 });
    }
  }
  return { particles, electrons: electronsOut, done };
}

/* ------------------------------------------------------------------ */
/* Aufgaben                                                            */
/* ------------------------------------------------------------------ */

export const TASK_KINDS = ['donor', 'ecount', 'charge', 'oxagent', 'define', 'predictcu', 'halfred', 'factor', 'total', 'coef', 'spectator', 'predictfe'] as const;
export type TaskKind = (typeof TASK_KINDS)[number];

export interface RedoxTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  solution: Loc;
  predict?: boolean;
  /** Gleichungen der Aufgabe (für den Bilanztest) */
  equations: string[];
  /** Bild nach dem Lösen */
  show?: { type: 'scene'; id: ReactionId } | { type: 'salt'; id: SaltId };
}

/** Auswahlantworten mischen; gibt die Nummer (1 …) der richtigen zurück */
function shuffle(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

/** Lesbare Gleichung für Aufgabentexte: ASCII → Unicode (ohne Kern-Aufruf, nur Ziffern und Ladungen) */
export function pretty(eq: string): string {
  const sub = '₀₁₂₃₄₅₆₇₈₉';
  const sup = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  return eq
    .replace(/->/g, '→')
    .replace(/\^(\d)([+-])/g, (_m, d: string, s: string) => `${sup[Number(d)]}${s === '+' ? '⁺' : '⁻'}`)
    .replace(/([A-Za-z)])([+-])(?=\s|$)/g, (_m, a: string, s: string) => `${a}${s === '+' ? '⁺' : '⁻'}`)
    .replace(/([A-Za-z])(\d+)/g, (_m, a: string, d: string) => a + [...d].map((c) => sub[Number(c)]).join(''));
}

const pick = <T>(r: () => number, list: readonly T[]): T => list[Math.floor(r() * list.length)]!;

export function makeTask(n: number): RedoxTask {
  const idx = Math.max(1, Math.round(n)) - 1;
  const kind = TASK_KINDS[idx % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 11);
  const level: 1 | 2 = TASK_KINDS.indexOf(kind) < 6 ? 1 : 2;
  const rx = REACTIONS[pick(r, REACTION_IDS)];
  const f = factors(rx);
  const ions = `${pretty(ionFormula(rx.metal, rx.a))} und ${pretty(ionFormula(rx.nonmetal, -rx.b))}`;
  const ionsEn = `${pretty(ionFormula(rx.metal, rx.a))} and ${pretty(ionFormula(rx.nonmetal, -rx.b))}`;
  const tot = pretty(totalEq(rx));
  switch (kind) {
    case 'donor': {
      const s = shuffle(r, L(`die ${rx.metalName.de}atome`, `the ${rx.metalName.en} atoms`), [
        L(`die ${rx.nonmetalName.de}atome`, `the ${rx.nonmetalName.en} atoms`),
        L('beide gleich viele', 'both equally'),
        L('keines – es werden Atome ausgetauscht', 'neither – atoms are exchanged'),
      ]);
      return {
        kind,
        level,
        text: L(
          `${rx.metalName.de} reagiert mit ${rx.nonmetalName.de}: ${tot}. Welche Teilchen geben Elektronen ab?`,
          `${rx.metalName.en} reacts with ${rx.nonmetalName.en}: ${tot}. Which particles give off electrons?`,
        ),
        ...s,
        solution: L(
          `Die Metallatome geben Elektronen ab (Oxidation) und werden zu ${pretty(ionFormula(rx.metal, rx.a))}. Die ${rx.nonmetalName.de}atome nehmen sie auf (Reduktion).`,
          `The metal atoms give off electrons (oxidation) and become ${pretty(ionFormula(rx.metal, rx.a))}. The ${rx.nonmetalName.en} atoms take them up (reduction).`,
        ),
        equations: [totalEq(rx)],
        show: { type: 'scene', id: rx.id as ReactionId },
      };
    }
    case 'ecount':
      return {
        kind,
        level,
        text: L(
          `Wie viele Elektronen gibt ein ${rx.metalName.de}atom ab, wenn ${rx.productName.de} (${pretty(rx.product)}) entsteht?`,
          `How many electrons does one ${rx.metalName.en} atom give off when ${rx.productName.en} (${pretty(rx.product)}) forms?`,
        ),
        answer: rx.a,
        solution: L(`${rx.a}: ${pretty(halfOx(rx))}. Im Produkt liegen die Ionen ${ions} vor.`, `${rx.a}: ${pretty(halfOx(rx))}. The product contains the ions ${ionsEn}.`),
        equations: [halfOx(rx), totalEq(rx)],
        show: { type: 'scene', id: rx.id as ReactionId },
      };
    case 'charge':
      return {
        kind,
        level,
        text: L(
          `Welche Ladung hat das ${ANION_NAMES[rx.nonmetal].de} in ${rx.productName.de} (${pretty(rx.product)})? Gib die Zahl mit Vorzeichen an, z. B. −1.`,
          `What charge does the ${ANION_NAMES[rx.nonmetal].en} have in ${rx.productName.en} (${pretty(rx.product)})? Give the number with its sign, e.g. −1.`,
        ),
        answer: -rx.b,
        solution: L(
          `${pretty(ionFormula(rx.nonmetal, -rx.b))}: Ein ${rx.nonmetalName.de}atom hat ${rx.valenceX} Außenelektronen und nimmt ${rx.b} auf, bis es acht hat (Edelgaskonfiguration).`,
          `${pretty(ionFormula(rx.nonmetal, -rx.b))}: a ${rx.nonmetalName.en} atom has ${rx.valenceX} outer electrons and takes up ${rx.b} until it has eight (noble gas configuration).`,
        ),
        equations: [halfRed(rx)],
      };
    case 'oxagent': {
      const s = shuffle(r, L(`${rx.nonmetalName.de} (${pretty(nonmetalFormula(rx))})`, `${rx.nonmetalName.en} (${pretty(nonmetalFormula(rx))})`), [
        L(`${rx.metalName.de} (${rx.metal})`, `${rx.metalName.en} (${rx.metal})`),
        L(`${rx.productName.de} (${pretty(rx.product)})`, `${rx.productName.en} (${pretty(rx.product)})`),
        L('die abgegebenen Elektronen', 'the released electrons'),
      ]);
      return {
        kind,
        level,
        text: L(`${tot}: Welcher Stoff ist das Oxidationsmittel?`, `${tot}: which substance is the oxidising agent?`),
        ...s,
        solution: L(
          `${rx.nonmetalName.de}: ${rx.nonmetal === 'Cl' ? 'Es' : 'Er'} nimmt Elektronen auf (Elektronenakzeptor) und oxidiert damit das ${rx.metalName.de}. Dabei wird ${rx.nonmetal === 'Cl' ? 'es' : 'er'} selbst reduziert. ${rx.metalName.de} ist das Reduktionsmittel.`,
          `${rx.nonmetalName.en}: it takes up electrons (electron acceptor) and so oxidises the ${rx.metalName.en}. In doing so it is itself reduced. ${rx.metalName.en} is the reducing agent.`,
        ),
        equations: [totalEq(rx)],
      };
    }
    case 'define': {
      const askOx = r() < 0.5;
      const s = shuffle(r, askOx ? L('Abgabe von Elektronen', 'giving off electrons') : L('Aufnahme von Elektronen', 'taking up electrons'), [
        askOx ? L('Aufnahme von Elektronen', 'taking up electrons') : L('Abgabe von Elektronen', 'giving off electrons'),
        L('nur die Reaktion mit Sauerstoff', 'only the reaction with oxygen'),
        L('Abgabe von Protonen', 'giving off protons'),
      ]);
      return {
        kind,
        level,
        text: askOx
          ? L('Was versteht man im erweiterten Redoxbegriff unter einer Oxidation?', 'In the extended redox concept, what is an oxidation?')
          : L('Was versteht man im erweiterten Redoxbegriff unter einer Reduktion?', 'In the extended redox concept, what is a reduction?'),
        ...s,
        solution: askOx
          ? L(
              'Oxidation ist Elektronenabgabe – mit oder ohne Sauerstoff. Beispiel: Na → Na⁺ + e⁻ bei Natrium und Chlor.',
              'Oxidation is the loss of electrons – with or without oxygen. Example: Na → Na⁺ + e⁻ with sodium and chlorine.',
            )
          : L('Reduktion ist Elektronenaufnahme. Beispiel: Cl₂ + 2 e⁻ → 2 Cl⁻.', 'Reduction is the gain of electrons. Example: Cl₂ + 2 e⁻ → 2 Cl⁻.'),
        equations: ['Na -> Na+ + e-', 'Cl2 + 2 e- -> 2 Cl-'],
      };
    }
    case 'predictcu': {
      const s = shuffle(r, L('keine Veränderung', 'no change'), [
        L('ein grauer Zinkbelag auf dem Kupfer', 'a grey zinc coating on the copper'),
        L('die Lösung wird blau', 'the solution turns blue'),
        L('Gasblasen am Kupfer', 'gas bubbles on the copper'),
      ]);
      return {
        kind,
        level,
        predict: true,
        text: L(
          'Vermute zuerst: Ein blankes Kupferblech wird in farblose Zinksulfatlösung gestellt. Was beobachtest du nach zehn Minuten?',
          'Predict first: a shiny copper sheet is placed in colourless zinc sulfate solution. What do you observe after ten minutes?',
        ),
        ...s,
        solution: L(
          'Keine Veränderung. Kupferatome geben ihre Elektronen nicht an Zink-Ionen ab – umgekehrt (Zink in Kupfersulfatlösung) läuft die Reaktion. Welches Metall welche Ionen reduziert, ordnet die Redoxreihe.',
          'No change. Copper atoms do not give their electrons to zinc ions – the other way round (zinc in copper sulfate solution) the reaction happens. The reactivity series orders which metal reduces which ions.',
        ),
        equations: ['Zn + Cu^2+ -> Zn^2+ + Cu'],
        show: { type: 'salt', id: 'cu-zn' },
      };
    }
    case 'halfred':
      return {
        kind,
        level,
        text: L(
          `Ergänze die Reduktion: ${pretty(nonmetalFormula(rx))} + ? e⁻ → ${pretty(coef(rx.k, ionFormula(rx.nonmetal, -rx.b)))}. Wie viele Elektronen?`,
          `Complete the reduction: ${pretty(nonmetalFormula(rx))} + ? e⁻ → ${pretty(coef(rx.k, ionFormula(rx.nonmetal, -rx.b)))}. How many electrons?`,
        ),
        answer: rx.k * rx.b,
        solution: L(
          `${rx.k * rx.b}: ${pretty(halfRed(rx))}. ${rx.k === 2 ? `Zwei Atome nehmen je ${rx.b} Elektron${rx.b > 1 ? 'en' : ''} auf.` : `Das Atom nimmt ${rx.b} Elektronen auf.`} Die Ladung links (0 und ${rx.k * rx.b} · (−1)) ist gleich der Ladung rechts.`,
          `${rx.k * rx.b}: ${pretty(halfRed(rx))}. ${rx.k === 2 ? `Two atoms take up ${rx.b} electron${rx.b > 1 ? 's' : ''} each.` : `The atom takes up ${rx.b} electrons.`} The charge on the left (0 and ${rx.k * rx.b} · (−1)) equals the charge on the right.`,
        ),
        equations: [halfRed(rx)],
      };
    case 'factor': {
      const rr = REACTIONS[pick(r, ['al-o', 'fe-cl', 'na-o', 'mg-o', 'cu-o', 'na-cl'] as const)];
      const ff = factors(rr);
      return {
        kind,
        level,
        text: L(
          `${rr.name.de}: Oxidation ${pretty(halfOx(rr))}, Reduktion ${pretty(halfRed(rr))}. Mit welcher Zahl musst du die Oxidation (mindestens) malnehmen, damit gleich viele Elektronen abgegeben wie aufgenommen werden?`,
          `${rr.name.en}: oxidation ${pretty(halfOx(rr))}, reduction ${pretty(halfRed(rr))}. By which (smallest) number must you multiply the oxidation so that as many electrons are given off as taken up?`,
        ),
        answer: ff.fo,
        solution: L(
          `${ff.fo}: Das kleinste gemeinsame Vielfache von ${rr.a} und ${rr.k * rr.b} ist ${ff.n}. Oxidation · ${ff.fo}, Reduktion · ${ff.fr}: ${pretty(totalEq(rr))}.`,
          `${ff.fo}: the least common multiple of ${rr.a} and ${rr.k * rr.b} is ${ff.n}. Oxidation · ${ff.fo}, reduction · ${ff.fr}: ${pretty(totalEq(rr))}.`,
        ),
        equations: [halfOx(rr), halfRed(rr), halfOx(rr, ff.fo), halfRed(rr, ff.fr), totalEq(rr)],
        show: { type: 'scene', id: rr.id as ReactionId },
      };
    }
    case 'total':
      return {
        kind,
        level,
        text: L(`Wie viele Elektronen werden bei ${tot} insgesamt übertragen?`, `How many electrons are transferred in total in ${tot}?`),
        answer: f.n,
        solution: L(
          `${f.n}: ${f.fo} ${rx.metalName.de}atom${f.fo > 1 ? 'e geben je' : ' gibt'} ${rx.a} ab (${f.fo} · ${rx.a} = ${f.n}), ${f.fr * rx.k} ${rx.nonmetalName.de}atom${f.fr * rx.k > 1 ? 'e nehmen je' : ' nimmt'} ${rx.b} auf (${f.fr * rx.k} · ${rx.b} = ${f.n}).`,
          `${f.n}: ${f.fo} ${rx.metalName.en} atom${f.fo > 1 ? `s give off ${rx.a} each` : ` gives off ${rx.a}`} (${f.fo} · ${rx.a} = ${f.n}), ${f.fr * rx.k} ${rx.nonmetalName.en} atom${f.fr * rx.k > 1 ? `s take up ${rx.b} each` : ` takes up ${rx.b}`} (${f.fr * rx.k} · ${rx.b} = ${f.n}).`,
        ),
        equations: [totalEq(rx), halfOx(rx, f.fo), halfRed(rx, f.fr)],
        show: { type: 'scene', id: rx.id as ReactionId },
      };
    case 'coef': {
      const rr = REACTIONS[pick(r, ['al-o', 'fe-cl', 'na-o', 'na-cl', 'mg-o', 'cu-o'] as const)];
      const ff = factors(rr);
      return {
        kind,
        level,
        text: L(
          `Gleiche aus: ${ff.fo} ${rr.metal} + ${ff.fr} ${pretty(nonmetalFormula(rr))} → ? ${pretty(rr.product)}. Welche Zahl steht vor ${pretty(rr.product)}?`,
          `Balance: ${ff.fo} ${rr.metal} + ${ff.fr} ${pretty(nonmetalFormula(rr))} → ? ${pretty(rr.product)}. Which number goes in front of ${pretty(rr.product)}?`,
        ),
        answer: ff.units,
        solution: L(
          `${ff.units}: ${pretty(totalEq(rr))}. Links stehen ${ff.fo} ${rr.metal}-Atome; jede Formeleinheit ${pretty(rr.product)} enthält ${ff.p}.`,
          `${ff.units}: ${pretty(totalEq(rr))}. On the left there are ${ff.fo} ${rr.metal} atoms; each formula unit ${pretty(rr.product)} contains ${ff.p}.`,
        ),
        equations: [totalEq(rr)],
      };
    }
    case 'spectator': {
      const s = shuffle(r, L('Sulfat-Ionen (SO₄²⁻)', 'sulfate ions (SO₄²⁻)'), [L('Kupfer-Ionen (Cu²⁺)', 'copper ions (Cu²⁺)'), L('Zinkatome (Zn)', 'zinc atoms (Zn)'), L('Elektronen', 'electrons')]);
      return {
        kind,
        level,
        text: L(
          'Zink reagiert mit Kupfersulfatlösung: Zn + CuSO₄ → ZnSO₄ + Cu. Welche Teilchen nehmen nicht an der Reaktion teil (Zuschauer-Ionen)?',
          'Zinc reacts with copper sulfate solution: Zn + CuSO₄ → ZnSO₄ + Cu. Which particles do not take part in the reaction (spectator ions)?',
        ),
        ...s,
        solution: L(
          'Die Sulfat-Ionen: Sie sind vorher und nachher gelöst und unverändert. Die Ionengleichung lautet Zn + Cu²⁺ → Zn²⁺ + Cu.',
          'The sulfate ions: they are dissolved and unchanged before and after. The ionic equation is Zn + Cu²⁺ → Zn²⁺ + Cu.',
        ),
        equations: ['Zn + CuSO4 -> ZnSO4 + Cu', 'Zn + Cu^2+ -> Zn^2+ + Cu'],
        show: { type: 'salt', id: 'zn-cu' },
      };
    }
    case 'predictfe': {
      const s = shuffle(r, L('Der Nagel wird rotbraun, die Lösung heller und grünlich.', 'The nail turns red-brown, the solution paler and greenish.'), [
        L('Der Nagel löst sich ganz auf, die Lösung bleibt tiefblau.', 'The nail dissolves completely, the solution stays deep blue.'),
        L('Nichts passiert.', 'Nothing happens.'),
        L('Der Nagel wird silbrig glänzend.', 'The nail becomes shiny silver.'),
      ]);
      return {
        kind,
        level,
        predict: true,
        text: L(
          'Vermute zuerst: Ein Eisennagel liegt 20 Minuten in blauer Kupfersulfatlösung. Was beobachtest du?',
          'Predict first: an iron nail lies in blue copper sulfate solution for 20 minutes. What do you observe?',
        ),
        ...s,
        solution: L(
          'Eisenatome geben Elektronen ab und gehen als Fe²⁺ in Lösung (grünlich); Cu²⁺ nimmt sie auf und setzt sich als rotbraunes Kupfer auf dem Nagel ab. Fe + Cu²⁺ → Fe²⁺ + Cu.',
          'Iron atoms give off electrons and go into solution as Fe²⁺ (greenish); Cu²⁺ takes them up and deposits as red-brown copper on the nail. Fe + Cu²⁺ → Fe²⁺ + Cu.',
        ),
        equations: ['Fe -> Fe^2+ + 2 e-', 'Cu^2+ + 2 e- -> Cu', 'Fe + Cu^2+ -> Fe^2+ + Cu'],
        show: { type: 'salt', id: 'fe-cu' },
      };
    }
  }
}

export function parseAnswer(input: string): number | null {
  const s = input.trim().replace(/\s/g, '').replace(',', '.').replace('−', '-').replace('–', '-');
  if (!/^[+-]?\d+(\.\d+)?$/.test(s)) return null;
  return Number(s);
}

export function checkTask(task: RedoxTask, input: string): boolean | null {
  const v = parseAnswer(input);
  if (v === null) return null;
  return Math.abs(v - task.answer) < 1e-9;
}
