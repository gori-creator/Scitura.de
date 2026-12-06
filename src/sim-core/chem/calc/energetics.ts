/**
 * Energetik: Reaktionsenthalpie (Satz von Hess über Bildungsenthalpien),
 * Reaktionsentropie, freie Enthalpie nach Gibbs-Helmholtz und der
 * Zusammenhang mit der Gleichgewichtskonstante. Werte aus data/thermo.ts;
 * ΔH und ΔS werden als temperaturunabhängig angenommen (Schulmodell).
 */
import { FARADAY, GAS_CONSTANT, T_STANDARD } from '../constants';
import { THERMO, type ThermoData } from '../data/thermo';
import { parseFormula, type Equation, type Formula } from '../formula';

const key = (f: Formula) => `${f.source}(${f.state ?? ''})`;
const BY_KEY = new Map<string, ThermoData>(THERMO.map((d) => [key(parseFormula(d.species)), d]));

/** Tabellenwerte zu einer Formel mit Zustand („H2O(l)“, „Cu^2+(aq)“), sonst undefined. */
export function thermoData(species: string | Formula): ThermoData | undefined {
  const f = typeof species === 'string' ? parseFormula(species) : species;
  return BY_KEY.get(key(f));
}

export interface ReactionEnergetics {
  /** Δ_rH° in kJ/mol (Formelumsatz). */
  dH: number;
  /** Δ_rS° in J/(mol·K). */
  dS: number;
  /** Teilchen ohne Tabellenwert (dann sind dH/dS NaN). */
  missing: string[];
}

/** Δ_rH° und Δ_rS° einer Gleichung mit Zuständen (Satz von Hess). */
export function reactionEnergetics(eq: Equation): ReactionEnergetics {
  let dH = 0;
  let dS = 0;
  const missing: string[] = [];
  const add = (terms: Equation['reactants'], sign: number) => {
    for (const t of terms) {
      if (t.formula.electron) continue;
      const d = thermoData(t.formula);
      if (!d) {
        missing.push(key(t.formula));
        continue;
      }
      dH += sign * t.coefficient * d.dHf;
      dS += sign * t.coefficient * d.S;
    }
  };
  add(eq.products, 1);
  add(eq.reactants, -1);
  return missing.length ? { dH: NaN, dS: NaN, missing } : { dH, dS, missing };
}

/** Δ_rG = Δ_rH − T·Δ_rS in kJ/mol (ΔH in kJ/mol, ΔS in J/(mol·K)). */
export function gibbs(dH: number, dS: number, T = T_STANDARD): number {
  return dH - (T * dS) / 1000;
}

/** Temperatur (K), bei der Δ_rG = 0 wird; null, wenn ΔH und ΔS verschiedene Vorzeichen haben (dann immer oder nie freiwillig). */
export function crossoverTemperature(dH: number, dS: number): number | null {
  if (dS === 0 || dH / dS <= 0) return null;
  return (dH * 1000) / dS;
}

/** K = exp(−Δ_rG°/(R·T)), ΔG in kJ/mol. */
export function equilibriumConstant(dG: number, T = T_STANDARD): number {
  return Math.exp((-dG * 1000) / (GAS_CONSTANT * T));
}

/** Δ_rG° = −R·T·ln K in kJ/mol. */
export function gibbsFromK(K: number, T = T_STANDARD): number {
  return (-GAS_CONSTANT * T * Math.log(K)) / 1000;
}

/** Δ_rG° = −z·F·ΔE° in kJ/mol. */
export function gibbsFromVoltage(z: number, dE0: number): number {
  return (-z * FARADAY * dE0) / 1000;
}

/** Wärme in kJ, die ein Kalorimeter aufnimmt: Q = (m·c + C_K)·ΔT (m in g, c in J/(g·K), C_K in J/K). */
export function calorimeterHeat(massG: number, specificHeat: number, dT: number, calorimeterConstant = 0): number {
  return ((massG * specificHeat + calorimeterConstant) * dT) / 1000;
}

/** Spezifische Wärmekapazität von Wasser in J/(g·K) bei 25 °C. */
export const WATER_SPECIFIC_HEAT = 4.18;
