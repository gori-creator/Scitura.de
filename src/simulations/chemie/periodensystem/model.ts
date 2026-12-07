/**
 * Rechenlogik für das interaktive Periodensystem: Lage der Elemente in der
 * Tafel, Blöcke, Eigenschaften für Farbkarten und Trends, Ionen und
 * Salzformeln, Elementfamilien, Energiestufen (aufeinanderfolgende
 * Ionisierungsenergien) und Übungsaufgaben.
 *
 * Elementdaten kommen aus dem Chemie-Kern (`ELEMENTS`, `ELEMENT_PROPERTIES`).
 */
import {
  configurationText,
  electronConfiguration,
  ELEMENTS,
  elementByZ,
  elementProperties,
  mainGroup,
  PREDICTED_FROM,
  shellOccupancy,
  stateAt,
  valenceElectrons,
  type Element,
  type ElementCategory,
  type StateOfMatter,
} from '../../../sim-core/chem';

export type Lang = 'de' | 'en';
type Text = { de: string; en: string };
const T = (de: string, en: string): Text => ({ de, en });

/* ------------------------------------------------------------------ */
/* Lage in der Tafel                                                   */
/* ------------------------------------------------------------------ */

/** Zeile und Spalte in der Tafel: Zeilen 1–7 Perioden, 8 und 9 die f-Reihen (Ce–Lu, Th–Lr). */
export interface Cell {
  row: number;
  col: number;
}

/** Position eines Elements in der 18-spaltigen Tafel mit ausgelagerten f-Reihen. */
export function cellOf(z: number): Cell {
  const e = elementByZ(z);
  if (!e) throw new Error(`Ordnungszahl ${z} unbekannt`);
  if (e.group !== null) return { row: e.period, col: e.group };
  // f-Elemente: Ce (58) … Lu (71) → Zeile 8, Th (90) … Lr (103) → Zeile 9, Spalten 4 … 17
  const first = e.period === 6 ? 58 : 90;
  return { row: e.period === 6 ? 8 : 9, col: 4 + (z - first) };
}

/** Ordnungszahl an einer Zelle oder null (leere Zelle). */
export function zAt(row: number, col: number): number | null {
  for (const e of ELEMENTS) {
    const c = cellOf(e.z);
    if (c.row === row && c.col === col) return e.z;
  }
  return null;
}

export type Block = 's' | 'p' | 'd' | 'f';

/** Block nach der Stellung in der Tafel (He im s-Block; La, Ac in Gruppe 3 → d). */
export function blockOf(z: number): Block {
  const e = elementByZ(z)!;
  if (e.group === null) return 'f';
  if (z === 2 || e.group <= 2) return 's';
  if (e.group >= 13) return 'p';
  return 'd';
}

export type MetalClass = 'metal' | 'metalloid' | 'nonmetal';

/** Einordnung als Metall, Halbmetall oder Nichtmetall (aus der Kategorie). */
export function metalClass(z: number): MetalClass {
  const c = elementByZ(z)!.category;
  if (c === 'metalloid') return 'metalloid';
  if (c === 'nonmetal' || c === 'halogen' || c === 'noble-gas') return 'nonmetal';
  return 'metal';
}

/** true: Eigenschaften nur vorhergesagt (ab Rutherfordium). */
export const predicted = (z: number): boolean => z >= PREDICTED_FROM;

/* ------------------------------------------------------------------ */
/* Eigenschaften für Farbkarten und Trends                             */
/* ------------------------------------------------------------------ */

export type PropertyKey = 'radius' | 'ie' | 'en' | 'ea' | 'mp' | 'bp' | 'density' | 'mass';

export interface PropertyInfo {
  key: PropertyKey;
  name: Text;
  unit: string;
  /** Logarithmische Farbskala (z. B. Dichte mit Gasen). */
  log: boolean;
  /** Nachkommastellen für die Anzeige. */
  digits: number;
}

export const PROPERTIES: Record<PropertyKey, PropertyInfo> = {
  radius: { key: 'radius', name: T('Atomradius', 'Atomic radius'), unit: 'pm', log: false, digits: 0 },
  ie: { key: 'ie', name: T('1. Ionisierungsenergie', '1st ionisation energy'), unit: 'kJ/mol', log: false, digits: 0 },
  en: { key: 'en', name: T('Elektronegativität', 'Electronegativity'), unit: '', log: false, digits: 2 },
  ea: { key: 'ea', name: T('Elektronenaffinität', 'Electron affinity'), unit: 'kJ/mol', log: false, digits: 0 },
  mp: { key: 'mp', name: T('Schmelztemperatur', 'Melting point'), unit: '°C', log: false, digits: 0 },
  bp: { key: 'bp', name: T('Siedetemperatur', 'Boiling point'), unit: '°C', log: false, digits: 0 },
  density: { key: 'density', name: T('Dichte', 'Density'), unit: 'g/cm³', log: true, digits: 2 },
  mass: { key: 'mass', name: T('Molare Masse', 'Molar mass'), unit: 'g/mol', log: false, digits: 2 },
};

/** Wert einer Eigenschaft oder null (unbekannt bzw. nicht definiert). */
export function propertyValue(z: number, key: PropertyKey): number | null {
  const e = elementByZ(z);
  const p = elementProperties(z);
  if (!e || !p) return null;
  switch (key) {
    case 'radius':
      return e.radius;
    case 'en':
      return e.electronegativity;
    case 'ie':
      return p.ionization;
    case 'ea':
      return p.electronAffinity;
    case 'mp':
      return p.sublimes ? null : p.meltingPoint;
    case 'bp':
      return p.boilingPoint;
    case 'density':
      return p.density;
    case 'mass':
      return e.molarMass;
  }
}

/** Kleinster und größter bekannter Wert einer Eigenschaft (über alle Elemente). */
export function propertyRange(key: PropertyKey): [number, number] {
  let lo = Infinity;
  let hi = -Infinity;
  for (const e of ELEMENTS) {
    const v = propertyValue(e.z, key);
    if (v === null) continue;
    if (PROPERTIES[key].log && v <= 0) continue;
    lo = Math.min(lo, v);
    hi = Math.max(hi, v);
  }
  return [lo, hi];
}

/** Wert auf 0 … 1 für die Farbskala (log bei Dichte), null wenn unbekannt. */
export function propertyLevel(z: number, key: PropertyKey): number | null {
  const v = propertyValue(z, key);
  if (v === null) return null;
  const [lo, hi] = propertyRange(key);
  if (PROPERTIES[key].log) {
    if (v <= 0) return 0;
    return (Math.log10(v) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo));
  }
  return (v - lo) / (hi - lo);
}

/** Elemente einer Periode (Hauptgruppen und Nebengruppen, ohne f-Elemente). */
export function periodMembers(period: number): number[] {
  return ELEMENTS.filter((e) => e.period === period && e.group !== null).map((e) => e.z);
}

/** Elemente einer Gruppe 1–18. */
export function groupMembers(group: number): number[] {
  return ELEMENTS.filter((e) => e.group === group).map((e) => e.z);
}

/**
 * Trendrichtung einer Eigenschaft in der Tafel: Vorzeichen der Änderung nach
 * rechts in der Periode und nach unten in der Gruppe (Hauptgruppen).
 * null, wenn es keinen einfachen Trend gibt (Schmelz-/Siedetemperatur, Dichte).
 */
export function trendDirection(key: PropertyKey): { right: 1 | -1; down: 1 | -1 } | null {
  if (key === 'radius') return { right: -1, down: 1 };
  if (key === 'ie' || key === 'en') return { right: 1, down: -1 };
  if (key === 'ea') return { right: 1, down: -1 };
  if (key === 'mass') return { right: 1, down: 1 };
  return null;
}

/** Ausnahme vom Trend: Paar benachbarter Elemente, bei dem der Wert gegen den Trend läuft. */
export interface TrendException {
  a: number;
  b: number;
  why: Text;
}

/** Benannte Ausnahmen je Eigenschaft (mit Begründung). */
export function trendExceptions(key: PropertyKey): TrendException[] {
  if (key === 'ie') {
    return [
      { a: 4, b: 5, why: T('B < Be: Das 2p-Elektron von Bor ist energiereicher und wird von 2s abgeschirmt.', 'B < Be: boron’s 2p electron is higher in energy and shielded by 2s.') },
      { a: 7, b: 8, why: T('O < N: Im 2p-Orbital von Sauerstoff sitzt ein Elektronenpaar, die Abstoßung erleichtert die Abgabe.', 'O < N: oxygen has a paired 2p electron; the repulsion makes removal easier.') },
      { a: 12, b: 13, why: T('Al < Mg: wie Be/B, das 3p-Elektron ist leichter abzugeben.', 'Al < Mg: like Be/B, the 3p electron is easier to remove.') },
      { a: 15, b: 16, why: T('S < P: wie N/O, erstes gepaartes 3p-Elektron.', 'S < P: like N/O, first paired 3p electron.') },
    ];
  }
  if (key === 'ea') {
    return [
      { a: 9, b: 17, why: T('Cl > F: Das kleine Fluoratom ist dicht besetzt, das zusätzliche Elektron wird stärker abgestoßen.', 'Cl > F: the small fluorine atom is crowded; the extra electron is repelled more.') },
      { a: 6, b: 7, why: T('N ≈ 0: halb besetzte 2p-Unterschale ist besonders stabil.', 'N ≈ 0: the half-filled 2p subshell is particularly stable.') },
    ];
  }
  if (key === 'radius') {
    return [{ a: 13, b: 31, why: T('Ga ≈ Al: Die zehn 3d-Elektronen schirmen die Kernladung schlecht ab (d-Block-Kontraktion).', 'Ga ≈ Al: the ten 3d electrons shield the nuclear charge poorly (d-block contraction).') }];
  }
  if (key === 'mass') {
    return [
      { a: 18, b: 19, why: T('K < Ar: Argon besteht überwiegend aus dem schweren Isotop ⁴⁰Ar.', 'K < Ar: argon is mostly the heavy isotope ⁴⁰Ar.') },
      { a: 27, b: 28, why: T('Ni < Co: Nickel enthält viel leichtes ⁵⁸Ni.', 'Ni < Co: nickel contains a lot of light ⁵⁸Ni.') },
      { a: 52, b: 53, why: T('I < Te: Tellur hat viele schwere Isotope. Mendelejew stellte die beiden nach ihren Eigenschaften um.', 'I < Te: tellurium has many heavy isotopes. Mendeleev swapped them by their properties.') },
    ];
  }
  return [];
}

/* ------------------------------------------------------------------ */
/* Ionen und Salze                                                     */
/* ------------------------------------------------------------------ */

/** Typische Ionenladung eines Hauptgruppenelements aus der Gruppe (Edelgaskonfiguration), sonst null. */
export function mainGroupCharge(z: number): number | null {
  const e = elementByZ(z)!;
  const g = mainGroup(e);
  if (g === null || z === 1 || predicted(z)) return null;
  if (g <= 3) return metalClass(z) === 'nonmetal' || z === 5 ? null : g;
  if (g >= 5 && g <= 7) return metalClass(z) === 'nonmetal' ? g - 8 : null;
  return null;
}

/** Elektronenzahl je Schale eines Ions (Elektronen werden von außen entfernt bzw. aufgefüllt). */
export function ionShells(z: number, charge: number): number[] {
  const n = z - charge;
  if (n <= 0) return [];
  // Anionen: Elektronen werden aufgefüllt (Edelgaskonfiguration)
  if (charge <= 0) return shellOccupancy(n);
  {
    // Übergangsmetalle geben zuerst die äußeren s-Elektronen ab (Fe²⁺: 2, 8, 14)
    const atom = shellOccupancy(z);
    const out = atom.slice();
    let left = charge;
    for (let i = out.length - 1; i >= 0 && left > 0; i--) {
      const take = Math.min(out[i]!, left);
      out[i]! -= take;
      left -= take;
    }
    while (out.length && out[out.length - 1] === 0) out.pop();
    return out;
  }
}

/** Größter gemeinsamer Teiler. */
function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

export interface Salt {
  /** Anzahl Kationen und Anionen in der Formeleinheit. */
  nCation: number;
  nAnion: number;
  cationCharge: number;
  anionCharge: number;
  /** Formel als Text mit tiefgestellten Ziffern, z. B. „Al₂O₃“. */
  formula: string;
  /** Formel in ASCII, z. B. „Al2O3“ (für Gleichungsprüfung). */
  ascii: string;
  /** Kleinstes gemeinsames Vielfaches der Ladungsbeträge = übertragene Elektronen je Formeleinheit. */
  electrons: number;
}

const SUB = '₀₁₂₃₄₅₆₇₈₉';
const subscript = (n: number) => (n === 1 ? '' : String(n).replace(/\d/g, (d) => SUB[Number(d)]!));

/** Salzformel aus Kation (Ladung > 0) und Anion (Ladung < 0) über den Ladungsausgleich. */
export function saltFormula(metal: string, cationCharge: number, nonmetal: string, anionCharge: number): Salt {
  const a = Math.abs(anionCharge);
  const lcm = (cationCharge * a) / gcd(cationCharge, a);
  const nCation = lcm / cationCharge;
  const nAnion = lcm / a;
  return {
    nCation,
    nAnion,
    cationCharge,
    anionCharge,
    formula: `${metal}${subscript(nCation)}${nonmetal}${subscript(nAnion)}`,
    ascii: `${metal}${nCation === 1 ? '' : nCation}${nonmetal}${nAnion === 1 ? '' : nAnion}`,
    electrons: lcm,
  };
}

/** Metalle für den Salz-Baukasten mit ihren Ionenladungen (Übergangsmetalle mit zwei Möglichkeiten). */
export const SALT_METALS: { symbol: string; charges: number[] }[] = [
  { symbol: 'Li', charges: [1] },
  { symbol: 'Na', charges: [1] },
  { symbol: 'K', charges: [1] },
  { symbol: 'Mg', charges: [2] },
  { symbol: 'Ca', charges: [2] },
  { symbol: 'Ba', charges: [2] },
  { symbol: 'Al', charges: [3] },
  { symbol: 'Zn', charges: [2] },
  { symbol: 'Ag', charges: [1] },
  { symbol: 'Fe', charges: [3, 2] },
  { symbol: 'Cu', charges: [2, 1] },
];

/** Nichtmetalle für den Salz-Baukasten mit Anion-Namen. */
export const SALT_NONMETALS: { symbol: string; charge: number; anion: Text }[] = [
  { symbol: 'F', charge: -1, anion: T('fluorid', 'fluoride') },
  { symbol: 'Cl', charge: -1, anion: T('chlorid', 'chloride') },
  { symbol: 'Br', charge: -1, anion: T('bromid', 'bromide') },
  { symbol: 'I', charge: -1, anion: T('iodid', 'iodide') },
  { symbol: 'O', charge: -2, anion: T('oxid', 'oxide') },
  { symbol: 'S', charge: -2, anion: T('sulfid', 'sulfide') },
  { symbol: 'N', charge: -3, anion: T('nitrid', 'nitride') },
];

const ROMAN = ['', 'I', 'II', 'III', 'IV'];

/** Name des Salzes, z. B. „Aluminiumoxid“, „Eisen(III)-chlorid“ / „iron(III) chloride“. */
export function saltName(metal: string, charge: number, nonmetal: string, lang: Lang): string {
  const m = ELEMENTS.find((e) => e.symbol === metal)!;
  const nm = SALT_NONMETALS.find((x) => x.symbol === nonmetal)!;
  const multi = (SALT_METALS.find((x) => x.symbol === metal)?.charges.length ?? 1) > 1;
  if (lang === 'de') return multi ? `${m.name.de}(${ROMAN[charge]})-${nm.anion.de}` : `${m.name.de}${nm.anion.de}`;
  return multi ? `${m.name.en.toLowerCase()}(${ROMAN[charge]}) ${nm.anion.en}` : `${m.name.en.toLowerCase()} ${nm.anion.en}`;
}

/* ------------------------------------------------------------------ */
/* Elementfamilien                                                     */
/* ------------------------------------------------------------------ */

export type FamilyId = 'alkali' | 'alkaline' | 'halogen' | 'noble';

export interface Family {
  id: FamilyId;
  group: number;
  name: Text;
  /** Elemente (Ordnungszahlen) von oben nach unten, ohne die nur vorhergesagten. */
  members: number[];
  /** Typische Reaktion als Gleichungsvorlage; X steht für das Elementsymbol. */
  reaction: Text;
  /** Reaktionsgleichung je Element (ASCII, ausgeglichen). */
  equation: (symbol: string) => string | null;
  /** Eigenschaft, deren Abstufung die Reaktivität erklärt. */
  driver: PropertyKey;
  /** +1: Reaktivität steigt nach unten, −1: sinkt nach unten, 0: reaktionsträge. */
  reactivityDown: 1 | -1 | 0;
  common: Text[];
}

export const FAMILIES: Record<FamilyId, Family> = {
  alkali: {
    id: 'alkali',
    group: 1,
    name: T('Alkalimetalle', 'Alkali metals'),
    members: [3, 11, 19, 37, 55],
    reaction: T('Alkalimetall + Wasser → Alkalimetallhydroxid + Wasserstoff', 'alkali metal + water → alkali metal hydroxide + hydrogen'),
    equation: (x) => `2 ${x} + 2 H2O -> 2 ${x}OH + H2`,
    driver: 'ie',
    reactivityDown: 1,
    common: [
      T('ein Valenzelektron, bilden einfach positive Ionen (X⁺)', 'one valence electron, form singly charged positive ions (X⁺)'),
      T('weiche, silbrig glänzende Metalle mit geringer Dichte (Li, Na, K schwimmen auf Wasser)', 'soft, shiny silvery metals with low density (Li, Na, K float on water)'),
      T('werden unter Paraffinöl aufbewahrt, weil sie mit Luft und Wasser reagieren', 'stored under paraffin oil because they react with air and water'),
      T('Lösung nach der Reaktion mit Wasser ist alkalisch (daher der Name)', 'the solution after the reaction with water is alkaline (hence the name)'),
      T('typische Flammenfärbung', 'characteristic flame colours'),
    ],
  },
  alkaline: {
    id: 'alkaline',
    group: 2,
    name: T('Erdalkalimetalle', 'Alkaline earth metals'),
    members: [4, 12, 20, 38, 56],
    reaction: T('Erdalkalimetall + Wasser → Erdalkalimetallhydroxid + Wasserstoff', 'alkaline earth metal + water → hydroxide + hydrogen'),
    equation: (x) => (x === 'Be' ? null : `${x} + 2 H2O -> ${x}(OH)2 + H2`),
    driver: 'ie',
    reactivityDown: 1,
    common: [
      T('zwei Valenzelektronen, bilden zweifach positive Ionen (X²⁺)', 'two valence electrons, form doubly charged positive ions (X²⁺)'),
      T('härter und dichter als die Alkalimetalle, reagieren langsamer', 'harder and denser than the alkali metals, react more slowly'),
      T('Beryllium reagiert nicht mit Wasser, Magnesium erst mit heißem Wasser', 'beryllium does not react with water, magnesium only with hot water'),
      T('Calcium, Strontium und Barium färben die Flamme', 'calcium, strontium and barium colour the flame'),
      T('Verbindungen bilden viele Gesteine (Kalk CaCO₃, Gips CaSO₄)', 'their compounds form many rocks (limestone CaCO₃, gypsum CaSO₄)'),
    ],
  },
  halogen: {
    id: 'halogen',
    group: 17,
    name: T('Halogene', 'Halogens'),
    members: [9, 17, 35, 53],
    reaction: T('Halogen + Metall → Salz („Salzbildner“), z. B. Natrium + Chlor → Natriumchlorid', 'halogen + metal → salt (“salt former”), e.g. sodium + chlorine → sodium chloride'),
    equation: (x) => `2 Na + ${x}2 -> 2 Na${x}`,
    driver: 'en',
    reactivityDown: -1,
    common: [
      T('sieben Valenzelektronen, bilden einfach negative Ionen (X⁻)', 'seven valence electrons, form singly charged negative ions (X⁻)'),
      T('kommen als zweiatomige Moleküle vor (F₂, Cl₂, Br₂, I₂)', 'exist as diatomic molecules (F₂, Cl₂, Br₂, I₂)'),
      T('nach unten: Farbe dunkler, Schmelz- und Siedetemperatur höher (Gas, Gas, Flüssigkeit, Feststoff)', 'going down: darker colour, higher melting and boiling points (gas, gas, liquid, solid)'),
      T('giftig und ätzend; Fluor ist das reaktivste Element überhaupt', 'toxic and corrosive; fluorine is the most reactive element of all'),
      T('ein reaktiveres Halogen verdrängt ein weniger reaktives aus seinem Salz', 'a more reactive halogen displaces a less reactive one from its salt'),
    ],
  },
  noble: {
    id: 'noble',
    group: 18,
    name: T('Edelgase', 'Noble gases'),
    members: [2, 10, 18, 36, 54, 86],
    reaction: T('sehr reaktionsträge; nur Krypton und Xenon bilden Verbindungen, z. B. Xenon + Fluor → Xenondifluorid', 'very unreactive; only krypton and xenon form compounds, e.g. xenon + fluorine → xenon difluoride'),
    equation: (x) => (x === 'Xe' ? 'Xe + F2 -> XeF2' : x === 'Kr' ? 'Kr + F2 -> KrF2' : null),
    driver: 'ie',
    reactivityDown: 0,
    common: [
      T('voll besetzte äußere Schale (Edelgaskonfiguration: He 2, sonst 8 Valenzelektronen)', 'full outer shell (noble gas configuration: He 2, otherwise 8 valence electrons)'),
      T('einatomige, farblose Gase', 'monatomic, colourless gases'),
      T('höchste Ionisierungsenergie in ihrer Periode', 'highest ionisation energy in their period'),
      T('leuchten in Gasentladungsröhren in typischen Farben (Neon rot-orange)', 'glow in typical colours in discharge tubes (neon red-orange)'),
      T('Verwendung als Schutzgas (Argon beim Schweißen) und Füllgas (Helium in Ballons)', 'used as inert gas (argon in welding) and filling gas (helium in balloons)'),
    ],
  },
};

/** Reaktivität 0 … 1 innerhalb der Familie (für die Heftigkeit der Darstellung). */
export function familyReactivity(f: Family, z: number): number {
  const i = f.members.indexOf(z);
  if (i < 0 || f.reactivityDown === 0) return 0;
  const t = f.members.length <= 1 ? 0 : i / (f.members.length - 1);
  return f.reactivityDown === 1 ? 0.15 + 0.85 * t : 1 - 0.8 * t;
}

/** Zustand eines Halogens bei 25 °C (Gas, Flüssigkeit, Feststoff). */
export const halogenState = (z: number): StateOfMatter => stateAt(z, 25);

/* ------------------------------------------------------------------ */
/* Energiestufen: aufeinanderfolgende Ionisierungsenergien             */
/* ------------------------------------------------------------------ */

/**
 * Aufeinanderfolgende Ionisierungsenergien in kJ/mol (NIST Atomic Spectra
 * Database, gerundet) für Li bis Si. Index 0 = 1. Ionisierungsenergie.
 */
export const SUCCESSIVE_IE: Record<number, number[]> = {
  3: [520.2, 7298.1, 11815],
  4: [899.5, 1757.1, 14848.7, 21006.6],
  5: [800.6, 2427.1, 3659.7, 25025.8, 32826.7],
  6: [1086.5, 2352.6, 4620.5, 6222.7, 37831, 47277],
  7: [1402.3, 2856, 4578.1, 7475, 9444.9, 53266.6, 64360],
  8: [1313.9, 3388.3, 5300.5, 7469.2, 10989.5, 13326.5, 71330, 84078],
  9: [1681, 3374.2, 6050.4, 8407.7, 11022.7, 15164.1, 17868, 92038.1, 106434.3],
  10: [2080.7, 3952.3, 6122, 9371, 12177, 15238, 19999, 23069.5, 115379.5, 131432],
  11: [495.8, 4562, 6910.3, 9543, 13354, 16613, 20117, 25496, 28932, 141362, 159076],
  12: [737.7, 1450.7, 7732.7, 10542.5, 13630, 18020, 21711, 25661, 31653, 35458, 169988, 189368],
  13: [577.5, 1816.7, 2744.8, 11577, 14842, 18379, 23326, 27465, 31853, 38473, 42647, 201266, 222316],
  14: [786.5, 1577.1, 3231.6, 4355.5, 16091, 19805, 23780, 29287, 33878, 38726, 45962, 50502, 235196, 257923],
};

/**
 * Stelle des ersten großen Sprungs: Nach wie vielen Elektronen steigt die
 * nächste Ionisierungsenergie um mehr als den Faktor `factor`?
 * Bei Hauptgruppenelementen = Zahl der Valenzelektronen.
 */
export function firstBigJump(ies: number[], factor = 3.5): number | null {
  for (let i = 1; i < ies.length; i++) if (ies[i]! / ies[i - 1]! > factor) return i;
  return null;
}

/* ------------------------------------------------------------------ */
/* Kästchenschreibweise                                                */
/* ------------------------------------------------------------------ */

export interface OrbitalBox {
  /** z. B. „2p“ */
  label: string;
  n: number;
  l: string;
  /** Elektronen je Kästchen: 0, 1 (↑) oder 2 (↑↓), nach der Hundschen Regel verteilt. */
  boxes: number[];
}

const BOXES: Record<string, number> = { s: 1, p: 3, d: 5, f: 7 };

/** Kästchenschreibweise der besetzten Unterschalen (Hundsche Regel), nach n und l sortiert. */
export function orbitalBoxes(z: number): OrbitalBox[] {
  const order = (s: { n: number; l: string }) => s.n * 10 + 'spdf'.indexOf(s.l);
  return electronConfiguration(z)
    .slice()
    .sort((a, b) => order(a) - order(b))
    .map((s) => {
      const k = BOXES[s.l]!;
      const boxes = Array.from({ length: k }, (_, i) => (s.electrons > i ? 1 : 0) + (s.electrons > k + i ? 1 : 0));
      return { label: `${s.n}${s.l}`, n: s.n, l: s.l, boxes };
    });
}

/** Zahl der ungepaarten Elektronen (aus der Kästchenschreibweise). */
export function unpairedElectrons(z: number): number {
  return orbitalBoxes(z).reduce((sum, o) => sum + o.boxes.filter((b) => b === 1).length, 0);
}

/** Kurzschreibweise mit Edelgaskern, z. B. Na → „[Ne] 3s¹“. */
export function shortConfiguration(z: number): string {
  const nobles = [86, 54, 36, 18, 10, 2];
  const core = nobles.find((n) => n < z);
  const full = configurationText(z);
  if (!core) return full;
  const coreText = configurationText(core);
  const rest = full.split(' ').filter((part) => !coreText.split(' ').includes(part));
  return `[${elementByZ(core)!.symbol}] ${rest.join(' ')}`.trim();
}

/* ------------------------------------------------------------------ */
/* Merkhilfen                                                          */
/* ------------------------------------------------------------------ */

/** Eigene Merksätze je Hauptgruppe: Anfangsbuchstaben = Elementsymbole bzw. deutsche Namen. */
export const MNEMONICS: Record<number, { de: string; en: string; symbols: string[] }> = {
  1: { de: 'Hier Lebt Nanas Kater Rudi Cäsar Fröhlich', en: 'Happy Little Nora Keeps Rubbing Cats’ Fur', symbols: ['H', 'Li', 'Na', 'K', 'Rb', 'Cs', 'Fr'] },
  2: { de: 'Beim Mittag Can Sarah Bananen Rasch', en: 'Beavers Might Can Sort Bananas Rapidly', symbols: ['Be', 'Mg', 'Ca', 'Sr', 'Ba', 'Ra'] },
  13: { de: 'Bauer Albert Gackert In Tirol', en: 'Big Alligators Gobble Indigo Tulips', symbols: ['B', 'Al', 'Ga', 'In', 'Tl'] },
  14: { de: 'Clara Sieht Gern Snoopy Plaudern', en: 'Cool Silly Geese Snack Pebbles', symbols: ['C', 'Si', 'Ge', 'Sn', 'Pb'] },
  15: { de: 'Nie Pünktlich Assistiert Sabine Bitte', en: 'Never Pass Any Sleepy Bison', symbols: ['N', 'P', 'As', 'Sb', 'Bi'] },
  16: { de: 'Oma Sucht Seit Tagen Popcorn', en: 'Old Socks Seldom Tell Porkies', symbols: ['O', 'S', 'Se', 'Te', 'Po'] },
  17: { de: 'Fische Clara Brauchen Immer Atemluft', en: 'Funny Clowns Bring Icy Apples', symbols: ['F', 'Cl', 'Br', 'I', 'At'] },
  18: { de: 'Heute Nehmen Arme Kraken Xylophon-Rabatt', en: 'Helpful Neighbours Arrange Kind Xmas Raffles', symbols: ['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn'] },
};

/* ------------------------------------------------------------------ */
/* Üben                                                                */
/* ------------------------------------------------------------------ */

export type TaskKind =
  | 'find'
  | 'period-group'
  | 'valence'
  | 'particles'
  | 'ion'
  | 'salt'
  | 'family'
  | 'bigger'
  | 'ie-compare'
  | 'en-compare'
  | 'subshell'
  | 'jump'
  | 'from-config';

/** Aufgabenarten: die ersten acht Grundniveau, die übrigen erhöhtes Niveau. */
export const TASK_KINDS: TaskKind[] = ['find', 'period-group', 'valence', 'particles', 'ion', 'salt', 'family', 'bigger', 'ie-compare', 'en-compare', 'subshell', 'jump', 'from-config'];
export const BASIC_KINDS = 8;

export interface Task {
  kind: TaskKind;
  level: 1 | 2;
  /** Hauptelement der Aufgabe. */
  z: number;
  /** Zweites Element (Vergleich, Salz). */
  z2?: number;
  /** Antwort durch Antippen (Ordnungszahl) oder als Text. */
  answerType: 'tap' | 'text';
  /** Richtige Ordnungszahl (tap) bzw. Liste gültiger Textantworten (normalisiert). */
  tapAnswer?: number;
  textAnswers?: string[];
  /** Hilfswerte für Fragetext und Lösung. */
  vars: Record<string, string | number>;
}

/** Reproduzierbarer Zufall (mulberry32). */
export function rng(seed: number): () => number {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <X>(r: () => number, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;

/** Hauptgruppenelemente der Perioden 1–5 (Schulumfang für Aufgaben). */
const MAIN_SCHOOL = ELEMENTS.filter((e) => e.period <= 5 && mainGroup(e) !== null).map((e) => e.z);
/** Hauptgruppenelemente der Perioden 2–4 ohne Edelgase. */
const MAIN_CORE = ELEMENTS.filter((e) => e.period >= 2 && e.period <= 4 && mainGroup(e) !== null && e.group !== 18).map((e) => e.z);

/** Antwort normalisieren: Leerzeichen weg, Komma → Punkt, Hochzahlen/Tiefzahlen → Ziffern, Minuszeichen vereinheitlicht. */
export function normalize(input: string): string {
  const sup: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '-' };
  const sub: Record<string, string> = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
  return input
    .trim()
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]/g, (c) => sup[c]!)
    .replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (c) => sub[c]!)
    .replace(/[−–]/g, '-')
    .replace(/\s+/g, '')
    .replace(',', '.');
}

/** Ionenladung als mögliche Eingaben, z. B. +2 → „2+“, „+2“. */
function chargeAnswers(c: number): string[] {
  const s = c > 0 ? '+' : '-';
  const a = Math.abs(c);
  const list = [`${a}${s}`, `${s}${a}`];
  if (a === 1) list.push(s);
  return list;
}

/** Aufgabe Nummer n (reproduzierbar). Ungerade Nummern Grundniveau, gerade erhöhtes Niveau (im Wechsel). */
export function makeTask(n: number): Task {
  const r = rng(n * 7919 + 17);
  const basic = n % 2 === 1;
  const kinds = basic ? TASK_KINDS.slice(0, BASIC_KINDS) : TASK_KINDS.slice(BASIC_KINDS);
  const kind = kinds[Math.floor((n - 1) / 2) % kinds.length]!;
  const level: 1 | 2 = basic ? 1 : 2;
  switch (kind) {
    case 'find': {
      const z = 1 + Math.floor(r() * 56);
      return { kind, level, z, answerType: 'tap', tapAnswer: z, vars: { z } };
    }
    case 'period-group': {
      const z = pick(r, MAIN_SCHOOL);
      const e = elementByZ(z)!;
      return { kind, level, z, answerType: 'text', textAnswers: [`${e.period}/${mainGroup(e)}`, `${e.period};${mainGroup(e)}`, `${e.period}.${mainGroup(e)}`], vars: { name: z, p: e.period, g: mainGroup(e)! } };
    }
    case 'valence': {
      const z = pick(r, MAIN_SCHOOL);
      const v = valenceElectrons(elementByZ(z)!)!;
      return { kind, level, z, answerType: 'text', textAnswers: [String(v)], vars: { v } };
    }
    case 'particles': {
      const z = 1 + Math.floor(r() * 36);
      return { kind, level, z, answerType: 'text', textAnswers: [`${z}`], vars: { z } };
    }
    case 'ion': {
      const z = pick(r, MAIN_CORE.filter((x) => mainGroupCharge(x) !== null));
      const c = mainGroupCharge(z)!;
      return { kind, level, z, answerType: 'text', textAnswers: chargeAnswers(c), vars: { c } };
    }
    case 'salt': {
      const m = pick(r, SALT_METALS.filter((x) => x.charges.length === 1 && x.symbol !== 'Ag' && x.symbol !== 'Zn'));
      const nm = pick(r, SALT_NONMETALS);
      const salt = saltFormula(m.symbol, m.charges[0]!, nm.symbol, nm.charge);
      const zm = ELEMENTS.find((e) => e.symbol === m.symbol)!.z;
      const zn = ELEMENTS.find((e) => e.symbol === nm.symbol)!.z;
      return { kind, level, z: zm, z2: zn, answerType: 'text', textAnswers: [normalize(salt.ascii)], vars: { f: salt.formula } };
    }
    case 'family': {
      const fam = pick(r, Object.values(FAMILIES));
      const z = pick(r, fam.members);
      return { kind, level, z, answerType: 'tap', tapAnswer: z, vars: { fam: fam.id, pos: fam.members.indexOf(z) + 1 } };
    }
    case 'bigger': {
      // zwei Elemente in derselben Periode oder Gruppe, eindeutig verschieden große Radien
      for (;;) {
        const a = pick(r, MAIN_CORE);
        const ea = elementByZ(a)!;
        const pool = MAIN_CORE.filter((b) => b !== a && (elementByZ(b)!.period === ea.period || elementByZ(b)!.group === ea.group));
        const b = pick(r, pool);
        const ra = elementByZ(a)!.radius!;
        const rb = elementByZ(b)!.radius!;
        if (Math.abs(ra - rb) < 15) continue;
        return { kind, level, z: a, z2: b, answerType: 'tap', tapAnswer: ra > rb ? a : b, vars: { ra, rb } };
      }
    }
    case 'ie-compare': {
      // bewusst oft ein Ausnahmepaar
      const pairs: [number, number][] = [[4, 5], [7, 8], [12, 13], [15, 16], [3, 11], [11, 19], [9, 17], [6, 14], [11, 17], [3, 9]];
      const [a, b] = pick(r, pairs);
      const [x, y] = r() < 0.5 ? [a, b] : [b, a];
      const ix = elementProperties(x)!.ionization!;
      const iy = elementProperties(y)!.ionization!;
      return { kind, level, z: x, z2: y, answerType: 'tap', tapAnswer: ix > iy ? x : y, vars: { ix, iy } };
    }
    case 'en-compare': {
      for (;;) {
        const a = pick(r, MAIN_CORE);
        const b = pick(r, MAIN_CORE);
        const ea = elementByZ(a)!.electronegativity;
        const eb = elementByZ(b)!.electronegativity;
        if (a === b || ea === null || eb === null || Math.abs(ea - eb) < 0.3) continue;
        return { kind, level, z: a, z2: b, answerType: 'tap', tapAnswer: ea > eb ? a : b, vars: { ea, eb } };
      }
    }
    case 'subshell': {
      const z = 21 + Math.floor(r() * 16); // Sc … Kr
      const sub = pick(r, ['3d', '4s', '4p'].filter((l) => orbitalBoxes(z).some((o) => o.label === l)));
      const count = orbitalBoxes(z).find((o) => o.label === sub)!.boxes.reduce((s, b) => s + b, 0);
      return { kind, level, z, answerType: 'text', textAnswers: [String(count)], vars: { sub, count } };
    }
    case 'jump': {
      const z = pick(r, [3, 4, 5, 6, 11, 12, 13, 14]);
      const ies = SUCCESSIVE_IE[z]!;
      const j = firstBigJump(ies)!;
      return { kind, level, z, answerType: 'text', textAnswers: [String(j)], vars: { j, ies: ies.slice(0, Math.min(ies.length, j + 2)).map((v) => Math.round(v)).join('|') } };
    }
    case 'from-config': {
      const z = 5 + Math.floor(r() * 32);
      return { kind, level, z, answerType: 'tap', tapAnswer: z, vars: { cfg: shortConfiguration(z) } };
    }
  }
}

/** Textantwort prüfen; null bei leerer Eingabe. */
export function checkText(task: Task, input: string): boolean | null {
  const a = normalize(input);
  if (!a) return null;
  return (task.textAnswers ?? []).some((x) => normalize(x) === a);
}

/** Antippen prüfen. */
export function checkTap(task: Task, z: number): boolean {
  return task.tapAnswer === z;
}

/* ------------------------------------------------------------------ */
/* Hilfen für die Karte                                                */
/* ------------------------------------------------------------------ */

/** Kategorie-Namen. */
export const CATEGORY_NAMES: Record<ElementCategory, Text> = {
  alkali: T('Alkalimetall', 'Alkali metal'),
  'alkaline-earth': T('Erdalkalimetall', 'Alkaline earth metal'),
  transition: T('Übergangsmetall', 'Transition metal'),
  lanthanide: T('Lanthanoid', 'Lanthanide'),
  actinide: T('Actinoid', 'Actinide'),
  'post-transition': T('Hauptgruppenmetall', 'Post-transition metal'),
  metalloid: T('Halbmetall', 'Metalloid'),
  nonmetal: T('Nichtmetall', 'Nonmetal'),
  halogen: T('Halogen', 'Halogen'),
  'noble-gas': T('Edelgas', 'Noble gas'),
};

export const CATEGORY_ORDER: ElementCategory[] = ['alkali', 'alkaline-earth', 'transition', 'lanthanide', 'actinide', 'post-transition', 'metalloid', 'nonmetal', 'halogen', 'noble-gas'];

/** Hauptgruppe als römische Zahl (Schulschreibweise) oder null. */
export function romanMainGroup(e: Element): string | null {
  const g = mainGroup(e);
  return g === null ? null : ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][g - 1]!;
}

/** Valenzelektronen als Punkte um das Symbol (Lewis): Anzahl Einzelpunkte und Paare. */
export function lewisDots(z: number): { single: number; pairs: number } | null {
  const e = elementByZ(z)!;
  const v = valenceElectrons(e);
  if (v === null) return null;
  if (z === 2) return { single: 0, pairs: 1 };
  // vier Seiten: erst einzeln besetzen, dann paaren
  const pairs = Math.max(0, v - 4);
  return { single: v - 2 * pairs, pairs };
}

/** Elemente, die bis einschließlich Jahr y bekannt waren. */
export function knownBy(year: number): number[] {
  return ELEMENTS.filter((e) => elementProperties(e.z)!.discovered <= year).map((e) => e.z);
}
