/**
 * Rechenlogik „Gesetz von der Erhaltung der Masse“.
 *
 * - Versuche auf der Waage: Masse über der Zeit im offenen und im
 *   geschlossenen Gefäß (Gas entweicht, Gas wird aus der Luft gebunden, kein Gas).
 * - Teilchenbild nach Dalton: Atome mit Masse in u, Formelumsätze, Masse auf der
 *   Waage (offen: nur Feststoffe; geschlossen: alles im Gefäß) und insgesamt.
 * - Konstante Massenverhältnisse aus den Atommassen, Überschuss.
 * - Übungsaufgaben.
 *
 * Atommassen kommen aus den Elementdaten des Kerns. Die Massen der Versuche
 * sind typische Schulwerte (Steckbrief: `docs/chemie/steckbriefe/massenerhaltung.md`).
 */
import { elementBySymbol, molarMass } from '../../../sim-core/chem';

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/** Atommasse in u (gerundet auf zwei Stellen wie im Unterricht) */
export function atomMass(symbol: string): number {
  const el = elementBySymbol(symbol);
  if (!el) throw new Error(`unbekanntes Element ${symbol}`);
  return Math.round(el.molarMass * 100) / 100;
}

/** Masse einer Formel in u (Summe der gerundeten Atommassen) */
export function formulaMass(formula: string): number {
  const re = /([A-Z][a-z]?)(\d*)/g;
  let m = 0;
  let a: RegExpExecArray | null;
  while ((a = re.exec(formula.replace(/_/g, '')))) m += atomMass(a[1]!) * (a[2] ? Number(a[2]) : 1);
  return Math.round(m * 100) / 100;
}

/* ------------------------------------------------------------------ */
/* Versuche auf der Waage                                              */
/* ------------------------------------------------------------------ */

export type ExpId = 'stahlwolle' | 'kerze' | 'brause' | 'streich' | 'faellung' | 'cus';
export const EXP_IDS: readonly ExpId[] = ['stahlwolle', 'kerze', 'brause', 'streich', 'faellung', 'cus'];

/** Was mit Gas passiert, wenn das Gefäß offen ist */
export type GasFlow = 'in' | 'out' | 'none';

/** Gefäß im Bild */
export type Vessel = 'dish' | 'candle' | 'bottle' | 'flask' | 'beakers' | 'tube';

export interface Experiment {
  id: ExpId;
  name: Loc;
  word: Loc;
  /** Formelgleichung (Ausblick) */
  formula?: string;
  /** offen: Gas strömt hinein (+), hinaus (−) oder gar nicht */
  gas: GasFlow;
  /** Masse auf der Waage am Anfang, offenes Gefäß (g) */
  m0Open: number;
  /** Masse auf der Waage am Anfang, geschlossenes Gefäß (g) */
  m0Closed: number;
  /** Massenänderung bei vollem Umsatz im offenen Gefäß (g) */
  dmOpen: number;
  /** größter Umsatz im geschlossenen Gefäß (Sauerstoff im Gefäß verbraucht) */
  xClosed: number;
  /** Dauer bis zum vollen Umsatz in s (Animation) */
  duration: number;
  /** angezeigte Zeit je Animationssekunde (Zeitraffer) */
  timeScale: number;
  /** muss erhitzt werden (Gefäß wandert von der Waage zum Brenner und zurück) */
  heated: boolean;
  /** Umschalter offen/geschlossen sinnvoll */
  closable: boolean;
  vessel: Vessel;
  /** Was man beobachtet */
  observe: Loc;
  /** Deutung offen */
  whyOpen: Loc;
  /** Deutung geschlossen */
  whyClosed: Loc;
}

export const EXPERIMENTS: Readonly<Record<ExpId, Experiment>> = {
  stahlwolle: {
    id: 'stahlwolle',
    name: L('Stahlwolle verbrennen', 'Burning steel wool'),
    word: L('Eisen + Sauerstoff → Eisenoxid', 'iron + oxygen → iron oxide'),
    formula: '3 Fe + 2 O_2 → Fe_3O_4',
    gas: 'in',
    m0Open: 42.0,
    m0Closed: 186.0,
    dmOpen: 0.46,
    xClosed: 0.09,
    duration: 14,
    timeScale: 1,
    heated: false,
    closable: true,
    vessel: 'dish',
    observe: L('Die Stahlwolle glüht durch und wird blauschwarz.', 'The steel wool glows through and turns blue-black.'),
    whyOpen: L('Sauerstoff aus der Luft wird gebunden – er war vorher nicht auf der Waage.', 'Oxygen from the air is bound – it was not on the balance before.'),
    whyClosed: L('Der Sauerstoff im Kolben war schon mitgewogen. Er reicht nur für einen kleinen Teil der Stahlwolle.', 'The oxygen in the flask was already weighed. It is enough for only a small part of the steel wool.'),
  },
  kerze: {
    id: 'kerze',
    name: L('Kerze brennt', 'Candle burns'),
    word: L('Wachs + Sauerstoff → Kohlenstoffdioxid + Wasser', 'wax + oxygen → carbon dioxide + water'),
    gas: 'out',
    m0Open: 25.0,
    m0Closed: 205.0,
    dmOpen: -0.5,
    xClosed: 0.2,
    duration: 16,
    timeScale: 30,
    heated: false,
    closable: true,
    vessel: 'candle',
    observe: L('Das Teelicht brennt, das Wachs wird weniger.', 'The tea light burns, the wax gets less.'),
    whyOpen: L('Kohlenstoffdioxid und Wasserdampf entweichen in die Luft. Die Masse ist nicht weg, nur nicht mehr auf der Waage.', 'Carbon dioxide and water vapour escape into the air. The mass is not gone, just no longer on the balance.'),
    whyClosed: L('Unter der Glocke bleiben alle Gase auf der Waage. Die Flamme erlischt, wenn zu wenig Sauerstoff übrig ist.', 'Under the bell jar all gases stay on the balance. The flame goes out when too little oxygen is left.'),
  },
  brause: {
    id: 'brause',
    name: L('Brausetablette in Wasser', 'Fizzy tablet in water'),
    word: L('Brausepulver + Wasser → … + Kohlenstoffdioxid', 'fizzy powder + water → … + carbon dioxide'),
    gas: 'out',
    m0Open: 154.0,
    m0Closed: 312.0,
    dmOpen: -0.7,
    xClosed: 1,
    duration: 10,
    timeScale: 6,
    heated: false,
    closable: true,
    vessel: 'bottle',
    observe: L('Es sprudelt: Gasbläschen steigen auf.', 'It fizzes: gas bubbles rise.'),
    whyOpen: L('Das Kohlenstoffdioxid entweicht. Gase haben eine Masse!', 'The carbon dioxide escapes. Gases have mass!'),
    whyClosed: L('Der Luftballon fängt das Gas auf: Die Masse bleibt gleich (Auftrieb des Ballons vernachlässigt).', 'The balloon catches the gas: the mass stays the same (buoyancy of the balloon neglected).'),
  },
  streich: {
    id: 'streich',
    name: L('Streichholzköpfe im Kolben', 'Match heads in a flask'),
    word: L('Zündmasse + Sauerstoff → Rauch und Gase', 'match-head mixture + oxygen → smoke and gases'),
    gas: 'out',
    m0Open: 78.0,
    m0Closed: 80.0,
    dmOpen: -0.08,
    xClosed: 1,
    duration: 4,
    timeScale: 1,
    heated: true,
    closable: true,
    vessel: 'flask',
    observe: L('Die Streichholzköpfe entzünden sich, weißer Rauch füllt den Kolben, der Ballon bläht sich kurz auf.', 'The match heads ignite, white smoke fills the flask, the balloon briefly inflates.'),
    whyOpen: L('Ohne Ballon entweicht Rauch: Die Masse nimmt ein wenig ab.', 'Without a balloon smoke escapes: the mass decreases a little.'),
    whyClosed: L('Mit Ballon kann nichts entweichen: Vorher und nachher zeigt die Waage dasselbe.', 'With a balloon nothing can escape: the balance shows the same before and after.'),
  },
  faellung: {
    id: 'faellung',
    name: L('Fällung: Kupfersulfat + Natronlauge', 'Precipitation: copper sulfate + sodium hydroxide'),
    word: L('Kupfersulfat + Natriumhydroxid → Kupferhydroxid + Natriumsulfat', 'copper sulfate + sodium hydroxide → copper hydroxide + sodium sulfate'),
    formula: 'CuSO_4 + 2 NaOH → Cu(OH)_2 + Na_2SO_4',
    gas: 'none',
    m0Open: 160.0,
    m0Closed: 160.0,
    dmOpen: 0,
    xClosed: 1,
    duration: 5,
    timeScale: 1,
    heated: false,
    closable: false,
    vessel: 'beakers',
    observe: L('Beim Zusammengießen bildet sich sofort ein hellblauer, flockiger Niederschlag.', 'On pouring together a pale blue, flaky precipitate forms at once.'),
    whyOpen: L('Kein Gas entsteht oder wird gebunden: Die Masse bleibt auch im offenen Gefäß gleich.', 'No gas forms or is bound: the mass stays the same even in an open vessel.'),
    whyClosed: L('Kein Gas entsteht oder wird gebunden: Die Masse bleibt gleich.', 'No gas forms or is bound: the mass stays the same.'),
  },
  cus: {
    id: 'cus',
    name: L('Kupfer + Schwefel im Reagenzglas', 'Copper + sulfur in a test tube'),
    word: L('Kupfer + Schwefel → Kupfersulfid', 'copper + sulfur → copper sulfide'),
    formula: '2 Cu + S → Cu_2S',
    gas: 'out',
    m0Open: 30.0,
    m0Closed: 32.0,
    dmOpen: -0.04,
    xClosed: 1,
    duration: 5,
    timeScale: 1,
    heated: true,
    closable: true,
    vessel: 'tube',
    observe: L('Das Kupfer glüht auf und wird blauschwarz.', 'The copper glows and turns blue-black.'),
    whyOpen: L('Offen entweicht etwas Schwefeldampf, deshalb fehlt ein wenig Masse.', 'Open, some sulfur vapour escapes, so a little mass is missing.'),
    whyClosed: L('Mit Ballon verschlossen: gleiche Masse vorher und nachher.', 'Closed with a balloon: the same mass before and after.'),
  },
};

/** Umsatz 0 … 1 zur Animationszeit t (geschlossen ggf. begrenzt durch den Sauerstoff im Gefäß) */
export function conversion(e: Experiment, t: number, closed: boolean): number {
  const u = Math.max(0, t / e.duration);
  // schnell anlaufend, dann abklingend (Brause) bzw. gleichmäßig (Kerze)
  const x = e.id === 'kerze' ? Math.min(1, u) : 1 - Math.exp(-3.5 * u);
  const full = u >= 1 ? 1 : Math.min(1, x / (1 - Math.exp(-3.5)));
  const xx = e.id === 'kerze' ? Math.min(1, u) : full;
  return closed ? Math.min(xx, e.xClosed) : xx;
}

/** Masse auf der Waage (g) beim Umsatz X */
export function balanceMass(e: Experiment, X: number, closed: boolean): number {
  if (closed) return e.m0Closed;
  return e.m0Open + e.dmOpen * X;
}

/** Erwartete Richtung der Massenänderung */
export function massTrend(e: Experiment, closed: boolean): 'up' | 'same' | 'down' {
  if (closed || e.gas === 'none' || e.dmOpen === 0) return 'same';
  return e.dmOpen > 0 ? 'up' : 'down';
}

/** Auf die Anzeige der Waage gerundet (0,01 g) */
export const display = (m: number): number => Math.round(m * 100) / 100;

/** Masse des gebundenen Sauerstoffs je Gramm umgesetztes Eisen (3 Fe + 2 O₂ → Fe₃O₄) */
export function oxygenPerIron(): number {
  return (4 * atomMass('O')) / (3 * atomMass('Fe'));
}

/* ------------------------------------------------------------------ */
/* Teilchenbild nach Dalton                                            */
/* ------------------------------------------------------------------ */

export type DaltonId = 'fes' | 'c' | 'fe' | 'cu' | 'ch4';
export const DALTON_IDS: readonly DaltonId[] = ['fes', 'c', 'fe', 'cu', 'ch4'];

export type Shape = 'single' | 'pair' | 'line3' | 'bent3' | 'tetra5' | 'oxide5';

export interface Species {
  formula: string;
  /** Atome einer Formeleinheit in Zeichenreihenfolge */
  atoms: string[];
  /** Koeffizient in der Gleichung */
  coef: number;
  phase: 's' | 'g';
  shape: Shape;
  name: Loc;
}

export interface DaltonReaction {
  id: DaltonId;
  name: Loc;
  word: Loc;
  formula: string;
  reactants: Species[];
  products: Species[];
  /** Formelumsätze im Bild */
  units: number;
  /** offen möglich (false: Gas wird ohnehin mitgewogen, z. B. Methan) */
  openable: boolean;
}

const sp = (formula: string, atoms: string[], coef: number, phase: 's' | 'g', shape: Shape, name: Loc): Species => ({ formula, atoms, coef, phase, shape, name });

export const DALTON: Readonly<Record<DaltonId, DaltonReaction>> = {
  fes: {
    id: 'fes',
    name: L('Eisen + Schwefel', 'Iron + sulfur'),
    word: L('Eisen + Schwefel → Eisensulfid', 'iron + sulfur → iron sulfide'),
    formula: 'Fe + S → FeS',
    reactants: [sp('Fe', ['Fe'], 1, 's', 'single', L('Eisen', 'iron')), sp('S', ['S'], 1, 's', 'single', L('Schwefel', 'sulfur'))],
    products: [sp('FeS', ['Fe', 'S'], 1, 's', 'pair', L('Eisensulfid', 'iron sulfide'))],
    units: 6,
    openable: true,
  },
  c: {
    id: 'c',
    name: L('Holzkohle verbrennt', 'Charcoal burns'),
    word: L('Kohlenstoff + Sauerstoff → Kohlenstoffdioxid', 'carbon + oxygen → carbon dioxide'),
    formula: 'C + O_2 → CO_2',
    reactants: [sp('C', ['C'], 1, 's', 'single', L('Kohlenstoff', 'carbon')), sp('O_2', ['O', 'O'], 1, 'g', 'pair', L('Sauerstoff', 'oxygen'))],
    products: [sp('CO_2', ['O', 'C', 'O'], 1, 'g', 'line3', L('Kohlenstoffdioxid', 'carbon dioxide'))],
    units: 4,
    openable: true,
  },
  fe: {
    id: 'fe',
    name: L('Eisen rostet', 'Iron rusts'),
    word: L('Eisen + Sauerstoff → Eisenoxid', 'iron + oxygen → iron oxide'),
    formula: '4 Fe + 3 O_2 → 2 Fe_2O_3',
    reactants: [sp('Fe', ['Fe'], 4, 's', 'single', L('Eisen', 'iron')), sp('O_2', ['O', 'O'], 3, 'g', 'pair', L('Sauerstoff', 'oxygen'))],
    products: [sp('Fe_2O_3', ['Fe', 'Fe', 'O', 'O', 'O'], 2, 's', 'oxide5', L('Eisenoxid', 'iron oxide'))],
    units: 2,
    openable: true,
  },
  cu: {
    id: 'cu',
    name: L('Kupferblech wird schwarz', 'Copper sheet turns black'),
    word: L('Kupfer + Sauerstoff → Kupferoxid', 'copper + oxygen → copper oxide'),
    formula: '2 Cu + O_2 → 2 CuO',
    reactants: [sp('Cu', ['Cu'], 2, 's', 'single', L('Kupfer', 'copper')), sp('O_2', ['O', 'O'], 1, 'g', 'pair', L('Sauerstoff', 'oxygen'))],
    products: [sp('CuO', ['Cu', 'O'], 2, 's', 'pair', L('Kupferoxid', 'copper oxide'))],
    units: 3,
    openable: true,
  },
  ch4: {
    id: 'ch4',
    name: L('Erdgas (Methan) verbrennt', 'Natural gas (methane) burns'),
    word: L('Methan + Sauerstoff → Kohlenstoffdioxid + Wasser', 'methane + oxygen → carbon dioxide + water'),
    formula: 'CH_4 + 2 O_2 → CO_2 + 2 H_2O',
    reactants: [sp('CH_4', ['C', 'H', 'H', 'H', 'H'], 1, 'g', 'tetra5', L('Methan', 'methane')), sp('O_2', ['O', 'O'], 2, 'g', 'pair', L('Sauerstoff', 'oxygen'))],
    products: [sp('CO_2', ['O', 'C', 'O'], 1, 'g', 'line3', L('Kohlenstoffdioxid', 'carbon dioxide')), sp('H_2O', ['H', 'O', 'H'], 2, 'g', 'bent3', L('Wasser', 'water'))],
    units: 2,
    openable: false,
  },
};

/** Atome je Element in den Edukten bzw. Produkten eines Formelumsatzes */
export function sideAtoms(list: readonly Species[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of list) for (const a of s.atoms) out[a] = (out[a] ?? 0) + s.coef;
  return out;
}

/** Masse einer Seite in u (ein Formelumsatz) */
export function sideMass(list: readonly Species[]): number {
  return Math.round(list.reduce((a, s) => a + s.coef * formulaMass(s.formula), 0) * 100) / 100;
}

/**
 * Massen in u beim Umsatz p (0 … 1): auf der Waage (offen: nur Feststoffe,
 * geschlossen: alles im Gefäß), in der Luft draußen und insgesamt.
 */
export function daltonMasses(r: DaltonReaction, p: number, open: boolean): { balance: number; outside: number; total: number } {
  const x = Math.max(0, Math.min(1, p));
  let balance = 0;
  let outside = 0;
  const addSpecies = (s: Species, amount: number) => {
    const m = amount * s.coef * r.units * formulaMass(s.formula);
    if (s.phase === 's' || !open) balance += m;
    else outside += m;
  };
  for (const s of r.reactants) addSpecies(s, 1 - x);
  for (const s of r.products) addSpecies(s, x);
  const round = (v: number) => Math.round(v * 100) / 100;
  return { balance: round(balance), outside: round(outside), total: round(balance + outside) };
}

/** Eine Teilchen-Einheit im Bild: welches Atom, zu welcher Species-Einheit gehört es vorher/nachher */
export interface DaltonAtom {
  el: string;
  /** Edukt: Index der Species, Nummer der Formeleinheit, Platz im Molekül */
  from: { s: number; k: number; slot: number };
  /** Produkt: dasselbe */
  to: { s: number; k: number; slot: number };
  /** Formelumsatz, in dem es reagiert (0 … units − 1) */
  unit: number;
}

/**
 * Ordnet jedem Atom eine Edukt- und eine Produktstelle zu: Je Formelumsatz
 * werden die Atome jeder Sorte der Reihe nach aus den Edukten auf die Produkte
 * verteilt.
 */
export function daltonAtoms(r: DaltonReaction): DaltonAtom[] {
  const out: DaltonAtom[] = [];
  for (let u = 0; u < r.units; u++) {
    const pool: Record<string, { s: number; k: number; slot: number }[]> = {};
    r.reactants.forEach((s, si) => {
      for (let c = 0; c < s.coef; c++) s.atoms.forEach((el, slot) => (pool[el] ??= []).push({ s: si, k: u * s.coef + c, slot }));
    });
    r.products.forEach((s, si) => {
      for (let c = 0; c < s.coef; c++)
        s.atoms.forEach((el, slot) => {
          const from = pool[el]!.shift();
          if (!from) throw new Error(`Gleichung ${r.formula} nicht ausgeglichen (${el})`);
          out.push({ el, from, to: { s: si, k: u * s.coef + c, slot }, unit: u });
        });
    });
    for (const [el, rest] of Object.entries(pool)) if (rest.length) throw new Error(`Gleichung ${r.formula}: ${el} bleibt übrig`);
  }
  return out;
}

/** Lage der Atome eines Moleküls relativ zur Mitte (Einheit: Atomabstand) */
export function shapeOffsets(shape: Shape): { x: number; y: number }[] {
  switch (shape) {
    case 'single':
      return [{ x: 0, y: 0 }];
    case 'pair':
      return [
        { x: -0.5, y: 0 },
        { x: 0.5, y: 0 },
      ];
    case 'line3':
      return [
        { x: -1, y: 0 },
        { x: 0, y: 0 },
        { x: 1, y: 0 },
      ];
    case 'bent3':
      return [
        { x: -0.8, y: 0.55 },
        { x: 0, y: 0 },
        { x: 0.8, y: 0.55 },
      ];
    case 'tetra5':
      return [
        { x: 0, y: 0 },
        { x: -0.72, y: -0.72 },
        { x: 0.72, y: -0.72 },
        { x: -0.72, y: 0.72 },
        { x: 0.72, y: 0.72 },
      ];
    case 'oxide5':
      return [
        { x: -0.5, y: 0.45 },
        { x: 0.5, y: 0.45 },
        { x: -1, y: -0.45 },
        { x: 0, y: -0.45 },
        { x: 1, y: -0.45 },
      ];
  }
}

/** Bindungen innerhalb eines Moleküls (für Gase; Feststoffe ohne Striche) */
export function shapeBonds(shape: Shape): [number, number][] {
  switch (shape) {
    case 'pair':
      return [[0, 1]];
    case 'line3':
      return [
        [0, 1],
        [1, 2],
      ];
    case 'bent3':
      return [
        [0, 1],
        [1, 2],
      ];
    case 'tetra5':
      return [
        [0, 1],
        [0, 2],
        [0, 3],
        [0, 4],
      ];
    default:
      return [];
  }
}

/** Dalton: Aussagen über Atome (richtig/falsch) für Aufgaben und Karte */
export const DALTON_STATEMENTS: readonly { text: Loc; right: boolean }[] = [
  { text: L('Alle Stoffe bestehen aus kleinsten Teilchen, den Atomen.', 'All substances consist of tiny particles, atoms.'), right: true },
  { text: L('Atome eines Elements sind untereinander gleich (gleiche Masse und Größe).', 'Atoms of one element are all the same (same mass and size).'), right: true },
  { text: L('Atome verschiedener Elemente unterscheiden sich in Masse und Größe.', 'Atoms of different elements differ in mass and size.'), right: true },
  { text: L('Bei chemischen Reaktionen werden Atome nicht zerstört und nicht neu gebildet, nur umgruppiert.', 'In chemical reactions atoms are neither destroyed nor created, only rearranged.'), right: true },
  { text: L('In einer Verbindung sind Atome in einem festen Anzahlverhältnis verbunden.', 'In a compound atoms are joined in a fixed number ratio.'), right: true },
  { text: L('Bei der Verbrennung werden Atome vernichtet.', 'In combustion atoms are destroyed.'), right: false },
  { text: L('Gase bestehen nicht aus Atomen und haben keine Masse.', 'Gases are not made of atoms and have no mass.'), right: false },
  { text: L('Bei einer Reaktion verwandelt sich ein Eisen-Atom in ein Schwefel-Atom.', 'In a reaction an iron atom turns into a sulfur atom.'), right: false },
];

/* ------------------------------------------------------------------ */
/* Konstante Massenverhältnisse                                        */
/* ------------------------------------------------------------------ */

export type PairId = 'fes' | 'cus' | 'mgo' | 'h2o';
export const PAIR_IDS: readonly PairId[] = ['fes', 'cus', 'mgo', 'h2o'];

export interface ElementPair {
  id: PairId;
  name: Loc;
  a: string;
  b: string;
  /** Atome A bzw. B je Formeleinheit */
  na: number;
  nb: number;
  product: string;
  productName: Loc;
  nameA: Loc;
  nameB: Loc;
}

export const PAIRS: Readonly<Record<PairId, ElementPair>> = {
  fes: { id: 'fes', name: L('Eisen + Schwefel → Eisensulfid', 'iron + sulfur → iron sulfide'), a: 'Fe', b: 'S', na: 1, nb: 1, product: 'FeS', productName: L('Eisensulfid', 'iron sulfide'), nameA: L('Eisen', 'iron'), nameB: L('Schwefel', 'sulfur') },
  cus: { id: 'cus', name: L('Kupfer + Schwefel → Kupfersulfid', 'copper + sulfur → copper sulfide'), a: 'Cu', b: 'S', na: 2, nb: 1, product: 'Cu_2S', productName: L('Kupfersulfid', 'copper sulfide'), nameA: L('Kupfer', 'copper'), nameB: L('Schwefel', 'sulfur') },
  mgo: { id: 'mgo', name: L('Magnesium + Sauerstoff → Magnesiumoxid', 'magnesium + oxygen → magnesium oxide'), a: 'Mg', b: 'O', na: 1, nb: 1, product: 'MgO', productName: L('Magnesiumoxid', 'magnesium oxide'), nameA: L('Magnesium', 'magnesium'), nameB: L('Sauerstoff', 'oxygen') },
  h2o: { id: 'h2o', name: L('Wasserstoff + Sauerstoff → Wasser', 'hydrogen + oxygen → water'), a: 'H', b: 'O', na: 2, nb: 1, product: 'H_2O', productName: L('Wasser', 'water'), nameA: L('Wasserstoff', 'hydrogen'), nameB: L('Sauerstoff', 'oxygen') },
};

/** Massenverhältnis m(A) : m(B) in der Verbindung */
export function massRatio(p: ElementPair): number {
  return (p.na * atomMass(p.a)) / (p.nb * atomMass(p.b));
}

export interface PairResult {
  usedA: number;
  usedB: number;
  product: number;
  restA: number;
  restB: number;
  /** begrenzender Stoff */
  limiting: 'a' | 'b' | 'none';
}

/** Wie viel reagiert, wie viel Produkt entsteht, was übrig bleibt (Massen in g) */
export function reactPair(p: ElementPair, ma: number, mb: number): PairResult {
  const r = massRatio(p);
  const a = Math.max(0, ma);
  const b = Math.max(0, mb);
  const usedA = Math.min(a, b * r);
  const usedB = usedA / r;
  const eps = 1e-9;
  const restA = Math.max(0, a - usedA);
  const restB = Math.max(0, b - usedB);
  const limiting = restA < eps && restB < eps ? 'none' : restA < eps ? 'a' : 'b';
  return { usedA, usedB, product: usedA + usedB, restA: restA < eps ? 0 : restA, restB: restB < eps ? 0 : restB, limiting };
}

/** Kleines ganzzahliges Verhältnis zum Merken (z. B. 7 : 4) */
export function simpleRatio(p: ElementPair): [number, number] {
  const r = massRatio(p);
  let best: [number, number] = [1, 1];
  let err = Infinity;
  for (let b = 1; b <= 8; b++) {
    const a = Math.round(r * b);
    if (a < 1) continue;
    const e = Math.abs(a / b - r) / r;
    if (e < err - 0.005) {
      err = e;
      best = [a, b];
    }
  }
  return best;
}

/* ------------------------------------------------------------------ */
/* Aufgaben                                                            */
/* ------------------------------------------------------------------ */

export const TASK_KINDS = ['sum', 'steel', 'candle', 'gas', 'atoms', 'dalton', 'oxygen', 'excess', 'ratio', 'closed', 'u', 'product'] as const;
export type TaskKind = (typeof TASK_KINDS)[number];

export interface MassTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  /** relative Toleranz */
  tol: number;
  unit?: string;
  solution: Loc;
  predict?: boolean;
}

function rng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong.slice(0, 3)];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

export function numText(x: number, d: number): Loc {
  const s = x.toFixed(d);
  return { de: s.replace('.', ',').replace('-', '−'), en: s.replace('-', '−') };
}

const pickOf = <T>(r: () => number, a: readonly T[]): T => a[Math.floor(r() * a.length)]!;

const TREND_CHOICES: Loc[] = [L('Die Masse nimmt zu.', 'The mass increases.'), L('Die Masse bleibt gleich.', 'The mass stays the same.'), L('Die Masse nimmt ab.', 'The mass decreases.')];

export function makeTask(n: number): MassTask {
  const idx = Math.max(1, Math.round(n)) - 1;
  const kind = TASK_KINDS[idx % TASK_KINDS.length]!;
  const r = rng(n * 6151 + 37);
  const level: 1 | 2 = TASK_KINDS.indexOf(kind) < 6 ? 1 : 2;
  switch (kind) {
    case 'sum': {
      const a = pickOf(r, [2.8, 5.6, 7.0, 14.0, 21.0]);
      const b = Math.round(a * (4 / 7) * 10) / 10;
      return {
        kind,
        level,
        text: L(
          `${numText(a, 1).de} g Eisen reagieren vollständig mit ${numText(b, 1).de} g Schwefel. Wie viel Gramm Eisensulfid entstehen?`,
          `${numText(a, 1).en} g of iron react completely with ${numText(b, 1).en} g of sulfur. How many grams of iron sulfide form?`,
        ),
        answer: Math.round((a + b) * 10) / 10,
        tol: 0.01,
        unit: 'g',
        solution: L(`m(Produkt) = m(Edukte) = ${numText(a, 1).de} g + ${numText(b, 1).de} g = ${numText(a + b, 1).de} g.`, `m(product) = m(reactants) = ${numText(a, 1).en} g + ${numText(b, 1).en} g = ${numText(a + b, 1).en} g.`),
      };
    }
    case 'steel': {
      return {
        kind,
        level,
        predict: true,
        text: L(
          'Vermute zuerst: Stahlwolle liegt in einer offenen Schale auf der Waage und wird angezündet. Was zeigt die Waage nach dem Verbrennen? Prüfe danach in der Ansicht „Waage“.',
          'Predict first: steel wool lies in an open dish on the balance and is lit. What does the balance show after burning? Then check in the “Balance” view.',
        ),
        choices: TREND_CHOICES,
        answer: 1,
        tol: 0,
        solution: L('Die Masse nimmt zu: Das Eisen bindet Sauerstoff aus der Luft, der vorher nicht auf der Waage lag.', 'The mass increases: the iron binds oxygen from the air that was not on the balance before.'),
      };
    }
    case 'candle': {
      const closed = r() < 0.5;
      return {
        kind,
        level,
        text: closed
          ? L('Ein Teelicht brennt unter einer luftdicht aufgesetzten Glasglocke auf der Waage, bis es erlischt. Was zeigt die Waage?', 'A tea light burns under an airtight glass bell jar on the balance until it goes out. What does the balance show?')
          : L('Ein Teelicht brennt offen auf der Waage. Was zeigt die Waage nach einigen Minuten?', 'A tea light burns openly on the balance. What does the balance show after a few minutes?'),
        choices: TREND_CHOICES,
        answer: closed ? 2 : 3,
        tol: 0,
        solution: closed
          ? L('Gleich: Unter der Glocke bleiben Kohlenstoffdioxid und Wasserdampf auf der Waage.', 'The same: under the bell jar carbon dioxide and water vapour stay on the balance.')
          : L('Weniger: Kohlenstoffdioxid und Wasserdampf entweichen in die Luft.', 'Less: carbon dioxide and water vapour escape into the air.'),
      };
    }
    case 'gas': {
      const before = pickOf(r, [154.2, 152.8, 160.4, 149.6]);
      const loss = pickOf(r, [0.6, 0.7, 0.8, 0.9]);
      const after = Math.round((before - loss) * 10) / 10;
      return {
        kind,
        level,
        text: L(
          `Ein Becherglas mit Wasser und Brausetablette wiegt vorher ${numText(before, 1).de} g, nachher ${numText(after, 1).de} g. Wie viel Gramm Gas sind entwichen?`,
          `A beaker with water and a fizzy tablet weighs ${numText(before, 1).en} g before and ${numText(after, 1).en} g afterwards. How many grams of gas have escaped?`,
        ),
        answer: loss,
        tol: 0.02,
        unit: 'g',
        solution: L(`${numText(before, 1).de} g − ${numText(after, 1).de} g = ${numText(loss, 1).de} g Kohlenstoffdioxid.`, `${numText(before, 1).en} g − ${numText(after, 1).en} g = ${numText(loss, 1).en} g of carbon dioxide.`),
      };
    }
    case 'atoms': {
      const k = pickOf(r, [2, 3, 4, 5]);
      return {
        kind,
        level,
        text: L(
          `Im Teilchenbild verbrennen ${k} Kohlenstoff-Atome mit ${k} Sauerstoff-Molekülen (O₂). Wie viele Sauerstoff-Atome stecken danach im Kohlenstoffdioxid?`,
          `In the particle picture ${k} carbon atoms burn with ${k} oxygen molecules (O₂). How many oxygen atoms are in the carbon dioxide afterwards?`,
        ),
        answer: 2 * k,
        tol: 0,
        solution: L(`${2 * k}: Jedes O₂-Molekül hat zwei Atome. Kein Atom geht verloren.`, `${2 * k}: each O₂ molecule has two atoms. No atom is lost.`),
      };
    }
    case 'dalton': {
      const right = pickOf(
        r,
        DALTON_STATEMENTS.filter((s) => s.right),
      );
      const wrong = DALTON_STATEMENTS.filter((s) => !s.right);
      const s = shuffle(
        r,
        right.text,
        wrong.map((w) => w.text),
      );
      return {
        kind,
        level,
        text: L('Welche Aussage passt zum Atommodell nach Dalton?', 'Which statement fits Dalton’s atomic model?'),
        ...s,
        tol: 0,
        solution: L(`Richtig: „${right.text.de}“ Die anderen Aussagen widersprechen der Massenerhaltung.`, `Right: “${right.text.en}” The other statements contradict the conservation of mass.`),
      };
    }
    case 'oxygen': {
      const before = pickOf(r, [42.0, 40.5, 38.2, 45.6]);
      const gain = pickOf(r, [0.38, 0.46, 0.52, 0.61]);
      const after = Math.round((before + gain) * 100) / 100;
      return {
        kind,
        level,
        text: L(
          `Stahlwolle in einer Schale wiegt vor dem Verbrennen ${numText(before, 2).de} g, danach ${numText(after, 2).de} g. Wie viel Gramm Sauerstoff wurden gebunden?`,
          `Steel wool in a dish weighs ${numText(before, 2).en} g before burning and ${numText(after, 2).en} g afterwards. How many grams of oxygen were bound?`,
        ),
        answer: gain,
        tol: 0.02,
        unit: 'g',
        solution: L(`${numText(after, 2).de} g − ${numText(before, 2).de} g = ${numText(gain, 2).de} g Sauerstoff aus der Luft.`, `${numText(after, 2).en} g − ${numText(before, 2).en} g = ${numText(gain, 2).en} g of oxygen from the air.`),
      };
    }
    case 'excess': {
      const fe = pickOf(r, [7, 14, 3.5, 10.5]);
      const s = Math.round((fe * (4 / 7) + pickOf(r, [1, 2, 3])) * 10) / 10;
      const rest = Math.round((s - (fe * 4) / 7) * 10) / 10;
      return {
        kind,
        level,
        text: L(
          `Eisen und Schwefel reagieren im Massenverhältnis 7 : 4. Du erhitzt ${numText(fe, 1).de} g Eisen mit ${numText(s, 1).de} g Schwefel. Wie viel Gramm Schwefel bleiben übrig?`,
          `Iron and sulfur react in the mass ratio 7 : 4. You heat ${numText(fe, 1).en} g of iron with ${numText(s, 1).en} g of sulfur. How many grams of sulfur are left over?`,
        ),
        answer: rest,
        tol: 0.02,
        unit: 'g',
        solution: L(
          `${numText(fe, 1).de} g Eisen brauchen ${numText(fe, 1).de} · 4/7 = ${numText((fe * 4) / 7, 1).de} g Schwefel; übrig: ${numText(rest, 1).de} g.`,
          `${numText(fe, 1).en} g of iron need ${numText(fe, 1).en} · 4/7 = ${numText((fe * 4) / 7, 1).en} g of sulfur; left over: ${numText(rest, 1).en} g.`,
        ),
      };
    }
    case 'ratio': {
      const pr = PAIRS[pickOf(r, ['mgo', 'fes', 'cus'] as const)];
      const ratio = massRatio(pr);
      return {
        kind,
        level,
        text: L(
          `Atommassen: ${pr.a} ${numText(atomMass(pr.a), 2).de} u, ${pr.b} ${numText(atomMass(pr.b), 2).de} u. In ${pr.product.replace('_', '')} kommen auf ${pr.nb} ${pr.b}-Atom ${pr.na} ${pr.a}-Atom${pr.na > 1 ? 'e' : ''}. Berechne das Massenverhältnis m(${pr.a}) : m(${pr.b}) (eine Zahl, zwei Nachkommastellen).`,
          `Atomic masses: ${pr.a} ${numText(atomMass(pr.a), 2).en} u, ${pr.b} ${numText(atomMass(pr.b), 2).en} u. In ${pr.product.replace('_', '')} there ${pr.na > 1 ? 'are' : 'is'} ${pr.na} ${pr.a} atom${pr.na > 1 ? 's' : ''} per ${pr.nb} ${pr.b} atom. Calculate the mass ratio m(${pr.a}) : m(${pr.b}) (one number, two decimals).`,
        ),
        answer: Math.round(ratio * 100) / 100,
        tol: 0.01,
        solution: L(
          `${pr.na} · ${numText(atomMass(pr.a), 2).de} u : ${pr.nb} · ${numText(atomMass(pr.b), 2).de} u = ${numText(ratio, 2).de}. Dieses Verhältnis gilt für jede Portion der Verbindung.`,
          `${pr.na} · ${numText(atomMass(pr.a), 2).en} u : ${pr.nb} · ${numText(atomMass(pr.b), 2).en} u = ${numText(ratio, 2).en}. This ratio holds for every portion of the compound.`,
        ),
      };
    }
    case 'closed': {
      return {
        kind,
        level,
        predict: true,
        text: L(
          'Vermute zuerst: Eine Brausetablette reagiert in einer Flasche, über deren Hals ein Luftballon gestülpt ist. Der Ballon bläht sich auf. Was zeigt die Waage (Auftrieb vernachlässigt)? Prüfe danach in der Ansicht „Waage“.',
          'Predict first: a fizzy tablet reacts in a bottle with a balloon over its neck. The balloon inflates. What does the balance show (buoyancy neglected)? Then check in the “Balance” view.',
        ),
        choices: TREND_CHOICES,
        answer: 2,
        tol: 0,
        solution: L('Gleich: Das Gas bleibt im Ballon und damit auf der Waage. Nichts kommt hinzu, nichts geht weg.', 'The same: the gas stays in the balloon and so on the balance. Nothing is added, nothing leaves.'),
      };
    }
    case 'u': {
      const f = pickOf(r, ['CO_2', 'H_2O', 'FeS', 'MgO', 'Cu_2S']);
      const m = formulaMass(f);
      const parts = Object.entries(
        f
          .replace(/_/g, '')
          .match(/[A-Z][a-z]?\d*/g)!
          .reduce<Record<string, number>>((acc, t) => {
            const el = /[A-Z][a-z]?/.exec(t)![0];
            acc[el] = (acc[el] ?? 0) + (Number(t.slice(el.length)) || 1);
            return acc;
          }, {}),
      );
      const given = parts.map(([el]) => `${el}: ${numText(atomMass(el), 2).de} u`).join(', ');
      const givenEn = parts.map(([el]) => `${el}: ${numText(atomMass(el), 2).en} u`).join(', ');
      return {
        kind,
        level,
        text: L(`Wie groß ist die Masse eines Teilchens ${f.replace(/_/g, '')} in u? (${given})`, `What is the mass of one particle ${f.replace(/_/g, '')} in u? (${givenEn})`),
        answer: m,
        tol: 0.005,
        unit: 'u',
        solution: L(
          `${parts.map(([el, k]) => `${k} · ${numText(atomMass(el), 2).de} u`).join(' + ')} = ${numText(m, 2).de} u.`,
          `${parts.map(([el, k]) => `${k} · ${numText(atomMass(el), 2).en} u`).join(' + ')} = ${numText(m, 2).en} u.`,
        ),
      };
    }
    case 'product': {
      const fe = pickOf(r, [3.5, 7, 10.5, 14, 21]);
      const fes = Math.round(((fe * 11) / 7) * 10) / 10;
      return {
        kind,
        level,
        text: L(
          `Eisen und Schwefel reagieren im Massenverhältnis 7 : 4. Wie viel Gramm Eisensulfid entstehen aus ${numText(fe, 1).de} g Eisen, wenn genug Schwefel da ist?`,
          `Iron and sulfur react in the mass ratio 7 : 4. How many grams of iron sulfide form from ${numText(fe, 1).en} g of iron if there is enough sulfur?`,
        ),
        answer: fes,
        tol: 0.01,
        unit: 'g',
        solution: L(
          `Schwefel: ${numText(fe, 1).de} · 4/7 = ${numText((fe * 4) / 7, 1).de} g; Eisensulfid: ${numText(fe, 1).de} g + ${numText((fe * 4) / 7, 1).de} g = ${numText(fes, 1).de} g.`,
          `Sulfur: ${numText(fe, 1).en} · 4/7 = ${numText((fe * 4) / 7, 1).en} g; iron sulfide: ${numText(fe, 1).en} g + ${numText((fe * 4) / 7, 1).en} g = ${numText(fes, 1).en} g.`,
        ),
      };
    }
  }
}

export function parseAnswer(input: string): number | null {
  const s = input.trim().replace(',', '.').replace('−', '-');
  if (!s) return null;
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: MassTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.choices) return Math.round(x) === task.answer;
  return Math.abs(x - task.answer) <= Math.max(task.tol * Math.abs(task.answer), 1e-9);
}

/** Hilfswert: molare Masse aus dem Kern (Kontrolle der gerundeten Summen) */
export const coreMolarMass = (f: string): number => molarMass(f.replace(/_/g, ''));
