/**
 * Elementdaten für die Chemie-Simulationen (Ordnungszahl 1 bis 118).
 * Ab Z = 104 sind chemische Eigenschaften und Konfigurationen nur vorhergesagt (`predicted`).
 *
 * Quellen:
 * - Molare Massen: IUPAC-Standardatommassen (konventionelle Werte, gerundet);
 *   in eckigen Klammern im Lehrbuch: Massenzahl des langlebigsten Isotops (Tc, Pm, Po–Ac).
 * - Elektronegativität: Pauling-Skala (CRC Handbook of Chemistry and Physics);
 *   Edelgase He, Ne, Ar ohne Wert.
 * - Atomradius: Kovalenzradius nach Cordero et al., Dalton Trans. 2008, 2832
 *   (für Fe, Mn, Co die Low-Spin-Werte). Nur für qualitativ richtige Größen gedacht.
 * - Ionenradien: Shannon, Acta Cryst. A32 (1976) 751, Koordinationszahl 6
 *   (N³⁻: Koordinationszahl 4), Übergangsmetalle High-Spin. Bei Au⁺ und Tl⁺ weggelassen,
 *   weil sie über dem Kovalenzradius lägen (verschiedene Messgrößen).
 */

export type ElementCategory =
  | 'alkali'
  | 'alkaline-earth'
  | 'transition'
  | 'lanthanide'
  | 'actinide'
  | 'post-transition'
  | 'metalloid'
  | 'nonmetal'
  | 'halogen'
  | 'noble-gas';

export interface Ion {
  charge: number;
  /** Ionenradius in pm (Shannon, KZ 6), falls bekannt. */
  radius?: number;
}

export interface Element {
  z: number;
  symbol: string;
  name: { de: string; en: string };
  /** Molare Masse in g/mol. */
  molarMass: number;
  /** true: kein stabiles Isotop, molarMass ist die Massenzahl des langlebigsten Isotops. */
  radioactiveOnly: boolean;
  /** Elektronegativität nach Pauling, null wenn nicht definiert. */
  electronegativity: number | null;
  /** Kovalenzradius in pm; null ab Berkelium (nicht gemessen). */
  radius: number | null;
  /** Gruppe 1–18 (IUPAC); null für Ce–Lu und Th–U. */
  group: number | null;
  period: number;
  category: ElementCategory;
  /** Häufige Ionen (Schulbuchumfang), stärkste zuerst. */
  ions: Ion[];
}

type Row = [symbol: string, de: string, en: string, mass: number, en: number | null, radius: number | null, category: ElementCategory, ions?: Ion[]];

const ion = (charge: number, radius?: number): Ion => (radius === undefined ? { charge } : { charge, radius });

/** Reihenfolge = Ordnungszahl. */
const ROWS: Row[] = [
  ['H', 'Wasserstoff', 'Hydrogen', 1.008, 2.2, 31, 'nonmetal', [ion(1), ion(-1)]],
  ['He', 'Helium', 'Helium', 4.0026, null, 28, 'noble-gas'],
  ['Li', 'Lithium', 'Lithium', 6.94, 0.98, 128, 'alkali', [ion(1, 76)]],
  ['Be', 'Beryllium', 'Beryllium', 9.0122, 1.57, 96, 'alkaline-earth', [ion(2, 45)]],
  ['B', 'Bor', 'Boron', 10.81, 2.04, 84, 'metalloid'],
  ['C', 'Kohlenstoff', 'Carbon', 12.011, 2.55, 76, 'nonmetal'],
  ['N', 'Stickstoff', 'Nitrogen', 14.007, 3.04, 71, 'nonmetal', [ion(-3, 146)]],
  ['O', 'Sauerstoff', 'Oxygen', 15.999, 3.44, 66, 'nonmetal', [ion(-2, 140)]],
  ['F', 'Fluor', 'Fluorine', 18.998, 3.98, 57, 'halogen', [ion(-1, 133)]],
  ['Ne', 'Neon', 'Neon', 20.18, null, 58, 'noble-gas'],
  ['Na', 'Natrium', 'Sodium', 22.99, 0.93, 166, 'alkali', [ion(1, 102)]],
  ['Mg', 'Magnesium', 'Magnesium', 24.305, 1.31, 141, 'alkaline-earth', [ion(2, 72)]],
  ['Al', 'Aluminium', 'Aluminium', 26.982, 1.61, 121, 'post-transition', [ion(3, 53.5)]],
  ['Si', 'Silicium', 'Silicon', 28.085, 1.9, 111, 'metalloid'],
  ['P', 'Phosphor', 'Phosphorus', 30.974, 2.19, 107, 'nonmetal', [ion(-3)]],
  ['S', 'Schwefel', 'Sulfur', 32.06, 2.58, 105, 'nonmetal', [ion(-2, 184)]],
  ['Cl', 'Chlor', 'Chlorine', 35.45, 3.16, 102, 'halogen', [ion(-1, 181)]],
  ['Ar', 'Argon', 'Argon', 39.948, null, 106, 'noble-gas'],
  ['K', 'Kalium', 'Potassium', 39.098, 0.82, 203, 'alkali', [ion(1, 138)]],
  ['Ca', 'Calcium', 'Calcium', 40.078, 1.0, 176, 'alkaline-earth', [ion(2, 100)]],
  ['Sc', 'Scandium', 'Scandium', 44.956, 1.36, 170, 'transition', [ion(3, 74.5)]],
  ['Ti', 'Titan', 'Titanium', 47.867, 1.54, 160, 'transition', [ion(4, 60.5)]],
  ['V', 'Vanadium', 'Vanadium', 50.942, 1.63, 153, 'transition', [ion(3, 64), ion(5, 54)]],
  ['Cr', 'Chrom', 'Chromium', 51.996, 1.66, 139, 'transition', [ion(3, 61.5), ion(6, 44)]],
  ['Mn', 'Mangan', 'Manganese', 54.938, 1.55, 139, 'transition', [ion(2, 83), ion(7, 46)]],
  ['Fe', 'Eisen', 'Iron', 55.845, 1.83, 132, 'transition', [ion(3, 64.5), ion(2, 78)]],
  ['Co', 'Cobalt', 'Cobalt', 58.933, 1.88, 126, 'transition', [ion(2, 74.5), ion(3, 61)]],
  ['Ni', 'Nickel', 'Nickel', 58.693, 1.91, 124, 'transition', [ion(2, 69)]],
  ['Cu', 'Kupfer', 'Copper', 63.546, 1.9, 132, 'transition', [ion(2, 73), ion(1, 77)]],
  ['Zn', 'Zink', 'Zinc', 65.38, 1.65, 122, 'transition', [ion(2, 74)]],
  ['Ga', 'Gallium', 'Gallium', 69.723, 1.81, 122, 'post-transition', [ion(3, 62)]],
  ['Ge', 'Germanium', 'Germanium', 72.63, 2.01, 120, 'metalloid'],
  ['As', 'Arsen', 'Arsenic', 74.922, 2.18, 119, 'metalloid'],
  ['Se', 'Selen', 'Selenium', 78.971, 2.55, 120, 'nonmetal', [ion(-2, 198)]],
  ['Br', 'Brom', 'Bromine', 79.904, 2.96, 120, 'halogen', [ion(-1, 196)]],
  ['Kr', 'Krypton', 'Krypton', 83.798, 3.0, 116, 'noble-gas'],
  ['Rb', 'Rubidium', 'Rubidium', 85.468, 0.82, 220, 'alkali', [ion(1, 152)]],
  ['Sr', 'Strontium', 'Strontium', 87.62, 0.95, 195, 'alkaline-earth', [ion(2, 118)]],
  ['Y', 'Yttrium', 'Yttrium', 88.906, 1.22, 190, 'transition', [ion(3, 90)]],
  ['Zr', 'Zirconium', 'Zirconium', 91.224, 1.33, 175, 'transition', [ion(4, 72)]],
  ['Nb', 'Niob', 'Niobium', 92.906, 1.6, 164, 'transition'],
  ['Mo', 'Molybdän', 'Molybdenum', 95.95, 2.16, 154, 'transition'],
  ['Tc', 'Technetium', 'Technetium', 98, 1.9, 147, 'transition'],
  ['Ru', 'Ruthenium', 'Ruthenium', 101.07, 2.2, 146, 'transition'],
  ['Rh', 'Rhodium', 'Rhodium', 102.91, 2.28, 142, 'transition'],
  ['Pd', 'Palladium', 'Palladium', 106.42, 2.2, 139, 'transition', [ion(2, 86)]],
  ['Ag', 'Silber', 'Silver', 107.87, 1.93, 145, 'transition', [ion(1, 115)]],
  ['Cd', 'Cadmium', 'Cadmium', 112.41, 1.69, 144, 'transition', [ion(2, 95)]],
  ['In', 'Indium', 'Indium', 114.82, 1.78, 142, 'post-transition', [ion(3, 80)]],
  ['Sn', 'Zinn', 'Tin', 118.71, 1.96, 139, 'post-transition', [ion(2), ion(4, 69)]],
  ['Sb', 'Antimon', 'Antimony', 121.76, 2.05, 139, 'metalloid'],
  ['Te', 'Tellur', 'Tellurium', 127.6, 2.1, 138, 'metalloid', [ion(-2, 221)]],
  ['I', 'Iod', 'Iodine', 126.9, 2.66, 139, 'halogen', [ion(-1, 220)]],
  ['Xe', 'Xenon', 'Xenon', 131.29, 2.6, 140, 'noble-gas'],
  ['Cs', 'Caesium', 'Caesium', 132.91, 0.79, 244, 'alkali', [ion(1, 167)]],
  ['Ba', 'Barium', 'Barium', 137.33, 0.89, 215, 'alkaline-earth', [ion(2, 135)]],
  ['La', 'Lanthan', 'Lanthanum', 138.91, 1.1, 207, 'lanthanide', [ion(3, 103)]],
  ['Ce', 'Cer', 'Cerium', 140.12, 1.12, 204, 'lanthanide', [ion(3, 101), ion(4, 87)]],
  ['Pr', 'Praseodym', 'Praseodymium', 140.91, 1.13, 203, 'lanthanide', [ion(3, 99)]],
  ['Nd', 'Neodym', 'Neodymium', 144.24, 1.14, 201, 'lanthanide', [ion(3, 98.3)]],
  ['Pm', 'Promethium', 'Promethium', 145, 1.13, 199, 'lanthanide', [ion(3, 97)]],
  ['Sm', 'Samarium', 'Samarium', 150.36, 1.17, 198, 'lanthanide', [ion(3, 95.8)]],
  ['Eu', 'Europium', 'Europium', 151.96, 1.2, 198, 'lanthanide', [ion(3, 94.7), ion(2, 117)]],
  ['Gd', 'Gadolinium', 'Gadolinium', 157.25, 1.2, 196, 'lanthanide', [ion(3, 93.8)]],
  ['Tb', 'Terbium', 'Terbium', 158.93, 1.1, 194, 'lanthanide', [ion(3, 92.3)]],
  ['Dy', 'Dysprosium', 'Dysprosium', 162.5, 1.22, 192, 'lanthanide', [ion(3, 91.2)]],
  ['Ho', 'Holmium', 'Holmium', 164.93, 1.23, 192, 'lanthanide', [ion(3, 90.1)]],
  ['Er', 'Erbium', 'Erbium', 167.26, 1.24, 189, 'lanthanide', [ion(3, 89)]],
  ['Tm', 'Thulium', 'Thulium', 168.93, 1.25, 190, 'lanthanide', [ion(3, 88)]],
  ['Yb', 'Ytterbium', 'Ytterbium', 173.05, 1.1, 187, 'lanthanide', [ion(3, 86.8)]],
  ['Lu', 'Lutetium', 'Lutetium', 174.97, 1.27, 187, 'lanthanide', [ion(3, 86.1)]],
  ['Hf', 'Hafnium', 'Hafnium', 178.49, 1.3, 175, 'transition'],
  ['Ta', 'Tantal', 'Tantalum', 180.95, 1.5, 170, 'transition'],
  ['W', 'Wolfram', 'Tungsten', 183.84, 2.36, 162, 'transition'],
  ['Re', 'Rhenium', 'Rhenium', 186.21, 1.9, 151, 'transition'],
  ['Os', 'Osmium', 'Osmium', 190.23, 2.2, 144, 'transition'],
  ['Ir', 'Iridium', 'Iridium', 192.22, 2.2, 141, 'transition'],
  ['Pt', 'Platin', 'Platinum', 195.08, 2.28, 136, 'transition', [ion(2, 80)]],
  ['Au', 'Gold', 'Gold', 196.97, 2.54, 136, 'transition', [ion(3, 85), ion(1)]],
  ['Hg', 'Quecksilber', 'Mercury', 200.59, 2.0, 132, 'transition', [ion(2, 102)]],
  ['Tl', 'Thallium', 'Thallium', 204.38, 1.62, 145, 'post-transition', [ion(1)]],
  ['Pb', 'Blei', 'Lead', 207.2, 2.33, 146, 'post-transition', [ion(2, 119), ion(4, 77.5)]],
  ['Bi', 'Bismut', 'Bismuth', 208.98, 2.02, 148, 'post-transition', [ion(3, 103)]],
  ['Po', 'Polonium', 'Polonium', 209, 2.0, 140, 'post-transition'],
  ['At', 'Astat', 'Astatine', 210, 2.2, 150, 'halogen'],
  ['Rn', 'Radon', 'Radon', 222, null, 150, 'noble-gas'],
  ['Fr', 'Francium', 'Francium', 223, 0.7, 260, 'alkali', [ion(1, 180)]],
  ['Ra', 'Radium', 'Radium', 226, 0.9, 221, 'alkaline-earth', [ion(2, 148)]],
  ['Ac', 'Actinium', 'Actinium', 227, 1.1, 215, 'actinide', [ion(3, 112)]],
  ['Th', 'Thorium', 'Thorium', 232.04, 1.3, 206, 'actinide', [ion(4, 94)]],
  ['Pa', 'Protactinium', 'Protactinium', 231.04, 1.5, 200, 'actinide'],
  ['U', 'Uran', 'Uranium', 238.03, 1.38, 196, 'actinide', [ion(6, 73), ion(4, 89)]],  // Ab hier nur künstlich hergestellt; molare Masse = Massenzahl des langlebigsten Isotops.
  ['Np', 'Neptunium', 'Neptunium', 237, 1.36, 190, 'actinide'],
  ['Pu', 'Plutonium', 'Plutonium', 244, 1.28, 187, 'actinide'],
  ['Am', 'Americium', 'Americium', 243, 1.13, 180, 'actinide'],
  ['Cm', 'Curium', 'Curium', 247, 1.28, 169, 'actinide'],
  ['Bk', 'Berkelium', 'Berkelium', 247, 1.3, null, 'actinide'],
  ['Cf', 'Californium', 'Californium', 251, 1.3, null, 'actinide'],
  ['Es', 'Einsteinium', 'Einsteinium', 252, 1.3, null, 'actinide'],
  ['Fm', 'Fermium', 'Fermium', 257, 1.3, null, 'actinide'],
  ['Md', 'Mendelevium', 'Mendelevium', 258, 1.3, null, 'actinide'],
  ['No', 'Nobelium', 'Nobelium', 259, 1.3, null, 'actinide'],
  ['Lr', 'Lawrencium', 'Lawrencium', 266, 1.3, null, 'actinide'],
  ['Rf', 'Rutherfordium', 'Rutherfordium', 267, null, null, 'transition'],
  ['Db', 'Dubnium', 'Dubnium', 268, null, null, 'transition'],
  ['Sg', 'Seaborgium', 'Seaborgium', 269, null, null, 'transition'],
  ['Bh', 'Bohrium', 'Bohrium', 270, null, null, 'transition'],
  ['Hs', 'Hassium', 'Hassium', 269, null, null, 'transition'],
  ['Mt', 'Meitnerium', 'Meitnerium', 278, null, null, 'transition'],
  ['Ds', 'Darmstadtium', 'Darmstadtium', 281, null, null, 'transition'],
  ['Rg', 'Roentgenium', 'Roentgenium', 282, null, null, 'transition'],
  ['Cn', 'Copernicium', 'Copernicium', 285, null, null, 'transition'],
  ['Nh', 'Nihonium', 'Nihonium', 286, null, null, 'post-transition'],
  ['Fl', 'Flerovium', 'Flerovium', 289, null, null, 'post-transition'],
  ['Mc', 'Moscovium', 'Moscovium', 290, null, null, 'post-transition'],
  ['Lv', 'Livermorium', 'Livermorium', 293, null, null, 'post-transition'],
  ['Ts', 'Tenness', 'Tennessine', 294, null, null, 'halogen'],
  ['Og', 'Oganesson', 'Oganesson', 294, null, null, 'noble-gas'],
];

/** Elemente ohne stabiles Isotop (molare Masse = Massenzahl des langlebigsten Isotops). */
const RADIOACTIVE_ONLY = new Set(['Tc', 'Pm', 'Po', 'At', 'Rn', 'Fr', 'Ra', 'Ac']);
/** Ab dieser Ordnungszahl: alle Isotope radioaktiv, nur künstlich hergestellt. */
export const SYNTHETIC_FROM = 93;
/** Ab dieser Ordnungszahl: Eigenschaften und Elektronenkonfiguration nur vorhergesagt. */
export const PREDICTED_FROM = 104;

/** Periode aus der Ordnungszahl. */
function periodOf(z: number): number {
  const ends = [2, 10, 18, 36, 54, 86, 118];
  return ends.findIndex((end) => z <= end) + 1;
}

/** Gruppe 1–18 aus der Ordnungszahl; La und Ac in Gruppe 3, übrige f-Elemente ohne Gruppe. */
function groupOf(z: number): number | null {
  if (z === 1) return 1;
  if (z === 2) return 18;
  if (z <= 18) {
    const pos = (z - 2) % 8 || 8; // 1..8 innerhalb von Periode 2 und 3
    return pos <= 2 ? pos : pos + 10;
  }
  const start = [18, 36, 54, 86][periodOf(z) - 4]!;
  let pos = z - start; // 1..18 (Periode 4/5) bzw. 1..32 (Periode 6/7)
  if (z >= 55) {
    if (pos === 3) return 3; // La, Ac
    if (pos <= 2) return pos;
    if (pos <= 17) return null; // Ce–Lu, Th–Lr
    pos -= 14;
  }
  return pos;
}

export const ELEMENTS: readonly Element[] = ROWS.map(([symbol, de, en, molarMass, electronegativity, radius, category, ions], i) => {
  const z = i + 1;
  return {
    z,
    symbol,
    name: { de, en },
    molarMass,
    radioactiveOnly: RADIOACTIVE_ONLY.has(symbol) || z >= SYNTHETIC_FROM,
    electronegativity,
    radius,
    group: groupOf(z),
    period: periodOf(z),
    category,
    ions: ions ?? [],
  };
});

const BY_SYMBOL = new Map(ELEMENTS.map((e) => [e.symbol, e]));

/** Element zum Symbol (Groß-/Kleinschreibung wie im Periodensystem), sonst undefined. */
export function elementBySymbol(symbol: string): Element | undefined {
  return BY_SYMBOL.get(symbol);
}

/** Element zur Ordnungszahl (1–118), sonst undefined. */
export function elementByZ(z: number): Element | undefined {
  return ELEMENTS[z - 1];
}

/** Hauptgruppe I–VIII als Zahl 1–8 (Schulzählung), null für Nebengruppen und f-Elemente. */
export function mainGroup(element: Element): number | null {
  const g = element.group;
  if (g === null) return null;
  if (g <= 2) return g;
  if (g >= 13) return g - 10;
  return null;
}

/** Valenzelektronen eines Hauptgruppenelements (He: 2), sonst null. */
export function valenceElectrons(element: Element): number | null {
  if (element.z === 2) return 2;
  return mainGroup(element);
}

/** Unterschalen in Aufbaureihenfolge (Madelung-Regel). */
const SUBSHELLS: [n: number, l: number][] = [
  [1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [4, 0], [3, 2], [4, 1], [5, 0], [4, 2], [5, 1],
  [6, 0], [4, 3], [5, 2], [6, 1], [7, 0], [5, 3], [6, 2], [7, 1],
];
const L_LETTER = ['s', 'p', 'd', 'f'];

/**
 * Abweichungen von der Madelung-Regel (gemessene Grundzustände):
 * Ordnungszahl → Änderungen je Unterschale, z. B. Cr: 4s¹ 3d⁵ statt 4s² 3d⁴.
 */
const EXCEPTIONS: Record<number, Record<string, number>> = {
  24: { '4s': -1, '3d': 1 },
  29: { '4s': -1, '3d': 1 },
  41: { '5s': -1, '4d': 1 },
  42: { '5s': -1, '4d': 1 },
  44: { '5s': -1, '4d': 1 },
  45: { '5s': -1, '4d': 1 },
  46: { '5s': -2, '4d': 2 },
  47: { '5s': -1, '4d': 1 },
  57: { '4f': -1, '5d': 1 },
  58: { '4f': -1, '5d': 1 },
  64: { '4f': -1, '5d': 1 },
  78: { '6s': -1, '5d': 1 },
  79: { '6s': -1, '5d': 1 },
  89: { '5f': -1, '6d': 1 },
  90: { '5f': -2, '6d': 2 },
  91: { '5f': -1, '6d': 1 },
  92: { '5f': -1, '6d': 1 },
  93: { '5f': -1, '6d': 1 },
  96: { '5f': -1, '6d': 1 },
  103: { '6d': -1, '7p': 1 },
};

export interface Subshell {
  n: number;
  /** s, p, d oder f */
  l: string;
  electrons: number;
}

/** Elektronenkonfiguration im Grundzustand (Aufbaureihenfolge, Ausnahmen berücksichtigt). */
export function electronConfiguration(z: number): Subshell[] {
  const result: Subshell[] = [];
  let left = z;
  for (const [n, l] of SUBSHELLS) {
    if (left <= 0) break;
    const take = Math.min(left, 2 * (2 * l + 1));
    result.push({ n, l: L_LETTER[l]!, electrons: take });
    left -= take;
  }
  const fix = EXCEPTIONS[z];
  if (fix) {
    for (const [key, delta] of Object.entries(fix)) {
      const n = Number(key[0]);
      const l = key[1]!;
      const entry = result.find((s) => s.n === n && s.l === l);
      if (entry) entry.electrons += delta;
      else result.push({ n, l, electrons: delta });
    }
  }
  return result.filter((s) => s.electrons > 0);
}

/** Elektronenzahl je Schale (n = 1, 2, …), z. B. Fe → [2, 8, 14, 2]. */
export function shellOccupancy(z: number): number[] {
  const shells: number[] = [];
  for (const s of electronConfiguration(z)) shells[s.n - 1] = (shells[s.n - 1] ?? 0) + s.electrons;
  return Array.from(shells, (v) => v ?? 0);
}

/** Konfiguration als Text, z. B. „1s² 2s² 2p⁶“ (Unterschalen nach n sortiert). */
export function configurationText(z: number): string {
  const sup = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const order = (s: Subshell) => s.n * 10 + L_LETTER.indexOf(s.l);
  return electronConfiguration(z)
    .sort((a, b) => order(a) - order(b))
    .map((s) => `${s.n}${s.l}${String(s.electrons).replace(/\d/g, (d) => sup[Number(d)]!)}`)
    .join(' ');
}
