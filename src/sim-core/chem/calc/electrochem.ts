/**
 * Elektrochemie: Nernst-Gleichung, Zellspannung, Konzentrationszellen,
 * Faraday-Gesetze. Aktivitäten = Konzentrationen in mol/L bzw. Partialdrücke
 * in bar; Feststoffe und Wasser haben Aktivität 1.
 */
import { FARADAY, GAS_CONSTANT, molarVolume, T_STANDARD } from '../constants';
import type { HalfCell } from '../data/potentials';
import { parseEquation, type Equation, type Formula, type State, type Term } from '../formula';

/**
 * Elektrodenpotenzial E = E° − (R·T)/(z·F) · ln(Q_red),
 * Q_red = Π a(Red)^ν / Π a(Ox)^ν der Reduktionsgleichung.
 */
export function nernst(E0: number, z: number, Qred: number, T = T_STANDARD): number {
  return E0 - ((GAS_CONSTANT * T) / (z * FARADAY)) * Math.log(Qred);
}

/** Nernst-Faktor (R·T·ln 10)/F in V, bei 25 °C ≈ 0,0592 V. */
export function nernstSlope(T = T_STANDARD): number {
  return (GAS_CONSTANT * T * Math.LN10) / FARADAY;
}

/**
 * Potenzial einer Halbzelle aus der Tabelle. `activities` ordnet Formeln
 * (wie in der Halbgleichung geschrieben, z. B. „Cu^2+“, „H+“) Aktivitäten zu;
 * nicht genannte Teilchen (Metalle, Feststoffe, Wasser, Elektronen) zählen 1.
 */
export function halfCellPotential(cell: HalfCell, activities: Record<string, number>, T = T_STANDARD): number {
  const eq = parseEquation(cell.equation);
  let lnQ = 0;
  const a = (src: string) => activities[src] ?? 1;
  for (const t of eq.products) if (!t.formula.electron) lnQ += t.coefficient * Math.log(a(t.formula.source));
  for (const t of eq.reactants) if (!t.formula.electron) lnQ -= t.coefficient * Math.log(a(t.formula.source));
  return cell.E0 - ((GAS_CONSTANT * T) / (cell.z * FARADAY)) * lnQ;
}

/** Zellspannung (Quellenspannung) ΔE = E(Kathode, Reduktion) − E(Anode, Oxidation). */
export function cellVoltage(eCathode: number, eAnode: number): number {
  return eCathode - eAnode;
}

/** Spannung einer Konzentrationszelle (gleiches Metall, Ionen der Ladung z), c1 > c2 ergibt U > 0. */
export function concentrationCellVoltage(z: number, c1: number, c2: number, T = T_STANDARD): number {
  return ((GAS_CONSTANT * T) / (z * FARADAY)) * Math.log(c1 / c2);
}

/** Abgeschiedene Masse in g: m = M·I·t / (z·F). */
export function faradayMass(molarMassG: number, z: number, currentA: number, timeS: number): number {
  return (molarMassG * currentA * timeS) / (z * FARADAY);
}

/** Abgeschiedenes Gasvolumen in L (ideal): V = V_m·I·t / (z·F); z je Molekül (H₂: 2, O₂: 4, Cl₂: 2). */
export function faradayGasVolume(z: number, currentA: number, timeS: number, T = 273.15, p = 101325): number {
  return (molarVolume(T, p) * currentA * timeS) / (z * FARADAY);
}

/** Ladung in C für die Stoffmenge n (mol) bei z Elektronen je Teilchen. */
export function chargeFor(n: number, z: number): number {
  return n * z * FARADAY;
}

/** Gleichgewichtskonstante einer Redoxreaktion aus ΔE° (V) und z: K = exp(z·F·ΔE°/(R·T)). */
export function equilibriumConstantFromVoltage(dE0: number, z: number, T = T_STANDARD): number {
  return Math.exp((z * FARADAY * dE0) / (GAS_CONSTANT * T));
}

/* ------------------------------------------------------------------ */
/* Zwei Halbzellen zu einer Zelle verbinden                            */
/* ------------------------------------------------------------------ */

/** Gesamtreaktion einer galvanischen Zelle aus zwei Halbzellen. */
export interface GalvanicReaction {
  /** Reduktion an der Kathode, mit Faktor für den Elektronenausgleich. */
  reduction: Equation;
  /** Oxidation an der Anode (umgekehrte Halbgleichung), mit Faktor. */
  oxidation: Equation;
  /** Gesamtgleichung; Elektronen und Teilchen auf beiden Seiten gekürzt. */
  overall: Equation;
  /** Übertragene Elektronen je Formelumsatz der Gesamtgleichung. */
  z: number;
  /** Faktoren, mit denen Reduktion und Oxidation multipliziert wurden. */
  cathodeFactor: number;
  anodeFactor: number;
  /** Standard-Zellspannung ΔE° = E°(Kathode) − E°(Anode) in V. */
  dE0: number;
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

function scaleTerms(terms: readonly Term[], f: number): Term[] {
  return terms.map((t) => ({ coefficient: t.coefficient * f, formula: t.formula }));
}

/** Schlüssel zum Kürzen: Formel ohne Zustand (Elektron einheitlich „e-“). */
const termKey = (t: Term) => (t.formula.electron ? 'e-' : t.formula.source);

/** Teilchen, die auf beiden Seiten stehen (Elektronen, H⁺, H₂O …), kürzen. */
function cancelSides(left: Term[], right: Term[]): { reactants: Term[]; products: Term[] } {
  const merge = (terms: Term[]) => {
    const m = new Map<string, Term>();
    for (const t of terms) {
      const k = termKey(t);
      const old = m.get(k);
      m.set(k, old ? { coefficient: old.coefficient + t.coefficient, formula: old.formula } : { ...t });
    }
    return m;
  };
  const l = merge(left);
  const r = merge(right);
  for (const [k, a] of l) {
    const b = r.get(k);
    if (!b) continue;
    const c = Math.min(a.coefficient, b.coefficient);
    a.coefficient -= c;
    b.coefficient -= c;
  }
  const keep = (m: Map<string, Term>) => [...m.values()].filter((t) => t.coefficient > 0);
  return { reactants: keep(l), products: keep(r) };
}

/**
 * Verbindet Kathode (Reduktion) und Anode (Oxidation) zu einer Zelle:
 * Halbgleichungen auf das kleinste gemeinsame Vielfache der Elektronenzahlen
 * bringen, die Anoden-Halbgleichung umdrehen, addieren und kürzen.
 * Beispiel Zn/Ag: 2 Ag⁺ + Zn → 2 Ag + Zn²⁺, z = 2, ΔE° = 1,56 V.
 */
export function galvanicReaction(cathode: HalfCell, anode: HalfCell): GalvanicReaction {
  const red = parseEquation(cathode.equation);
  const ox = parseEquation(anode.equation);
  const z = (cathode.z * anode.z) / gcd(cathode.z, anode.z);
  const cathodeFactor = z / cathode.z;
  const anodeFactor = z / anode.z;
  const reduction: Equation = { reactants: scaleTerms(red.reactants, cathodeFactor), products: scaleTerms(red.products, cathodeFactor), arrow: '→' };
  const oxidation: Equation = { reactants: scaleTerms(ox.products, anodeFactor), products: scaleTerms(ox.reactants, anodeFactor), arrow: '→' };
  const sides = cancelSides([...reduction.reactants, ...oxidation.reactants], [...reduction.products, ...oxidation.products]);
  return { reduction, oxidation, overall: { ...sides, arrow: '→' }, z, cathodeFactor, anodeFactor, dE0: cellVoltage(cathode.E0, anode.E0) };
}

/** Gasförmige Teilchen der Halbzellen-Tabelle (bei 25 °C). */
const GASES = new Set(['H2', 'O2', 'Cl2', 'F2', 'N2', 'NO', 'NO2', 'O3', 'CO2', 'SO2']);
/** Flüssige Reinstoffe bei 25 °C. */
const LIQUIDS = new Set(['H2O', 'Hg', 'Br2']);
/** Gelöste Moleküle ohne Ladung. */
const DISSOLVED = new Set(['H2SO3', 'H2O2']);

/**
 * Üblicher Aggregatzustand eines Teilchens aus einer Halbgleichung bei
 * 25 °C in wässriger Lösung: Ionen (aq), Gase (g), Wasser/Hg/Br₂ (l),
 * gelöste Moleküle (aq), sonst Feststoff (s). Elektronen: undefined.
 * Br₂ gilt als Reinstoff (l); in der Halbzelle „Br₂(aq)“ setzt man den
 * Zustand bei Bedarf selbst.
 */
export function halfCellSpeciesState(f: Formula): State | undefined {
  if (f.electron) return undefined;
  if (f.charge !== 0) return 'aq';
  if (GASES.has(f.source)) return 'g';
  if (LIQUIDS.has(f.source)) return 'l';
  if (DISSOLVED.has(f.source)) return 'aq';
  return 's';
}

/** Gleichung mit Zustandsangaben nach `halfCellSpeciesState` (vorhandene bleiben). */
export function withHalfCellStates(eq: Equation): Equation {
  const add = (terms: Term[]) => terms.map((t) => ({ coefficient: t.coefficient, formula: { ...t.formula, state: t.formula.state ?? halfCellSpeciesState(t.formula) } }));
  return { reactants: add(eq.reactants), products: add(eq.products), arrow: eq.arrow };
}

/**
 * Überspannung (Betrag, V) bei der Stromdichte `j` in mA/cm².
 *
 * Glattes Modell η = (b/ln 10) · arsinh(j / (2·j₀)): bei j = 0 ist η = 0, bei
 * großen Stromdichten gilt die Tafel-Gerade η = b · lg(j/j₀). j₀ ist so
 * gewählt, dass bei 1 mA/cm² der Tabellenwert η₁ herauskommt. Fehlt ein
 * Tabellenwert, ist das Ergebnis `null`.
 */
export function overpotential(eta1: number | undefined, tafelSlope: number, j: number): number | null {
  if (eta1 === undefined) return null;
  if (!(j > 0) || eta1 <= 0) return 0;
  const k = Math.LN10 / tafelSlope;
  const j0 = 1 / (2 * Math.sinh(eta1 * k));
  return Math.asinh(j / (2 * j0)) / k;
}
