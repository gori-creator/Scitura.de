/**
 * Rechenlogik der Spannungsreihe: Redoxpaare aus der Kern-Tabelle
 * (`HALF_CELLS`, CRC), Sätze für die Leiter, Vorhersage freiwilliger
 * Reaktionen (ΔE° > 0), Versuche „Metall in Salzlösung/Säure“ und
 * „Halogen zu Halogenid“, Messung gegen einen Bezug (Wasserstoff oder Kupfer)
 * und das Entzerren der Beschriftungen auf der Leiter.
 * Prüfwerte: `docs/chemie/steckbriefe/spannungsreihe.md`.
 */
import {
  equilibriumConstantFromVoltage,
  FARADAY,
  galvanicReaction,
  halfCellById,
  withHalfCellStates,
  type Equation,
  type GalvanicReaction,
  type HalfCell,
  type Term,
} from '../../../sim-core/chem';

export type Loc = { de: string; en: string };
export const L = (de: string, en: string): Loc => ({ de, en });

/** Halbzelle aus der Kern-Tabelle (wirft bei unbekannter ID, das prüfen die Tests). */
export function pair(id: string): HalfCell {
  const c = halfCellById(id);
  if (!c) throw new Error(`Unbekanntes Redoxpaar: ${id}`);
  return c;
}

/* ------------------------------------------------------------------ */
/* Sätze für die Leiter                                                 */
/* ------------------------------------------------------------------ */

export type SeriesKey = 'metals' | 'nonmetals' | 'all';

/** Metalle der Schulreihe mit Wasserstoff als Bezug. */
export const METAL_SERIES = ['k', 'na', 'ca', 'mg', 'al', 'zn', 'fe2', 'ni', 'sn', 'pb', 'h', 'cu', 'ag', 'au3'] as const;
/** Nichtmetalle: Halogene und Sauerstoff, dazu Wasserstoff und Kupfer zum Vergleich. */
export const NONMETAL_SERIES = ['h', 'cu', 'i2', 'br2', 'o2', 'cl2', 'f2'] as const;
/** Vertieft: gemischte Auswahl mit Nebengruppen-, pH-abhängigen und Peroxid-Paaren. */
export const FULL_SERIES = ['li', 'k', 'mg', 'al', 'zn', 'fe2', 'ni', 'pb', 'h', 'sn4', 'cu', 'i2', 'fe3-fe2', 'ag', 'no3', 'br2', 'o2', 'cr2o7', 'cl2', 'mno4', 'h2o2', 'f2'] as const;

export function seriesIds(key: SeriesKey): readonly string[] {
  return key === 'metals' ? METAL_SERIES : key === 'nonmetals' ? NONMETAL_SERIES : FULL_SERIES;
}

/** Redoxpaare eines Satzes, nach E° aufsteigend (unten → oben auf der Leiter). */
export function seriesPairs(key: SeriesKey): HalfCell[] {
  return seriesIds(key)
    .map(pair)
    .sort((a, b) => a.E0 - b.E0);
}

/* ------------------------------------------------------------------ */
/* Vorhersage                                                           */
/* ------------------------------------------------------------------ */

export interface Prediction {
  /** Läuft die Reaktion „oxidierte Form von `ox` + reduzierte Form von `red`“ freiwillig ab? */
  spontaneous: boolean;
  /** ΔE° = E°(ox) − E°(red) in V (positiv: freiwillig). */
  dE0: number;
  /** Die freiwillige Reaktion (immer in Richtung ΔE° ≥ 0) mit Zustandsangaben. */
  reaction: GalvanicReaction;
  /** Freie Standard-Reaktionsenthalpie der freiwilligen Richtung in kJ/mol. */
  dG0: number;
  /** Gleichgewichtskonstante der freiwilligen Richtung. */
  K: number;
}

/**
 * Reagiert die oxidierte Form des Paars `ox` mit der reduzierten Form des
 * Paars `red`? Ja genau dann, wenn E°(ox) > E°(red). Die Gleichung beschreibt
 * immer die freiwillige Richtung.
 */
export function predict(ox: HalfCell, red: HalfCell): Prediction {
  const dE0 = ox.E0 - red.E0;
  const spontaneous = dE0 > 1e-9;
  const raw = spontaneous ? galvanicReaction(ox, red) : galvanicReaction(red, ox);
  const reaction: GalvanicReaction = {
    ...raw,
    reduction: withHalfCellStates(raw.reduction),
    oxidation: withHalfCellStates(raw.oxidation),
    overall: withHalfCellStates(raw.overall),
  };
  const d = Math.abs(dE0);
  return {
    spontaneous,
    dE0,
    reaction,
    dG0: (-reaction.z * FARADAY * d) / 1000,
    K: equilibriumConstantFromVoltage(d, reaction.z),
  };
}

/* ------------------------------------------------------------------ */
/* Messen gegen einen Bezug                                             */
/* ------------------------------------------------------------------ */

export type ReferenceKey = 'h' | 'cu';

/** Halbzellen, die man in „Messen“ gegen den Bezug schalten kann. */
export const MEASURABLE = ['mg', 'al', 'zn', 'fe2', 'ni', 'sn', 'pb', 'cu', 'ag'] as const;
export const MEASURABLE_ADV = ['fe3-fe2', 'i2', 'br2', 'cl2'] as const;

/**
 * Anzeige des Voltmeters: COM (schwarz) am Bezug, rot an der Messhalbzelle,
 * Anzeige = E°(Messhalbzelle) − E°(Bezug).
 */
export function measuredValue(id: string, reference: ReferenceKey): number {
  return pair(id).E0 - pair(reference).E0;
}

/** Ist die Messhalbzelle der Minuspol? (dann zeigt das Messgerät einen negativen Wert) */
export function isMinusPole(id: string, reference: ReferenceKey): boolean {
  return measuredValue(id, reference) < 0;
}

export interface Measurement {
  id: string;
  reference: ReferenceKey;
  value: number;
}

/** Messwert eintragen; dieselbe Halbzelle mit demselben Bezug wird ersetzt. Ergebnis nach Wert sortiert (absteigend). */
export function addMeasurement(list: readonly Measurement[], m: Measurement): Measurement[] {
  const rest = list.filter((x) => !(x.id === m.id && x.reference === m.reference));
  return [...rest, m].sort((a, b) => b.value - a.value);
}

/* ------------------------------------------------------------------ */
/* Versuch: Metall in Salzlösung oder Säure                             */
/* ------------------------------------------------------------------ */

export type Tint = 'none' | 'blue' | 'green' | 'paleGreen' | 'yellow';

export interface MetalOption {
  key: string;
  /** Redoxpaar Metallion/Metall */
  cell: string;
  symbol: string;
  name: Loc;
}

export const METALS: readonly MetalOption[] = [
  { key: 'mg', cell: 'mg', symbol: 'Mg', name: L('Magnesium', 'Magnesium') },
  { key: 'zn', cell: 'zn', symbol: 'Zn', name: L('Zink', 'Zinc') },
  { key: 'fe', cell: 'fe2', symbol: 'Fe', name: L('Eisen', 'Iron') },
  { key: 'sn', cell: 'sn', symbol: 'Sn', name: L('Zinn', 'Tin') },
  { key: 'pb', cell: 'pb', symbol: 'Pb', name: L('Blei', 'Lead') },
  { key: 'cu', cell: 'cu', symbol: 'Cu', name: L('Kupfer', 'Copper') },
  { key: 'ag', cell: 'ag', symbol: 'Ag', name: L('Silber', 'Silver') },
];

export interface SolutionOption {
  key: string;
  /** Redoxpaar der Teilchen in Lösung, die als Oxidationsmittel wirken können */
  cell: string;
  /** Salz bzw. Säure, wie es auf der Flasche steht */
  formula: string;
  name: Loc;
  /** Farbe der Lösung vor der Reaktion */
  tint: Tint;
  /** Abgeschiedenes Metall (Belag) oder Gas, falls die Lösung reagiert */
  product: { metal?: string; gas?: 'H₂' | 'NO' };
  /** Nur im vertieften Niveau */
  advanced?: boolean;
}

export const SOLUTIONS: readonly SolutionOption[] = [
  { key: 'mgso4', cell: 'mg', formula: 'MgSO₄', name: L('Magnesiumsulfat', 'Magnesium sulfate'), tint: 'none', product: { metal: 'Mg' } },
  { key: 'znso4', cell: 'zn', formula: 'ZnSO₄', name: L('Zinksulfat', 'Zinc sulfate'), tint: 'none', product: { metal: 'Zn' } },
  { key: 'feso4', cell: 'fe2', formula: 'FeSO₄', name: L('Eisen(II)-sulfat', 'Iron(II) sulfate'), tint: 'paleGreen', product: { metal: 'Fe' } },
  { key: 'pbno3', cell: 'pb', formula: 'Pb(NO₃)₂', name: L('Bleinitrat', 'Lead nitrate'), tint: 'none', product: { metal: 'Pb' } },
  { key: 'cuso4', cell: 'cu', formula: 'CuSO₄', name: L('Kupfersulfat', 'Copper sulfate'), tint: 'blue', product: { metal: 'Cu' } },
  { key: 'agno3', cell: 'ag', formula: 'AgNO₃', name: L('Silbernitrat', 'Silver nitrate'), tint: 'none', product: { metal: 'Ag' } },
  { key: 'hcl', cell: 'h', formula: 'HCl', name: L('Salzsäure', 'Hydrochloric acid'), tint: 'none', product: { gas: 'H₂' } },
  { key: 'hno3', cell: 'no3', formula: 'HNO₃', name: L('Salpetersäure', 'Nitric acid'), tint: 'none', product: { gas: 'NO' }, advanced: true },
];

export function metalOption(key: string): MetalOption {
  return METALS.find((m) => m.key === key) ?? METALS[0]!;
}
export function solutionOption(key: string): SolutionOption {
  return SOLUTIONS.find((s) => s.key === key) ?? SOLUTIONS[0]!;
}

/** Farbe der Ionen, die beim Auflösen des Metalls entstehen (Cu²⁺ blau, Fe²⁺ blassgrün). */
export function productIonTint(metal: MetalOption): Tint {
  return metal.symbol === 'Cu' ? 'blue' : metal.symbol === 'Fe' ? 'paleGreen' : 'none';
}

export type TubeOutcome = 'reacts' | 'none' | 'same' | 'inhibited';

export interface TubeResult {
  outcome: TubeOutcome;
  dE0: number;
  /** Freiwillige Reaktion (nur bei „reacts“/„inhibited“) */
  prediction: Prediction | null;
}

/**
 * Metall in Lösung: Reaktion genau dann, wenn E°(Teilchen der Lösung) > E°(Metall).
 * „same“: Metall in der Lösung seiner eigenen Ionen. „inhibited“: laut Reihe
 * möglich, im Versuch aber kaum zu sehen (Blei in Salzsäure: schwer lösliches
 * Bleichlorid und Überspannung des Wasserstoffs).
 */
export function metalInSolution(metal: MetalOption, solution: SolutionOption): TubeResult {
  if (metal.cell === solution.cell) return { outcome: 'same', dE0: 0, prediction: null };
  const p = predict(pair(solution.cell), pair(metal.cell));
  if (!p.spontaneous) return { outcome: 'none', dE0: p.dE0, prediction: null };
  const inhibited = metal.key === 'pb' && solution.key === 'hcl';
  return { outcome: inhibited ? 'inhibited' : 'reacts', dE0: p.dE0, prediction: p };
}

/* ------------------------------------------------------------------ */
/* Versuch: Halogenwasser zu Halogenid-Lösung                           */
/* ------------------------------------------------------------------ */

export type HalogenKey = 'cl2' | 'br2' | 'i2';

export interface HalogenOption {
  key: HalogenKey;
  formula: string;
  name: Loc;
  /** Halogenid der Kaliumsalz-Lösung */
  salt: string;
  saltName: Loc;
  halide: string;
}

export const HALOGENS: readonly HalogenOption[] = [
  { key: 'cl2', formula: 'Cl₂', name: L('Chlorwasser', 'Chlorine water'), salt: 'KCl', saltName: L('Kaliumchlorid', 'Potassium chloride'), halide: 'Cl⁻' },
  { key: 'br2', formula: 'Br₂', name: L('Bromwasser', 'Bromine water'), salt: 'KBr', saltName: L('Kaliumbromid', 'Potassium bromide'), halide: 'Br⁻' },
  { key: 'i2', formula: 'I₂', name: L('Iodwasser', 'Iodine water'), salt: 'KI', saltName: L('Kaliumiodid', 'Potassium iodide'), halide: 'I⁻' },
];

export function halogenOption(key: string): HalogenOption {
  return HALOGENS.find((h) => h.key === key) ?? HALOGENS[0]!;
}

export interface HalogenResult {
  outcome: 'reacts' | 'none' | 'same';
  dE0: number;
  prediction: Prediction | null;
  /** Welches Halogen liegt am Ende frei vor (bestimmt die Farbe)? */
  free: HalogenKey;
}

/** Halogene im Versuch sind in Wasser gelöst: Zustand (aq) statt (g)/(l)/(s) der Halbzellen-Tabelle. */
export function halogensDissolved(e: Equation): Equation {
  const fix = (terms: Term[]) =>
    terms.map((t) => (/^(Cl2|Br2|I2)$/.test(t.formula.source) ? { coefficient: t.coefficient, formula: { ...t.formula, state: 'aq' as const } } : t));
  return { reactants: fix(e.reactants), products: fix(e.products), arrow: e.arrow };
}

/** Halogen X₂ zu Halogenid Y⁻: Reaktion genau dann, wenn E°(X₂/X⁻) > E°(Y₂/Y⁻). Das Halogenid liegt im Überschuss vor. */
export function halogenWithHalide(halogen: HalogenKey, halide: HalogenKey): HalogenResult {
  if (halogen === halide) return { outcome: 'same', dE0: 0, prediction: null, free: halogen };
  const raw = predict(pair(halogen), pair(halide));
  if (!raw.spontaneous) return { outcome: 'none', dE0: raw.dE0, prediction: null, free: halogen };
  const r = raw.reaction;
  const p: Prediction = {
    ...raw,
    reaction: { ...r, overall: halogensDissolved(r.overall), oxidation: halogensDissolved(r.oxidation), reduction: halogensDissolved(r.reduction) },
  };
  return { outcome: 'reacts', dE0: p.dE0, prediction: p, free: halide };
}

/** Farbe eines freien Halogens in Wasser bzw. in Heptan (Schulbeobachtungen, qualitativ). */
export function halogenColorName(key: HalogenKey, inHeptane: boolean): Loc {
  if (key === 'cl2') return inHeptane ? L('fast farblos (blassgelb)', 'almost colourless (pale yellow)') : L('blass gelbgrün', 'pale yellow-green');
  if (key === 'br2') return inHeptane ? L('orangebraun', 'orange-brown') : L('gelb bis orange', 'yellow to orange');
  return inHeptane ? L('violett', 'violet') : L('gelbbraun bis braun', 'yellow-brown to brown');
}

/* ------------------------------------------------------------------ */
/* Leiter: Beschriftungen entzerren                                     */
/* ------------------------------------------------------------------ */

/**
 * Verschiebt Positionen (aufsteigend sortiert) so wenig wie möglich, dass
 * zwischen zwei Nachbarn mindestens `gap` liegt, innerhalb [lo, hi].
 * Iteratives Zusammenschieben von Gruppen (Mittelwert bleibt erhalten).
 */
export function spreadPositions(values: readonly number[], gap: number, lo = -Infinity, hi = Infinity): number[] {
  const n = values.length;
  if (n === 0) return [];
  // Gruppen: Start-Index, Anzahl, Mittelpunkt
  type Group = { start: number; count: number; center: number };
  const groups: Group[] = [];
  for (let i = 0; i < n; i++) {
    groups.push({ start: i, count: 1, center: values[i]! });
    // Überlappende Gruppen zusammenfassen, bis keine mehr kollidieren
    for (;;) {
      if (groups.length < 2) break;
      const b = groups[groups.length - 1]!;
      const a = groups[groups.length - 2]!;
      const aTop = a.center + ((a.count - 1) * gap) / 2;
      const bBottom = b.center - ((b.count - 1) * gap) / 2;
      if (bBottom - aTop >= gap - 1e-9) break;
      const count = a.count + b.count;
      let sum = 0;
      for (let k = a.start; k < a.start + count; k++) sum += values[k]!;
      groups.splice(groups.length - 2, 2, { start: a.start, count, center: sum / count });
    }
  }
  const out: number[] = [];
  for (const g of groups) for (let k = 0; k < g.count; k++) out.push(g.center + (k - (g.count - 1) / 2) * gap);
  // In den Bereich schieben (ganze Kette, falls nötig)
  const shiftUp = lo - out[0]!;
  if (shiftUp > 0) for (let i = 0; i < n; i++) out[i]! += shiftUp;
  const shiftDown = out[n - 1]! - hi;
  if (shiftDown > 0) for (let i = 0; i < n; i++) out[i]! -= shiftDown;
  // Zusammenstoß nach dem Verschieben nach oben auflösen
  for (let i = 1; i < n; i++) if (out[i]! - out[i - 1]! < gap) out[i] = out[i - 1]! + gap;
  return out;
}

/* ------------------------------------------------------------------ */
/* Texte                                                                */
/* ------------------------------------------------------------------ */

/** Oxidierte und reduzierte Form eines Paars aus der Kurzbezeichnung („Zn²⁺/Zn“ → [„Zn²⁺“, „Zn“]). */
export function pairForms(c: HalfCell): { ox: string; red: string } {
  const plain = c.couple.replace(/\s*\(.*\)\s*$/, '');
  const i = plain.indexOf('/');
  return i < 0 ? { ox: plain, red: '' } : { ox: plain.slice(0, i), red: plain.slice(i + 1) };
}

/** Kann man das Paar als Metallstreifen zeigen? Dann Elementsymbol der reduzierten Form, sonst null. */
export function metalSymbolOf(c: HalfCell): string | null {
  const { red } = pairForms(c);
  return /^[A-Z][a-z]?$/.test(red) && red !== 'H' ? red : null;
}

/** Gesamtgleichung als Text (für Tests und Messwerte). */
export function overallOf(p: Prediction): Equation {
  return p.reaction.overall;
}
