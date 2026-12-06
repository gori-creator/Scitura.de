/**
 * Elektrochemie: Nernst-Gleichung, Zellspannung, Konzentrationszellen,
 * Faraday-Gesetze. Aktivitäten = Konzentrationen in mol/L bzw. Partialdrücke
 * in bar; Feststoffe und Wasser haben Aktivität 1.
 */
import { FARADAY, GAS_CONSTANT, molarVolume, T_STANDARD } from '../constants';
import type { HalfCell } from '../data/potentials';
import { parseEquation } from '../formula';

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
