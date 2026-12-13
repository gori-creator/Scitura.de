/**
 * Rechenlogik „Satz von Hess und Bildungsenthalpien“.
 *
 * Alle Enthalpien kommen aus der Kern-Tabelle (`thermoData`, CRC); jede
 * Reaktionsenthalpie wird aus Bildungsenthalpien berechnet, damit jeder Weg
 * auf denselben Wert führt. Einzige Ausnahme ist Diamant (nicht in der
 * Kern-Tabelle, weil „C(s)“ dort Graphit bedeutet): Δ_fH° = +1,9 kJ/mol (CRC).
 *
 * Gleichungen werden als Teilchenbilanz geschrieben (Produkte positiv,
 * Edukte negativ), wie im Kern-Baustein `sumEquations`.
 */
/** Text in beiden Sprachen. */
export type Localized = { de: string; en: string };
import {
  addBondCounts,
  bondCounts,
  bondEstimate,
  bornHaber,
  formulaText,
  molarMass,
  moleculeById,
  parseFormula,
  sameBalance,
  sumEquations,
  thermoData,
  type BondEstimate,
  type BornHaberCycle,
  type HessEquation,
  type HessSum,
  type SpeciesBalance,
} from '../../../sim-core/chem';

const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Stoffe                                                              */
/* ------------------------------------------------------------------ */

/** Gezeichnete Ersatzgrafik einer Stoffprobe. */
export type SampleKind = 'crystal' | 'powder' | 'lump' | 'metal' | 'gas' | 'liquid' | 'gem' | 'flame' | 'solution';

export interface Species {
  key: string;
  /** Formel mit Zustand wie in der Kern-Tabelle. */
  formula: string;
  /** Anzeige (Unicode-Indizes), mit Zustand. */
  text: string;
  name: Localized;
  /** Δ_fH° in kJ/mol. */
  dHf: number;
  /** Bildschlüssel (optional) und Ersatzgrafik. */
  image?: string;
  kind: SampleKind;
  /** Farbe der Ersatzgrafik (Stofffarbe, nicht Themenfarbe). */
  color: string;
}

/** Diamant: Δ_fH° (CRC, Standard thermodynamic properties). */
export const DIAMOND_DHF = 1.9;

function sp(key: string, formula: string, kind: SampleKind, color: string, image?: string): Species {
  const d = thermoData(formula);
  if (!d) throw new Error(`Kein Tabellenwert für ${formula}`);
  return {
    key,
    formula,
    text: formulaText(parseFormula(formula), { state: true }),
    name: d.name,
    dHf: d.dHf,
    image,
    kind,
    color,
  };
}

export const SPECIES: readonly Species[] = [
  sp('C', 'C(s)', 'lump', '#3b3d42', 'graphite'),
  {
    key: 'Cdia',
    formula: 'C(s)',
    text: 'C(s, Diamant)',
    name: L('Diamant', 'Diamond'),
    dHf: DIAMOND_DHF,
    image: 'diamond',
    kind: 'gem',
    color: '#d8ecf7',
  },
  sp('O2', 'O2(g)', 'gas', '#dfe8f2'),
  sp('H2', 'H2(g)', 'gas', '#e8eef5'),
  sp('N2', 'N2(g)', 'gas', '#e8eef5'),
  sp('Cl2', 'Cl2(g)', 'gas', '#c9d96a', 'chlorine'),
  sp('Br2g', 'Br2(g)', 'gas', '#b5522c'),
  sp('S', 'S(s)', 'powder', '#e6c929', 'sulfur'),
  sp('CO', 'CO(g)', 'gas', '#e8eef5'),
  sp('CO2', 'CO2(g)', 'gas', '#e8eef5'),
  sp('H2Ol', 'H2O(l)', 'liquid', '#cfe3f5'),
  sp('H2Og', 'H2O(g)', 'gas', '#f2f5f8'),
  sp('SO2', 'SO2(g)', 'gas', '#e8eef5'),
  sp('SO3', 'SO3(g)', 'gas', '#e8eef5'),
  sp('NO', 'NO(g)', 'gas', '#e8eef5'),
  sp('NO2', 'NO2(g)', 'gas', '#b8692e'),
  sp('N2O4', 'N2O4(g)', 'gas', '#efe6d0'),
  sp('NH3', 'NH3(g)', 'gas', '#e8eef5'),
  sp('HCl', 'HCl(g)', 'gas', '#e8eef5'),
  sp('HBr', 'HBr(g)', 'gas', '#e8eef5'),
  sp('CH4', 'CH4(g)', 'flame', '#3d7bd9', 'flame'),
  sp('C3H8', 'C3H8(g)', 'flame', '#3d7bd9', 'flame'),
  sp('C2H2', 'C2H2(g)', 'gas', '#e8eef5'),
  sp('C2H4', 'C2H4(g)', 'gas', '#e8eef5'),
  sp('C2H6', 'C2H6(g)', 'gas', '#e8eef5'),
  sp('CH3Cl', 'CH3Cl(g)', 'gas', '#e8eef5'),
  sp('EtOH', 'C2H5OH(l)', 'liquid', '#eef3f8'),
  sp('Glc', 'C6H12O6(s)', 'crystal', '#f6f4ee', 'glucose'),
  sp('Ca', 'Ca(s)', 'metal', '#c9ccd1', 'calcium'),
  sp('CaO', 'CaO(s)', 'lump', '#f1efe9', 'quicklime'),
  sp('CaCO3', 'CaCO3(s)', 'lump', '#ddd6c6', 'limestone'),
  sp('CaCl2', 'CaCl2(s)', 'crystal', '#f4f4f2', 'calciumchlorid'),
  sp('Al', 'Al(s)', 'powder', '#b9bec6', 'aluminium'),
  sp('Fe', 'Fe(s)', 'metal', '#73777e', 'iron'),
  sp('Fe2O3', 'Fe2O3(s)', 'powder', '#9c3b1f', 'rust'),
  sp('Al2O3', 'Al2O3(s)', 'powder', '#f2f2f0'),
  sp('Na', 'Na(s)', 'metal', '#cfd3d8', 'sodium'),
  // Kalium fehlt in der Kern-Tabelle; Element im Standardzustand: Δ_fH° = 0
  {
    key: 'K',
    formula: 'K(s)',
    text: 'K(s)',
    name: L('Kalium', 'Potassium'),
    dHf: 0,
    kind: 'metal',
    color: '#c7cbd1',
  },
  sp('Mg', 'Mg(s)', 'metal', '#c5c9cf', 'magnesium'),
  sp('NaCl', 'NaCl(s)', 'crystal', '#f7f7f5', 'salt'),
  sp('KCl', 'KCl(s)', 'crystal', '#f5f5f3'),
  sp('MgO', 'MgO(s)', 'powder', '#f4f4f2', 'mgo'),
  sp('Hp', 'H+(aq)', 'solution', '#e7eef7'),
  sp('OHm', 'OH-(aq)', 'solution', '#e7eef7'),
];

const BY_KEY = new Map(SPECIES.map((s) => [s.key, s]));

/** Stoff zu einem Schlüssel; wirft bei unbekanntem Schlüssel (Programmierfehler). */
export function species(key: string): Species {
  const s = BY_KEY.get(key);
  if (!s) throw new Error(`Unbekannter Stoff ${key}`);
  return s;
}

/** Enthalpie eines Zustands (Summe ν·Δ_fH°), bezogen auf die Elemente. */
export function stateEnthalpy(side: readonly (readonly [string, number])[]): number {
  return side.reduce((sum, [k, n]) => sum + n * species(k).dHf, 0);
}

/** Δ_rH einer Bilanz aus Bildungsenthalpien (Produkte − Edukte). */
export function balanceEnthalpy(b: SpeciesBalance): number {
  let sum = 0;
  for (const [k, n] of Object.entries(b)) sum += n * species(k).dHf;
  return Math.round(sum * 1e9) / 1e9;
}

/** Koeffizient für die Anzeige: 1 → „“, ½, 3/2 … */
export function coefText(c: number): string {
  const a = Math.abs(c);
  if (Math.abs(a - 1) < 1e-9) return '';
  if (Math.abs(a - 0.5) < 1e-9) return '½';
  if (Math.abs(a * 2 - Math.round(a * 2)) < 1e-9 && Math.round(a * 2) % 2 === 1) return `${Math.round(a * 2)}/2`;
  return String(Math.round(a * 1000) / 1000).replace('.', ',');
}

/** Anzeige eines Stoffs; Graphit wird ausdrücklich benannt, wenn Diamant im selben Vorgang vorkommt. */
export function speciesText(key: string, lang: 'de' | 'en', graphite = false): string {
  if (key === 'Cdia') return lang === 'de' ? 'C(s, Diamant)' : 'C(s, diamond)';
  if (key === 'C' && graphite) return lang === 'de' ? 'C(s, Graphit)' : 'C(s, graphite)';
  return species(key).text;
}

/** Eine Seite als Text: „2 H₂(g) + O₂(g)“. */
export function sideText(side: readonly (readonly [string, number])[], lang: 'de' | 'en' = 'de', graphite = false): string {
  return side
    .map(([k, n]) => {
      const c = coefText(n);
      const text = speciesText(k, lang, graphite);
      return c ? `${lang === 'en' ? c.replace(',', '.') : c} ${text}` : text;
    })
    .join(' + ');
}

/** Bilanz als Gleichung: „C(s) + O₂(g) → CO₂(g)“. */
export function balanceText(b: SpeciesBalance, lang: 'de' | 'en' = 'de'): string {
  const reactants: [string, number][] = [];
  const products: [string, number][] = [];
  for (const [k, n] of Object.entries(b)) {
    if (n < 0) reactants.push([k, -n]);
    else if (n > 0) products.push([k, n]);
  }
  const graphite = 'Cdia' in b;
  return `${sideText(reactants, lang, graphite)} → ${sideText(products, lang, graphite)}`;
}

/** Bilanz aus Edukten und Produkten. */
export function toBalance(reactants: readonly (readonly [string, number])[], products: readonly (readonly [string, number])[]): Record<string, number> {
  const b: Record<string, number> = {};
  for (const [k, n] of reactants) b[k] = (b[k] ?? 0) - n;
  for (const [k, n] of products) b[k] = (b[k] ?? 0) + n;
  return b;
}

/** Gleichung mit ΔH aus Bildungsenthalpien. */
export function hessEquation(reactants: readonly (readonly [string, number])[], products: readonly (readonly [string, number])[]): HessEquation {
  const species = toBalance(reactants, products);
  return { species, dH: balanceEnthalpy(species) };
}

/* ------------------------------------------------------------------ */
/* Ansicht „Wege“: Kreisprozesse                                       */
/* ------------------------------------------------------------------ */

export type Side = readonly (readonly [string, number])[];

export interface Cycle {
  key: string;
  title: Localized;
  /** Nur im vertieften Niveau. */
  adv: boolean;
  start: Side;
  mid: Side;
  end: Side;
  /** Weg A (direkt) ist nicht messbar (z. B. Graphit → Diamant). */
  directNotMeasurable?: Localized;
  /** Was der Zwischenschritt bedeutet. */
  note: Localized;
}

export const CYCLES: readonly Cycle[] = [
  {
    key: 'co2',
    title: L('Kohlenstoff verbrennen', 'Burning carbon'),
    adv: false,
    start: [
      ['C', 1],
      ['O2', 1],
    ],
    mid: [
      ['CO', 1],
      ['O2', 0.5],
    ],
    end: [['CO2', 1]],
    note: L('Bei wenig Sauerstoff entsteht zuerst Kohlenstoffmonooxid, das weiter verbrennt.', 'With little oxygen, carbon monoxide forms first and then burns on.'),
  },
  {
    key: 'h2o',
    title: L('Wasser: flüssig oder als Dampf', 'Water: liquid or as steam'),
    adv: false,
    start: [
      ['H2', 1],
      ['O2', 0.5],
    ],
    mid: [['H2Og', 1]],
    end: [['H2Ol', 1]],
    note: L('Der Umweg über Wasserdampf: Kondensieren gibt die Verdampfungsenthalpie wieder ab.', 'The detour via steam: condensing releases the enthalpy of vaporisation again.'),
  },
  {
    key: 'so3',
    title: L('Schwefel zu Schwefeltrioxid', 'Sulfur to sulfur trioxide'),
    adv: false,
    start: [
      ['S', 1],
      ['O2', 1.5],
    ],
    mid: [
      ['SO2', 1],
      ['O2', 0.5],
    ],
    end: [['SO3', 1]],
    note: L('Schwefel verbrennt zu SO₂; erst am Katalysator entsteht SO₃ (Kontaktverfahren).', 'Sulfur burns to SO₂; SO₃ forms only on a catalyst (contact process).'),
  },
  {
    key: 'no2',
    title: L('Stickstoffdioxid aus den Elementen', 'Nitrogen dioxide from the elements'),
    adv: false,
    start: [
      ['N2', 0.5],
      ['O2', 1],
    ],
    mid: [
      ['NO', 1],
      ['O2', 0.5],
    ],
    end: [['NO2', 1]],
    note: L('Im Motor entsteht bei hoher Temperatur NO (endotherm); an der Luft reagiert es zu NO₂.', 'In an engine, NO forms at high temperature (endothermic); in air it reacts on to NO₂.'),
  },
  {
    key: 'ch4',
    title: L('Methan verbrennen über die Elemente', 'Burning methane via the elements'),
    adv: false,
    start: [
      ['CH4', 1],
      ['O2', 2],
    ],
    mid: [
      ['C', 1],
      ['H2', 2],
      ['O2', 2],
    ],
    end: [
      ['CO2', 1],
      ['H2Ol', 2],
    ],
    note: L(
      'Gedachter Umweg: Methan erst in die Elemente zerlegen (bergauf), dann die Elemente verbrennen.',
      'An imagined detour: first split methane into its elements (uphill), then burn the elements.',
    ),
  },
  {
    key: 'diamond',
    title: L('Graphit wird Diamant', 'Graphite becomes diamond'),
    adv: true,
    start: [
      ['C', 1],
      ['O2', 1],
    ],
    mid: [['CO2', 1]],
    end: [
      ['Cdia', 1],
      ['O2', 1],
    ],
    directNotMeasurable: L('Direkt nicht messbar: Die Umwandlung braucht hohen Druck und läuft sehr langsam.', 'Not measurable directly: the change needs high pressure and is very slow.'),
    note: L(
      'Beide Formen verbrennen zu CO₂; der Unterschied der Verbrennungsenthalpien ist die Umwandlungsenthalpie.',
      'Both forms burn to CO₂; the difference of the enthalpies of combustion is the enthalpy of conversion.',
    ),
  },
  {
    key: 'ethene',
    title: L('Ethen hydrieren über Verbrennungen', 'Hydrogenating ethene via combustion'),
    adv: true,
    start: [
      ['C2H4', 1],
      ['H2', 1],
      ['O2', 3.5],
    ],
    mid: [
      ['CO2', 2],
      ['H2Ol', 3],
    ],
    end: [
      ['C2H6', 1],
      ['O2', 3.5],
    ],
    note: L('Ethen und Wasserstoff verbrennen; „rückwärts“ entstünde aus den Verbrennungsprodukten Ethan.', 'Ethene and hydrogen burn; “backwards”, ethane would form from the combustion products.'),
  },
];

export function cycle(key: string): Cycle {
  return CYCLES.find((c) => c.key === key) ?? CYCLES[0]!;
}

export interface CycleValues {
  Hstart: number;
  Hmid: number;
  Hend: number;
  /** Weg A: direkt. */
  direct: number;
  /** Weg B: zwei Schritte. */
  step1: number;
  step2: number;
  /** Summe Weg B. */
  viaMid: number;
}

const round9 = (x: number) => Math.round(x * 1e9) / 1e9;

export function cycleValues(c: Cycle): CycleValues {
  const Hstart = stateEnthalpy(c.start);
  const Hmid = stateEnthalpy(c.mid);
  const Hend = stateEnthalpy(c.end);
  return {
    Hstart,
    Hmid,
    Hend,
    direct: round9(Hend - Hstart),
    step1: round9(Hmid - Hstart),
    step2: round9(Hend - Hmid),
    viaMid: round9(Hmid - Hstart + (Hend - Hmid)),
  };
}

/** Gleichung eines Schritts (Anfang → Ende) als Text. */
export function stepText(from: Side, to: Side, lang: 'de' | 'en', graphite = false): string {
  return `${sideText(from, lang, graphite)} → ${sideText(to, lang, graphite)}`;
}

/** Kommt Diamant im Kreisprozess vor? Dann heißt Kohlenstoff „Graphit“. */
export function cycleHasDiamond(c: Cycle): boolean {
  return [...c.start, ...c.mid, ...c.end].some(([k]) => k === 'Cdia');
}

/**
 * Lage der Markierung beim Ablaufen: Weg A in [0, 1], Weg B in [1, 2]
 * (erst Schritt 1, dann Schritt 2). Gibt Weg, Teilschritt und Anteil zurück.
 */
export function walkPhase(u: number, path: 'a' | 'b' | 'ab'): { route: 'a' | 'b'; step: 0 | 1 | 2; frac: number; done: boolean } {
  const clamp = (x: number) => Math.max(0, Math.min(1, x));
  if (path === 'a') return { route: 'a', step: 0, frac: clamp(u), done: u >= 1 };
  const v = path === 'b' ? u : u - 1;
  if (path === 'ab' && u < 1) return { route: 'a', step: 0, frac: clamp(u), done: false };
  if (v < 0.5) return { route: 'b', step: 1, frac: clamp(v * 2), done: false };
  return { route: 'b', step: 2, frac: clamp((v - 0.5) * 2), done: v >= 1 };
}

/** Dauer des Ablaufens (Anteil je Sekunde). */
export const WALK_SPEED = 0.25;

/* ------------------------------------------------------------------ */
/* Ansicht „Kombinieren“                                               */
/* ------------------------------------------------------------------ */

export interface Puzzle {
  key: string;
  title: Localized;
  adv: boolean;
  target: HessEquation;
  given: readonly HessEquation[];
  /** Was die Zielgröße bedeutet (z. B. Bildungsenthalpie von CO). */
  meaning: Localized;
}

const eq = (r: Side, p: Side) => hessEquation(r, p);

export const PUZZLES: readonly Puzzle[] = [
  {
    key: 'co',
    title: L('Bildungsenthalpie von CO', 'Enthalpy of formation of CO'),
    adv: false,
    target: eq(
      [
        ['C', 1],
        ['O2', 0.5],
      ],
      [['CO', 1]],
    ),
    given: [
      eq(
        [
          ['C', 1],
          ['O2', 1],
        ],
        [['CO2', 1]],
      ),
      eq(
        [
          ['CO', 1],
          ['O2', 0.5],
        ],
        [['CO2', 1]],
      ),
      eq(
        [
          ['H2', 1],
          ['O2', 0.5],
        ],
        [['H2Ol', 1]],
      ),
    ],
    meaning: L('Kohlenstoff verbrennt nie nur zu CO – man misst zwei Verbrennungen und rechnet.', 'Carbon never burns only to CO – you measure two combustions and calculate.'),
  },
  {
    key: 'ch4',
    title: L('Methan aus den Elementen', 'Methane from the elements'),
    adv: false,
    target: eq(
      [
        ['C', 1],
        ['H2', 2],
      ],
      [['CH4', 1]],
    ),
    given: [
      eq(
        [
          ['C', 1],
          ['O2', 1],
        ],
        [['CO2', 1]],
      ),
      eq(
        [
          ['H2', 1],
          ['O2', 0.5],
        ],
        [['H2Ol', 1]],
      ),
      eq(
        [
          ['CH4', 1],
          ['O2', 2],
        ],
        [
          ['CO2', 1],
          ['H2Ol', 2],
        ],
      ),
    ],
    meaning: L(
      'Kohlenstoff und Wasserstoff reagieren nicht messbar zu Methan; die drei Verbrennungen lassen sich messen.',
      'Carbon and hydrogen do not react measurably to methane; the three combustions can be measured.',
    ),
  },
  {
    key: 'thermite',
    title: L('Thermitreaktion', 'Thermite reaction'),
    adv: false,
    target: eq(
      [
        ['Al', 2],
        ['Fe2O3', 1],
      ],
      [
        ['Al2O3', 1],
        ['Fe', 2],
      ],
    ),
    given: [
      eq(
        [
          ['Al', 2],
          ['O2', 1.5],
        ],
        [['Al2O3', 1]],
      ),
      eq(
        [
          ['Fe', 2],
          ['O2', 1.5],
        ],
        [['Fe2O3', 1]],
      ),
      eq(
        [
          ['C', 1],
          ['O2', 1],
        ],
        [['CO2', 1]],
      ),
    ],
    meaning: L(
      'Aluminium nimmt Eisenoxid den Sauerstoff weg; die Wärme reicht, um das Eisen zu schmelzen (Schienen schweißen).',
      'Aluminium takes the oxygen from iron oxide; the heat is enough to melt the iron (welding rails).',
    ),
  },
  {
    key: 'no2',
    title: L('Stickstoffdioxid in zwei Stufen', 'Nitrogen dioxide in two steps'),
    adv: false,
    target: eq(
      [
        ['N2', 1],
        ['O2', 2],
      ],
      [['NO2', 2]],
    ),
    given: [
      eq(
        [
          ['N2', 1],
          ['O2', 1],
        ],
        [['NO', 2]],
      ),
      eq(
        [
          ['NO', 2],
          ['O2', 1],
        ],
        [['NO2', 2]],
      ),
      eq([['NO2', 2]], [['N2O4', 1]]),
    ],
    meaning: L('Erst entsteht NO, dann NO₂ – zusammen die Bildung von zwei mol NO₂.', 'First NO forms, then NO₂ – together the formation of two moles of NO₂.'),
  },
  {
    key: 'so3',
    title: L('SO₃ aus SO₂ (Kontaktverfahren)', 'SO₃ from SO₂ (contact process)'),
    adv: false,
    target: eq(
      [
        ['SO2', 2],
        ['O2', 1],
      ],
      [['SO3', 2]],
    ),
    given: [
      eq(
        [
          ['S', 1],
          ['O2', 1],
        ],
        [['SO2', 1]],
      ),
      eq(
        [
          ['S', 2],
          ['O2', 3],
        ],
        [['SO3', 2]],
      ),
      eq(
        [
          ['H2', 1],
          ['O2', 0.5],
        ],
        [['H2Ol', 1]],
      ),
    ],
    meaning: L('Die Oxidation am Katalysator ist exotherm; das Gas muss zwischendurch gekühlt werden.', 'The oxidation on the catalyst is exothermic; the gas has to be cooled in between.'),
  },
  {
    key: 'c2h2',
    title: L('Ethin aus den Elementen', 'Ethyne from the elements'),
    adv: false,
    target: eq(
      [
        ['C', 2],
        ['H2', 1],
      ],
      [['C2H2', 1]],
    ),
    given: [
      eq(
        [
          ['C', 1],
          ['O2', 1],
        ],
        [['CO2', 1]],
      ),
      eq(
        [
          ['H2', 1],
          ['O2', 0.5],
        ],
        [['H2Ol', 1]],
      ),
      eq(
        [
          ['C2H2', 1],
          ['O2', 2.5],
        ],
        [
          ['CO2', 2],
          ['H2Ol', 1],
        ],
      ),
    ],
    meaning: L('Ethin ist stark endotherm gebildet – deshalb ist seine Flamme (Schweißbrenner) so heiß.', 'Ethyne is strongly endothermic to form – that is why its flame (welding torch) is so hot.'),
  },
  {
    key: 'caco3',
    title: L('Rückreaktion des Kalkbrennens', 'Reverse of lime burning'),
    adv: true,
    target: eq(
      [
        ['CaO', 1],
        ['CO2', 1],
      ],
      [['CaCO3', 1]],
    ),
    given: [
      eq(
        [
          ['Ca', 1],
          ['O2', 0.5],
        ],
        [['CaO', 1]],
      ),
      eq(
        [
          ['C', 1],
          ['O2', 1],
        ],
        [['CO2', 1]],
      ),
      eq(
        [
          ['Ca', 1],
          ['C', 1],
          ['O2', 1.5],
        ],
        [['CaCO3', 1]],
      ),
    ],
    meaning: L(
      'Branntkalk nimmt an feuchter Luft langsam wieder CO₂ auf; dabei wird die beim Brennen zugeführte Wärme frei.',
      'Quicklime slowly takes up CO₂ again in moist air; the heat supplied in the kiln is released.',
    ),
  },
  {
    key: 'diamond',
    title: L('Graphit → Diamant', 'Graphite → diamond'),
    adv: true,
    target: eq([['C', 1]], [['Cdia', 1]]),
    given: [
      eq(
        [
          ['C', 1],
          ['O2', 1],
        ],
        [['CO2', 1]],
      ),
      eq(
        [
          ['Cdia', 1],
          ['O2', 1],
        ],
        [['CO2', 1]],
      ),
      eq(
        [
          ['CO', 1],
          ['O2', 0.5],
        ],
        [['CO2', 1]],
      ),
    ],
    meaning: L(
      'Nur 1,9 kJ/mol Unterschied – Diamant ist bei Raumtemperatur trotzdem beständig (sehr langsame Umwandlung).',
      'Only 1.9 kJ/mol difference – diamond still lasts at room temperature (very slow conversion).',
    ),
  },
  {
    key: 'ethanol',
    title: L('Ethanol aus Ethen und Wasser', 'Ethanol from ethene and water'),
    adv: true,
    target: eq(
      [
        ['C2H4', 1],
        ['H2Ol', 1],
      ],
      [['EtOH', 1]],
    ),
    given: [
      eq(
        [
          ['C2H4', 1],
          ['O2', 3],
        ],
        [
          ['CO2', 2],
          ['H2Ol', 2],
        ],
      ),
      eq(
        [
          ['EtOH', 1],
          ['O2', 3],
        ],
        [
          ['CO2', 2],
          ['H2Ol', 3],
        ],
      ),
      eq(
        [
          ['H2', 1],
          ['O2', 0.5],
        ],
        [['H2Ol', 1]],
      ),
    ],
    meaning: L(
      'So stellt die Industrie Ethanol her; zwei Verbrennungsenthalpien genügen zur Rechnung.',
      'This is how industry makes ethanol; two enthalpies of combustion are enough for the calculation.',
    ),
  },
];

export function puzzle(key: string): Puzzle {
  return PUZZLES.find((x) => x.key === key) ?? PUZZLES[0]!;
}

/** Wählbare Faktoren (als Text in den Parametern: stabil in geteilten Links). */
export const FACTORS = ['-2', '-1', '-0.5', '0', '0.5', '1', '2'] as const;
export type FactorText = (typeof FACTORS)[number];

export function factorValue(f: string): number {
  const v = Number(f);
  return Number.isFinite(v) ? v : 0;
}

/** Faktor für die Anzeige: „−½“, „·2“, „umkehren“ … */
export function factorLabel(f: number, lang: 'de' | 'en'): string {
  if (f === 0) return lang === 'de' ? 'nicht' : 'skip';
  const s = f < 0 ? '−' : '';
  const a = Math.abs(f);
  return `${s}${a === 0.5 ? '½' : String(a)}`;
}

export interface PuzzleState {
  sum: HessSum;
  solved: boolean;
  /** Wie viele Gleichungen benutzt werden. */
  used: number;
  /** Die Summe hat das Ziel umgekehrt (alle Vorzeichen falsch). */
  reversed: boolean;
}

export function puzzleState(pz: Puzzle, factors: readonly number[]): PuzzleState {
  const sum = sumEquations(pz.given, factors);
  const solved = Object.keys(sum.species).length > 0 && sameBalance(sum.species, pz.target.species);
  const neg: Record<string, number> = {};
  for (const [k, v] of Object.entries(pz.target.species)) neg[k] = -v;
  const reversed = Object.keys(sum.species).length > 0 && sameBalance(sum.species, neg);
  return { sum, solved, used: factors.filter((f) => f !== 0).length, reversed };
}

/** Teilchen, die in der Summe noch stören (nicht im Ziel oder mit anderem Koeffizienten). */
export function puzzleMismatch(pz: Puzzle, sum: HessSum): string[] {
  const keys = new Set([...Object.keys(sum.species), ...Object.keys(pz.target.species)]);
  return [...keys].filter((k) => Math.abs((sum.species[k] ?? 0) - (pz.target.species[k] ?? 0)) > 1e-9);
}

/* ------------------------------------------------------------------ */
/* Ansicht „Bildungsenthalpien“                                        */
/* ------------------------------------------------------------------ */

export interface FormationReaction {
  key: string;
  title: Localized;
  reactants: Side;
  products: Side;
  /** Wasser als Produkt kann flüssig oder gasförmig sein (Brennwert/Heizwert). */
  waterSwitch?: boolean;
  /** Brennstoff (für kJ/g). */
  fuel?: string;
  use: Localized;
}

export const FORMATIONS: readonly FormationReaction[] = [
  {
    key: 'ch4',
    title: L('Methan verbrennen', 'Burning methane'),
    reactants: [
      ['CH4', 1],
      ['O2', 2],
    ],
    products: [
      ['CO2', 1],
      ['H2Ol', 2],
    ],
    waterSwitch: true,
    fuel: 'CH4',
    use: L('Erdgasheizung, Gasherd', 'natural gas heating, gas cooker'),
  },
  {
    key: 'c3h8',
    title: L('Propan verbrennen', 'Burning propane'),
    reactants: [
      ['C3H8', 1],
      ['O2', 5],
    ],
    products: [
      ['CO2', 3],
      ['H2Ol', 4],
    ],
    waterSwitch: true,
    fuel: 'C3H8',
    use: L('Campingkocher, Gasgrill', 'camping stove, gas grill'),
  },
  {
    key: 'ethanol',
    title: L('Ethanol verbrennen', 'Burning ethanol'),
    reactants: [
      ['EtOH', 1],
      ['O2', 3],
    ],
    products: [
      ['CO2', 2],
      ['H2Ol', 3],
    ],
    waterSwitch: true,
    fuel: 'EtOH',
    use: L('Brennspiritus, Biokraftstoff', 'methylated spirit, biofuel'),
  },
  {
    key: 'glucose',
    title: L('Glucose oxidieren (Zellatmung)', 'Oxidising glucose (respiration)'),
    reactants: [
      ['Glc', 1],
      ['O2', 6],
    ],
    products: [
      ['CO2', 6],
      ['H2Ol', 6],
    ],
    waterSwitch: true,
    fuel: 'Glc',
    use: L('Energie für Muskeln und Gehirn', 'energy for muscles and brain'),
  },
  {
    key: 'caco3',
    title: L('Kalkbrennen', 'Lime burning'),
    reactants: [['CaCO3', 1]],
    products: [
      ['CaO', 1],
      ['CO2', 1],
    ],
    use: L('Branntkalk für Mörtel und Zement (Kalkofen, über 900 °C)', 'quicklime for mortar and cement (lime kiln, above 900 °C)'),
  },
  {
    key: 'nh3',
    title: L('Ammoniaksynthese', 'Ammonia synthesis'),
    reactants: [
      ['N2', 1],
      ['H2', 3],
    ],
    products: [['NH3', 2]],
    use: L('Dünger (Haber-Bosch-Verfahren)', 'fertiliser (Haber–Bosch process)'),
  },
  {
    key: 'thermite',
    title: L('Thermitreaktion', 'Thermite reaction'),
    reactants: [
      ['Al', 2],
      ['Fe2O3', 1],
    ],
    products: [
      ['Al2O3', 1],
      ['Fe', 2],
    ],
    use: L('Schienen schweißen (Lehrkraftversuch)', 'welding rails (teacher demonstration)'),
  },
  {
    key: 'rust',
    title: L('Eisen rostet', 'Iron rusts'),
    reactants: [
      ['Fe', 4],
      ['O2', 3],
    ],
    products: [['Fe2O3', 2]],
    use: L('Wärmekissen mit Eisenpulver (Handwärmer)', 'iron-powder hand warmers'),
  },
  {
    key: 'n2o4',
    title: L('NO₂ dimerisiert', 'NO₂ dimerises'),
    reactants: [['NO2', 2]],
    products: [['N2O4', 1]],
    use: L('Braunes Gas wird beim Abkühlen heller (Gleichgewicht)', 'brown gas gets paler on cooling (equilibrium)'),
  },
  {
    key: 'neut',
    title: L('Neutralisation', 'Neutralisation'),
    reactants: [
      ['Hp', 1],
      ['OHm', 1],
    ],
    products: [['H2Ol', 1]],
    use: L('Säure und Lauge erwärmen sich beim Mischen', 'acid and alkali warm up on mixing'),
  },
];

export function formation(key: string): FormationReaction {
  return FORMATIONS.find((x) => x.key === key) ?? FORMATIONS[0]!;
}

/** Produkte mit Wasser im gewählten Zustand. */
export function formationProducts(r: FormationReaction, water: 'l' | 'g'): Side {
  if (!r.waterSwitch || water === 'l') return r.products;
  return r.products.map(([k, n]) => (k === 'H2Ol' ? (['H2Og', n] as const) : ([k, n] as const)));
}

export interface FormationRow {
  key: string;
  side: 'E' | 'P';
  nu: number;
  dHf: number;
  /** ν·Δ_fH°. */
  term: number;
}

export interface FormationResult {
  rows: FormationRow[];
  sumE: number;
  sumP: number;
  dH: number;
  /** Bei Brennstoffen: |ΔH| je Gramm Brennstoff. */
  perGram: number | null;
  /** Molare Masse des Brennstoffs. */
  M: number | null;
}

export function formationResult(r: FormationReaction, water: 'l' | 'g'): FormationResult {
  const products = formationProducts(r, water);
  const rows: FormationRow[] = [
    ...r.reactants.map(([k, n]) => ({
      key: k,
      side: 'E' as const,
      nu: n,
      dHf: species(k).dHf,
      term: round9(n * species(k).dHf),
    })),
    ...products.map(([k, n]) => ({
      key: k,
      side: 'P' as const,
      nu: n,
      dHf: species(k).dHf,
      term: round9(n * species(k).dHf),
    })),
  ];
  const sumE = round9(rows.filter((x) => x.side === 'E').reduce((s, x) => s + x.term, 0));
  const sumP = round9(rows.filter((x) => x.side === 'P').reduce((s, x) => s + x.term, 0));
  const dH = round9(sumP - sumE);
  let perGram: number | null = null;
  let M: number | null = null;
  if (r.fuel) {
    M = molarMass(species(r.fuel).formula);
    const nu = r.reactants.find(([k]) => k === r.fuel)?.[1] ?? 1;
    perGram = -dH / (nu * M);
  }
  return { rows, sumE, sumP, dH, perGram, M };
}

/** Brennwert (Wasser flüssig) und Heizwert (Wasser gasförmig) je Gramm. */
export function heatingValues(r: FormationReaction): { gross: number; net: number } | null {
  if (!r.fuel || !r.waterSwitch) return null;
  return {
    gross: formationResult(r, 'l').perGram!,
    net: formationResult(r, 'g').perGram!,
  };
}

/* ------------------------------------------------------------------ */
/* Ansicht „Bindungen“                                                 */
/* ------------------------------------------------------------------ */

export interface BondReaction {
  key: string;
  title: Localized;
  /** [Molekül-ID des Kerns, Stoffschlüssel, Koeffizient]. */
  reactants: readonly (readonly [string, string, number])[];
  products: readonly (readonly [string, string, number])[];
}

export const BOND_REACTIONS: readonly BondReaction[] = [
  {
    key: 'hcl',
    title: L('Chlorwasserstoff', 'Hydrogen chloride'),
    reactants: [
      ['hydrogen', 'H2', 1],
      ['chlorine', 'Cl2', 1],
    ],
    products: [['hydrogen-chloride', 'HCl', 2]],
  },
  {
    key: 'hbr',
    title: L('Bromwasserstoff', 'Hydrogen bromide'),
    reactants: [
      ['hydrogen', 'H2', 1],
      ['bromine', 'Br2g', 1],
    ],
    products: [['hydrogen-bromide', 'HBr', 2]],
  },
  {
    key: 'h2o',
    title: L('Knallgas (Wasserdampf)', 'Oxyhydrogen (steam)'),
    reactants: [
      ['hydrogen', 'H2', 2],
      ['oxygen', 'O2', 1],
    ],
    products: [['water', 'H2Og', 2]],
  },
  {
    key: 'nh3',
    title: L('Ammoniak', 'Ammonia'),
    reactants: [
      ['nitrogen', 'N2', 1],
      ['hydrogen', 'H2', 3],
    ],
    products: [['ammonia', 'NH3', 2]],
  },
  {
    key: 'c2h4',
    title: L('Ethen hydrieren', 'Hydrogenating ethene'),
    reactants: [
      ['ethene', 'C2H4', 1],
      ['hydrogen', 'H2', 1],
    ],
    products: [['ethane', 'C2H6', 1]],
  },
  {
    key: 'ch4cl',
    title: L('Methan chlorieren', 'Chlorinating methane'),
    reactants: [
      ['methane', 'CH4', 1],
      ['chlorine', 'Cl2', 1],
    ],
    products: [
      ['chloromethane', 'CH3Cl', 1],
      ['hydrogen-chloride', 'HCl', 1],
    ],
  },
  {
    key: 'ch4',
    title: L('Methan verbrennen (Wasserdampf)', 'Burning methane (steam)'),
    reactants: [
      ['methane', 'CH4', 1],
      ['oxygen', 'O2', 2],
    ],
    products: [
      ['carbon-dioxide', 'CO2', 1],
      ['water', 'H2Og', 2],
    ],
  },
];

export function bondReaction(key: string): BondReaction {
  return BOND_REACTIONS.find((x) => x.key === key) ?? BOND_REACTIONS[0]!;
}

export interface BondResult {
  broken: Record<string, number>;
  formed: Record<string, number>;
  estimate: BondEstimate;
  /** Wert aus Bildungsenthalpien. */
  exact: number;
  /** Abweichung der Abschätzung in kJ/mol. */
  deviation: number;
}

const molCounts = (id: string) => {
  const m = moleculeById(id);
  if (!m) throw new Error(`Molekül ${id} fehlt im Kern`);
  return bondCounts(m);
};

export function bondResult(r: BondReaction): BondResult {
  const broken = addBondCounts(r.reactants.map(([id, , n]) => ({ counts: molCounts(id), coefficient: n })));
  const formed = addBondCounts(r.products.map(([id, , n]) => ({ counts: molCounts(id), coefficient: n })));
  const estimate = bondEstimate(broken, formed);
  const exact = balanceEnthalpy(
    toBalance(
      r.reactants.map(([, k, n]) => [k, n] as const),
      r.products.map(([, k, n]) => [k, n] as const),
    ),
  );
  return {
    broken,
    formed,
    estimate,
    exact,
    deviation: round9(estimate.dH - exact),
  };
}

/** Phasen beim Abspielen: 0 … 1 Bindungen spalten, 1 … 2 Bindungen bilden. */
export function bondPhase(u: number): { breaking: number; forming: number } {
  return {
    breaking: Math.max(0, Math.min(1, u)),
    forming: Math.max(0, Math.min(1, u - 1)),
  };
}

/* ------------------------------------------------------------------ */
/* Ansicht „Born-Haber“                                                */
/* ------------------------------------------------------------------ */

export interface Salt {
  key: string;
  metal: string;
  nonmetal: string;
  /** Stoffschlüssel von Metall, Nichtmetall (Element) und Salz. */
  metalKey: string;
  nonmetalKey: string;
  saltKey: string;
  cationCharge: 1 | 2;
  anionCharge: 1 | 2;
  anions: number;
  /** Schmelztemperatur in °C (CRC) als Bezug zur Gitterenthalpie. */
  melting: number;
}

export const SALTS: readonly Salt[] = [
  {
    key: 'nacl',
    metal: 'Na',
    nonmetal: 'Cl',
    metalKey: 'Na',
    nonmetalKey: 'Cl2',
    saltKey: 'NaCl',
    cationCharge: 1,
    anionCharge: 1,
    anions: 1,
    melting: 801,
  },
  {
    key: 'kcl',
    metal: 'K',
    nonmetal: 'Cl',
    metalKey: 'K',
    nonmetalKey: 'Cl2',
    saltKey: 'KCl',
    cationCharge: 1,
    anionCharge: 1,
    anions: 1,
    melting: 771,
  },
  {
    key: 'cacl2',
    metal: 'Ca',
    nonmetal: 'Cl',
    metalKey: 'Ca',
    nonmetalKey: 'Cl2',
    saltKey: 'CaCl2',
    cationCharge: 2,
    anionCharge: 1,
    anions: 2,
    melting: 775,
  },
  {
    key: 'mgo',
    metal: 'Mg',
    nonmetal: 'O',
    metalKey: 'Mg',
    nonmetalKey: 'O2',
    saltKey: 'MgO',
    cationCharge: 2,
    anionCharge: 2,
    anions: 1,
    melting: 2825,
  },
  {
    key: 'cao',
    metal: 'Ca',
    nonmetal: 'O',
    metalKey: 'Ca',
    nonmetalKey: 'O2',
    saltKey: 'CaO',
    cationCharge: 2,
    anionCharge: 2,
    anions: 1,
    melting: 2613,
  },
];

export function salt(key: string): Salt {
  return SALTS.find((x) => x.key === key) ?? SALTS[0]!;
}

export function saltCycle(s: Salt): BornHaberCycle {
  return bornHaber({
    metal: s.metal,
    nonmetal: s.nonmetal,
    cationCharge: s.cationCharge,
    anionCharge: s.anionCharge,
    anions: s.anions,
    dHf: species(s.saltKey).dHf,
  });
}

/** Ionenformeln für die Beschriftung: Na⁺, Ca²⁺, Cl⁻, O²⁻. */
export function ionText(symbol: string, charge: number, sign: 1 | -1): string {
  const sup = charge === 1 ? '' : '²';
  return `${symbol}${sup}${sign > 0 ? '⁺' : '⁻'}`;
}

/** Wie viele Stufen beim Abspielen schon fertig sind (u in Stufen). */
export function revealedSteps(u: number, total: number): { full: number; partial: number } {
  const full = Math.max(0, Math.min(total, Math.floor(u)));
  return {
    full,
    partial: full < total ? Math.max(0, Math.min(1, u - full)) : 0,
  };
}
