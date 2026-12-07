/**
 * Technische Zellen (Batterien und Akkus): typische Kenndaten einer
 * handelsüblichen Zelle und die Elektrodenreaktionen beim Entladen.
 *
 * Alle Zahlen sind gerundete **Richtwerte** für eine typische Zelle bei
 * Raumtemperatur (Datenblätter, Lehrbücher); sie streuen je nach Hersteller
 * und Bauform stark. Ruhespannungskurven sind vereinfachte Stützpunkte,
 * keine Messdaten.
 *
 * Gleichungen in `parseEquation`-Schreibweise (prüfbar); beim
 * Nickel-Metallhydrid-Akku steht „M“ für die Speicherlegierung, deshalb ist
 * die Minuspol-Gleichung dort nur als Text angegeben (`minusText`).
 */

export type BatteryId = 'zinc-carbon' | 'alkaline' | 'lead-acid' | 'nimh' | 'li-ion' | 'lfp';

export interface BatteryChemistry {
  id: BatteryId;
  name: { de: string; en: string };
  /** Wiederaufladbar (Sekundärzelle, Akku). */
  rechargeable: boolean;
  /** Nennspannung in V. */
  nominal: number;
  /** Entladeschlussspannung in V (darunter gilt die Zelle als leer). */
  cutoff: number;
  /** Ladeschlussspannung in V (nur Akkus). */
  chargeMax?: number;
  /** Ruhespannung über dem Ladezustand: Stützpunkte [Ladezustand 0 … 1, U in V], aufsteigend. */
  ocv: readonly (readonly [number, number])[];
  /** Innenwiderstand einer typischen Zelle in Ω (Modellannahme: konstant). */
  internalResistance: number;
  /** Kapazität einer typischen Zelle in Ah bei kleinem Strom. */
  capacity: number;
  /** Strom, bei dem `capacity` gilt (A); Grundlage der Peukert-Rechnung. */
  ratedCurrent: number;
  /** Peukert-Exponent (Modellannahme; 1 = keine Abhängigkeit vom Strom). */
  peukert: number;
  /** Masse der typischen Zelle in g. */
  mass: number;
  /** Bauform der typischen Zelle. */
  cell: { de: string; en: string };
  /** Energiedichte in Wh/kg und Wh/L (Bereich). */
  whPerKg: readonly [number, number];
  whPerL: readonly [number, number];
  /** Typische Zahl der Ladezyklen (null bei Primärzellen). */
  cycles: number | null;
  /** Selbstentladung in Prozent je Monat. */
  selfDischarge: number;
  /** Elektrolyt. */
  electrolyte: { de: string; en: string };
  /** Material am Minuspol und am Pluspol (geladener Zustand). */
  minusMaterial: { de: string; en: string };
  plusMaterial: { de: string; en: string };
  /** Elektrodenreaktionen beim Entladen (parseEquation-Schreibweise). */
  minus?: string;
  /** Minuspol als Text, wenn die Gleichung nicht prüfbar ist (Platzhalter „M“). */
  minusText?: string;
  plus: string;
  overall?: string;
  overallText?: string;
}

const L = (de: string, en: string) => ({ de, en });

export const BATTERIES: readonly BatteryChemistry[] = [
  {
    id: 'zinc-carbon',
    name: L('Zink-Kohle-Zelle', 'Zinc–carbon cell'),
    rechargeable: false,
    nominal: 1.5,
    cutoff: 0.9,
    ocv: [
      [0, 1.1],
      [0.2, 1.22],
      [0.5, 1.35],
      [0.8, 1.47],
      [1, 1.6],
    ],
    internalResistance: 0.35,
    capacity: 1.1,
    ratedCurrent: 0.025,
    peukert: 1.4,
    mass: 17,
    cell: L('Mignon (AA)', 'AA'),
    whPerKg: [35, 80],
    whPerL: [70, 110],
    cycles: null,
    selfDischarge: 0.3,
    electrolyte: L('Ammoniumchlorid-Paste', 'ammonium chloride paste'),
    minusMaterial: L('Zinkbecher', 'zinc can'),
    plusMaterial: L('Braunstein (MnO₂) mit Kohlestab', 'manganese dioxide (MnO₂) with carbon rod'),
    minus: 'Zn -> Zn^2+ + 2 e-',
    plus: '2 MnO2 + 2 NH4+ + 2 e- -> 2 MnO(OH) + 2 NH3',
    overall: 'Zn + 2 MnO2 + 2 NH4+ -> Zn^2+ + 2 MnO(OH) + 2 NH3',
  },
  {
    id: 'alkaline',
    name: L('Alkali-Mangan-Zelle', 'Alkaline manganese cell'),
    rechargeable: false,
    nominal: 1.5,
    cutoff: 0.9,
    ocv: [
      [0, 1.05],
      [0.15, 1.16],
      [0.5, 1.3],
      [0.85, 1.45],
      [1, 1.6],
    ],
    internalResistance: 0.15,
    capacity: 2.5,
    ratedCurrent: 0.025,
    peukert: 1.25,
    mass: 23,
    cell: L('Mignon (AA)', 'AA'),
    whPerKg: [100, 150],
    whPerL: [250, 400],
    cycles: null,
    selfDischarge: 0.2,
    electrolyte: L('Kalilauge (KOH) als Gel', 'potassium hydroxide (KOH) gel'),
    minusMaterial: L('Zinkpulver im Gel', 'zinc powder in gel'),
    plusMaterial: L('Braunstein (MnO₂) mit Grafit', 'manganese dioxide (MnO₂) with graphite'),
    minus: 'Zn + 2 OH- -> ZnO + H2O + 2 e-',
    plus: '2 MnO2 + 2 H2O + 2 e- -> 2 MnO(OH) + 2 OH-',
    overall: 'Zn + 2 MnO2 + H2O -> ZnO + 2 MnO(OH)',
  },
  {
    id: 'lead-acid',
    name: L('Bleiakku', 'Lead–acid battery'),
    rechargeable: true,
    nominal: 2.0,
    cutoff: 1.75,
    chargeMax: 2.4,
    ocv: [
      [0, 1.96],
      [1, 2.12],
    ],
    internalResistance: 0.002,
    capacity: 60,
    ratedCurrent: 3,
    peukert: 1.2,
    mass: 2500,
    cell: L('Zelle einer Autobatterie (60 Ah)', 'cell of a car battery (60 Ah)'),
    whPerKg: [30, 40],
    whPerL: [60, 100],
    cycles: 500,
    selfDischarge: 4,
    electrolyte: L('verdünnte Schwefelsäure', 'dilute sulfuric acid'),
    minusMaterial: L('Bleischwamm (Pb)', 'spongy lead (Pb)'),
    plusMaterial: L('Bleidioxid (PbO₂)', 'lead dioxide (PbO₂)'),
    minus: 'Pb + SO4^2- -> PbSO4 + 2 e-',
    plus: 'PbO2 + SO4^2- + 4 H+ + 2 e- -> PbSO4 + 2 H2O',
    overall: 'Pb + PbO2 + 4 H+ + 2 SO4^2- -> 2 PbSO4 + 2 H2O',
  },
  {
    id: 'nimh',
    name: L('Nickel-Metallhydrid-Akku', 'Nickel–metal hydride cell'),
    rechargeable: true,
    nominal: 1.2,
    cutoff: 1.0,
    chargeMax: 1.5,
    ocv: [
      [0, 1.1],
      [0.1, 1.2],
      [0.5, 1.25],
      [0.9, 1.3],
      [1, 1.4],
    ],
    internalResistance: 0.03,
    capacity: 2.0,
    ratedCurrent: 0.2,
    peukert: 1.05,
    mass: 27,
    cell: L('Mignon (AA)', 'AA'),
    whPerKg: [60, 110],
    whPerL: [150, 300],
    cycles: 800,
    selfDischarge: 15,
    electrolyte: L('Kalilauge (KOH)', 'potassium hydroxide (KOH)'),
    minusMaterial: L('Speicherlegierung mit Wasserstoff (MH)', 'hydrogen storage alloy (MH)'),
    plusMaterial: L('Nickeloxidhydroxid (NiO(OH))', 'nickel oxide hydroxide (NiO(OH))'),
    minusText: 'MH + OH⁻ → M + H₂O + e⁻',
    plus: 'NiO(OH) + H2O + e- -> Ni(OH)2 + OH-',
    overallText: 'MH + NiO(OH) → M + Ni(OH)₂',
  },
  {
    id: 'li-ion',
    name: L('Lithium-Ionen-Akku', 'Lithium-ion cell'),
    rechargeable: true,
    nominal: 3.6,
    cutoff: 3.0,
    chargeMax: 4.2,
    ocv: [
      [0, 3.0],
      [0.05, 3.3],
      [0.1, 3.45],
      [0.3, 3.6],
      [0.5, 3.7],
      [0.7, 3.85],
      [0.9, 4.05],
      [1, 4.2],
    ],
    internalResistance: 0.05,
    capacity: 3.0,
    ratedCurrent: 0.6,
    peukert: 1.03,
    mass: 47,
    cell: L('Rundzelle 18650', '18650 cylindrical cell'),
    whPerKg: [150, 260],
    whPerL: [300, 700],
    cycles: 1000,
    selfDischarge: 2,
    electrolyte: L('Lithiumsalz in organischem Lösemittel', 'lithium salt in an organic solvent'),
    minusMaterial: L('Grafit mit eingelagertem Lithium (LiC₆)', 'graphite with intercalated lithium (LiC₆)'),
    plusMaterial: L('Lithium-Cobalt-Oxid (CoO₂-Gitter)', 'lithium cobalt oxide (CoO₂ lattice)'),
    minus: 'LiC6 -> C6 + Li+ + e-',
    plus: 'CoO2 + Li+ + e- -> LiCoO2',
    overall: 'LiC6 + CoO2 -> C6 + LiCoO2',
  },
  {
    id: 'lfp',
    name: L('Lithium-Eisenphosphat-Akku', 'Lithium iron phosphate cell'),
    rechargeable: true,
    nominal: 3.2,
    cutoff: 2.5,
    chargeMax: 3.65,
    ocv: [
      [0, 2.5],
      [0.05, 3.0],
      [0.1, 3.2],
      [0.5, 3.28],
      [0.9, 3.33],
      [0.97, 3.4],
      [1, 3.6],
    ],
    internalResistance: 0.02,
    capacity: 3.3,
    ratedCurrent: 0.66,
    peukert: 1.02,
    mass: 85,
    cell: L('Rundzelle 26650', '26650 cylindrical cell'),
    whPerKg: [90, 160],
    whPerL: [200, 350],
    cycles: 3000,
    selfDischarge: 2,
    electrolyte: L('Lithiumsalz in organischem Lösemittel', 'lithium salt in an organic solvent'),
    minusMaterial: L('Grafit mit eingelagertem Lithium (LiC₆)', 'graphite with intercalated lithium (LiC₆)'),
    plusMaterial: L('Eisenphosphat (FePO₄)', 'iron phosphate (FePO₄)'),
    minus: 'LiC6 -> C6 + Li+ + e-',
    plus: 'FePO4 + Li+ + e- -> LiFePO4',
    overall: 'LiC6 + FePO4 -> C6 + LiFePO4',
  },
];

const BY_ID = new Map(BATTERIES.map((b) => [b.id, b]));

/** Zelltyp zur ID; unbekannte IDs liefern die Alkali-Mangan-Zelle. */
export function battery(id: string): BatteryChemistry {
  return BY_ID.get(id as BatteryId) ?? BATTERIES[1]!;
}

/**
 * Säuredichte des Bleiakkus (g/cm³) über dem Ladezustand: linear von 1,12
 * (leer) bis 1,28 (voll). Richtwert; je nach Hersteller 1,24 … 1,30 voll.
 */
export const LEAD_ACID_DENSITY = { empty: 1.12, full: 1.28 } as const;
