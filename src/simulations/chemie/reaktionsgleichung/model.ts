/**
 * Rechenlogik „Reaktionsgleichungen aufstellen“.
 *
 * - 15 Reaktionen mit Wortgleichung, Formeln und Teilchen-Layouts
 * - Atombilanz für beliebige Koeffizienten (über die Gleichungs-Werkzeuge des Kerns)
 * - Ausgleichsweg „Schritt für Schritt“ wie im Unterricht (kgV, gerade machen)
 * - Atom-Zuordnung für die Animation (welches Atom landet wo)
 * - Koeffizient oder Index: fünf Stoffpaare
 * - Prüfen einer eingegebenen Gleichung
 * - Übungsaufgaben
 *
 * Steckbrief: `docs/chemie/steckbriefe/reaktionsgleichung.md`.
 */
import { balance, checkBalance, FormulaError, molarMass, parseEquation, parseFormula, type Equation } from '../../../sim-core/chem';

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/* ------------------------------------------------------------------ */
/* Teilchen-Layouts                                                    */
/* ------------------------------------------------------------------ */

/** Ein Atom im Teilchenbild: Element und Lage relativ zur Mitte (Einheit: Atomabstand) */
export interface LayoutAtom {
  el: string;
  x: number;
  y: number;
}

export interface Layout {
  atoms: LayoutAtom[];
  /** Bindungsstriche (Moleküle); Ionenverbindungen ohne Striche */
  bonds: [number, number][];
  /** Ionenverbindung (Formeleinheit statt Molekül) */
  ionic?: boolean;
}

const a = (el: string, x: number, y: number): LayoutAtom => ({ el, x, y });

/** Layouts je Formel (ohne Indizes-Schreibweise, z. B. „Fe2O3“) */
export const LAYOUTS: Readonly<Record<string, Layout>> = {
  H2: { atoms: [a('H', -0.5, 0), a('H', 0.5, 0)], bonds: [[0, 1]] },
  O2: { atoms: [a('O', -0.5, 0), a('O', 0.5, 0)], bonds: [[0, 1]] },
  N2: { atoms: [a('N', -0.5, 0), a('N', 0.5, 0)], bonds: [[0, 1]] },
  Cl2: { atoms: [a('Cl', -0.55, 0), a('Cl', 0.55, 0)], bonds: [[0, 1]] },
  O3: {
    atoms: [a('O', -0.8, 0.5), a('O', 0, 0), a('O', 0.8, 0.5)],
    bonds: [
      [0, 1],
      [1, 2],
    ],
  },
  H2O: {
    atoms: [a('H', -0.8, 0.55), a('O', 0, 0), a('H', 0.8, 0.55)],
    bonds: [
      [0, 1],
      [1, 2],
    ],
  },
  H2O2: {
    atoms: [a('H', -1.3, -0.45), a('O', -0.5, 0), a('O', 0.5, 0), a('H', 1.3, 0.45)],
    bonds: [
      [0, 1],
      [1, 2],
      [2, 3],
    ],
  },
  CO2: {
    atoms: [a('O', -1, 0), a('C', 0, 0), a('O', 1, 0)],
    bonds: [
      [0, 1],
      [1, 2],
    ],
  },
  CO: { atoms: [a('C', -0.5, 0), a('O', 0.5, 0)], bonds: [[0, 1]] },
  SO2: {
    atoms: [a('O', -0.85, 0.5), a('S', 0, 0), a('O', 0.85, 0.5)],
    bonds: [
      [0, 1],
      [1, 2],
    ],
  },
  SO3: {
    atoms: [a('S', 0, 0), a('O', 0, -1), a('O', -0.87, 0.5), a('O', 0.87, 0.5)],
    bonds: [
      [0, 1],
      [0, 2],
      [0, 3],
    ],
  },
  NH3: {
    atoms: [a('N', 0, -0.25), a('H', -0.85, 0.4), a('H', 0, 0.75), a('H', 0.85, 0.4)],
    bonds: [
      [0, 1],
      [0, 2],
      [0, 3],
    ],
  },
  CH4: {
    atoms: [a('C', 0, 0), a('H', -0.72, -0.72), a('H', 0.72, -0.72), a('H', -0.72, 0.72), a('H', 0.72, 0.72)],
    bonds: [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
    ],
  },
  HCl: { atoms: [a('H', -0.45, 0), a('Cl', 0.55, 0)], bonds: [[0, 1]] },
  C3H8: {
    atoms: [a('C', -1, 0), a('C', 0, 0), a('C', 1, 0), a('H', -1.95, 0), a('H', -1, -0.95), a('H', -1, 0.95), a('H', 0, -0.95), a('H', 0, 0.95), a('H', 1, -0.95), a('H', 1, 0.95), a('H', 1.95, 0)],
    bonds: [
      [0, 1],
      [1, 2],
      [0, 3],
      [0, 4],
      [0, 5],
      [1, 6],
      [1, 7],
      [2, 8],
      [2, 9],
      [2, 10],
    ],
  },
  C6H12O6: glucoseLayout(),
  Mg: { atoms: [a('Mg', 0, 0)], bonds: [] },
  Na: { atoms: [a('Na', 0, 0)], bonds: [] },
  C: { atoms: [a('C', 0, 0)], bonds: [] },
  Fe: { atoms: [a('Fe', 0, 0)], bonds: [] },
  Al: { atoms: [a('Al', 0, 0)], bonds: [] },
  Cu: { atoms: [a('Cu', 0, 0)], bonds: [] },
  Ag: { atoms: [a('Ag', 0, 0)], bonds: [] },
  S: { atoms: [a('S', 0, 0)], bonds: [] },
  MgO: { atoms: [a('Mg', -0.5, 0), a('O', 0.5, 0)], bonds: [], ionic: true },
  NaCl: { atoms: [a('Na', -0.5, 0), a('Cl', 0.55, 0)], bonds: [], ionic: true },
  CuO: { atoms: [a('Cu', -0.5, 0), a('O', 0.5, 0)], bonds: [], ionic: true },
  FeS: { atoms: [a('Fe', -0.5, 0), a('S', 0.5, 0)], bonds: [], ionic: true },
  Al2O3: {
    atoms: [a('Al', -0.5, 0.45), a('Al', 0.5, 0.45), a('O', -1, -0.45), a('O', 0, -0.45), a('O', 1, -0.45)],
    bonds: [],
    ionic: true,
  },
  Fe2O3: {
    atoms: [a('Fe', -0.5, 0.45), a('Fe', 0.5, 0.45), a('O', -1, -0.45), a('O', 0, -0.45), a('O', 1, -0.45)],
    bonds: [],
    ionic: true,
  },
  FeCl3: {
    atoms: [a('Fe', 0, 0), a('Cl', 0, -1.05), a('Cl', -0.92, 0.55), a('Cl', 0.92, 0.55)],
    bonds: [],
    ionic: true,
  },
  FeCl2: {
    atoms: [a('Cl', -1.05, 0), a('Fe', 0, 0), a('Cl', 1.05, 0)],
    bonds: [],
    ionic: true,
  },
  Ag2O: {
    atoms: [a('Ag', -1, 0), a('O', 0, 0), a('Ag', 1, 0)],
    bonds: [],
    ionic: true,
  },
};

/**
 * Glucose als Kette (Fischer-Projektion, offenkettige Form): C1 mit Aldehydgruppe oben,
 * an C2–C5 je ein H und eine OH-Gruppe, unten CH₂OH. Alle 24 Atome sind dabei.
 */
function glucoseLayout(): Layout {
  const atoms: LayoutAtom[] = [];
  const bonds: [number, number][] = [];
  const add = (el: string, x: number, y: number, to?: number) => {
    atoms.push(a(el, x, y));
    const i = atoms.length - 1;
    if (to !== undefined) bonds.push([to, i]);
    return i;
  };
  const y0 = -2.5;
  // Kohlenstoffkette
  const c: number[] = [];
  for (let i = 0; i < 6; i++) c.push(add('C', 0, y0 + i, i ? c[i - 1] : undefined));
  // C1: Aldehydgruppe (O rechts, H links)
  add('O', 0.95, y0, c[0]);
  add('H', -0.9, y0, c[0]);
  // C2–C5: OH rechts, links, rechts, rechts (D-Glucose)
  const sides = [1, -1, 1, 1];
  sides.forEach((sd, j) => {
    const ci = c[j + 1]!;
    const y = y0 + j + 1;
    const o = add('O', sd * 1, y, ci);
    add('H', sd * 1.75, y, o);
    add('H', -sd * 0.9, y, ci);
  });
  // C6: CH2OH
  const y6 = y0 + 5;
  add('H', -0.9, y6, c[5]);
  add('H', 0.9, y6, c[5]);
  const o6 = add('O', 0, y6 + 0.95, c[5]);
  add('H', 0.8, y6 + 1.35, o6);
  return { atoms, bonds };
}

/** Formel ohne Unterstriche (`Fe_2O_3` → `Fe2O3`) */
export const plain = (f: string): string => f.replace(/_/g, '');

/** Atome je Element einer Formel (über den Formel-Parser des Kerns) */
export function atomsOf(formula: string): Record<string, number> {
  return { ...parseFormula(plain(formula)).atoms };
}

/** Breite und Höhe eines Layouts (in Atomabständen, ohne Radius) */
export function layoutExtent(l: Layout): { w: number; h: number } {
  const xs = l.atoms.map((q) => q.x);
  const ys = l.atoms.map((q) => q.y);
  return {
    w: Math.max(...xs) - Math.min(...xs),
    h: Math.max(...ys) - Math.min(...ys),
  };
}

/* ------------------------------------------------------------------ */
/* Reaktionen                                                          */
/* ------------------------------------------------------------------ */

export interface Species {
  /** Formel mit Unterstrichen für Indizes, z. B. `Fe_2O_3` */
  f: string;
  name: Loc;
  /** Hinweis zur Formel (Schritt 2) */
  note?: Loc;
}

export interface Reaction {
  id: RxId;
  name: Loc;
  reactants: Species[];
  products: Species[];
  /** ausgeglichene Koeffizienten (Prüfwert; Test vergleicht mit dem Kern) */
  coef: number[];
}

export const RX_IDS = ['h2o', 'mgo', 'nacl', 'co2', 'nh3', 'hcl', 'ch4', 'c3h8', 'al2o3', 'fe2o3', 'fecl3', 'thermit', 'cuo', 'h2o2', 'ag2o'] as const;
export type RxId = (typeof RX_IDS)[number];

const DIATOMIC = (el: Loc): Loc => L(`${el.de} kommt als Molekül aus zwei Atomen vor.`, `${el.en} exists as a molecule of two atoms.`);
const sp = (f: string, name: Loc, note?: Loc): Species => ({ f, name, note });
const H2 = sp('H_2', L('Wasserstoff', 'hydrogen'), DIATOMIC(L('Wasserstoff', 'Hydrogen')));
const O2 = sp('O_2', L('Sauerstoff', 'oxygen'), DIATOMIC(L('Sauerstoff', 'Oxygen')));
const N2 = sp('N_2', L('Stickstoff', 'nitrogen'), DIATOMIC(L('Stickstoff', 'Nitrogen')));
const Cl2 = sp('Cl_2', L('Chlor', 'chlorine'), DIATOMIC(L('Chlor', 'Chlorine')));
const H2O = sp('H_2O', L('Wasser', 'water'), L('Ein Wasser-Molekül: zwei H-Atome, ein O-Atom.', 'One water molecule: two H atoms, one O atom.'));
const CO2 = sp('CO_2', L('Kohlenstoffdioxid', 'carbon dioxide'), L('„Di-oxid“: zwei O-Atome je C-Atom.', '“Di-oxide”: two O atoms per C atom.'));
const METAL = (de: string, en: string, f: string) => sp(f, L(de, en), L(`Metall: Man schreibt nur das Symbol ${f}.`, `Metal: you write just the symbol ${f}.`));
const ION = (f: string, de: string, en: string, why: Loc) => sp(f, L(de, en), why);

export const REACTIONS: Readonly<Record<RxId, Reaction>> = {
  h2o: {
    id: 'h2o',
    name: L('Knallgas: Wasserstoff + Sauerstoff', 'Oxyhydrogen: hydrogen + oxygen'),
    reactants: [H2, O2],
    products: [H2O],
    coef: [2, 1, 2],
  },
  mgo: {
    id: 'mgo',
    name: L('Magnesium verbrennt', 'Magnesium burns'),
    reactants: [METAL('Magnesium', 'magnesium', 'Mg'), O2],
    products: [ION('MgO', 'Magnesiumoxid', 'magnesium oxide', L('Mg²⁺ und O²⁻ im Verhältnis 1 : 1.', 'Mg²⁺ and O²⁻ in the ratio 1 : 1.'))],
    coef: [2, 1, 2],
  },
  nacl: {
    id: 'nacl',
    name: L('Natrium + Chlor', 'Sodium + chlorine'),
    reactants: [METAL('Natrium', 'sodium', 'Na'), Cl2],
    products: [ION('NaCl', 'Natriumchlorid', 'sodium chloride', L('Na⁺ und Cl⁻ im Verhältnis 1 : 1.', 'Na⁺ and Cl⁻ in the ratio 1 : 1.'))],
    coef: [2, 1, 2],
  },
  co2: {
    id: 'co2',
    name: L('Kohlenstoff verbrennt', 'Carbon burns'),
    reactants: [sp('C', L('Kohlenstoff', 'carbon'), L('Feststoff: Man schreibt nur das Symbol C.', 'Solid: you write just the symbol C.')), O2],
    products: [CO2],
    coef: [1, 1, 1],
  },
  nh3: {
    id: 'nh3',
    name: L('Ammoniak-Synthese', 'Ammonia synthesis'),
    reactants: [N2, H2],
    products: [sp('NH_3', L('Ammoniak', 'ammonia'), L('Ein N-Atom bindet drei H-Atome.', 'One N atom binds three H atoms.'))],
    coef: [1, 3, 2],
  },
  hcl: {
    id: 'hcl',
    name: L('Chlorknallgas', 'Hydrogen and chlorine'),
    reactants: [H2, Cl2],
    products: [sp('HCl', L('Chlorwasserstoff', 'hydrogen chloride'), L('Ein H-Atom und ein Cl-Atom.', 'One H atom and one Cl atom.'))],
    coef: [1, 1, 2],
  },
  ch4: {
    id: 'ch4',
    name: L('Erdgas (Methan) verbrennt', 'Natural gas (methane) burns'),
    reactants: [sp('CH_4', L('Methan', 'methane'), L('Ein C-Atom mit vier H-Atomen.', 'One C atom with four H atoms.')), O2],
    products: [CO2, H2O],
    coef: [1, 2, 1, 2],
  },
  c3h8: {
    id: 'c3h8',
    name: L('Propan verbrennt (Campinggas)', 'Propane burns (camping gas)'),
    reactants: [sp('C_3H_8', L('Propan', 'propane'), L('Drei C-Atome in einer Kette, acht H-Atome.', 'Three C atoms in a chain, eight H atoms.')), O2],
    products: [CO2, H2O],
    coef: [1, 5, 3, 4],
  },
  al2o3: {
    id: 'al2o3',
    name: L('Aluminium verbrennt', 'Aluminium burns'),
    reactants: [METAL('Aluminium', 'aluminium', 'Al'), O2],
    products: [ION('Al_2O_3', 'Aluminiumoxid', 'aluminium oxide', L('Al³⁺ und O²⁻: 2 · (+3) = 3 · (−2) → Al₂O₃.', 'Al³⁺ and O²⁻: 2 · (+3) = 3 · (−2) → Al₂O₃.'))],
    coef: [4, 3, 2],
  },
  fe2o3: {
    id: 'fe2o3',
    name: L('Eisen rostet (Eisen(III)-oxid)', 'Iron rusts (iron(III) oxide)'),
    reactants: [METAL('Eisen', 'iron', 'Fe'), O2],
    products: [ION('Fe_2O_3', 'Eisen(III)-oxid', 'iron(III) oxide', L('Fe³⁺ und O²⁻: 2 · (+3) = 3 · (−2) → Fe₂O₃.', 'Fe³⁺ and O²⁻: 2 · (+3) = 3 · (−2) → Fe₂O₃.'))],
    coef: [4, 3, 2],
  },
  fecl3: {
    id: 'fecl3',
    name: L('Eisen + Chlor', 'Iron + chlorine'),
    reactants: [METAL('Eisen', 'iron', 'Fe'), Cl2],
    products: [ION('FeCl_3', 'Eisen(III)-chlorid', 'iron(III) chloride', L('Fe³⁺ und drei Cl⁻.', 'Fe³⁺ and three Cl⁻.'))],
    coef: [2, 3, 2],
  },
  thermit: {
    id: 'thermit',
    name: L('Thermit-Reaktion', 'Thermite reaction'),
    reactants: [ION('Fe_2O_3', 'Eisen(III)-oxid', 'iron(III) oxide', L('Fe³⁺ und O²⁻ → Fe₂O₃.', 'Fe³⁺ and O²⁻ → Fe₂O₃.')), METAL('Aluminium', 'aluminium', 'Al')],
    products: [METAL('Eisen', 'iron', 'Fe'), ION('Al_2O_3', 'Aluminiumoxid', 'aluminium oxide', L('Al³⁺ und O²⁻ → Al₂O₃.', 'Al³⁺ and O²⁻ → Al₂O₃.'))],
    coef: [1, 2, 2, 1],
  },
  cuo: {
    id: 'cuo',
    name: L('Kupferoxid + Kohlenstoff', 'Copper oxide + carbon'),
    reactants: [
      ION('CuO', 'Kupferoxid', 'copper oxide', L('Cu²⁺ und O²⁻ im Verhältnis 1 : 1.', 'Cu²⁺ and O²⁻ in the ratio 1 : 1.')),
      sp('C', L('Kohlenstoff', 'carbon'), L('Feststoff: nur das Symbol C.', 'Solid: just the symbol C.')),
    ],
    products: [METAL('Kupfer', 'copper', 'Cu'), CO2],
    coef: [2, 1, 2, 1],
  },
  h2o2: {
    id: 'h2o2',
    name: L('Wasserstoffperoxid zerfällt', 'Hydrogen peroxide decomposes'),
    reactants: [sp('H_2O_2', L('Wasserstoffperoxid', 'hydrogen peroxide'), L('Zwei H- und zwei O-Atome – nicht Wasser!', 'Two H and two O atoms – not water!'))],
    products: [H2O, O2],
    coef: [2, 2, 1],
  },
  ag2o: {
    id: 'ag2o',
    name: L('Silberoxid zersetzen', 'Decomposing silver oxide'),
    reactants: [ION('Ag_2O', 'Silberoxid', 'silver oxide', L('Ag⁺ und O²⁻: zwei Ag⁺ je O²⁻.', 'Ag⁺ and O²⁻: two Ag⁺ per O²⁻.'))],
    products: [METAL('Silber', 'silver', 'Ag'), O2],
    coef: [2, 4, 1],
  },
};

/** Wo kommt die Reaktion vor? (Alltag, Technik, Labor) – kurze Einordnung je Reaktion */
export const CONTEXT: Readonly<Record<RxId, Loc>> = {
  h2o: L('Knallgasprobe im Labor; in Brennstoffzellen läuft dieselbe Reaktion ruhig ab.', 'Oxyhydrogen test in the lab; fuel cells run the same reaction quietly.'),
  mgo: L('Magnesiumband verbrennt mit grellweißem Licht (früher Blitzlicht).', 'Magnesium ribbon burns with a dazzling white light (once used as a camera flash).'),
  nacl: L('Natrium reagiert heftig mit Chlor – es entsteht Kochsalz.', 'Sodium reacts violently with chlorine – table salt forms.'),
  co2: L('Holzkohle glüht im Grill: Kohlenstoff verbrennt zu Kohlenstoffdioxid.', 'Charcoal glows in the barbecue: carbon burns to carbon dioxide.'),
  nh3: L('Haber-Bosch-Verfahren: Ammoniak für Dünger.', 'Haber–Bosch process: ammonia for fertiliser.'),
  hcl: L('Chlor und Wasserstoff reagieren im Licht explosionsartig.', 'Chlorine and hydrogen react explosively in light.'),
  ch4: L('Erdgas brennt im Gasherd und in der Heizung.', 'Natural gas burns in the gas cooker and the heating.'),
  c3h8: L('Propan ist Campinggas und Grillgas.', 'Propane is camping gas and barbecue gas.'),
  al2o3: L('Aluminium schützt sich selbst mit einer dünnen Oxidschicht.', 'Aluminium protects itself with a thin oxide layer.'),
  fe2o3: L(
    'Eisen verbindet sich mit Sauerstoff – vereinfacht wie beim Rosten (echter Rost enthält auch Wasser).',
    'Iron combines with oxygen – simplified as in rusting (real rust also contains water).',
  ),
  fecl3: L('Eisenwolle glüht in Chlorgas auf.', 'Iron wool glows in chlorine gas.'),
  thermit: L('Thermitschweißen von Eisenbahnschienen: flüssiges Eisen entsteht.', 'Thermite welding of railway tracks: liquid iron forms.'),
  cuo: L('Kohlenstoff nimmt dem Kupferoxid den Sauerstoff: So lässt sich Kupfer gewinnen.', 'Carbon takes the oxygen from the copper oxide: this is a way to obtain copper.'),
  h2o2: L('Wasserstoffperoxid zerfällt – mit Braunstein als Katalysator schnell.', 'Hydrogen peroxide decomposes – quickly with manganese dioxide as a catalyst.'),
  ag2o: L('Silberoxid zerfällt beim Erhitzen in Silber und Sauerstoff.', 'Silver oxide decomposes into silver and oxygen on heating.'),
};

export const allSpecies = (r: Reaction): Species[] => [...r.reactants, ...r.products];

/** Wortgleichung („Wasserstoff + Sauerstoff → Wasser“) */
export function wordEquation(r: Reaction): Loc {
  const side = (l: Species[], k: 'de' | 'en') => l.map((s) => s.name[k]).join(' + ');
  return L(`${side(r.reactants, 'de')} → ${side(r.products, 'de')}`, `${side(r.reactants, 'en')} → ${side(r.products, 'en')}`);
}

/** Formelgleichung mit Koeffizienten (Indizes als `_n`, für subText) */
export function formulaEquation(r: Reaction, k: readonly number[]): string {
  const nR = r.reactants.length;
  const term = (s: Species, c: number) => `${c === 1 ? '' : `${c} `}${s.f}`;
  return `${r.reactants.map((s, i) => term(s, k[i]!)).join(' + ')} → ${r.products.map((s, i) => term(s, k[nR + i]!)).join(' + ')}`;
}

/** Gleichung für die Werkzeuge des Kerns */
export function toEquation(r: Reaction, k: readonly number[]): Equation {
  return parseEquation(formulaEquation(r, k).replace(/_/g, ''));
}

/** Elemente in Reihenfolge des ersten Auftretens */
export function elementsOf(r: Reaction): string[] {
  const out: string[] = [];
  for (const s of allSpecies(r)) for (const el of Object.keys(atomsOf(s.f))) if (!out.includes(el)) out.push(el);
  return out;
}

export interface Tally {
  el: string;
  left: number;
  right: number;
}

/** Atome je Element links und rechts bei den Koeffizienten k */
export function tally(r: Reaction, k: readonly number[]): Tally[] {
  const nR = r.reactants.length;
  return elementsOf(r).map((el) => {
    let left = 0;
    let right = 0;
    allSpecies(r).forEach((s, i) => {
      const n = (atomsOf(s.f)[el] ?? 0) * (k[i] ?? 1);
      if (i < nR) left += n;
      else right += n;
    });
    return { el, left, right };
  });
}

/** Ausgeglichen (über `checkBalance` des Kerns) */
export function isBalanced(r: Reaction, k: readonly number[]): boolean {
  return checkBalance(toEquation(r, k)).balanced;
}

/** Kleinste ganze Koeffizienten (über `balance` des Kerns) */
export function solution(r: Reaction): number[] {
  const eq = balance(
    toEquation(
      r,
      allSpecies(r).map(() => 1),
    ),
  );
  return [...eq.reactants, ...eq.products].map((t) => t.coefficient);
}

const gcd = (x: number, y: number): number => (y === 0 ? Math.abs(x) : gcd(y, x % y));
const lcm = (x: number, y: number): number => (x * y) / gcd(x, y);

/** Ausgeglichen, aber nicht mit den kleinsten Zahlen (z. B. 4 H₂ + 2 O₂ → 4 H₂O) */
export function notSmallest(k: readonly number[]): boolean {
  return k.reduce((g, v) => gcd(g, v), 0) > 1;
}

/** Teilchen (Moleküle bzw. Formeleinheiten) links und rechts */
export function particleCount(r: Reaction, k: readonly number[]): { left: number; right: number } {
  const nR = r.reactants.length;
  let left = 0;
  let right = 0;
  k.forEach((c, i) => (i < nR ? (left += c) : (right += c)));
  return { left, right };
}

/* ------------------------------------------------------------------ */
/* Ausgleichsweg                                                       */
/* ------------------------------------------------------------------ */

export interface BalanceStep {
  el: string;
  /** Index der Species (über beide Seiten) */
  species: number;
  from: number;
  to: number;
  /** Koeffizienten nach dem Schritt */
  k: number[];
  why: Loc;
}

/**
 * Ausgleichen wie im Unterricht: Elemente, die auf jeder Seite nur in einem
 * Stoff vorkommen, zuerst (Sauerstoff und Wasserstoff zuletzt); Anzahl auf das
 * kleinste gemeinsame Vielfache bringen. Klappt das nicht, wird eine ungerade
 * Anzahl „gerade gemacht“. Am Ende wird gekürzt.
 */
export function balanceSteps(r: Reaction): BalanceStep[] {
  const species = allSpecies(r);
  const nR = r.reactants.length;
  const atoms = species.map((s) => atomsOf(s.f));
  const k = species.map(() => 1);
  const steps: BalanceStep[] = [];
  const els = elementsOf(r);
  const occur = (el: string) => species.filter((_, i) => atoms[i]![el]).length;
  const order = [...els].sort((x, y) => {
    const late = (e: string) => (e === 'O' ? 2 : e === 'H' ? 1 : 0);
    return late(x) - late(y) || occur(x) - occur(y) || els.indexOf(x) - els.indexOf(y);
  });
  const count = (el: string, side: 'l' | 'r') => species.reduce((acc, _, i) => acc + ((side === 'l') === i < nR ? (atoms[i]![el] ?? 0) * k[i]! : 0), 0);
  const holders = (el: string, side: 'l' | 'r') => species.map((_, i) => i).filter((i) => (side === 'l') === i < nR && atoms[i]![el]);
  const set = (el: string, i: number, to: number, why: Loc) => {
    steps.push({ el, species: i, from: k[i]!, to, k: [], why });
    k[i] = to;
    steps[steps.length - 1]!.k = [...k];
  };
  for (let guard = 0; guard < 30; guard++) {
    const open = order.filter((el) => count(el, 'l') !== count(el, 'r'));
    if (!open.length) break;
    let done = false;
    for (const el of open) {
      const Lc = count(el, 'l');
      const Rc = count(el, 'r');
      const hl = holders(el, 'l');
      const hr = holders(el, 'r');
      const T = lcm(Lc, Rc);
      // Seite mit einem einzigen Träger auf T bringen, wenn es aufgeht
      const tryScale = (h: number[], cur: number): boolean => {
        if (h.length !== 1 || cur === T) return true;
        const i = h[0]!;
        const per = atoms[i]![el]!;
        const rest = cur - per * k[i]!;
        if ((T - rest) % per !== 0 || T - rest <= 0) return false;
        const to = (T - rest) / per;
        set(
          el,
          i,
          to,
          L(
            `${el}: ${Lc} links, ${Rc} rechts – kgV ${T}. Koeffizient von ${pretty(species[i]!.f)} auf ${to}.`,
            `${el}: ${Lc} left, ${Rc} right – lcm ${T}. Coefficient of ${pretty(species[i]!.f)} to ${to}.`,
          ),
        );
        return true;
      };
      if (hl.length === 1 || hr.length === 1) {
        const before = steps.length;
        // Mit einem Träger auf beiden Seiten: beide auf das kgV; sonst nur die Seite mit einem Träger auf den anderen Wert
        if (hl.length === 1 && hr.length === 1) {
          tryScale(hl, Lc);
          tryScale(hr, Rc);
        } else if (hl.length === 1) {
          const i = hl[0]!;
          const per = atoms[i]![el]!;
          const rest = Lc - per * k[i]!;
          if ((Rc - rest) % per === 0 && Rc - rest > 0) {
            const to = (Rc - rest) / per;
            set(el, i, to, L(`${el}: rechts ${Rc} Atome. Koeffizient von ${pretty(species[i]!.f)} auf ${to}.`, `${el}: ${Rc} atoms on the right. Coefficient of ${pretty(species[i]!.f)} to ${to}.`));
          }
        } else {
          const i = hr[0]!;
          const per = atoms[i]![el]!;
          const rest = Rc - per * k[i]!;
          if ((Lc - rest) % per === 0 && Lc - rest > 0) {
            const to = (Lc - rest) / per;
            set(el, i, to, L(`${el}: links ${Lc} Atome. Koeffizient von ${pretty(species[i]!.f)} auf ${to}.`, `${el}: ${Lc} atoms on the left. Coefficient of ${pretty(species[i]!.f)} to ${to}.`));
          }
        }
        if (steps.length > before) {
          done = true;
          break;
        }
      }
    }
    if (done) continue;
    // gerade machen: Träger mit ungerader Anzahl verdoppeln
    const el = open[open.length - 1]!;
    const odd = species.map((_, i) => i).find((i) => atoms[i]![el] && (atoms[i]![el]! * k[i]!) % 2 === 1);
    const i = odd ?? species.findIndex((_, j) => atoms[j]![el]);
    set(
      el,
      i,
      k[i]! * 2,
      L(`${el}: Die Anzahl geht nicht auf – ${pretty(species[i]!.f)} verdoppeln (gerade machen).`, `${el}: the numbers do not fit – double ${pretty(species[i]!.f)} (make it even).`),
    );
  }
  // kürzen
  const g = k.reduce((acc, v) => gcd(acc, v), 0);
  if (g > 1) {
    const kk = k.map((v) => v / g);
    steps.push({
      el: '',
      species: -1,
      from: 0,
      to: 0,
      k: kk,
      why: L(`Alle Koeffizienten durch ${g} teilen (kleinste ganze Zahlen).`, `Divide all coefficients by ${g} (smallest whole numbers).`),
    });
  }
  return steps;
}

/** Koeffizienten nach dem Ausgleichsweg */
export function stepsResult(r: Reaction): number[] {
  const s = balanceSteps(r);
  return s.length ? s[s.length - 1]!.k : allSpecies(r).map(() => 1);
}

/* ------------------------------------------------------------------ */
/* Atom-Zuordnung für die Animation                                    */
/* ------------------------------------------------------------------ */

export interface AtomMove {
  el: string;
  /** Species-Index links, Nummer des Teilchens, Platz im Layout */
  from: { s: number; n: number; slot: number };
  to: { s: number; n: number; slot: number };
}

/**
 * Ordnet bei ausgeglichenen Koeffizienten jedem Atom links einen Platz rechts
 * zu (je Element der Reihe nach). Ungleich → `null`.
 */
export function atomMoves(r: Reaction, k: readonly number[]): AtomMove[] | null {
  if (!isBalanced(r, k)) return null;
  const nR = r.reactants.length;
  const pool: Record<string, { s: number; n: number; slot: number }[]> = {};
  r.reactants.forEach((s, si) => {
    const lay = layoutOf(s.f);
    for (let n = 0; n < k[si]!; n++) lay.atoms.forEach((q, slot) => (pool[q.el] ??= []).push({ s: si, n, slot }));
  });
  const out: AtomMove[] = [];
  r.products.forEach((s, pi) => {
    const lay = layoutOf(s.f);
    for (let n = 0; n < k[nR + pi]!; n++)
      lay.atoms.forEach((q, slot) => {
        const from = pool[q.el]!.shift()!;
        out.push({ el: q.el, from, to: { s: nR + pi, n, slot } });
      });
  });
  return out;
}

/** Ergebnis des Versuchs, eine nicht ausgeglichene Gleichung „ablaufen“ zu lassen */
export interface PartialMoves {
  /** Atome, die einen Platz rechts finden */
  moves: AtomMove[];
  /** Atome links ohne Platz rechts (bleiben übrig) */
  left: { el: string; s: number; n: number; slot: number }[];
  /** Plätze rechts ohne Atom von links (Atome fehlen) */
  missing: { el: string; s: number; n: number; slot: number }[];
}

/**
 * Wie `atomMoves`, aber auch für nicht ausgeglichene Koeffizienten: Es zeigt,
 * welche Atome übrig bleiben und welche fehlen würden. Atome entstehen nicht aus dem
 * Nichts und verschwinden nicht – darum geht so eine Gleichung nicht auf.
 */
export function partialMoves(r: Reaction, k: readonly number[]): PartialMoves {
  const nR = r.reactants.length;
  const pool: Record<string, { el: string; s: number; n: number; slot: number }[]> = {};
  r.reactants.forEach((s, si) => {
    const lay = layoutOf(s.f);
    for (let n = 0; n < k[si]!; n++) lay.atoms.forEach((q, slot) => (pool[q.el] ??= []).push({ el: q.el, s: si, n, slot }));
  });
  const moves: AtomMove[] = [];
  const missing: PartialMoves['missing'] = [];
  r.products.forEach((s, pi) => {
    const lay = layoutOf(s.f);
    for (let n = 0; n < k[nR + pi]!; n++)
      lay.atoms.forEach((q, slot) => {
        const from = pool[q.el]?.shift();
        if (from)
          moves.push({
            el: q.el,
            from: { s: from.s, n: from.n, slot: from.slot },
            to: { s: nR + pi, n, slot },
          });
        else missing.push({ el: q.el, s: nR + pi, n, slot });
      });
  });
  const left = Object.values(pool).flat();
  return { moves, left, missing };
}

/* ------------------------------------------------------------------ */
/* Hinweise beim Ausgleichen                                           */
/* ------------------------------------------------------------------ */

/**
 * Gezielter Hinweis für den nächsten Schritt: Welches Element stimmt nicht,
 * und an welchem Stoff sollte man drehen? Ausgeglichen → Hinweis zum Kürzen oder Lob.
 */
export function nextHint(r: Reaction, k: readonly number[]): Loc {
  const species = allSpecies(r);
  const nR = r.reactants.length;
  if (isBalanced(r, k)) {
    if (notSmallest(k)) {
      const g = k.reduce((acc, v) => gcd(acc, v), 0);
      return L(`Ausgeglichen. Alle Koeffizienten lassen sich durch ${g} teilen – kürze sie.`, `Balanced. All coefficients can be divided by ${g} – reduce them.`);
    }
    return L('Fertig: ausgeglichen mit den kleinsten ganzen Zahlen.', 'Done: balanced with the smallest whole numbers.');
  }
  const tl = tally(r, k);
  const open = tl.filter((q) => q.left !== q.right);
  // Elemente, die nur in je einem Stoff pro Seite stehen, zuerst; O und H zuletzt
  const holders = (el: string) => species.filter((s) => atomsOf(s.f)[el]).length;
  const late = (el: string) => (el === 'O' ? 2 : el === 'H' ? 1 : 0);
  open.sort((x, y) => late(x.el) - late(y.el) || holders(x.el) - holders(y.el));
  const q = open[0]!;
  const less = q.left < q.right ? 'l' : 'r';
  const idx = species.map((_, i) => i).filter((i) => (less === 'l') === i < nR && atomsOf(species[i]!.f)[q.el]);
  const target = idx.sort((i, j) => (atomsOf(species[j]!.f)[q.el] ?? 0) - (atomsOf(species[i]!.f)[q.el] ?? 0))[0]!;
  const sideDe = less === 'l' ? 'links' : 'rechts';
  const sideEn = less === 'l' ? 'left' : 'right';
  const name = pretty(species[target]!.f);
  return L(
    `${q.el}: ${q.left} links, ${q.right} rechts. ${sideDe[0]!.toUpperCase()}${sideDe.slice(1)} fehlen ${q.el}-Atome – erhöhe den Koeffizienten vor ${name}.`,
    `${q.el}: ${q.left} left, ${q.right} right. There are too few ${q.el} atoms on the ${sideEn} – increase the coefficient of ${name}.`,
  );
}

/* ------------------------------------------------------------------ */
/* Typische Fehler in eigenen Gleichungen                              */
/* ------------------------------------------------------------------ */

/** Elemente, die als zweiatomige Moleküle vorkommen */
export const DIATOMIC_ELEMENTS = ['H', 'N', 'O', 'F', 'Cl', 'Br', 'I'] as const;

export type DiagnosisId = 'atomgas' | 'oneside' | 'reduce' | 'charge' | 'same';

export interface Diagnosis {
  id: DiagnosisId;
  text: Loc;
}

/**
 * Sucht typische Fehler in einer eingegebenen Gleichung:
 * Gas als Einzelatom (H statt H₂), Element nur auf einer Seite, nicht gekürzt,
 * Ladung nicht ausgeglichen, gleicher Stoff links und rechts.
 */
export function diagnose(eq: Equation): Diagnosis[] {
  const out: Diagnosis[] = [];
  const terms = [...eq.reactants, ...eq.products];
  for (const t of terms) {
    const els = Object.keys(t.formula.atoms);
    const el = els[0]!;
    if (els.length === 1 && t.formula.atoms[el] === 1 && t.formula.charge === 0 && (DIATOMIC_ELEMENTS as readonly string[]).includes(el)) {
      out.push({
        id: 'atomgas',
        text: L(`${el} kommt als Molekül ${el}₂ vor – schreibe ${el}₂ statt ${el}.`, `${el} occurs as the molecule ${el}₂ – write ${el}₂ instead of ${el}.`),
      });
      break;
    }
  }
  const leftEls = new Set(eq.reactants.flatMap((t) => Object.keys(t.formula.atoms)));
  const rightEls = new Set(eq.products.flatMap((t) => Object.keys(t.formula.atoms)));
  const only = [...new Set([...leftEls, ...rightEls])].filter((el) => leftEls.has(el) !== rightEls.has(el));
  if (only.length)
    out.push({
      id: 'oneside',
      text: L(
        `${only.join(', ')} steht nur auf einer Seite. Mit Koeffizienten lässt sich das nicht ausgleichen – prüfe die Formeln.`,
        `${only.join(', ')} appears on one side only. Coefficients cannot fix this – check the formulas.`,
      ),
    });
  const ks = terms.map((t) => t.coefficient);
  const chk = checkBalance(eq);
  if (chk.balanced && notSmallest(ks))
    out.push({
      id: 'reduce',
      text: L('Alle Koeffizienten haben einen gemeinsamen Teiler – kürzen.', 'All coefficients share a common factor – reduce them.'),
    });
  if (chk.chargeDifference)
    out.push({
      id: 'charge',
      text: L('Die Ladungen links und rechts sind verschieden.', 'The charges on the left and right differ.'),
    });
  const lf = eq.reactants.map((t) => t.formula.source);
  if (eq.products.some((t) => lf.includes(t.formula.source)))
    out.push({
      id: 'same',
      text: L('Ein Stoff steht links und rechts – er reagiert dann gar nicht.', 'A substance is on both sides – then it does not react at all.'),
    });
  return out;
}

/** Layout einer Formel; unbekannte Formeln als Atom-Reihe */
export function layoutOf(f: string): Layout {
  const key = plain(f);
  const known = LAYOUTS[key];
  if (known) return known;
  const atoms: LayoutAtom[] = [];
  for (const [el, n] of Object.entries(atomsOf(key))) for (let i = 0; i < n; i++) atoms.push(a(el, 0, 0));
  const cols = Math.ceil(Math.sqrt(atoms.length));
  atoms.forEach((q, i) => {
    q.x = (i % cols) - (cols - 1) / 2;
    q.y = Math.floor(i / cols) - (Math.ceil(atoms.length / cols) - 1) / 2;
  });
  return { atoms, bonds: [] };
}

/* ------------------------------------------------------------------ */
/* Koeffizient oder Index                                              */
/* ------------------------------------------------------------------ */

export const PAIR_IDS = ['h2o', 'o2', 'co2', 'so2', 'fecl3'] as const;
export type PairId = (typeof PAIR_IDS)[number];

export interface IndexPair {
  id: PairId;
  f: string;
  name: Loc;
  /** Stoff mit geändertem Index */
  g: string;
  gName: Loc;
  /** Was den anderen Stoff ausmacht */
  about: Loc;
}

export const PAIRS: Readonly<Record<PairId, IndexPair>> = {
  h2o: {
    id: 'h2o',
    f: 'H_2O',
    name: L('Wasser', 'water'),
    g: 'H_2O_2',
    gName: L('Wasserstoffperoxid', 'hydrogen peroxide'),
    about: L('ätzend, bleicht Haare, zerfällt in Wasser und Sauerstoff', 'corrosive, bleaches hair, decomposes into water and oxygen'),
  },
  o2: {
    id: 'o2',
    f: 'O_2',
    name: L('Sauerstoff', 'oxygen'),
    g: 'O_3',
    gName: L('Ozon', 'ozone'),
    about: L('giftiges Gas mit stechendem Geruch, schützt in großer Höhe vor UV-Strahlung', 'toxic gas with a pungent smell, protects against UV radiation high in the atmosphere'),
  },
  co2: {
    id: 'co2',
    f: 'CO_2',
    name: L('Kohlenstoffdioxid', 'carbon dioxide'),
    g: 'CO',
    gName: L('Kohlenstoffmonooxid', 'carbon monoxide'),
    about: L('sehr giftiges, geruchloses Gas', 'highly toxic, odourless gas'),
  },
  so2: {
    id: 'so2',
    f: 'SO_2',
    name: L('Schwefeldioxid', 'sulfur dioxide'),
    g: 'SO_3',
    gName: L('Schwefeltrioxid', 'sulfur trioxide'),
    about: L('bildet mit Wasser Schwefelsäure', 'forms sulfuric acid with water'),
  },
  fecl3: {
    id: 'fecl3',
    f: 'FeCl_3',
    name: L('Eisen(III)-chlorid', 'iron(III) chloride'),
    g: 'FeCl_2',
    gName: L('Eisen(II)-chlorid', 'iron(II) chloride'),
    about: L('anderer Stoff mit anderer Farbe (blassgrün statt gelbbraun)', 'a different substance with a different colour (pale green instead of yellow-brown)'),
  },
};

/**
 * Die Index-Falle: Wer beim Ausgleichen den Index ändert, schreibt eine andere Reaktion
 * mit einem anderen Stoff hin. Je Paar die richtige Gleichung und die „ausgeglichene“ Falle.
 */
export interface IndexTrap {
  /** richtig ausgeglichen (nur Koeffizienten geändert) */
  right: { eq: string; k: number[] };
  /** Falle: Index geändert, damit es „aufgeht“ */
  wrong: { eq: string; k: number[] };
  /** Was die Falle chemisch bedeutet */
  meaning: Loc;
}

export const INDEX_TRAPS: Readonly<Record<PairId, IndexTrap>> = {
  h2o: {
    right: { eq: 'H_2 + O_2 → H_2O', k: [2, 1, 2] },
    wrong: { eq: 'H_2 + O_2 → H_2O_2', k: [1, 1, 1] },
    meaning: L(
      'Statt Wasser stünde Wasserstoffperoxid da – bei der Knallgasreaktion entsteht aber Wasser.',
      'Instead of water there would be hydrogen peroxide – but the oxyhydrogen reaction forms water.',
    ),
  },
  o2: {
    right: { eq: 'Mg + O_2 → MgO', k: [2, 1, 2] },
    wrong: { eq: 'Mg + O → MgO', k: [1, 1, 1] },
    meaning: L(
      'Sauerstoff kommt als Molekül O₂ vor. Lässt man den Index weg, stünden einzelne O-Atome da – die gibt es in der Luft nicht.',
      'Oxygen occurs as the molecule O₂. Dropping the subscript would mean single O atoms – they do not exist in air.',
    ),
  },
  co2: {
    right: { eq: 'C + O_2 → CO_2', k: [1, 1, 1] },
    wrong: { eq: 'C + O_2 → CO', k: [2, 1, 2] },
    meaning: L(
      '2 C + O₂ → 2 CO ist eine andere Reaktion: unvollständige Verbrennung bei Sauerstoffmangel – es entsteht giftiges Kohlenstoffmonooxid.',
      '2 C + O₂ → 2 CO is a different reaction: incomplete combustion when oxygen is short – toxic carbon monoxide forms.',
    ),
  },
  so2: {
    right: { eq: 'S + O_2 → SO_2', k: [1, 1, 1] },
    wrong: { eq: 'S + O_2 → SO_3', k: [2, 3, 2] },
    meaning: L(
      'Schwefel verbrennt an der Luft zu Schwefeldioxid. Schwefeltrioxid entsteht erst in einem zweiten Schritt mit Katalysator.',
      'Sulfur burns in air to form sulfur dioxide. Sulfur trioxide forms only in a second step with a catalyst.',
    ),
  },
  fecl3: {
    right: { eq: 'Fe + Cl_2 → FeCl_3', k: [2, 3, 2] },
    wrong: { eq: 'Fe + Cl_2 → FeCl_2', k: [1, 1, 1] },
    meaning: L(
      'Eisen und Chlor bilden Eisen(III)-chlorid. FeCl₂ ist ein anderer Stoff – „aufgehen“ allein macht eine Gleichung nicht richtig.',
      'Iron and chlorine form iron(III) chloride. FeCl₂ is a different substance – “balancing” alone does not make an equation right.',
    ),
  },
};

/** Gleichung aus Text („A + B → C“) mit Koeffizienten zusammensetzen */
export function withCoefs(eq: string, k: readonly number[]): string {
  const [l, r] = eq.split(' → ') as [string, string];
  let i = 0;
  const side = (t: string) =>
    t
      .split(' + ')
      .map((f) => {
        const c = k[i++] ?? 1;
        return c === 1 ? f : `${c} ${f}`;
      })
      .join(' + ');
  return `${side(l)} → ${side(r)}`;
}

/** Ist eine Gleichung im Text-Format mit diesen Koeffizienten ausgeglichen? */
export function textBalanced(eq: string, k: readonly number[]): boolean {
  return checkBalance(parseEquation(plain(withCoefs(eq, k)))).balanced;
}

/* ------------------------------------------------------------------ */
/* Massenprobe                                                         */
/* ------------------------------------------------------------------ */

/**
 * Masse beider Seiten, wenn jeder Koeffizient für so viele Mol steht (g).
 * Ausgeglichene Gleichung → gleiche Masse (Gesetz von der Erhaltung der Masse).
 */
export function sideMasses(r: Reaction, k: readonly number[]): { left: number; right: number } {
  const nR = r.reactants.length;
  let left = 0;
  let right = 0;
  allSpecies(r).forEach((s, i) => {
    const m = molarMass(plain(s.f)) * k[i]!;
    if (i < nR) left += m;
    else right += m;
  });
  return { left, right };
}

/** Atome in n Teilchen einer Formel */
export function atomsTimes(f: string, n: number): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [el, c] of Object.entries(atomsOf(f))) out[el] = c * n;
  return out;
}

/* ------------------------------------------------------------------ */
/* Eigene Gleichung prüfen                                             */
/* ------------------------------------------------------------------ */

export interface CheckResult {
  ok: boolean;
  /** Fehlermeldung des Parsers */
  error?: Loc;
  equation?: Equation;
  balanced?: boolean;
  tally?: Tally[];
  chargeDiff?: number;
  /** ausgeglichene Lösung (falls möglich) */
  solved?: Equation;
  solveError?: Loc;
  notSmallest?: boolean;
}

export function checkInput(input: string): CheckResult {
  const text = input.trim();
  if (!text)
    return {
      ok: false,
      error: L('Gib eine Gleichung ein, z. B. H2 + O2 -> H2O.', 'Enter an equation, e.g. H2 + O2 -> H2O.'),
    };
  let eq: Equation;
  try {
    eq = parseEquation(text);
  } catch (e) {
    return {
      ok: false,
      error: e instanceof FormulaError ? e.reason : L('Das kann ich nicht lesen.', 'I cannot read that.'),
    };
  }
  const els: string[] = [];
  for (const t of [...eq.reactants, ...eq.products]) for (const el of Object.keys(t.formula.atoms)) if (!els.includes(el)) els.push(el);
  const side = (terms: typeof eq.reactants, el: string) => terms.reduce((acc, t) => acc + (t.formula.atoms[el] ?? 0) * t.coefficient, 0);
  const tl = els.map((el) => ({
    el,
    left: side(eq.reactants, el),
    right: side(eq.products, el),
  }));
  const chk = checkBalance(eq);
  let solved: Equation | undefined;
  let solveError: Loc | undefined;
  try {
    solved = balance(eq);
  } catch (e) {
    solveError = e instanceof FormulaError ? e.reason : L('Keine Lösung gefunden.', 'No solution found.');
  }
  const ks = [...eq.reactants, ...eq.products].map((t) => t.coefficient);
  return {
    ok: true,
    equation: eq,
    balanced: chk.balanced,
    tally: tl,
    chargeDiff: chk.chargeDifference,
    solved,
    solveError,
    notSmallest: chk.balanced && notSmallest(ks),
  };
}

/* ------------------------------------------------------------------ */
/* Aufgaben                                                            */
/* ------------------------------------------------------------------ */

export const TASK_KINDS = ['count', 'missing', 'balanced', 'oxygen', 'molecules', 'index', 'combust', 'oxide', 'sum', 'side', 'predict', 'decomp'] as const;
export type TaskKind = (typeof TASK_KINDS)[number];

export interface EqTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  solution: Loc;
  predict?: boolean;
  /** Teilchenbild zur Aufgabe (Formel und Anzahl) */
  pic?: { f: string; k: number };
  /** zugehörige Reaktion (Teilchenbild nach dem Lösen) */
  rx?: RxId;
}

function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
const pickOf = <T>(r: () => number, list: readonly T[]): T => list[Math.floor(r() * list.length)]!;

function shuffle(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong.slice(0, 3)];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

/** Unicode-Tiefzahlen für Aufgabentexte (H_2O → H₂O) */
export function pretty(f: string): string {
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  return f.replace(/_(\d+)/g, (_, d: string) => [...d].map((c) => SUB[Number(c)]).join(''));
}
const eqText = (r: Reaction, k: readonly number[]) => pretty(formulaEquation(r, k));
const same = (t: string): Loc => L(t, t);

export function makeTask(n: number): EqTask {
  const idx = Math.max(1, Math.round(n)) - 1;
  const kind = TASK_KINDS[idx % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 11);
  const level: 1 | 2 = TASK_KINDS.indexOf(kind) < 6 ? 1 : 2;
  switch (kind) {
    case 'count': {
      const f = pickOf(r, ['H_2O', 'CO_2', 'NH_3', 'CH_4', 'H_2O_2', 'Al_2O_3']);
      const c = pickOf(r, [2, 3, 4, 5]);
      const at = atomsOf(f);
      const els = Object.keys(at);
      const el = pickOf(r, els);
      const ans = at[el]! * c;
      return {
        kind,
        level,
        text: L(`Wie viele ${el}-Atome stecken in ${c} ${pretty(f)}?`, `How many ${el} atoms are there in ${c} ${pretty(f)}?`),
        pic: { f, k: c },
        answer: ans,
        solution: L(`Koeffizient × Index: ${c} · ${at[el]} = ${ans}.`, `Coefficient × subscript: ${c} · ${at[el]} = ${ans}.`),
      };
    }
    case 'missing': {
      const rx = REACTIONS[pickOf(r, ['h2o', 'mgo', 'nacl', 'hcl', 'nh3'] as const)];
      const k = rx.coef;
      const hide = rx.reactants.length + rx.products.length - 1;
      const shown = k.map((v, i) => (i === hide ? '□' : v === 1 ? '' : `${v}`));
      const nR = rx.reactants.length;
      const term = (s: Species, i: number) => `${shown[i] ? `${shown[i]} ` : ''}${pretty(s.f)}`;
      const t = `${rx.reactants.map((s, i) => term(s, i)).join(' + ')} → ${rx.products.map((s, i) => term(s, nR + i)).join(' + ')}`;
      return {
        kind,
        level,
        rx: rx.id,
        text: L(`Welche Zahl gehört in das Kästchen? ${t}`, `Which number belongs in the box? ${t}`),
        answer: k[hide]!,
        solution: L(`${eqText(rx, k)} – zähle jedes Element links und rechts.`, `${eqText(rx, k)} – count every element left and right.`),
      };
    }
    case 'balanced': {
      const rx = REACTIONS[pickOf(r, ['h2o', 'mgo', 'ch4', 'nh3', 'al2o3'] as const)];
      const right = r() < 0.5;
      const k = right ? rx.coef : rx.coef.map((v, i) => (i === 0 ? v + 1 : v));
      return {
        kind,
        level,
        rx: rx.id,
        text: L(`Ist diese Gleichung ausgeglichen? ${eqText(rx, k)}`, `Is this equation balanced? ${eqText(rx, k)}`),
        choices: [L('ja', 'yes'), L('nein', 'no')],
        answer: right ? 1 : 2,
        solution: right
          ? L('Ja: Für jedes Element stehen links und rechts gleich viele Atome.', 'Yes: for every element there are equally many atoms on both sides.')
          : L(`Nein. Richtig ist ${eqText(rx, rx.coef)}.`, `No. Correct is ${eqText(rx, rx.coef)}.`),
      };
    }
    case 'oxygen': {
      const s = shuffle(r, same('O₂'), [same('O'), same('2 O'), same('O₃')]);
      return {
        kind,
        level,
        text: L('Wie schreibt man den Stoff Sauerstoff in einer Reaktionsgleichung?', 'How do you write the substance oxygen in a chemical equation?'),
        ...s,
        solution: L('O₂: Sauerstoff besteht aus Molekülen mit zwei Atomen (wie H₂, N₂, Cl₂).', 'O₂: oxygen consists of molecules with two atoms (like H₂, N₂, Cl₂).'),
      };
    }
    case 'molecules': {
      return {
        kind,
        level,
        predict: true,
        text: L(
          'Vermute zuerst: Bei 2 H₂ + O₂ → 2 H₂O – stehen links und rechts gleich viele Teilchen (Moleküle)? Prüfe danach in der Ansicht „Ausgleichen“ (Zähler „Teilchen“).',
          'Predict first: in 2 H₂ + O₂ → 2 H₂O – are there equally many particles (molecules) on both sides? Then check in the “Balancing” view (particle counter).',
        ),
        choices: [
          L('Ja, das muss so sein.', 'Yes, it has to be.'),
          L('Nein: links 3, rechts 2 Moleküle – gleich bleiben nur die Atome.', 'No: 3 molecules left, 2 right – only the atoms stay the same.'),
        ],
        answer: 2,
        solution: L('Links 3 Moleküle, rechts 2. Erhalten bleiben die Atome (4 H, 2 O), nicht die Moleküle.', '3 molecules left, 2 right. Atoms are conserved (4 H, 2 O), not molecules.'),
      };
    }
    case 'index': {
      const s = shuffle(r, same('2 H₂ + O₂ → 2 H₂O'), [same('H₂ + O₂ → H₂O₂'), same('H₂ + O → H₂O'), same('H₂ + O₂ → 2 HO')]);
      return {
        kind,
        level,
        text: L('Welche Gleichung beschreibt die Bildung von Wasser aus Wasserstoff und Sauerstoff richtig?', 'Which equation correctly describes the formation of water from hydrogen and oxygen?'),
        ...s,
        solution: L(
          '2 H₂ + O₂ → 2 H₂O. Indizes darf man nicht ändern (H₂O₂ ist Wasserstoffperoxid), und Sauerstoff steht als O₂.',
          '2 H₂ + O₂ → 2 H₂O. Subscripts must not be changed (H₂O₂ is hydrogen peroxide), and oxygen is written O₂.',
        ),
      };
    }
    case 'combust': {
      const rx = REACTIONS[pickOf(r, ['ch4', 'c3h8'] as const)];
      const k = rx.coef;
      const t = `${pretty(rx.reactants[0]!.f)} + □ O₂ → ${k[2] === 1 ? '' : k[2] + ' '}CO₂ + ${k[3]} H₂O`;
      return {
        kind,
        level,
        rx: rx.id,
        text: L(`Gleiche aus: ${t}`, `Balance: ${t}`),
        answer: k[1]!,
        solution: L(`Rechts ${2 * k[2]! + k[3]!} O-Atome, also ${k[1]} O₂: ${eqText(rx, k)}.`, `${2 * k[2]! + k[3]!} O atoms on the right, so ${k[1]} O₂: ${eqText(rx, k)}.`),
      };
    }
    case 'oxide': {
      const rx = REACTIONS[pickOf(r, ['al2o3', 'fe2o3', 'fecl3'] as const)];
      const k = rx.coef;
      const t = `□ ${pretty(rx.reactants[0]!.f)} + ${k[1]} ${pretty(rx.reactants[1]!.f)} → ${k[2]} ${pretty(rx.products[0]!.f)}`;
      return {
        kind,
        level,
        rx: rx.id,
        text: L(`Welche Zahl gehört in das Kästchen? ${t}`, `Which number belongs in the box? ${t}`),
        answer: k[0]!,
        solution: L(
          `${eqText(rx, k)}: rechts ${k[2]} · ${atomsOf(rx.products[0]!.f)[plain(rx.reactants[0]!.f)]} = ${k[0]} Metall-Atome.`,
          `${eqText(rx, k)}: on the right ${k[2]} · ${atomsOf(rx.products[0]!.f)[plain(rx.reactants[0]!.f)]} = ${k[0]} metal atoms.`,
        ),
      };
    }
    case 'sum': {
      const rx = REACTIONS[pickOf(r, ['nh3', 'al2o3', 'c3h8', 'thermit', 'ag2o', 'fecl3'] as const)];
      const sum = rx.coef.reduce((x, y) => x + y, 0);
      return {
        kind,
        level,
        rx: rx.id,
        text: L(
          `Gleiche aus und gib die Summe aller Koeffizienten an: ${pretty(
            formulaEquation(
              rx,
              rx.coef.map(() => 1),
            ),
          )}`,
          `Balance and give the sum of all coefficients: ${pretty(
            formulaEquation(
              rx,
              rx.coef.map(() => 1),
            ),
          )}`,
        ),
        answer: sum,
        solution: L(`${eqText(rx, rx.coef)}, Summe ${rx.coef.join(' + ')} = ${sum}.`, `${eqText(rx, rx.coef)}, sum ${rx.coef.join(' + ')} = ${sum}.`),
      };
    }
    case 'side': {
      const rx = REACTIONS[pickOf(r, ['c3h8', 'ch4', 'thermit', 'fe2o3'] as const)];
      const el = rx.id === 'thermit' || rx.id === 'fe2o3' ? 'O' : pickOf(r, ['O', 'H']);
      const ans = tally(rx, rx.coef).find((x) => x.el === el)!.left;
      return {
        kind,
        level,
        rx: rx.id,
        text: L(`Wie viele ${el}-Atome stehen auf jeder Seite von ${eqText(rx, rx.coef)}?`, `How many ${el} atoms are on each side of ${eqText(rx, rx.coef)}?`),
        answer: ans,
        solution: L(`Links wie rechts ${ans} ${el}-Atome.`, `${ans} ${el} atoms on the left and on the right.`),
      };
    }
    case 'predict': {
      return {
        kind,
        level,
        predict: true,
        text: L(
          'Vermute zuerst: Jemand gleicht H₂ + O₂ → H₂O aus, indem er H₂O zu H₂O₂ macht. Was ist dann rechts entstanden? Prüfe danach in der Ansicht „Koeffizient oder Index?“.',
          'Predict first: someone balances H₂ + O₂ → H₂O by turning H₂O into H₂O₂. What is then on the right? Then check in the “Coefficient or subscript?” view.',
        ),
        choices: [
          L('immer noch Wasser, nur mehr davon', 'still water, just more of it'),
          L('ein anderer Stoff: Wasserstoffperoxid', 'a different substance: hydrogen peroxide'),
          L('Wasser und Sauerstoff', 'water and oxygen'),
        ],
        answer: 2,
        solution: L(
          'Wasserstoffperoxid – ein anderer Stoff. Ein Index gehört zur Formel; ausgleichen darf man nur mit Koeffizienten: 2 H₂ + O₂ → 2 H₂O.',
          'Hydrogen peroxide – a different substance. A subscript belongs to the formula; you may only balance with coefficients: 2 H₂ + O₂ → 2 H₂O.',
        ),
      };
    }
    case 'decomp': {
      const rx = REACTIONS[pickOf(r, ['h2o2', 'ag2o'] as const)];
      const k = rx.coef;
      const t = `${k[0]} ${pretty(rx.reactants[0]!.f)} → □ ${pretty(rx.products[0]!.f)} + ${pretty(rx.products[1]!.f)}`;
      return {
        kind,
        level,
        rx: rx.id,
        text: L(`Zersetzung – welche Zahl gehört in das Kästchen? ${t}`, `Decomposition – which number belongs in the box? ${t}`),
        answer: k[1]!,
        solution: L(`${eqText(rx, k)}.`, `${eqText(rx, k)}.`),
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

export function checkTask(task: EqTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  return Math.round(x) === task.answer && Math.abs(x - Math.round(x)) < 1e-9;
}
