/**
 * Korrosion: Metalle mit Stoffdaten, Umgebungen mit Abtragsraten und die
 * Teilgleichungen der Sauerstoff- und Säurekorrosion.
 *
 * Molmassen und Dichten sind Tabellenwerte. Abtragsraten, Schutzstromdichten
 * und praktische Anodenkapazitäten sind gerundete **Richtwerte** aus
 * üblichen Bereichen (Lehrbücher, Normkategorien für die Atmosphäre); echte
 * Werte hängen stark von Temperatur, Strömung, Salzgehalt und Oberfläche ab.
 */
import { halfCellById } from './potentials';

export type CorrosionMetalId = 'fe' | 'zn' | 'mg' | 'al' | 'cu' | 'sn' | 'ni';

export interface CorrosionMetal {
  id: CorrosionMetalId;
  symbol: string;
  name: { de: string; en: string };
  /** ID der Halbzelle in `HALF_CELLS` (Metall/Metall-Ion). */
  halfCell: string;
  /** Standardpotenzial in V (aus `HALF_CELLS`). */
  E0: number;
  /** Elektronen je Atom beim Auflösen. */
  z: number;
  /** Molare Masse in g/mol. */
  molarMass: number;
  /** Dichte in g/cm³. */
  density: number;
  /** Bildet eine dichte, schützende Oxidschicht (Passivierung). */
  passive: boolean;
  /** Ion, das beim Auflösen entsteht (Schreibweise formula.ts). */
  ion: string;
  /** Praktische Ladung einer Opferanode in Ah/kg (Richtwert), nur für Anodenmetalle. */
  anodeCapacity?: number;
}

const m = (
  id: CorrosionMetalId,
  symbol: string,
  de: string,
  en: string,
  halfCell: string,
  molarMass: number,
  density: number,
  passive: boolean,
  ion: string,
  anodeCapacity?: number,
): CorrosionMetal => {
  const h = halfCellById(halfCell);
  if (!h) throw new Error(`Halbzelle fehlt: ${halfCell}`);
  return { id, symbol, name: { de, en }, halfCell, E0: h.E0, z: h.z, molarMass, density, passive, ion, anodeCapacity };
};

/** Nach dem Standardpotenzial sortiert, unedel zuerst. */
export const CORROSION_METALS: readonly CorrosionMetal[] = [
  m('mg', 'Mg', 'Magnesium', 'magnesium', 'mg', 24.305, 1.738, false, 'Mg^2+', 1230),
  m('al', 'Al', 'Aluminium', 'aluminium', 'al', 26.982, 2.7, true, 'Al^3+', 2500),
  m('zn', 'Zn', 'Zink', 'zinc', 'zn', 65.38, 7.14, false, 'Zn^2+', 780),
  m('fe', 'Fe', 'Eisen', 'iron', 'fe2', 55.845, 7.874, false, 'Fe^2+'),
  m('ni', 'Ni', 'Nickel', 'nickel', 'ni', 58.693, 8.908, false, 'Ni^2+'),
  m('sn', 'Sn', 'Zinn', 'tin', 'sn', 118.71, 7.287, false, 'Sn^2+'),
  m('cu', 'Cu', 'Kupfer', 'copper', 'cu', 63.546, 8.96, false, 'Cu^2+'),
];

const BY_ID = new Map(CORROSION_METALS.map((x) => [x.id, x]));

/** Metall zur ID; unbekannte IDs ergeben Eisen. */
export function corrosionMetal(id: string): CorrosionMetal {
  return BY_ID.get(id as CorrosionMetalId) ?? BY_ID.get('fe')!;
}

export type EnvironmentId = 'rural' | 'urban' | 'coast' | 'seawater' | 'soil';

export interface CorrosionEnvironment {
  id: EnvironmentId;
  name: { de: string; en: string };
  /** Abtrag von unlegiertem Stahl in µm pro Jahr (Richtwert). */
  steel: number;
  /** Abtrag von Zink in µm pro Jahr (Richtwert). */
  zinc: number;
  /** Schutzstromdichte für blanken Stahl in mA/m² (Richtwert). */
  protectBare: number;
  /** Schutzstromdichte für beschichteten Stahl in mA/m² (Richtwert). */
  protectCoated: number;
  /** Stahl liegt im Elektrolyten (Meerwasser, Erdreich): kathodischer Schutz möglich. */
  immersed: boolean;
}

export const ENVIRONMENTS: readonly CorrosionEnvironment[] = [
  { id: 'rural', name: { de: 'Landluft', en: 'rural air' }, steel: 15, zinc: 0.5, protectBare: 0, protectCoated: 0, immersed: false },
  { id: 'urban', name: { de: 'Stadtluft', en: 'urban air' }, steel: 35, zinc: 1.4, protectBare: 0, protectCoated: 0, immersed: false },
  { id: 'coast', name: { de: 'Küstenluft', en: 'coastal air' }, steel: 65, zinc: 3, protectBare: 0, protectCoated: 0, immersed: false },
  { id: 'seawater', name: { de: 'Meerwasser', en: 'seawater' }, steel: 120, zinc: 15, protectBare: 100, protectCoated: 20, immersed: true },
  { id: 'soil', name: { de: 'Erdreich', en: 'soil' }, steel: 25, zinc: 5, protectBare: 20, protectCoated: 1, immersed: true },
];

/** Umgebung zur ID; unbekannte IDs ergeben Meerwasser. */
export function corrosionEnvironment(id: string): CorrosionEnvironment {
  return ENVIRONMENTS.find((e) => e.id === id) ?? ENVIRONMENTS[3]!;
}

/** Teilgleichungen (parseEquation-Schreibweise). */
export interface CorrosionReactions {
  anode: string;
  cathode: string;
  overall: string;
  /** Folgereaktionen in der Lösung (Rostbildung). */
  follow: readonly string[];
}

/** Sauerstoffkorrosion in neutralem Wasser bis zum Rost FeO(OH). */
export const OXYGEN_CORROSION: CorrosionReactions = {
  anode: 'Fe -> Fe^2+ + 2 e-',
  cathode: 'O2 + 2 H2O + 4 e- -> 4 OH-',
  overall: '4 Fe + 3 O2 + 2 H2O -> 4 FeO(OH)',
  follow: ['Fe^2+ + 2 OH- -> Fe(OH)2', '4 Fe(OH)2 + O2 -> 4 FeO(OH) + 2 H2O'],
};

/** Säurekorrosion: Wasserstoff statt Rost. */
export const ACID_CORROSION: CorrosionReactions = {
  anode: 'Fe -> Fe^2+ + 2 e-',
  cathode: '2 H+ + 2 e- -> H2',
  overall: 'Fe + 2 H+ -> Fe^2+ + H2',
  follow: [],
};

/** Molare Masse von FeO(OH) in g/mol und Dichte (Goethit) in g/cm³. */
export const RUST = { formula: 'FeO(OH)', molarMass: 88.852, density: 4.26 };
