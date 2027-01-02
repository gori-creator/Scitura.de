/**
 * Rechenlogik: Metalle gewinnen und recyceln.
 *
 * - Reduktionsmittel: Ellingham-Geraden ΔG = ΔH − T·ΔS je mol O₂ für Oxide und
 *   Reduktionsmittel; ein Oxid wird reduziert, wenn das Reduktionsmittel den
 *   Sauerstoff „fester bindet“ (tiefere Gerade).
 * - Hochofen: Zonen mit Temperaturen und Reaktionen, Massenbilanz je Tonne Eisen
 *   (stöchiometrische Mindestwerte und Richtwerte eines modernen Ofens).
 * - Stahl: vereinfachte Frischkurven im Sauerstoffaufblaskonverter.
 * - Aluminium: Schmelzflusselektrolyse mit Faraday-Gesetz und Energiebilanz.
 * - Recycling: Energie und CO₂ von Primär- und Recyclingmetall (Richtwerte).
 */
import { joinThousands } from '../../../sim-core';

export type Lang = 'de' | 'en';
export type Text = { de: string; en: string };
const L = (de: string, en: string): Text => ({ de, en });

/* ------------------------------------------------------------------ */
/* Konstanten                                                          */
/* ------------------------------------------------------------------ */

/** Faraday-Konstante in C/mol */
export const F = 96485.33;
/** molare Massen in g/mol */
export const M = {
  Fe: 55.845,
  O: 15.999,
  C: 12.011,
  Al: 26.982,
  Si: 28.085,
  Mn: 54.938,
  P: 30.974,
  Cu: 63.546,
  Ca: 40.078,
  H: 1.008,
} as const;
export const M_FE2O3 = 2 * M.Fe + 3 * M.O;
export const M_AL2O3 = 2 * M.Al + 3 * M.O;
export const M_CO = M.C + M.O;
export const M_CO2 = M.C + 2 * M.O;
export const M_O2 = 2 * M.O;
export const M_CACO3 = M.Ca + M.C + 3 * M.O;

/** °C ↔ K */
export const toK = (c: number) => c + 273.15;
export const toC = (k: number) => k - 273.15;

/* ------------------------------------------------------------------ */
/* Reduktionsmittel und Sauerstoffaffinität                            */
/* ------------------------------------------------------------------ */

export type OxideId = 'ag2o' | 'hgo' | 'cuo' | 'pbo' | 'sno2' | 'fe2o3' | 'zno' | 'al2o3' | 'mgo';
export const OXIDE_IDS: OxideId[] = ['ag2o', 'hgo', 'cuo', 'pbo', 'sno2', 'fe2o3', 'zno', 'al2o3', 'mgo'];

export interface Oxide {
  id: OxideId;
  /** Formel mit Unterstrich, z. B. „Fe_2O_3“ */
  formula: string;
  metal: string;
  /** Atome Metall und Sauerstoff in der Formel */
  a: number;
  b: number;
  name: Text;
  metalName: Text;
  /** ΔH in kJ und ΔS in J/K für die Bildung je mol O₂ */
  dH: number;
  dS: number;
  /** Farbe des Oxids und des Metalls (Stoffebene) */
  color: string;
  metalColor: string;
  /** seit wann man das Metall aus dem Erz gewinnt (Jahr, negativ = v. Chr.) */
  since: number;
  history: Text;
}

export const OXIDES: Record<OxideId, Oxide> = {
  ag2o: {
    id: 'ag2o',
    formula: 'Ag_2O',
    metal: 'Ag',
    a: 2,
    b: 1,
    name: L('Silberoxid', 'Silver oxide'),
    metalName: L('Silber', 'Silver'),
    dH: -62.2,
    dS: -132.8,
    color: '#3a332c',
    metalColor: '#d9dde2',
    since: -4000,
    history: L('Silber kommt auch gediegen vor; aus Bleiglanz gewinnt man es seit etwa 4000 v. Chr.', 'Silver also occurs native; it has been won from galena since about 4000 BC.'),
  },
  hgo: {
    id: 'hgo',
    formula: 'HgO',
    metal: 'Hg',
    a: 1,
    b: 1,
    name: L('Quecksilberoxid', 'Mercury oxide'),
    metalName: L('Quecksilber', 'Mercury'),
    dH: -181.6,
    dS: -216.6,
    color: '#c8461e',
    metalColor: '#c9ccd1',
    since: -500,
    history: L('Quecksilber wurde schon in der Antike durch Erhitzen von Zinnober gewonnen. Mit HgO fand man 1774 den Sauerstoff.', 'Mercury was obtained in antiquity by heating cinnabar. Oxygen was discovered with HgO in 1774.'),
  },
  cuo: {
    id: 'cuo',
    formula: 'CuO',
    metal: 'Cu',
    a: 1,
    b: 1,
    name: L('Kupferoxid', 'Copper oxide'),
    metalName: L('Kupfer', 'Copper'),
    dH: -314.6,
    dS: -186.3,
    color: '#26221f',
    metalColor: '#c8743c',
    since: -5000,
    history: L('Kupfer war das erste Metall, das man aus Erz schmolz (etwa 5000 v. Chr.). Ein Holzkohlefeuer genügt.', 'Copper was the first metal smelted from ore (about 5000 BC). A charcoal fire is enough.'),
  },
  pbo: {
    id: 'pbo',
    formula: 'PbO',
    metal: 'Pb',
    a: 1,
    b: 1,
    name: L('Bleioxid', 'Lead oxide'),
    metalName: L('Blei', 'Lead'),
    dH: -438.0,
    dS: -201.8,
    color: '#e0b43c',
    metalColor: '#8d939b',
    since: -3500,
    history: L('Blei schmilzt schon bei 327 °C und wurde früh gewonnen (etwa 3500 v. Chr.).', 'Lead melts at only 327 °C and was won early (about 3500 BC).'),
  },
  sno2: {
    id: 'sno2',
    formula: 'SnO_2',
    metal: 'Sn',
    a: 1,
    b: 2,
    name: L('Zinnoxid', 'Tin oxide'),
    metalName: L('Zinn', 'Tin'),
    dH: -577.6,
    dS: -207.4,
    color: '#efe9dc',
    metalColor: '#bfc3c7',
    since: -3000,
    history: L('Zinn mit Kupfer ergibt Bronze: Bronzezeit ab etwa 3000 v. Chr.', 'Tin with copper gives bronze: Bronze Age from about 3000 BC.'),
  },
  fe2o3: {
    id: 'fe2o3',
    formula: 'Fe_2O_3',
    metal: 'Fe',
    a: 2,
    b: 3,
    name: L('Eisenoxid', 'Iron oxide'),
    metalName: L('Eisen', 'Iron'),
    dH: -549.5,
    dS: -183.3,
    color: '#8a3324',
    metalColor: '#7d838a',
    since: -1200,
    history: L('Eisen braucht heißere Öfen als Kupfer: Eisenzeit ab etwa 1200 v. Chr.', 'Iron needs hotter furnaces than copper: Iron Age from about 1200 BC.'),
  },
  zno: {
    id: 'zno',
    formula: 'ZnO',
    metal: 'Zn',
    a: 1,
    b: 1,
    name: L('Zinkoxid', 'Zinc oxide'),
    metalName: L('Zink', 'Zinc'),
    dH: -701.0,
    dS: -201.1,
    color: '#f4f1e4',
    metalColor: '#a8b0b8',
    since: 1746,
    history: L('Zink verdampft bei der Reduktion (Siedepunkt 907 °C). In Europa gelang die Gewinnung erst 1746.', 'Zinc vaporises during reduction (boiling point 907 °C). In Europe it was first won in 1746.'),
  },
  al2o3: {
    id: 'al2o3',
    formula: 'Al_2O_3',
    metal: 'Al',
    a: 2,
    b: 3,
    name: L('Aluminiumoxid', 'Aluminium oxide'),
    metalName: L('Aluminium', 'Aluminium'),
    dH: -1117.1,
    dS: -208.9,
    color: '#ecebe6',
    metalColor: '#c6cbd0',
    since: 1825,
    history: L('Aluminium ist das häufigste Metall der Erdkruste, wurde aber erst 1825 isoliert; Massenware seit der Elektrolyse (1886).', 'Aluminium is the most abundant metal in the Earth’s crust but was first isolated in 1825; mass-produced since electrolysis (1886).'),
  },
  mgo: {
    id: 'mgo',
    formula: 'MgO',
    metal: 'Mg',
    a: 1,
    b: 1,
    name: L('Magnesiumoxid', 'Magnesium oxide'),
    metalName: L('Magnesium', 'Magnesium'),
    dH: -1203.2,
    dS: -216.6,
    color: '#f2f2ee',
    metalColor: '#b9bec4',
    since: 1808,
    history: L('Magnesium wurde 1808 durch Elektrolyse entdeckt. Kein chemisches Reduktionsmittel aus dem Alltag schafft MgO.', 'Magnesium was discovered by electrolysis in 1808. No everyday chemical reducing agent can reduce MgO.'),
  },
};

export type AgentId = 'heat' | 'c' | 'co' | 'h2' | 'al';
export const AGENT_IDS: AgentId[] = ['heat', 'c', 'co', 'h2', 'al'];

export interface Agent {
  id: AgentId;
  name: Text;
  /** Formel des Reduktionsmittels (leer bei „nur erhitzen“) */
  formula: string;
}

export const AGENTS: Record<AgentId, Agent> = {
  heat: { id: 'heat', name: L('nur erhitzen', 'heat only'), formula: '' },
  c: { id: 'c', name: L('Kohlenstoff (Holzkohle, Koks)', 'Carbon (charcoal, coke)'), formula: 'C' },
  co: { id: 'co', name: L('Kohlenstoffmonooxid', 'Carbon monoxide'), formula: 'CO' },
  h2: { id: 'h2', name: L('Wasserstoff', 'Hydrogen'), formula: 'H_2' },
  al: { id: 'al', name: L('Aluminium (Thermit)', 'Aluminium (thermite)'), formula: 'Al' },
};

/** Geraden der Reduktionsmittel (je mol O₂): ΔH in kJ, ΔS in J/K */
export const AGENT_LINES = {
  /** 2 C + O₂ → 2 CO */
  cToCO: { dH: -221.0, dS: 178.7 },
  /** C + O₂ → CO₂ */
  cToCO2: { dH: -393.5, dS: 2.9 },
  /** 2 CO + O₂ → 2 CO₂ */
  coToCO2: { dH: -566.0, dS: -172.9 },
  /** 2 H₂ + O₂ → 2 H₂O(g) */
  h2ToH2O: { dH: -483.6, dS: -88.9 },
  /** 4/3 Al + O₂ → 2/3 Al₂O₃ */
  alToAl2O3: { dH: -1117.1, dS: -208.9 },
} as const;

/** ΔG = ΔH − T·ΔS in kJ (T in K) */
export const gibbs = (dH: number, dS: number, T: number) => dH - (T * dS) / 1000;

/** ΔG der Oxidbildung je mol O₂ bei T (K) */
export const oxideG = (id: OxideId, T: number) => gibbs(OXIDES[id].dH, OXIDES[id].dS, T);

/** Welches Kohlenstoffprodukt entsteht bevorzugt? (Boudouard: oberhalb ≈ 700 °C CO) */
export function carbonProduct(T: number): 'CO' | 'CO2' {
  return gibbs(AGENT_LINES.cToCO.dH, AGENT_LINES.cToCO.dS, T) < gibbs(AGENT_LINES.cToCO2.dH, AGENT_LINES.cToCO2.dS, T) ? 'CO' : 'CO2';
}

/** Temperatur (K), oberhalb der Kohlenstoff bevorzugt CO bildet */
export const boudouardT = () => (AGENT_LINES.cToCO.dH - AGENT_LINES.cToCO2.dH) / ((AGENT_LINES.cToCO.dS - AGENT_LINES.cToCO2.dS) / 1000);

/** Gerade des Reduktionsmittels (ΔH, ΔS je mol O₂) bei T; „heat“: Sauerstoff wird frei (0, 0) */
export function agentLine(agent: AgentId, T: number): { dH: number; dS: number } {
  switch (agent) {
    case 'heat':
      return { dH: 0, dS: 0 };
    case 'c':
      return carbonProduct(T) === 'CO' ? AGENT_LINES.cToCO : AGENT_LINES.cToCO2;
    case 'co':
      return AGENT_LINES.coToCO2;
    case 'h2':
      return AGENT_LINES.h2ToH2O;
    case 'al':
      return AGENT_LINES.alToAl2O3;
  }
}

/** ΔG des Reduktionsmittels je mol O₂ bei T (K) */
export const agentG = (agent: AgentId, T: number) => {
  const l = agentLine(agent, T);
  return gibbs(l.dH, l.dS, T);
};

/** Temperatur (K), bei der beide Geraden sich schneiden (oder null) */
export function crossingT(id: OxideId, agent: AgentId): number | null {
  const o = OXIDES[id];
  // Kohlenstoff: beide Äste prüfen
  const lines = agent === 'c' ? [AGENT_LINES.cToCO2, AGENT_LINES.cToCO] : [agentLine(agent, 298)];
  let best: number | null = null;
  for (const l of lines) {
    const dS = (l.dS - o.dS) / 1000;
    if (Math.abs(dS) < 1e-9) continue;
    const T = (l.dH - o.dH) / dS;
    // beim Kohlenstoff muss der Ast bei dieser Temperatur auch gelten
    if (T > 0 && (agent !== 'c' || agentLine(agent, T) === l) && (best === null || T < best)) best = T;
  }
  return best;
}

export interface Reduction {
  /** reagiert es (ΔG < 0)? */
  works: boolean;
  /** ΔG und ΔH der Reaktion in kJ für die ganze Gleichung */
  dG: number;
  dH: number;
  /** Gleichung mit Unterstrich-Indizes */
  equation: string;
  /** Produkt des Reduktionsmittels („CO₂“, „O₂“ …) */
  product: string;
  /** Stoffmenge übertragener Sauerstoff (mol O₂) je Formelumsatz */
  nO2: number;
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const coef = (n: number, s: string) => (n === 1 ? s : `${n} ${s}`);

/** Gleichung und Energie der Reduktion eines Oxids mit einem Reduktionsmittel bei T (K) */
export function reduction(id: OxideId, agent: AgentId, T: number): Reduction {
  const o = OXIDES[id];
  // Sauerstoff, den eine Einheit des Reduktionsmittels aufnimmt; Teilchen je Einheit; Produkt
  let unit: { oTake: number; reactant: string; atoms: number; product: string };
  switch (agent) {
    case 'heat':
      unit = { oTake: 2, reactant: '', atoms: 0, product: 'O_2' };
      break;
    case 'c':
      unit = carbonProduct(T) === 'CO' ? { oTake: 1, reactant: 'C', atoms: 1, product: 'CO' } : { oTake: 2, reactant: 'C', atoms: 1, product: 'CO_2' };
      break;
    case 'co':
      unit = { oTake: 1, reactant: 'CO', atoms: 1, product: 'CO_2' };
      break;
    case 'h2':
      unit = { oTake: 1, reactant: 'H_2', atoms: 1, product: 'H_2O' };
      break;
    case 'al':
      unit = { oTake: 3, reactant: 'Al', atoms: 2, product: 'Al_2O_3' };
      break;
  }
  const g = gcd(o.b, unit.oTake);
  const k = unit.oTake / g; // Formeleinheiten Oxid
  const m = o.b / g; // Einheiten Reduktionsmittel
  const left = [coef(k, o.formula)];
  if (unit.reactant) left.push(coef(m * unit.atoms, unit.reactant));
  const right = [coef(k * o.a, o.metal), coef(m, unit.product)];
  const equation = `${left.join(' + ')} → ${right.join(' + ')}`;
  const nO2 = (k * o.b) / 2;
  const a = agentLine(agent, T);
  const dG = nO2 * (gibbs(a.dH, a.dS, T) - oxideG(id, T));
  const dH = nO2 * (a.dH - o.dH);
  return { works: dG < 0, dG, dH, equation, product: unit.product, nO2 };
}

/** Oxide nach Sauerstoffaffinität sortiert (stabilstes zuerst) */
export function affinityOrder(T: number): OxideId[] {
  return [...OXIDE_IDS].sort((x, y) => oxideG(x, T) - oxideG(y, T));
}

/** Niedrigste Temperatur (°C) im Bereich, ab der die Reduktion klappt (oder null) */
export function minTemperatureC(id: OxideId, agent: AgentId, fromC = 25, toCmax = 2500): number | null {
  for (let c = fromC; c <= toCmax; c += 5) if (reduction(id, agent, toK(c)).works) return c;
  return null;
}

/** Zeitleiste: Metalle nach dem Beginn ihrer Gewinnung */
export const timeline = () => [...OXIDE_IDS].sort((x, y) => OXIDES[x].since - OXIDES[y].since);

/** Jahreszahl als Text */
export function yearText(y: number, lang: Lang): string {
  if (y < 0) return lang === 'de' ? `um ${-y} v. Chr.` : `c. ${-y} BC`;
  return String(y);
}

/* ------------------------------------------------------------------ */
/* Hochofen                                                            */
/* ------------------------------------------------------------------ */

export type ZoneId = 'gicht' | 'reduktion' | 'kohlung' | 'schmelz' | 'blas' | 'gestell';
export const ZONE_IDS: ZoneId[] = ['gicht', 'reduktion', 'kohlung', 'schmelz', 'blas', 'gestell'];

export interface Zone {
  id: ZoneId;
  name: Text;
  /** Bereich der Höhe (0 = Gicht oben, 1 = Boden) */
  from: number;
  to: number;
  /** Temperaturen in °C */
  tMin: number;
  tMax: number;
  reactions: string[];
  text: Text;
}

export const ZONES: Record<ZoneId, Zone> = {
  gicht: {
    id: 'gicht',
    name: L('Gicht (Vorwärmzone)', 'Throat (preheating zone)'),
    from: 0,
    to: 0.14,
    tMin: 150,
    tMax: 400,
    reactions: [],
    text: L(
      'Oben wird der Möller eingefüllt: abwechselnd Schichten aus Erz, Koks und Kalk. Das heiße Gas von unten trocknet und wärmt ihn. Oben entweicht das Gichtgas (N₂, CO, CO₂).',
      'The burden is charged at the top in alternating layers of ore, coke and limestone. The hot gas from below dries and warms it. Top gas (N₂, CO, CO₂) leaves at the top.',
    ),
  },
  reduktion: {
    id: 'reduktion',
    name: L('Reduktionszone', 'Reduction zone'),
    from: 0.14,
    to: 0.46,
    tMin: 400,
    tMax: 900,
    reactions: ['3 Fe_2O_3 + CO → 2 Fe_3O_4 + CO_2', 'Fe_3O_4 + CO → 3 FeO + CO_2', 'FeO + CO → Fe + CO_2', 'CaCO_3 → CaO + CO_2'],
    text: L(
      'Das Gas Kohlenstoffmonooxid entzieht dem Erz schrittweise den Sauerstoff (indirekte Reduktion). Es entsteht poröses, festes Eisen (Eisenschwamm). Der Kalk zerfällt in Branntkalk und CO₂.',
      'The gas carbon monoxide removes the oxygen from the ore step by step (indirect reduction). Porous solid iron forms (sponge iron). The limestone decomposes into quicklime and CO₂.',
    ),
  },
  kohlung: {
    id: 'kohlung',
    name: L('Kohlungszone', 'Carburisation zone'),
    from: 0.46,
    to: 0.68,
    tMin: 900,
    tMax: 1300,
    reactions: ['CO_2 + C ⇌ 2 CO', 'FeO + C → Fe + CO', 'Fe + C → Fe(C)'],
    text: L(
      'Am glühenden Koks wird CO₂ wieder zu CO (Boudouard-Gleichgewicht). Restliches FeO reagiert direkt mit Koks. Das Eisen nimmt Kohlenstoff auf; dadurch sinkt sein Schmelzpunkt von 1538 °C auf etwa 1150 °C.',
      'At the glowing coke, CO₂ turns back into CO (Boudouard equilibrium). Remaining FeO reacts directly with coke. The iron takes up carbon, which lowers its melting point from 1538 °C to about 1150 °C.',
    ),
  },
  schmelz: {
    id: 'schmelz',
    name: L('Schmelzzone', 'Melting zone'),
    from: 0.68,
    to: 0.82,
    tMin: 1300,
    tMax: 1600,
    reactions: ['CaO + SiO_2 → CaSiO_3'],
    text: L(
      'Das kohlenstoffhaltige Eisen schmilzt und tropft nach unten. Branntkalk bindet die Gangart (vor allem Sand, SiO₂) zur flüssigen Schlacke.',
      'The carbon-containing iron melts and drips down. Quicklime binds the gangue (mainly sand, SiO₂) into liquid slag.',
    ),
  },
  blas: {
    id: 'blas',
    name: L('Windformen (Verbrennungszone)', 'Tuyeres (combustion zone)'),
    from: 0.82,
    to: 0.9,
    tMin: 1800,
    tMax: 2200,
    reactions: ['C + O_2 → CO_2', 'CO_2 + C → 2 CO'],
    text: L(
      'Durch die Windformen strömt etwa 1200 °C heiße Luft (Heißwind). Koks verbrennt; die Wärme treibt den ganzen Ofen. Das CO₂ wird am Koks sofort zu CO – dem eigentlichen Reduktionsmittel.',
      'Air at about 1200 °C (hot blast) flows in through the tuyeres. Coke burns; the heat drives the whole furnace. The CO₂ immediately turns into CO at the coke – the actual reducing agent.',
    ),
  },
  gestell: {
    id: 'gestell',
    name: L('Gestell', 'Hearth'),
    from: 0.9,
    to: 1,
    tMin: 1400,
    tMax: 1500,
    reactions: [],
    text: L(
      'Unten sammeln sich Roheisen (etwa 4 % Kohlenstoff) und darüber die leichtere Schlacke. Beide werden abgestochen. Die Schlacke wird zu Zement und Straßenbaustoff.',
      'Pig iron (about 4 % carbon) collects at the bottom with the lighter slag above it. Both are tapped. The slag becomes cement and road material.',
    ),
  },
};

/** Zone in einer Höhe (0 oben … 1 unten) */
export function zoneAt(h: number): ZoneId {
  const c = Math.min(0.9999, Math.max(0, h));
  return ZONE_IDS.find((z) => c >= ZONES[z].from && c < ZONES[z].to)!;
}

/** Temperatur (°C) im Ofen in der Höhe h (0 oben … 1 unten), stückweise linear */
export function furnaceT(h: number): number {
  const pts: [number, number][] = [
    [0, 200],
    [0.14, 400],
    [0.46, 900],
    [0.68, 1300],
    [0.82, 1600],
    [0.86, 2000],
    [0.9, 1600],
    [1, 1450],
  ];
  const c = Math.min(1, Math.max(0, h));
  for (let i = 1; i < pts.length; i++) {
    const [h0, t0] = pts[i - 1]!;
    const [h1, t1] = pts[i]!;
    if (c <= h1) return t0 + ((t1 - t0) * (c - h0)) / (h1 - h0);
  }
  return pts[pts.length - 1]![1];
}

/** Massenanteil Eisen im Roheisen */
export const PIG_IRON_FE = 0.945;
/** Eisengehalt von Erz (Sinter, Pellets) */
export const ORE_FE = 0.62;

/** Richtwerte je Tonne Roheisen (moderner Ofen) */
export const FURNACE_PER_T = {
  ore: PIG_IRON_FE / ORE_FE,
  coke: 0.35,
  pci: 0.15,
  lime: 0.25,
  blast: 1.3,
  slag: 0.28,
  co2: 1.5,
} as const;

export interface FurnaceBalance {
  /** Tonnen je Tag */
  pigIron: number;
  ore: number;
  coke: number;
  pci: number;
  lime: number;
  blast: number;
  slag: number;
  co2: number;
  /** stöchiometrische Mindestwerte für das enthaltene Eisen */
  minFe2O3: number;
  minCO: number;
  minC: number;
  minCO2: number;
}

/** Bilanz für eine Tagesleistung in Tonnen Roheisen */
export function furnaceBalance(pigIron: number): FurnaceBalance {
  const fe = pigIron * PIG_IRON_FE;
  return {
    pigIron,
    ore: pigIron * FURNACE_PER_T.ore,
    coke: pigIron * FURNACE_PER_T.coke,
    pci: pigIron * FURNACE_PER_T.pci,
    lime: pigIron * FURNACE_PER_T.lime,
    blast: pigIron * FURNACE_PER_T.blast,
    slag: pigIron * FURNACE_PER_T.slag,
    co2: pigIron * FURNACE_PER_T.co2,
    ...ironStoich(fe),
  };
}

/** Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂: Mindestmassen (t) für m Tonnen Eisen */
export function ironStoich(mFe: number): { minFe2O3: number; minCO: number; minC: number; minCO2: number } {
  const n = mFe / M.Fe; // Mmol, Einheit egal
  return {
    minFe2O3: (n / 2) * M_FE2O3,
    minCO: n * 1.5 * M_CO,
    minC: n * 1.5 * M.C,
    minCO2: n * 1.5 * M_CO2,
  };
}

/** Mit Wasserstoff statt CO (Direktreduktion): Wasserbedarf als Produkt, H₂ in t */
export function ironHydrogen(mFe: number): { h2: number; h2o: number } {
  const n = mFe / M.Fe;
  return { h2: n * 1.5 * 2 * M.H, h2o: n * 1.5 * (2 * M.H + M.O) };
}

/* ------------------------------------------------------------------ */
/* Stahl: Sauerstoffaufblasverfahren                                   */
/* ------------------------------------------------------------------ */

/** Gesamte Blaszeit in min */
export const BLOW_MAX = 18;

/** Zusammensetzung des Roheisens in Massenprozent */
export const PIG_COMPOSITION = { c: 4.3, si: 0.5, mn: 0.4, p: 0.1 } as const;

export interface Melt {
  c: number;
  si: number;
  mn: number;
  p: number;
  /** Temperatur in °C */
  temp: number;
}

/** Entkohlung: Rate in %/min (Höchstwert) */
const DECARB_MAX = 0.37;

/** Zusammensetzung nach t Minuten Blasen (vereinfachte Kurven) */
export function meltAt(t: number): Melt {
  const tt = Math.min(BLOW_MAX, Math.max(0, t));
  const si = PIG_COMPOSITION.si * Math.exp(-tt / 1.5);
  const mn = 0.12 + (PIG_COMPOSITION.mn - 0.12) * Math.exp(-tt / 3);
  const p = 0.012 + (PIG_COMPOSITION.p - 0.012) * Math.exp(-tt / 5);
  // Kohlenstoff: erst langsam (Silicium brennt zuerst), dann gleichmäßig, am Ende diffusionsbegrenzt
  let c: number = PIG_COMPOSITION.c;
  const dt = 0.02;
  for (let x = 0; x < tt - 1e-9; x += dt) {
    const step = Math.min(dt, tt - x);
    const r = DECARB_MAX * Math.min(1, (x + 0.5) / 3.5) * Math.min(1, c / 0.35);
    c = Math.max(0.03, c - r * step);
  }
  const temp = 1350 + (300 * tt) / BLOW_MAX;
  return { c, si, mn, p, temp };
}

/** Ist es schon Stahl? (Kohlenstoff höchstens 2 %) */
export const isSteel = (c: number) => c <= 2;

export type SteelId = 'tief' | 'bau' | 'schiene' | 'werkzeug';
export const STEEL_IDS: SteelId[] = ['tief', 'bau', 'schiene', 'werkzeug'];
export const STEELS: Record<SteelId, { id: SteelId; name: Text; c: number; use: Text }> = {
  tief: { id: 'tief', name: L('Tiefziehblech', 'Deep-drawing sheet'), c: 0.05, use: L('Autotüren, Dosen: sehr gut verformbar', 'Car doors, cans: very formable') },
  bau: { id: 'bau', name: L('Baustahl', 'Structural steel'), c: 0.2, use: L('Träger, Brücken: zäh und schweißbar', 'Beams, bridges: tough and weldable') },
  schiene: { id: 'schiene', name: L('Schienenstahl', 'Rail steel'), c: 0.7, use: L('Schienen: hart und verschleißfest', 'Rails: hard and wear-resistant') },
  werkzeug: { id: 'werkzeug', name: L('Werkzeugstahl', 'Tool steel'), c: 1.0, use: L('Bohrer, Feilen: sehr hart', 'Drills, files: very hard') },
};

/** Blaszeit (min), nach der der Kohlenstoff höchstens c Prozent beträgt (oder null) */
export function blowTimeFor(c: number): number | null {
  for (let t = 0; t <= BLOW_MAX + 1e-9; t += 0.05) if (meltAt(t).c <= c) return t;
  return null;
}

/**
 * Sauerstoff (kg) für eine Schmelze von mT Tonnen zwischen zwei Zuständen.
 * Kohlenstoff verbrennt zu 90 % zu CO, 10 % zu CO₂; Si → SiO₂, Mn → MnO, P → P₂O₅.
 */
export function oxygenNeeded(mT: number, from: Melt, to: Melt): number {
  const kg = (pct: number) => (pct / 100) * mT * 1000;
  const molC = (kg(from.c - to.c) * 1000) / M.C;
  const molSi = (kg(from.si - to.si) * 1000) / M.Si;
  const molMn = (kg(from.mn - to.mn) * 1000) / M.Mn;
  const molP = (kg(from.p - to.p) * 1000) / M.P;
  const molO2 = molC * (0.9 * 0.5 + 0.1 * 1) + molSi * 1 + molMn * 0.5 + molP * 1.25;
  return (molO2 * M_O2) / 1000;
}

/* ------------------------------------------------------------------ */
/* Aluminium: Schmelzflusselektrolyse                                  */
/* ------------------------------------------------------------------ */

/** Schmelztemperaturen in °C */
export const AL2O3_MELT = 2050;
export const CRYOLITE_BATH = 960;
/** Richtwerte je Tonne Aluminium */
export const AL_CHAIN = { bauxite: 4.2, alumina: 1.93, redMud: 1.5 } as const;
/** tatsächlicher Anodenverbrauch (t C je t Al), Richtwert */
export const ANODE_REAL = 0.42;

export interface AlCell {
  /** kg Aluminium */
  mAl: number;
  /** kg Kohlenstoff (stöchiometrisch) */
  mC: number;
  /** kg CO₂ aus den Anoden */
  mCO2: number;
  /** elektrische Energie in kWh */
  energy: number;
  /** kWh je kg Al */
  specific: number;
  /** Ladung in C */
  charge: number;
}

/** Elektrolyse: Stromstärke in kA, Zeit in h, Stromausbeute 0–1, Zellspannung in V */
export function alCell(kA: number, hours: number, eta: number, volt = 4.2): AlCell {
  const charge = kA * 1000 * hours * 3600;
  const mAl = (((charge * eta) / (3 * F)) * M.Al) / 1000;
  const mC = (mAl * 3 * M.C) / (4 * M.Al);
  const mCO2 = (mAl * 3 * M_CO2) / (4 * M.Al);
  const energy = (volt * charge) / 3.6e6;
  return { mAl, mC, mCO2, energy, specific: mAl > 0 ? energy / mAl : 0, charge };
}

/** Theoretischer Energiebedarf (kWh/kg) bei Spannung U und 100 % Ausbeute */
export const alSpecificIdeal = (volt = 4.2) => (volt * 3 * F) / M.Al / 3600;

/* ------------------------------------------------------------------ */
/* Recycling                                                           */
/* ------------------------------------------------------------------ */

export type MetalId = 'fe' | 'al' | 'cu';
export const METAL_IDS: MetalId[] = ['fe', 'al', 'cu'];

export interface RecycleData {
  id: MetalId;
  name: Text;
  /** Energie in MJ/kg: primär / recycelt */
  ePrimary: number;
  eRecycled: number;
  /** CO₂ in kg/kg */
  co2Primary: number;
  co2Recycled: number;
  /** Alltagsbeispiel */
  item: Text;
  /** Masse des Beispiels in kg */
  itemMass: number;
  route: { primary: Text; recycled: Text };
  color: string;
}

/** Leitung mit drei Adern zu je 1,5 mm², 1 m lang: Masse Kupfer in kg */
export const cableMass = (m = 1, cores = 3, mm2 = 1.5) => cores * mm2 * 1e-6 * m * 8960;

export const RECYCLE: Record<MetalId, RecycleData> = {
  fe: {
    id: 'fe',
    name: L('Stahl', 'Steel'),
    ePrimary: 20,
    eRecycled: 7,
    co2Primary: 2.0,
    co2Recycled: 0.5,
    item: L('Konservendose (50 g)', 'Food can (50 g)'),
    itemMass: 0.05,
    route: { primary: L('Hochofen und Konverter', 'Blast furnace and converter'), recycled: L('Elektrolichtbogenofen mit Schrott', 'Electric arc furnace with scrap') },
    color: '#7d838a',
  },
  al: {
    id: 'al',
    name: L('Aluminium', 'Aluminium'),
    ePrimary: 170,
    eRecycled: 9,
    co2Primary: 12,
    co2Recycled: 0.6,
    item: L('Getränkedose (13 g)', 'Drink can (13 g)'),
    itemMass: 0.013,
    route: { primary: L('Bauxit, Tonerde, Elektrolyse', 'Bauxite, alumina, electrolysis'), recycled: L('Schrott einschmelzen', 'Remelting scrap') },
    color: '#c6cbd0',
  },
  cu: {
    id: 'cu',
    name: L('Kupfer', 'Copper'),
    ePrimary: 50,
    eRecycled: 12,
    co2Primary: 4,
    co2Recycled: 1,
    item: L('1 m Leitung, 3 × 1,5 mm²', '1 m cable, 3 × 1.5 mm²'),
    itemMass: cableMass(),
    route: { primary: L('Erz anreichern, Rösten, Raffination', 'Ore concentration, roasting, refining'), recycled: L('Schrott einschmelzen, Elektrolyse', 'Remelting scrap, electrolysis') },
    color: '#c8743c',
  },
};

/** Anteil gesparter Energie beim Recycling (0–1) */
export const energySaving = (id: MetalId) => 1 - RECYCLE[id].eRecycled / RECYCLE[id].ePrimary;

export interface RecycleMix {
  /** MJ je kg und kg CO₂ je kg bei Recyclinganteil s */
  energy: number;
  co2: number;
  /** für das Alltagsbeispiel: kWh primär und recycelt */
  itemPrimaryKWh: number;
  itemRecycledKWh: number;
}

/** Mischung aus Primär- und Recyclingmetall (Anteil s = 0–1) */
export function recycleMix(id: MetalId, s: number): RecycleMix {
  const r = RECYCLE[id];
  const x = Math.min(1, Math.max(0, s));
  return {
    energy: (1 - x) * r.ePrimary + x * r.eRecycled,
    co2: (1 - x) * r.co2Primary + x * r.co2Recycled,
    itemPrimaryKWh: (r.ePrimary * r.itemMass) / 3.6,
    itemRecycledKWh: (r.eRecycled * r.itemMass) / 3.6,
  };
}

/** Wie viele Stunden leuchtet eine 10-W-LED mit dieser Energie (kWh)? */
export const ledHours = (kWh: number, watt = 10) => (kWh * 1000) / watt;

/* ------------------------------------------------------------------ */
/* Übungsaufgaben                                                      */
/* ------------------------------------------------------------------ */

export interface Task {
  level: 1 | 2;
  predict?: boolean;
  text: Text;
  choices?: Text[];
  answer: number;
  tol?: number;
  unit?: string;
  solution: Text;
}

const r1 = (x: number) => Math.round(x * 10) / 10;
const r2 = (x: number) => Math.round(x * 100) / 100;
const de = (x: number, d = 2) => x.toFixed(d).replace('.', ',');

const fe1 = ironStoich(1);
const al24 = alCell(300, 24, 0.95);
const oxy = oxygenNeeded(100, meltAt(0), { c: 0.1, si: 0, mn: meltAt(0).mn, p: meltAt(0).p, temp: 0 });

const TASKS: Task[] = [
  {
    level: 1,
    text: L('Womit kann man Kupferoxid im Labor zu Kupfer reduzieren?', 'What can be used in the lab to reduce copper oxide to copper?'),
    choices: [L('mit Wasser', 'with water'), L('mit Holzkohle (Kohlenstoff)', 'with charcoal (carbon)'), L('mit Sauerstoff', 'with oxygen')],
    answer: 2,
    solution: L('Mit Holzkohle: 2 CuO + C → 2 Cu + CO₂. Kohlenstoff bindet Sauerstoff fester als Kupfer.', 'With charcoal: 2 CuO + C → 2 Cu + CO₂. Carbon binds oxygen more strongly than copper.'),
  },
  {
    level: 1,
    predict: true,
    text: L(
      'Vermute: Warum gewinnt man Aluminium nicht im Hochofen mit Koks?',
      'Predict: why is aluminium not won in a blast furnace with coke?',
    ),
    choices: [
      L('Aluminium ist zu selten.', 'Aluminium is too rare.'),
      L('Aluminium bindet Sauerstoff fester als Kohlenstoff; Koks kann Al₂O₃ nicht reduzieren.', 'Aluminium binds oxygen more strongly than carbon; coke cannot reduce Al₂O₃.'),
      L('Aluminium würde im Ofen verbrennen.', 'Aluminium would burn in the furnace.'),
    ],
    answer: 2,
    solution: L(
      'Aluminiumoxid ist eines der stabilsten Oxide. Kohlenstoff schafft es erst oberhalb von etwa 2000 °C; deshalb nutzt man die Elektrolyse. Aluminium ist das häufigste Metall der Erdkruste.',
      'Aluminium oxide is one of the most stable oxides. Carbon only manages it above about 2000 °C, so electrolysis is used. Aluminium is the most abundant metal in the Earth’s crust.',
    ),
  },
  {
    level: 1,
    text: L('Welcher Stoff reduziert im Hochofen den größten Teil des Eisenoxids?', 'Which substance reduces most of the iron oxide in the blast furnace?'),
    choices: [L('Koks (fester Kohlenstoff)', 'coke (solid carbon)'), L('Kohlenstoffmonooxid (Gas)', 'carbon monoxide (gas)'), L('Kalk', 'limestone')],
    answer: 2,
    solution: L('Das Gas CO strömt durch die Erzschichten: Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂. Koks liefert die Wärme und das CO.', 'The gas CO flows through the ore layers: Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂. Coke supplies the heat and the CO.'),
  },
  {
    level: 1,
    text: L('Wozu gibt man Kalk in den Hochofen?', 'Why is limestone added to the blast furnace?'),
    choices: [
      L('als Reduktionsmittel', 'as a reducing agent'),
      L('um die Gangart (Sand) als Schlacke zu binden', 'to bind the gangue (sand) as slag'),
      L('um das Eisen zu kühlen', 'to cool the iron'),
    ],
    answer: 2,
    solution: L('CaCO₃ → CaO + CO₂, dann CaO + SiO₂ → CaSiO₃. Die flüssige Schlacke schwimmt auf dem Roheisen.', 'CaCO₃ → CaO + CO₂, then CaO + SiO₂ → CaSiO₃. The liquid slag floats on the pig iron.'),
  },
  {
    level: 1,
    text: L('Bis zu welchem Kohlenstoffgehalt (in %) spricht man von Stahl?', 'Up to what carbon content (in %) is it called steel?'),
    answer: 2,
    tol: 0.15, // auch 2,06 % und 2,1 % stehen in Schulbüchern
    unit: '%',
    solution: L('Stahl enthält höchstens etwa 2 % Kohlenstoff. Roheisen mit etwa 4 % ist spröde und lässt sich nicht schmieden.', 'Steel contains at most about 2 % carbon. Pig iron with about 4 % is brittle and cannot be forged.'),
  },
  {
    level: 1,
    text: L(
      'Recyceltes Aluminium braucht etwa 9 MJ/kg, neues etwa 170 MJ/kg. Wie viel Prozent der Energie spart man (gerundet)?',
      'Recycled aluminium needs about 9 MJ/kg, new aluminium about 170 MJ/kg. What percentage of the energy is saved (rounded)?',
    ),
    answer: Math.round(energySaving('al') * 100),
    tol: 1.5,
    unit: '%',
    solution: L(`1 − 9/170 ≈ 0,95, also etwa ${Math.round(energySaving('al') * 100)} %.`, `1 − 9/170 ≈ 0.95, so about ${Math.round(energySaving('al') * 100)} %.`),
  },
  {
    level: 1,
    predict: true,
    text: L('Vermute: Zerfällt Silberoxid schon beim Erhitzen allein, ohne Reduktionsmittel?', 'Predict: does silver oxide decompose on heating alone, without a reducing agent?'),
    choices: [L('ja', 'yes'), L('nein', 'no')],
    answer: 1,
    solution: L(
      `Ja: Ab etwa ${Math.round(toC(crossingT('ag2o', 'heat') ?? 0) / 5) * 5} °C zerfällt Ag₂O in Silber und Sauerstoff. Silber bindet Sauerstoff nur schwach – ein edles Metall.`,
      `Yes: above about ${Math.round(toC(crossingT('ag2o', 'heat') ?? 0) / 5) * 5} °C, Ag₂O decomposes into silver and oxygen. Silver binds oxygen only weakly – a noble metal.`,
    ),
  },
  {
    level: 2,
    text: L('Wie viele Tonnen Fe₂O₃ braucht man mindestens für 1 t Eisen? (M(Fe) = 55,85 g/mol, M(Fe₂O₃) = 159,7 g/mol)', 'How many tonnes of Fe₂O₃ are needed at least for 1 t of iron? (M(Fe) = 55.85 g/mol, M(Fe₂O₃) = 159.7 g/mol)'),
    answer: r2(fe1.minFe2O3),
    tol: 0.02,
    unit: 't',
    solution: L(
      `n(Fe) = 10⁶ g / 55,85 g/mol = 17 906 mol; n(Fe₂O₃) = 8953 mol; m = 8953 mol · 159,7 g/mol ≈ ${de(fe1.minFe2O3)} t.`,
      `n(Fe) = 10⁶ g / 55.85 g/mol = 17,906 mol; n(Fe₂O₃) = 8953 mol; m = 8953 mol · 159.7 g/mol ≈ ${fe1.minFe2O3.toFixed(2)} t.`,
    ),
  },
  {
    level: 2,
    text: L('Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂. Wie viele Tonnen CO₂ entstehen dabei mindestens je Tonne Eisen?', 'Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂. How many tonnes of CO₂ form at least per tonne of iron?'),
    answer: r2(fe1.minCO2),
    tol: 0.03,
    unit: 't',
    solution: L(
      `n(CO₂) = 1,5 · n(Fe) = 1,5 · 17 906 mol = 26 860 mol; m = 26 860 mol · 44,01 g/mol ≈ ${de(fe1.minCO2)} t. Ein echter Hochofen stößt wegen der Heizwärme mehr aus (etwa 1,5 t).`,
      `n(CO₂) = 1.5 · n(Fe) = 1.5 · 17,906 mol = 26,860 mol; m = 26,860 mol · 44.01 g/mol ≈ ${fe1.minCO2.toFixed(2)} t. A real blast furnace emits more because of the heating (about 1.5 t).`,
    ),
  },
  {
    level: 2,
    text: L('Eine Elektrolysezelle läuft 24 h mit 300 kA bei 95 % Stromausbeute. Wie viel Aluminium (in kg) entsteht? (F = 96 485 C/mol)', 'An electrolysis cell runs for 24 h at 300 kA with 95 % current efficiency. How much aluminium (in kg) is produced? (F = 96,485 C/mol)'),
    answer: Math.round(al24.mAl),
    tol: 15,
    unit: 'kg',
    solution: L(
      `Q = 300 000 A · 86 400 s = 2,592 · 10¹⁰ C; n(Al) = Q · 0,95 / (3 · F) = 85 070 mol; m ≈ ${Math.round(al24.mAl)} kg.`,
      `Q = 300,000 A · 86,400 s = 2.592 · 10¹⁰ C; n(Al) = Q · 0.95 / (3 · F) = 85,070 mol; m ≈ ${Math.round(al24.mAl)} kg.`,
    ),
  },
  {
    level: 2,
    text: L('Wie viel elektrische Energie (in kWh) braucht 1 kg Aluminium bei 4,2 V und 100 % Stromausbeute?', 'How much electrical energy (in kWh) does 1 kg of aluminium need at 4.2 V and 100 % current efficiency?'),
    answer: r1(alSpecificIdeal()),
    tol: 0.2,
    unit: 'kWh',
    solution: L(
      `Q = 3 · F · 1000 g / 26,98 g/mol = 1,073 · 10⁷ C; W = U · Q = 4,2 V · 1,073 · 10⁷ C = 4,51 · 10⁷ J ≈ ${de(alSpecificIdeal(), 1)} kWh.`,
      `Q = 3 · F · 1000 g / 26.98 g/mol = 1.073 · 10⁷ C; W = U · Q = 4.2 V · 1.073 · 10⁷ C = 4.51 · 10⁷ J ≈ ${alSpecificIdeal().toFixed(1)} kWh.`,
    ),
  },
  {
    level: 2,
    text: L('2 Al₂O₃ + 3 C → 4 Al + 3 CO₂. Wie viele Tonnen Anodenkohle verbraucht 1 t Aluminium mindestens?', '2 Al₂O₃ + 3 C → 4 Al + 3 CO₂. How many tonnes of anode carbon does 1 t of aluminium consume at least?'),
    answer: r2((3 * M.C) / (4 * M.Al)),
    tol: 0.02,
    unit: 't',
    solution: L(
      `n(C) = 3/4 · n(Al) = 3/4 · 37 062 mol = 27 797 mol; m = 27 797 mol · 12,01 g/mol ≈ ${de((3 * M.C) / (4 * M.Al))} t. In der Praxis sind es etwa 0,42 t.`,
      `n(C) = 3/4 · n(Al) = 3/4 · 37,062 mol = 27,797 mol; m = 27,797 mol · 12.01 g/mol ≈ ${((3 * M.C) / (4 * M.Al)).toFixed(2)} t. In practice it is about 0.42 t.`,
    ),
  },
  {
    level: 2,
    text: L(
      'Beim Frischen sinkt der Kohlenstoffgehalt von 100 t Roheisen von 4,3 % auf 0,1 %. Wie viel Sauerstoff (in t) braucht allein das Silicium und der Kohlenstoff, wenn C zu 90 % zu CO und zu 10 % zu CO₂ verbrennt und 0,5 % Si zu SiO₂ werden?',
      'During refining, the carbon content of 100 t of pig iron falls from 4.3 % to 0.1 %. How much oxygen (in t) do silicon and carbon alone need, if C burns 90 % to CO and 10 % to CO₂ and 0.5 % Si becomes SiO₂?',
    ),
    answer: r1(oxy / 1000),
    tol: 0.15,
    unit: 't',
    solution: L(
      `C: 4,2 t = 349 700 mol, davon O₂: 0,55 · 349 700 mol = 192 300 mol. Si: 0,5 t = 17 800 mol O₂. Zusammen ≈ 210 100 mol · 32 g/mol ≈ ${de(oxy / 1000, 1)} t.`,
      `C: 4.2 t = 349,700 mol, needing O₂: 0.55 · 349,700 mol = 192,300 mol. Si: 0.5 t = 17,800 mol O₂. Together ≈ 210,100 mol · 32 g/mol ≈ ${(oxy / 1000).toFixed(1)} t.`,
    ),
  },
  {
    level: 2,
    predict: true,
    text: L(
      'Vermute: Kann Kohlenstoff Zinkoxid bei 600 °C reduzieren? Und bei 1200 °C? (1 = bei beiden, 2 = nur bei 1200 °C, 3 = bei keiner)',
      'Predict: can carbon reduce zinc oxide at 600 °C? And at 1200 °C? (1 = at both, 2 = only at 1200 °C, 3 = at neither)',
    ),
    choices: [L('bei beiden', 'at both'), L('nur bei 1200 °C', 'only at 1200 °C'), L('bei keiner', 'at neither')],
    answer: reduction('zno', 'c', toK(600)).works ? 1 : reduction('zno', 'c', toK(1200)).works ? 2 : 3,
    solution: L(
      `Nur bei hoher Temperatur: Oberhalb von etwa ${Math.round((minTemperatureC('zno', 'c') ?? 0) / 10) * 10} °C bildet Kohlenstoff CO, dessen Bildung mit steigender Temperatur immer günstiger wird. Dann bindet C den Sauerstoff fester als Zink.`,
      `Only at high temperature: above about ${Math.round((minTemperatureC('zno', 'c') ?? 0) / 10) * 10} °C carbon forms CO, whose formation becomes more favourable as temperature rises. Then C binds oxygen more strongly than zinc.`,
    ),
  },
];

export const TASK_COUNT = TASKS.length;

/** Aufgabe n (1-basiert, läuft im Kreis) */
export function makeTask(n: number): Task {
  const i = (((Math.round(n) - 1) % TASK_COUNT) + TASK_COUNT) % TASK_COUNT;
  return TASKS[i]!;
}

/** Zahl aus der Eingabe lesen (Komma oder Punkt, Einheiten werden ignoriert) */
export function parseAnswer(s: string): number | null {
  const t = s
    .replace(/kWh|MJ|kg|t\b|%/gi, '')
    .replace(/\s+/g, '')
    .replace(',', '.');
  if (t === '') return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}

/** null: keine Eingabe */
export function checkTask(task: Task, input: string): boolean | null {
  input = joinThousands(input, task.answer);
  const v = parseAnswer(input);
  if (v === null) return null;
  return Math.abs(v - task.answer) <= (task.tol ?? 1e-9);
}
