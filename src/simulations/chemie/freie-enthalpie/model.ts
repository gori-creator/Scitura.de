/**
 * Rechenlogik der Simulation „Freie Enthalpie (Gibbs-Helmholtz)“.
 *
 * - ΔG = ΔH − T · ΔS mit Tabellenwerten des Chemie-Kerns (ΔH, ΔS konstant).
 * - ΔG° = −R · T · ln K; freie Enthalpie G(ξ) einer Gasmischung mit Minimum
 *   im Gleichgewicht (ideale Gase, Feststoffe als reine Phasen).
 * - ΔG = −z · F · ΔE für galvanische Zellen, Temperaturkoeffizient ΔS / (z · F).
 * - Ellingham-Diagramm: ΔG° je mol O₂ für die Bildung von Oxiden.
 * - Aufgaben auf zwei Niveaus.
 *
 * Enthalpien und freie Enthalpien in kJ/mol, Entropien in J/(mol·K), T in K.
 */
import { joinThousands } from '../../../sim-core';
import {
  crossoverTemperature,
  equationText,
  equilibriumConstant,
  FARADAY,
  GAS_CONSTANT,
  gibbs,
  gibbsFromK,
  parseEquation,
  reactionEnergetics,
  solveEquilibrium,
  thermoData,
  type Equation,
  type EquilibriumSpec,
} from '../../../sim-core/chem';

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

// ---------------------------------------------------------------------------
// Reaktionen
// ---------------------------------------------------------------------------

export type ReactionId =
  | 'nh3'
  | 'caco3'
  | 'n2o4'
  | 'so3'
  | 'boudouard'
  | 'h2o'
  | 'ch4'
  | 'glucose'
  | 'nh4no3'
  | 'agcl'
  | 'neutral'
  | 'ester'
  | 'daniell'
  | 'cuag'
  | 'znag'
  | 'hochofen'
  | 'vap';

export interface ReactionDef {
  name: Loc;
  equation: string;
  /** Übertragene Elektronen bei Redoxreaktionen (für ΔG = −zFΔE). */
  z?: number;
  note: Loc;
}

export const REACTIONS: Record<ReactionId, ReactionDef> = {
  nh3: {
    name: L('Ammoniaksynthese', 'Ammonia synthesis'),
    equation: 'N2(g) + 3 H2(g) -> 2 NH3(g)',
    note: L(
      'Exotherm, aber ΔS < 0: Bei Raumtemperatur exergonisch, oberhalb von etwa 460 K endergonisch. Trotzdem arbeitet man bei 700 K – sonst ist die Reaktion viel zu langsam.',
      'Exothermic but ΔS < 0: exergonic at room temperature, endergonic above about 460 K. Yet the process runs at 700 K – otherwise it is far too slow.',
    ),
  },
  caco3: {
    name: L('Kalk brennen', 'Lime burning'),
    equation: 'CaCO3(s) -> CaO(s) + CO2(g)',
    note: L('Endotherm, ΔS > 0: erst bei hoher Temperatur exergonisch (über etwa 1119 K).', 'Endothermic, ΔS > 0: only exergonic at high temperature (above about 1119 K).'),
  },
  n2o4: {
    name: L('N₂O₄ ⇌ 2 NO₂', 'N₂O₄ ⇌ 2 NO₂'),
    equation: 'N2O4(g) -> 2 NO2(g)',
    note: L('ΔG° liegt bei 25 °C nahe null: Beide Gase sind im Gleichgewicht deutlich vorhanden.', 'ΔG° is close to zero at 25 °C: both gases are clearly present at equilibrium.'),
  },
  so3: {
    name: L('Kontaktverfahren', 'Contact process'),
    equation: '2 SO2(g) + O2(g) -> 2 SO3(g)',
    note: L('Exotherm, ΔS < 0: Je heißer, desto weniger SO₃ im Gleichgewicht.', 'Exothermic, ΔS < 0: the hotter, the less SO₃ at equilibrium.'),
  },
  boudouard: {
    name: L('Boudouard-Gleichgewicht', 'Boudouard equilibrium'),
    equation: 'C(s) + CO2(g) -> 2 CO(g)',
    note: L('Wichtig im Hochofen: Oberhalb von etwa 980 K entsteht aus Koks und CO₂ das Reduktionsmittel CO.', 'Important in the blast furnace: above about 980 K coke and CO₂ form the reducing agent CO.'),
  },
  h2o: {
    name: L('Knallgasreaktion', 'Oxyhydrogen reaction'),
    equation: '2 H2(g) + O2(g) -> 2 H2O(l)',
    z: 4,
    note: L('Stark exergonisch – und trotzdem passiert ohne Funken nichts: Das Gemisch ist metastabil.', 'Strongly exergonic – and yet nothing happens without a spark: the mixture is metastable.'),
  },
  ch4: {
    name: L('Methan verbrennen', 'Burning methane'),
    equation: 'CH4(g) + 2 O2(g) -> CO2(g) + 2 H2O(l)',
    note: L('ΔG fast so groß wie ΔH: Der Entropieterm spielt kaum eine Rolle.', 'ΔG almost as large as ΔH: the entropy term hardly matters.'),
  },
  glucose: {
    name: L('Glucose veratmen', 'Respiration of glucose'),
    equation: 'C6H12O6(s) + 6 O2(g) -> 6 CO2(g) + 6 H2O(l)',
    note: L('Der Betrag von ΔG ist sogar größer als der von ΔH, weil ΔS > 0. Die Zelle nutzt einen Teil dieser freien Enthalpie, um ATP herzustellen.', 'The magnitude of ΔG is even larger than that of ΔH because ΔS > 0. The cell uses part of this free energy to make ATP.'),
  },
  nh4no3: {
    name: L('Ammoniumnitrat lösen', 'Dissolving ammonium nitrate'),
    equation: 'NH4NO3(s) -> NH4+(aq) + NO3^-(aq)',
    note: L('Endotherm und trotzdem exergonisch: T · ΔS ist größer als ΔH.', 'Endothermic and yet exergonic: T · ΔS is larger than ΔH.'),
  },
  agcl: {
    name: L('Silberchlorid lösen', 'Dissolving silver chloride'),
    equation: 'AgCl(s) -> Ag+(aq) + Cl-(aq)',
    note: L('Stark endergonisch: K = Kₗ ≈ 1,8 · 10⁻¹⁰ – Silberchlorid ist schwer löslich.', 'Strongly endergonic: K = Ksp ≈ 1.8 · 10⁻¹⁰ – silver chloride is sparingly soluble.'),
  },
  neutral: {
    name: L('Neutralisation', 'Neutralisation'),
    equation: 'H+(aq) + OH-(aq) -> H2O(l)',
    note: L('K = 1 / K_W ≈ 10¹⁴: Die Rückreaktion (Autoprotolyse) ist winzig.', 'K = 1 / K_w ≈ 10¹⁴: the back reaction (autoionisation) is tiny.'),
  },
  ester: {
    name: L('Veresterung', 'Esterification'),
    equation: 'CH3COOH(l) + C2H5OH(l) -> CH3COOC2H5(l) + H2O(l)',
    note: L(
      'ΔH und ΔS sind klein, ΔG° nahe null: Ein echtes Gleichgewicht mit viel Edukt und Produkt. Gemessen wird K ≈ 4; die Abweichung kommt von den nicht idealen Flüssigkeiten.',
      'ΔH and ΔS are small, ΔG° close to zero: a true equilibrium with plenty of reactant and product. K ≈ 4 is measured; the difference comes from the non-ideal liquids.',
    ),
  },
  daniell: {
    name: L('Daniell-Element (Zn/Cu)', 'Daniell cell (Zn/Cu)'),
    equation: 'Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)',
    z: 2,
    note: L('ΔG° = −212,5 kJ/mol ergibt ΔE° = 1,10 V – genau die Spannung der Spannungsreihe.', 'ΔG° = −212.5 kJ/mol gives ΔE° = 1.10 V – exactly the voltage from the electrochemical series.'),
  },
  cuag: {
    name: L('Kupfer/Silber-Zelle', 'Copper/silver cell'),
    equation: 'Cu(s) + 2 Ag+(aq) -> Cu^2+(aq) + 2 Ag(s)',
    z: 2,
    note: L('Kupfer überzieht sich in Silbernitratlösung mit Silber („Silberbaum“).', 'Copper in silver nitrate solution becomes coated with silver (“silver tree”).'),
  },
  znag: {
    name: L('Zink/Silber-Zelle', 'Zinc/silver cell'),
    equation: 'Zn(s) + 2 Ag+(aq) -> Zn^2+(aq) + 2 Ag(s)',
    z: 2,
    note: L('Silberoxid-Zink-Knopfzellen nutzen eine ähnliche Reaktion.', 'Silver oxide–zinc button cells use a similar reaction.'),
  },
  hochofen: {
    name: L('Eisenoxid mit CO reduzieren', 'Reducing iron oxide with CO'),
    equation: 'Fe2O3(s) + 3 CO(g) -> 2 Fe(s) + 3 CO2(g)',
    note: L('Bei jeder Temperatur exergonisch (ΔH < 0, ΔS > 0) – im Hochofen das Reduktionsmittel CO.', 'Exergonic at every temperature (ΔH < 0, ΔS > 0) – CO is the reducing agent in the blast furnace.'),
  },
  vap: {
    name: L('Wasser verdampft', 'Water evaporates'),
    equation: 'H2O(l) -> H2O(g)',
    note: L('ΔG° = +8,6 kJ/mol bei 25 °C: Wasser verdunstet trotzdem, weil der Wasserdampf in der Luft viel weniger als 1 bar Druck hat.', 'ΔG° = +8.6 kJ/mol at 25 °C: water still evaporates because the water vapour in the air is at far less than 1 bar.'),
  },
};

export const REACTION_IDS = Object.keys(REACTIONS) as ReactionId[];
export const CELL_IDS = REACTION_IDS.filter((id) => REACTIONS[id].z !== undefined);
/** Reaktionen, in denen nur Gase die Lage des Gleichgewichts bestimmen (für G(ξ)). */
export const GAS_IDS: ReactionId[] = ['n2o4', 'nh3', 'so3', 'boudouard'];

export interface ReactionData {
  id: ReactionId;
  eq: Equation;
  text: string;
  dH: number;
  dS: number;
}

const CACHE = new Map<ReactionId, ReactionData>();

export function reactionData(id: ReactionId): ReactionData {
  const hit = CACHE.get(id);
  if (hit) return hit;
  const eq = parseEquation(REACTIONS[id].equation);
  const e = reactionEnergetics(eq);
  if (e.missing.length) throw new Error(`Fehlende Tabellenwerte: ${e.missing.join(', ')}`);
  const d: ReactionData = { id, eq, text: equationText(eq, { state: true }), dH: e.dH, dS: e.dS };
  CACHE.set(id, d);
  return d;
}

/** ΔG bei T (kJ/mol). */
export function deltaG(d: ReactionData, T: number): number {
  return gibbs(d.dH, d.dS, T);
}

/** Gebundene Energie T · ΔS in kJ/mol. */
export function boundEnergy(d: ReactionData, T: number): number {
  return (T * d.dS) / 1000;
}

/** Temperatur mit ΔG = 0 oder null. */
export function limitTemperature(d: ReactionData): number | null {
  return crossoverTemperature(d.dH, d.dS);
}

export type Case = 'always' | 'never' | 'below' | 'above';
/** Vier Fälle nach den Vorzeichen von ΔH und ΔS. */
export function gibbsCase(dH: number, dS: number): Case {
  if (dH < 0 && dS >= 0) return 'always';
  if (dH > 0 && dS <= 0) return 'never';
  return dH < 0 ? 'below' : 'above';
}

/** K bei T aus ΔG°(T). */
export function constantAt(d: ReactionData, T: number): number {
  return equilibriumConstant(deltaG(d, T), T);
}

/** lg K bei T (bleibt auch für riesige K endlich). */
export function log10K(d: ReactionData, T: number): number {
  return (-deltaG(d, T) * 1000) / (GAS_CONSTANT * T * Math.LN10);
}

/** ΔG° aus K. */
export { gibbsFromK };

// ---------------------------------------------------------------------------
// G(ξ) einer Gasmischung
// ---------------------------------------------------------------------------

export interface GasSystem {
  spec: EquilibriumSpec;
  /** Formeln der Gase (in Reihenfolge von spec.species). */
  gases: string[];
  /** Koeffizienten (negativ für Edukte). */
  nu: number[];
}

/** Gasmischung zu einer Reaktion: Edukte im Formelverhältnis (1 Formelumsatz), keine Produkte. */
export function gasSystem(id: ReactionId, T: number, pressureBar = 1): GasSystem {
  const d = reactionData(id);
  const gases: string[] = [];
  const nu: number[] = [];
  for (const t of d.eq.reactants)
    if (t.formula.state === 'g') {
      gases.push(t.formula.source);
      nu.push(-t.coefficient);
    }
  for (const t of d.eq.products)
    if (t.formula.state === 'g') {
      gases.push(t.formula.source);
      nu.push(t.coefficient);
    }
  const species = nu.map((v) => ({ nu: v, n0: v < 0 ? -v : 0 }));
  return { spec: { species, K: constantAt(d, T), mode: 'pressure', pressureBar }, gases, nu };
}

/**
 * Freie Enthalpie der Mischung relativ zum Start (ξ = 0) in kJ:
 * G(ξ) − G(0) = ξ · ΔG° + R · T · [Σ nᵢ ln(xᵢ · p/p°)](ξ) − [ … ](0).
 * Feststoffe sind reine Phasen und tragen nur über ΔG° bei.
 */
export function mixtureG(id: ReactionId, T: number, xi: number, pressureBar = 1): number {
  const d = reactionData(id);
  const sys = gasSystem(id, T, pressureBar);
  const mix = (x: number) => {
    const n = sys.spec.species.map((s) => s.n0 + s.nu * x);
    const total = n.reduce((a, b) => a + b, 0);
    let s = 0;
    for (const ni of n) if (ni > 1e-15) s += ni * Math.log((ni / total) * pressureBar);
    return s;
  };
  return xi * deltaG(d, T) + (GAS_CONSTANT * T * (mix(xi) - mix(0))) / 1000;
}

/** Kurve G(ξ) für ξ = 0 … 1 (ein Formelumsatz). */
export function mixtureCurve(id: ReactionId, T: number, steps = 200, pressureBar = 1): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const xi = i / steps;
    pts.push([xi, mixtureG(id, T, xi, pressureBar)]);
  }
  return pts;
}

/** Gleichgewichtslage ξ (0 … 1) über den Löser des Kerns. */
export function equilibriumXi(id: ReactionId, T: number, pressureBar = 1): number {
  return solveEquilibrium(gasSystem(id, T, pressureBar).spec).xi;
}

/** Stoffmengenanteile der Gase bei ξ. */
export function moleFractions(id: ReactionId, T: number, xi: number): { gas: string; x: number }[] {
  const sys = gasSystem(id, T);
  const n = sys.spec.species.map((s) => s.n0 + s.nu * xi);
  const total = n.reduce((a, b) => a + b, 0);
  return sys.gases.map((gas, i) => ({ gas, x: n[i]! / total }));
}

// ---------------------------------------------------------------------------
// Galvanische Zellen
// ---------------------------------------------------------------------------

/** ΔE = −ΔG / (z · F) in V. */
export function cellVoltage(d: ReactionData, z: number, T = 298.15): number {
  return (-deltaG(d, T) * 1000) / (z * FARADAY);
}

/** Temperaturkoeffizient der Zellspannung dE/dT = ΔS / (z · F) in mV/K. */
export function voltageTempCoeff(d: ReactionData, z: number): number {
  return (d.dS / (z * FARADAY)) * 1000;
}

/** Elektrische Arbeit, die höchstens nutzbar ist (−ΔG), und Wärme T · ΔS bei umkehrbarem Betrieb, beides kJ/mol. */
export function cellEnergy(d: ReactionData, T = 298.15): { work: number; heat: number; dH: number } {
  return { work: -deltaG(d, T), heat: boundEnergy(d, T), dH: d.dH };
}

// ---------------------------------------------------------------------------
// Ellingham-Diagramm
// ---------------------------------------------------------------------------

export type OxideId = 'cu' | 'fe' | 'zn' | 'h2' | 'co' | 'c-co' | 'c-co2' | 'al' | 'mg' | 'ca';

export interface OxideLine {
  name: Loc;
  /** Gleichung je 1 mol O₂ (Anzeige). */
  label: string;
  /** Teilchen und Koeffizienten je mol O₂ (negativ = Edukt). */
  terms: [string, number][];
  /** Reduktionsmittel (Kohlenstoff, CO, H₂) statt Metall. */
  reducer: boolean;
}

export const OXIDES: Record<OxideId, OxideLine> = {
  cu: { name: L('Kupfer', 'Copper'), label: '2 Cu + O₂ → 2 CuO', terms: [['Cu(s)', -2], ['O2(g)', -1], ['CuO(s)', 2]], reducer: false },
  fe: { name: L('Eisen', 'Iron'), label: '4/3 Fe + O₂ → 2/3 Fe₂O₃', terms: [['Fe(s)', -4 / 3], ['O2(g)', -1], ['Fe2O3(s)', 2 / 3]], reducer: false },
  zn: { name: L('Zink', 'Zinc'), label: '2 Zn + O₂ → 2 ZnO', terms: [['Zn(s)', -2], ['O2(g)', -1], ['ZnO(s)', 2]], reducer: false },
  h2: { name: L('Wasserstoff', 'Hydrogen'), label: '2 H₂ + O₂ → 2 H₂O(g)', terms: [['H2(g)', -2], ['O2(g)', -1], ['H2O(g)', 2]], reducer: true },
  co: { name: L('Kohlenstoffmonooxid', 'Carbon monoxide'), label: '2 CO + O₂ → 2 CO₂', terms: [['CO(g)', -2], ['O2(g)', -1], ['CO2(g)', 2]], reducer: true },
  'c-co': { name: L('Kohlenstoff → CO', 'Carbon → CO'), label: '2 C + O₂ → 2 CO', terms: [['C(s)', -2], ['O2(g)', -1], ['CO(g)', 2]], reducer: true },
  'c-co2': { name: L('Kohlenstoff → CO₂', 'Carbon → CO₂'), label: 'C + O₂ → CO₂', terms: [['C(s)', -1], ['O2(g)', -1], ['CO2(g)', 1]], reducer: true },
  al: { name: L('Aluminium', 'Aluminium'), label: '4/3 Al + O₂ → 2/3 Al₂O₃', terms: [['Al(s)', -4 / 3], ['O2(g)', -1], ['Al2O3(s)', 2 / 3]], reducer: false },
  mg: { name: L('Magnesium', 'Magnesium'), label: '2 Mg + O₂ → 2 MgO', terms: [['Mg(s)', -2], ['O2(g)', -1], ['MgO(s)', 2]], reducer: false },
  ca: { name: L('Calcium', 'Calcium'), label: '2 Ca + O₂ → 2 CaO', terms: [['Ca(s)', -2], ['O2(g)', -1], ['CaO(s)', 2]], reducer: false },
};

export const OXIDE_IDS = Object.keys(OXIDES) as OxideId[];
export const METAL_IDS = OXIDE_IDS.filter((id) => !OXIDES[id].reducer);
export const REDUCER_IDS = OXIDE_IDS.filter((id) => OXIDES[id].reducer);

/** ΔH° und ΔS° je mol O₂. */
export function oxideData(id: OxideId): { dH: number; dS: number } {
  let dH = 0;
  let dS = 0;
  for (const [sp, c] of OXIDES[id].terms) {
    const t = thermoData(sp);
    if (!t) throw new Error(`Keine Tabellenwerte für ${sp}`);
    dH += c * t.dHf;
    dS += c * t.S;
  }
  return { dH, dS };
}

/** ΔG° je mol O₂ bei T. */
export function oxideG(id: OxideId, T: number): number {
  const { dH, dS } = oxideData(id);
  return gibbs(dH, dS, T);
}

/**
 * Kann das Reduktionsmittel R das Oxid des Metalls M bei T reduzieren?
 * Ja, wenn die Linie von R tiefer liegt: ΔG(M-Oxid → M) + ΔG(R → R-Oxid) < 0.
 * Ergebnis: ΔG der Gesamtreaktion je mol O₂ (negativ = möglich).
 */
export function reductionG(metal: OxideId, reducer: OxideId, T: number): number {
  return oxideG(reducer, T) - oxideG(metal, T);
}

/** Temperatur, ab der (oder bis zu der) R das Oxid von M reduziert; null, wenn sich die Linien nicht schneiden. */
export function reductionTemperature(metal: OxideId, reducer: OxideId): number | null {
  const a = oxideData(metal);
  const b = oxideData(reducer);
  const dH = b.dH - a.dH;
  const dS = b.dS - a.dS;
  if (dS === 0) return null;
  const T = (dH * 1000) / dS;
  return T > 0 ? T : null;
}

// ---------------------------------------------------------------------------
// Gekoppelte Reaktionen
// ---------------------------------------------------------------------------

export type CouplingId = 'zno' | 'fe2o3' | 'cuo' | 'g6p' | 'gln';

interface CouplingPart {
  /** Gleichung mit Tabellenwerten des Kerns … */
  equation?: string;
  /** … oder eigener Text mit festem ΔG°′ (Biochemie, pH 7, 310 K). */
  text?: Loc;
  dG?: number;
}

export interface CouplingDef {
  name: Loc;
  /** Die endergonische Teilreaktion zuerst, dann die treibende. */
  parts: [CouplingPart, CouplingPart];
  total: CouplingPart;
  note: Loc;
  /** Temperaturbereich des Diagramms. */
  range: [number, number];
}

export const COUPLINGS: Record<CouplingId, CouplingDef> = {
  zno: {
    name: L('Zinkoxid mit Kohlenstoff', 'Zinc oxide with carbon'),
    parts: [{ equation: '2 ZnO(s) -> 2 Zn(s) + O2(g)' }, { equation: '2 C(s) + O2(g) -> 2 CO(g)' }],
    total: { equation: '2 ZnO(s) + 2 C(s) -> 2 Zn(s) + 2 CO(g)' },
    note: L(
      'Das Zerlegen von Zinkoxid allein braucht sehr viel freie Enthalpie. Kohlenstoff bindet den Sauerstoff und liefert sie – aber erst bei hoher Temperatur genug.',
      'Splitting zinc oxide on its own needs a lot of free energy. Carbon binds the oxygen and supplies it – but only enough at high temperature.',
    ),
    range: [0, 2000],
  },
  fe2o3: {
    name: L('Eisenoxid mit Kohlenstoff', 'Iron oxide with carbon'),
    parts: [{ equation: '2 Fe2O3(s) -> 4 Fe(s) + 3 O2(g)' }, { equation: '6 C(s) + 3 O2(g) -> 6 CO(g)' }],
    total: { equation: '2 Fe2O3(s) + 6 C(s) -> 4 Fe(s) + 6 CO(g)' },
    note: L(
      'Im Hochofen: Koks nimmt den Sauerstoff auf. Das Gas CO entsteht, ΔS ist groß – deshalb wird die Kopplung mit steigender Temperatur immer günstiger.',
      'In the blast furnace: coke takes up the oxygen. CO gas is formed, ΔS is large – so the coupling becomes ever more favourable as temperature rises.',
    ),
    range: [0, 2000],
  },
  cuo: {
    name: L('Kupferoxid mit Wasserstoff', 'Copper oxide with hydrogen'),
    parts: [{ equation: '2 CuO(s) -> 2 Cu(s) + O2(g)' }, { equation: '2 H2(g) + O2(g) -> 2 H2O(g)' }],
    total: { equation: '2 CuO(s) + 2 H2(g) -> 2 Cu(s) + 2 H2O(g)' },
    note: L(
      'Schulversuch: Schwarzes Kupferoxid wird im Wasserstoffstrom rot. Die Bildung von Wasser liefert weit mehr freie Enthalpie, als das Zerlegen des Oxids braucht.',
      'School experiment: black copper oxide turns red in a stream of hydrogen. Forming water supplies far more free energy than splitting the oxide needs.',
    ),
    range: [0, 1500],
  },
  g6p: {
    name: L('Glucose phosphorylieren (ATP)', 'Phosphorylating glucose (ATP)'),
    parts: [
      { text: L('Glucose + Phosphat → Glucose-6-phosphat + H₂O', 'glucose + phosphate → glucose 6-phosphate + H₂O'), dG: 13.8 },
      { text: L('ATP + H₂O → ADP + Phosphat', 'ATP + H₂O → ADP + phosphate'), dG: -30.5 },
    ],
    total: { text: L('Glucose + ATP → Glucose-6-phosphat + ADP', 'glucose + ATP → glucose 6-phosphate + ADP'), dG: -16.7 },
    note: L(
      'Erster Schritt der Glykolyse. Zellen koppeln endergonische Schritte an die Spaltung von ATP; ein Enzym (Hexokinase) sorgt dafür, dass beide wirklich gemeinsam ablaufen. Werte ΔG°′ bei pH 7.',
      'First step of glycolysis. Cells couple endergonic steps to splitting ATP; an enzyme (hexokinase) makes sure both really run together. Values ΔG°′ at pH 7.',
    ),
    range: [273, 330],
  },
  gln: {
    name: L('Glutamin aufbauen (ATP)', 'Making glutamine (ATP)'),
    parts: [
      { text: L('Glutamat + NH₄⁺ → Glutamin + H₂O', 'glutamate + NH₄⁺ → glutamine + H₂O'), dG: 14.2 },
      { text: L('ATP + H₂O → ADP + Phosphat', 'ATP + H₂O → ADP + phosphate'), dG: -30.5 },
    ],
    total: { text: L('Glutamat + NH₄⁺ + ATP → Glutamin + ADP + Phosphat', 'glutamate + NH₄⁺ + ATP → glutamine + ADP + phosphate'), dG: -16.3 },
    note: L(
      'So baut die Zelle Aminosäuren auf: Ein endergonischer Schritt wird über ein gemeinsames Zwischenprodukt an ATP gekoppelt. Werte ΔG°′ bei pH 7.',
      'This is how the cell builds amino acids: an endergonic step is coupled to ATP through a shared intermediate. Values ΔG°′ at pH 7.',
    ),
    range: [273, 330],
  },
};

export const COUPLING_IDS = Object.keys(COUPLINGS) as CouplingId[];

export interface CouplingPartData {
  text: Loc;
  dH: number | null;
  dS: number | null;
  /** ΔG bei T in kJ (Formelumsatz wie angegeben). */
  dG: (T: number) => number;
  eq?: Equation;
}

function partData(p: CouplingPart): CouplingPartData {
  if (p.equation) {
    const eq = parseEquation(p.equation);
    const e = reactionEnergetics(eq);
    if (e.missing.length) throw new Error(`Fehlende Tabellenwerte: ${e.missing.join(', ')}`);
    const t = equationText(eq, { state: true });
    return { text: { de: t, en: t }, dH: e.dH, dS: e.dS, dG: (T) => gibbs(e.dH, e.dS, T), eq };
  }
  const g = p.dG!;
  return { text: p.text!, dH: null, dS: null, dG: () => g };
}

/** Teilreaktionen und Gesamtreaktion einer Kopplung. */
export function couplingData(id: CouplingId): { parts: [CouplingPartData, CouplingPartData]; total: CouplingPartData } {
  const c = COUPLINGS[id];
  return { parts: [partData(c.parts[0]), partData(c.parts[1])], total: partData(c.total) };
}

/** Temperatur, ab der (bzw. bis zu der) die Gesamtreaktion exergonisch ist, oder null. */
export function couplingTemperature(id: CouplingId): number | null {
  const t = couplingData(id).total;
  if (t.dH === null || t.dS === null) return null;
  return crossoverTemperature(t.dH, t.dS);
}

// ---------------------------------------------------------------------------
// Aufgaben
// ---------------------------------------------------------------------------

export type TaskKind = 'dg' | 'sign' | 'case' | 'tlim' | 'bound' | 'exer' | 'k' | 'dgk' | 'volt' | 'xi' | 'ellingham' | 'coeff';

/** Die ersten sechs Arten sind Grundniveau, die übrigen erhöhtes Niveau. */
export const TASK_KINDS: TaskKind[] = ['dg', 'sign', 'case', 'tlim', 'bound', 'exer', 'k', 'dgk', 'volt', 'xi', 'ellingham', 'coeff'];

export interface GibbsTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  answer: number;
  unit: string;
  tol: number;
  solution: Loc;
  choices?: Loc[];
  reaction?: ReactionId;
  /** Temperatur, bei der das Diagramm nach dem Prüfen gezeigt wird. */
  T?: number;
}

export function rng(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function round(x: number, d: number): number {
  const f = 10 ** d;
  return Math.round(x * f) / f;
}
export function de(x: number, d = 1): string {
  return round(x, d).toString().replace('.', ',').replace('-', '−');
}
export function en(x: number, d = 1): string {
  return round(x, d).toString().replace('-', '−');
}
/** Negative Zahl in Klammern (für „T · (−0,198)“). */
const pde = (x: number, d = 4) => (x < 0 ? `(${de(x, d)})` : de(x, d));
const pen = (x: number, d = 4) => (x < 0 ? `(${en(x, d)})` : en(x, d));
/** Zahl in wissenschaftlicher Schreibweise mit 2 Nachkommastellen (deutsch/englisch). */
function sci(x: number, lang: 'de' | 'en'): string {
  const e = Math.floor(Math.log10(Math.abs(x)));
  const m = x / 10 ** e;
  const ms = lang === 'de' ? de(m, 2) : en(m, 2);
  const sup = String(e).replace(/./g, (c) => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]!));
  return e === 0 ? ms : `${ms} · 10${sup}`;
}

const CASE_TEXT: Record<Case, Loc> = {
  always: L('bei jeder Temperatur exergonisch', 'exergonic at every temperature'),
  never: L('bei keiner Temperatur exergonisch', 'exergonic at no temperature'),
  below: L('nur bei tiefer Temperatur exergonisch', 'exergonic only at low temperature'),
  above: L('nur bei hoher Temperatur exergonisch', 'exergonic only at high temperature'),
};
export const CASE_ORDER: Case[] = ['always', 'never', 'below', 'above'];
export function caseText(c: Case): Loc {
  return CASE_TEXT[c];
}

/** Aufgabe Nr. n: ungerade Nummern Grundniveau, gerade erhöhtes Niveau. */
export function makeTask(n: number): GibbsTask {
  const r = rng(n * 613 + 5);
  const basic = TASK_KINDS.slice(0, 6);
  const adv = TASK_KINDS.slice(6);
  const idx = Math.floor((n - 1) / 2);
  const kind = n % 2 === 1 ? basic[idx % basic.length]! : adv[idx % adv.length]!;
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
  const given = (d: ReactionData, lang: 'de' | 'en') =>
    `ΔrH° = ${lang === 'de' ? de(d.dH) : en(d.dH)} kJ/mol, ΔrS° = ${lang === 'de' ? de(d.dS) : en(d.dS)} J/(mol·K)`;

  switch (kind) {
    case 'dg': {
      const id = pick<ReactionId>(['nh3', 'caco3', 'so3', 'boudouard', 'nh4no3', 'glucose', 'hochofen']);
      const d = reactionData(id);
      // Lösung und Stoffwechsel: nur Temperaturen, bei denen es flüssiges Wasser gibt
      const T = pick(id === 'nh4no3' || id === 'glucose' ? [298, 280, 310, 330, 350] : [298, 400, 500, 800, 1000]);
      const g = deltaG(d, T);
      return {
        kind,
        level: 1,
        reaction: id,
        T,
        text: {
          de: `${d.text}\n${given(d, 'de')}\nBerechne ΔG bei T = ${T} K in kJ/mol.`,
          en: `${d.text}\n${given(d, 'en')}\nCalculate ΔG at T = ${T} K in kJ/mol.`,
        },
        answer: round(g, 1),
        unit: 'kJ/mol',
        tol: 0.01,
        solution: {
          de: `ΔG = ΔH − T · ΔS = ${de(d.dH)} − ${T} · ${pde(d.dS / 1000)} = ${de(g)} kJ/mol (ΔS in kJ umrechnen!)`,
          en: `ΔG = ΔH − T · ΔS = ${en(d.dH)} − ${T} · ${pen(d.dS / 1000)} = ${en(g)} kJ/mol (convert ΔS to kJ!)`,
        },
      };
    }
    case 'sign': {
      const id = pick<ReactionId>(['nh3', 'caco3', 'so3', 'boudouard', 'agcl', 'h2o', 'vap']);
      const d = reactionData(id);
      const T = pick(id === 'vap' ? [298, 350, 400] : id === 'agcl' || id === 'h2o' ? [298, 320, 350] : [298, 600, 1200]);
      const g = deltaG(d, T);
      const answer = g < 0 ? 1 : 2;
      return {
        kind,
        level: 1,
        reaction: id,
        T,
        text: {
          de: `${d.text}\n${given(d, 'de')}\nIst die Reaktion bei ${T} K exergonisch oder endergonisch? Gib die Nummer ein.`,
          en: `${d.text}\n${given(d, 'en')}\nIs the reaction exergonic or endergonic at ${T} K? Enter the number.`,
        },
        choices: [L('exergonisch (ΔG < 0)', 'exergonic (ΔG < 0)'), L('endergonisch (ΔG > 0)', 'endergonic (ΔG > 0)')],
        answer,
        unit: '',
        tol: 0,
        solution: {
          de: `ΔG = ${de(d.dH)} − ${T} · ${pde(d.dS / 1000)} = ${de(g)} kJ/mol → ${g < 0 ? 'exergonisch' : 'endergonisch'} (${answer}).`,
          en: `ΔG = ${en(d.dH)} − ${T} · ${pen(d.dS / 1000)} = ${en(g)} kJ/mol → ${g < 0 ? 'exergonic' : 'endergonic'} (${answer}).`,
        },
      };
    }
    case 'case': {
      const id = pick<ReactionId>(['nh3', 'caco3', 'hochofen', 'agcl', 'glucose', 'so3', 'n2o4']);
      const d = reactionData(id);
      const c = gibbsCase(d.dH, d.dS);
      const answer = CASE_ORDER.indexOf(c) + 1;
      return {
        kind,
        level: 1,
        reaction: id,
        text: {
          de: `${d.text}\n${given(d, 'de')}\nWelcher Fall liegt vor? Gib die Nummer ein.`,
          en: `${d.text}\n${given(d, 'en')}\nWhich case applies? Enter the number.`,
        },
        choices: CASE_ORDER.map((k) => CASE_TEXT[k]),
        answer,
        unit: '',
        tol: 0,
        solution: {
          de: `ΔH ${d.dH < 0 ? '< 0' : '> 0'}, ΔS ${d.dS < 0 ? '< 0' : '> 0'} → ${CASE_TEXT[c].de} (${answer}).`,
          en: `ΔH ${d.dH < 0 ? '< 0' : '> 0'}, ΔS ${d.dS < 0 ? '< 0' : '> 0'} → ${CASE_TEXT[c].en} (${answer}).`,
        },
      };
    }
    case 'tlim': {
      const id = pick<ReactionId>(['caco3', 'nh3', 'so3', 'boudouard', 'n2o4', 'vap']);
      const d = reactionData(id);
      const T = limitTemperature(d)!;
      return {
        kind,
        level: 1,
        reaction: id,
        T: Math.round(T),
        text: {
          de: `${d.text}\n${given(d, 'de')}\nBei welcher Temperatur in K ist ΔG = 0?`,
          en: `${d.text}\n${given(d, 'en')}\nAt what temperature in K is ΔG = 0?`,
        },
        answer: round(T, 0),
        unit: 'K',
        tol: 0.01,
        solution: {
          de: `ΔG = 0 ⇔ T = ΔH / ΔS = ${de(d.dH * 1000, 0)} J/mol / ${de(d.dS)} J/(mol·K) = ${de(T, 0)} K`,
          en: `ΔG = 0 ⇔ T = ΔH / ΔS = ${en(d.dH * 1000, 0)} J/mol / ${en(d.dS)} J/(mol·K) = ${en(T, 0)} K`,
        },
      };
    }
    case 'bound': {
      const id = pick<ReactionId>(['glucose', 'ch4', 'h2o', 'caco3', 'nh3']);
      const d = reactionData(id);
      const T = 298;
      const b = boundEnergy(d, T);
      return {
        kind,
        level: 1,
        reaction: id,
        T,
        text: {
          de: `${d.text}   ΔrS° = ${de(d.dS)} J/(mol·K)\nWie groß ist der Entropieterm T · ΔS bei ${T} K in kJ/mol?`,
          en: `${d.text}   ΔrS° = ${en(d.dS)} J/(mol·K)\nWhat is the entropy term T · ΔS at ${T} K in kJ/mol?`,
        },
        answer: round(b, 1),
        unit: 'kJ/mol',
        tol: 0.01,
        solution: {
          de: `T · ΔS = ${T} K · ${pde(d.dS / 1000)} kJ/(mol·K) = ${de(b)} kJ/mol. ΔG = ΔH − T · ΔS = ${de(d.dH)} − ${pde(b, 1)} = ${de(deltaG(d, T))} kJ/mol.`,
          en: `T · ΔS = ${T} K · ${pen(d.dS / 1000)} kJ/(mol·K) = ${en(b)} kJ/mol. ΔG = ΔH − T · ΔS = ${en(d.dH)} − ${pen(b, 1)} = ${en(deltaG(d, T))} kJ/mol.`,
        },
      };
    }
    case 'exer': {
      const opts: ReactionId[] = ['nh4no3', 'agcl', 'hochofen', 'caco3', 'neutral', 'vap'];
      const a = pick(opts);
      let b = pick(opts);
      while (b === a || Math.sign(deltaG(reactionData(a), 298.15)) === Math.sign(deltaG(reactionData(b), 298.15))) b = pick(opts);
      const da = reactionData(a);
      const db = reactionData(b);
      const answer = deltaG(da, 298.15) < 0 ? 1 : 2;
      return {
        kind,
        level: 1,
        text: {
          de: `Welcher Vorgang läuft bei 25 °C freiwillig ab (unter Standardbedingungen)? Gib die Nummer ein.`,
          en: `Which process is spontaneous at 25 °C (under standard conditions)? Enter the number.`,
        },
        choices: [
          L(`${da.text}  (ΔH = ${de(da.dH)}, ΔS = ${de(da.dS)})`, `${da.text}  (ΔH = ${en(da.dH)}, ΔS = ${en(da.dS)})`),
          L(`${db.text}  (ΔH = ${de(db.dH)}, ΔS = ${de(db.dS)})`, `${db.text}  (ΔH = ${en(db.dH)}, ΔS = ${en(db.dS)})`),
        ],
        answer,
        unit: '',
        tol: 0,
        solution: {
          de: `ΔG°(1) = ${de(deltaG(da, 298.15))} kJ/mol, ΔG°(2) = ${de(deltaG(db, 298.15))} kJ/mol → (${answer}) ist exergonisch.`,
          en: `ΔG°(1) = ${en(deltaG(da, 298.15))} kJ/mol, ΔG°(2) = ${en(deltaG(db, 298.15))} kJ/mol → (${answer}) is exergonic.`,
        },
      };
    }
    case 'k': {
      const id = pick<ReactionId>(['n2o4', 'ester', 'nh3', 'boudouard']);
      const d = reactionData(id);
      const T = id === 'boudouard' ? pick([900, 1000, 1100]) : pick([298, 350, 400]);
      const g = deltaG(d, T);
      const K = Math.exp((-g * 1000) / (GAS_CONSTANT * T));
      return {
        kind,
        level: 2,
        reaction: id,
        T,
        text: {
          de: `${d.text}\nBei ${T} K ist ΔG° = ${de(g, 2)} kJ/mol. Berechne K (R = 8,314 J/(mol·K)).`,
          en: `${d.text}\nAt ${T} K, ΔG° = ${en(g, 2)} kJ/mol. Calculate K (R = 8.314 J/(mol·K)).`,
        },
        answer: Number(K.toPrecision(3)),
        unit: '',
        tol: 0.03,
        solution: {
          de: `K = e^(−ΔG°/(R·T)) = e^(${de((-round(g, 2) * 1000) / (GAS_CONSTANT * T), 3)}) = ${sci(K, 'de')}`,
          en: `K = e^(−ΔG°/(R·T)) = e^(${en((-round(g, 2) * 1000) / (GAS_CONSTANT * T), 3)}) = ${sci(K, 'en')}`,
        },
      };
    }
    case 'dgk': {
      const cases: [Loc, Loc, number][] = [
        [L('Autoprotolyse von Wasser: K_W = 1,0 · 10⁻¹⁴', 'Autoionisation of water: K_w = 1.0 · 10⁻¹⁴'), L('1,0 · 10⁻¹⁴', '1.0 · 10⁻¹⁴'), 1.0e-14],
        [L('Löslichkeitsprodukt von Silberchlorid: Kₗ = 1,8 · 10⁻¹⁰', 'Solubility product of silver chloride: Ksp = 1.8 · 10⁻¹⁰'), L('1,8 · 10⁻¹⁰', '1.8 · 10⁻¹⁰'), 1.8e-10],
        [L('Säurekonstante von Essigsäure: Ks = 1,78 · 10⁻⁵ (pKs 4,75, IQB)', 'Acid constant of acetic acid: Ka = 1.78 · 10⁻⁵ (pKa 4.75, IQB)'), L('1,78 · 10⁻⁵', '1.78 · 10⁻⁵'), 1.78e-5],
        [L('Veresterung: K = 4', 'Esterification: K = 4'), L('4', '4'), 4],
      ];
      const [label, kText, K] = pick(cases);
      const g = gibbsFromK(K, 298.15);
      return {
        kind,
        level: 2,
        text: {
          de: `${label.de}. Berechne ΔG° bei 25 °C in kJ/mol.`,
          en: `${label.en}. Calculate ΔG° at 25 °C in kJ/mol.`,
        },
        answer: round(g, 1),
        unit: 'kJ/mol',
        tol: 0.01,
        solution: {
          de: `ΔG° = −R · T · ln K = −8,314 · 298,15 · ln(${kText.de}) J/mol = ${de(g)} kJ/mol${g > 0 ? ' (endergonisch: K < 1)' : ' (exergonisch: K > 1)'}`,
          en: `ΔG° = −R · T · ln K = −8.314 · 298.15 · ln(${kText.en}) J/mol = ${en(g)} kJ/mol${g > 0 ? ' (endergonic: K < 1)' : ' (exergonic: K > 1)'}`,
        },
      };
    }
    case 'volt': {
      const id = pick(CELL_IDS);
      const d = reactionData(id);
      const z = REACTIONS[id].z!;
      const g = deltaG(d, 298.15);
      const E = cellVoltage(d, z);
      return {
        kind,
        level: 2,
        reaction: id,
        T: 298,
        text: {
          de: `${d.text}\nΔG° = ${de(g)} kJ/mol, z = ${z}. Berechne die Zellspannung ΔE° in V (F = 96 485 C/mol).`,
          en: `${d.text}\nΔG° = ${en(g)} kJ/mol, z = ${z}. Calculate the cell voltage ΔE° in V (F = 96 485 C/mol).`,
        },
        answer: round(E, 3),
        unit: 'V',
        tol: 0.01,
        solution: {
          de: `ΔE° = −ΔG° / (z · F) = ${de(-g * 1000, 0)} J/mol / (${z} · 96 485 C/mol) = ${de(E, 3)} V`,
          en: `ΔE° = −ΔG° / (z · F) = ${en(-g * 1000, 0)} J/mol / (${z} · 96 485 C/mol) = ${en(E, 3)} V`,
        },
      };
    }
    case 'xi': {
      const T = pick([298, 320, 350]);
      const d = reactionData('n2o4');
      const K = constantAt(d, T);
      const xi = equilibriumXi('n2o4', T);
      const alpha = xi; // 1 mol N₂O₄ am Anfang
      return {
        kind,
        level: 2,
        reaction: 'n2o4',
        T,
        text: {
          de: `N₂O₄(g) ⇌ 2 NO₂(g) bei ${T} K und 1 bar: K = ${de(K, 3)}. Für den Zerfallsgrad α gilt K = 4α² / (1 − α²). Berechne α in Prozent.`,
          en: `N₂O₄(g) ⇌ 2 NO₂(g) at ${T} K and 1 bar: K = ${en(K, 3)}. The degree of dissociation α obeys K = 4α² / (1 − α²). Calculate α in per cent.`,
        },
        answer: round(alpha * 100, 1),
        unit: '%',
        tol: 0.02,
        solution: {
          de: `α² = K / (4 + K) → α = √(${de(K, 3)} / ${de(4 + K, 3)}) = ${de(alpha * 100, 1)} %. Im Minimum von G(ξ) liegt ξ = α.`,
          en: `α² = K / (4 + K) → α = √(${en(K, 3)} / ${en(4 + K, 3)}) = ${en(alpha * 100, 1)} %. The minimum of G(ξ) is at ξ = α.`,
        },
      };
    }
    case 'ellingham': {
      const metal = pick<OxideId>(['zn', 'fe', 'cu']);
      const T = reductionTemperature(metal, 'c-co')!;
      return {
        kind,
        level: 2,
        text: {
          de: `Ellingham-Diagramm: ${OXIDES[metal].label} (ΔH = ${de(oxideData(metal).dH)} kJ, ΔS = ${de(oxideData(metal).dS)} J/K) und 2 C + O₂ → 2 CO (ΔH = ${de(oxideData('c-co').dH)} kJ, ΔS = ${de(oxideData('c-co').dS)} J/K), je mol O₂. Ab welcher Temperatur in K reduziert Kohlenstoff das Metalloxid?`,
          en: `Ellingham diagram: ${OXIDES[metal].label} (ΔH = ${en(oxideData(metal).dH)} kJ, ΔS = ${en(oxideData(metal).dS)} J/K) and 2 C + O₂ → 2 CO (ΔH = ${en(oxideData('c-co').dH)} kJ, ΔS = ${en(oxideData('c-co').dS)} J/K), per mol O₂. Above which temperature in K does carbon reduce the metal oxide?`,
        },
        answer: round(T, 0),
        unit: 'K',
        tol: 0.02,
        solution: {
          de: `Die Linien schneiden sich, wo beide ΔG gleich sind: T = ΔH(C) − ΔH(M) geteilt durch ΔS(C) − ΔS(M) = ${de((oxideData('c-co').dH - oxideData(metal).dH) * 1000, 0)} / ${de(oxideData('c-co').dS - oxideData(metal).dS)} = ${de(T, 0)} K. Darüber liegt die Kohlenstofflinie tiefer.`,
          en: `The lines cross where both ΔG are equal: T = ΔH(C) − ΔH(M) divided by ΔS(C) − ΔS(M) = ${en((oxideData('c-co').dH - oxideData(metal).dH) * 1000, 0)} / ${en(oxideData('c-co').dS - oxideData(metal).dS)} = ${en(T, 0)} K. Above it the carbon line lies lower.`,
        },
      };
    }
    case 'coeff': {
      const id = pick(CELL_IDS);
      const d = reactionData(id);
      const z = REACTIONS[id].z!;
      const c = voltageTempCoeff(d, z);
      return {
        kind,
        level: 2,
        reaction: id,
        T: 298,
        text: {
          de: `${d.text}\nΔrS° = ${de(d.dS)} J/(mol·K), z = ${z}. Um wie viele mV ändert sich die Zellspannung, wenn die Zelle 1 K wärmer wird? (dE/dT = ΔS / (z · F))`,
          en: `${d.text}\nΔrS° = ${en(d.dS)} J/(mol·K), z = ${z}. By how many mV does the cell voltage change when the cell gets 1 K warmer? (dE/dT = ΔS / (z · F))`,
        },
        answer: round(c, 3),
        unit: 'mV',
        tol: 0.02,
        solution: {
          de: `dE/dT = ${de(d.dS)} / (${z} · 96 485) V/K = ${de(c, 3)} mV/K. ${c < 0 ? 'Die Spannung sinkt beim Erwärmen.' : 'Die Spannung steigt beim Erwärmen.'}`,
          en: `dE/dT = ${en(d.dS)} / (${z} · 96 485) V/K = ${en(c, 3)} mV/K. ${c < 0 ? 'The voltage falls on warming.' : 'The voltage rises on warming.'}`,
        },
      };
    }
  }
}

/** Zahl aus der Eingabe (Komma oder Punkt, „−“, auch 1,2e-3 oder 1,2·10^-3). */
export function parseAnswer(input: string): number | null {
  let s = input.trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/[·x×*]10\^?/i, 'e');
  if (!s) return null;
  s = s.replace(',', '.');
  if (!/^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return null;
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: GibbsTask, input: string): boolean | null {
  input = joinThousands(input, task.answer);
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.tol === 0) return Math.abs(x - task.answer) < 1e-9;
  return Math.abs(x - task.answer) <= Math.abs(task.answer) * task.tol + 1e-12;
}
