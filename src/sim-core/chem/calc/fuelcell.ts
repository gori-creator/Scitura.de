/**
 * Rechnung zur Brennstoffzelle: reversible und thermoneutrale Spannung aus
 * ΔH und ΔS, Kennlinie mit Verlusten, Leistungsmaximum, Wirkungsgrade und
 * Stoffströme nach Faraday.
 *
 * Modellannahmen (in den Simulationen zu nennen):
 * - ΔH und ΔS hängen nicht von der Temperatur ab; über 100 °C entsteht
 *   gasförmiges Wasser.
 * - Gase ideal; Druckabhängigkeit nach Nernst mit Partialdrücken in bar,
 *   Wasser mit Aktivität 1.
 * - Kennlinie U = E − η_akt − η_Ohm − η_konz mit
 *   η_akt = A·asinh((j + j_n)/(2 j₀)), η_Ohm = r·j,
 *   η_konz = −B·ln(1 − (j + j_n)/j_L); Parameter aus data/fuelcells.ts (Richtwerte).
 */

import { FARADAY, GAS_CONSTANT, T_ZERO_CELSIUS } from '../constants';
import { parseEquation } from '../formula';
import { fuelCell, type FuelCellId } from '../data/fuelcells';
import { reactionEnergetics } from './energetics';

/** Verbrennungsgleichung je 2 mol Brennstoff mit Zuständen. */
function combustion(id: FuelCellId, waterGas: boolean): string {
  const w = waterGas ? 'H2O(g)' : 'H2O(l)';
  return fuelCell(id).fuel === 'CH3OH(l)' ? `2 CH3OH(l) + 3 O2(g) -> 2 CO2(g) + 4 ${w}` : `2 H2(g) + O2(g) -> 2 ${w}`;
}

/** Sauerstoff je Mol Brennstoff. */
export function oxygenPerFuel(id: FuelCellId): number {
  return fuelCell(id).fuel === 'CH3OH(l)' ? 1.5 : 0.5;
}

/** Wasser je Mol Brennstoff. */
export function waterPerFuel(id: FuelCellId): number {
  return fuelCell(id).fuel === 'CH3OH(l)' ? 2 : 1;
}

export interface FuelEnergetics {
  /** ΔH je Mol Brennstoff in kJ/mol. */
  dH: number;
  /** ΔS je Mol Brennstoff in J/(mol·K). */
  dS: number;
  /** ΔG bei der Temperatur T in kJ/mol. */
  dG: number;
  /** Temperatur in K. */
  T: number;
  /** Wasser gasförmig gerechnet? */
  waterGas: boolean;
}

/**
 * ΔH, ΔS und ΔG je Mol Brennstoff bei der Temperatur T (°C). Ohne Angabe
 * entsteht ab 100 °C gasförmiges Wasser.
 */
export function fuelEnergetics(id: FuelCellId, tempC: number, waterGas = tempC >= 100): FuelEnergetics {
  const e = reactionEnergetics(parseEquation(combustion(id, waterGas)));
  const T = tempC + T_ZERO_CELSIUS;
  const dH = e.dH / 2;
  const dS = e.dS / 2;
  return { dH, dS, dG: dH - (T * dS) / 1000, T, waterGas };
}

export interface GasConditions {
  /** Temperatur in °C. */
  temperature: number;
  /** Gesamtdruck in bar (Wasserstoff und Luft bzw. Sauerstoff). */
  pressure?: number;
  /** Luft statt reinem Sauerstoff an der Kathode. */
  air?: boolean;
  /** Wasser gasförmig rechnen (sonst ab 100 °C automatisch). */
  waterGas?: boolean;
}

/** Sauerstoff-Partialdruck in bar. */
export function oxygenPressure(c: GasConditions): number {
  return (c.pressure ?? 1) * (c.air === false ? 1 : 0.21);
}

/**
 * Reversible Zellspannung E = −ΔG/(z·F) mit Nernst-Druckterm
 * (Wasserstoff und Sauerstoff; Methanol flüssig mit Aktivität 1).
 */
export function reversibleVoltage(id: FuelCellId, c: GasConditions): number {
  const f = fuelCell(id);
  const en = fuelEnergetics(id, c.temperature, c.waterGas);
  const E = (-en.dG * 1000) / (f.z * FARADAY);
  const p = c.pressure ?? 1;
  const lnQ = (f.fuel === 'H2(g)' ? Math.log(p) : 0) + oxygenPerFuel(id) * Math.log(oxygenPressure(c));
  return E + ((GAS_CONSTANT * en.T) / (f.z * FARADAY)) * lnQ;
}

/** Thermoneutrale Spannung −ΔH/(z·F) (Brennwert mit flüssigem, Heizwert mit gasförmigem Wasser). */
export function thermoneutralVoltage(id: FuelCellId, waterGas = false): number {
  const en = fuelEnergetics(id, 25, waterGas);
  return (-en.dH * 1000) / (fuelCell(id).z * FARADAY);
}

/** Größter (thermodynamischer) Wirkungsgrad ΔG/ΔH. */
export function thermodynamicEfficiency(id: FuelCellId, tempC: number, waterGas = tempC >= 100): number {
  const en = fuelEnergetics(id, tempC, waterGas);
  return en.dG / en.dH;
}

/** Carnot-Wirkungsgrad 1 − T_kalt/T_heiß (Temperaturen in °C). */
export function carnotEfficiency(hotC: number, coldC = 25): number {
  const th = hotC + T_ZERO_CELSIUS;
  const tc = coldC + T_ZERO_CELSIUS;
  return th <= tc ? 0 : 1 - tc / th;
}

/**
 * Temperatur (°C), bei der ΔG/ΔH (gasförmiges Wasser) gleich dem
 * Carnot-Wirkungsgrad ist: T² = T_kalt · ΔH/ΔS.
 */
export function carnotCrossover(id: FuelCellId, coldC = 25): number {
  const en = fuelEnergetics(id, 200, true);
  return Math.sqrt(((coldC + T_ZERO_CELSIUS) * en.dH * 1000) / en.dS) - T_ZERO_CELSIUS;
}

export interface CellLosses {
  /** Reversible Spannung in V. */
  E: number;
  /** Aktivierungsverlust in V. */
  activation: number;
  /** Ohmscher Verlust in V. */
  ohmic: number;
  /** Konzentrationsverlust in V (Infinity ab der Grenzstromdichte). */
  concentration: number;
  /** Zellspannung in V (nie negativ). */
  U: number;
  /** Stromdichte in A/cm². */
  j: number;
}

/** Grenzstromdichte unter den Bedingungen (∝ √(p_O₂ / 0,21 bar), Modellannahme). */
export function limitingCurrent(id: FuelCellId, c: GasConditions): number {
  return fuelCell(id).kinetics.limiting * Math.sqrt(oxygenPressure(c) / 0.21);
}

/** Zellspannung und Verluste bei der Stromdichte j (A/cm²). */
export function cellLosses(id: FuelCellId, j: number, c: GasConditions): CellLosses {
  const f = fuelCell(id);
  const k = f.kinetics;
  const T = c.temperature + T_ZERO_CELSIUS;
  const Tref = f.temperature + T_ZERO_CELSIUS;
  const E = reversibleVoltage(id, c);
  const A = (k.tafel * T) / Tref;
  const j0 = k.j0 * Math.exp(((-k.activation * 1000) / GAS_CONSTANT) * (1 / T - 1 / Tref));
  const jj = Math.max(0, j);
  const jt = jj + k.crossover;
  const activation = A * Math.asinh(jt / (2 * j0));
  const ohmic = k.resistance * jj;
  const jl = limitingCurrent(id, c);
  const concentration = jt >= jl ? Infinity : -k.concentration * Math.log(1 - jt / jl);
  const U = Math.max(0, E - activation - ohmic - concentration);
  return { E, activation, ohmic, concentration, U, j: jj };
}

export interface PolarizationPoint {
  j: number;
  U: number;
  /** Leistungsdichte in W/cm². */
  P: number;
}

/** Kennlinie von j = 0 bis kurz vor der Grenzstromdichte bzw. bis U = 0. */
export function polarizationCurve(id: FuelCellId, c: GasConditions, steps = 160): PolarizationPoint[] {
  const jmax = limitingCurrent(id, c) - fuelCell(id).kinetics.crossover;
  const out: PolarizationPoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const j = (jmax * i) / steps;
    const U = cellLosses(id, j, c).U;
    out.push({ j, U, P: U * j });
    if (U <= 0) break;
  }
  return out;
}

/** Punkt größter Leistungsdichte (Feinsuche um das Maximum der Kennlinie). */
export function maxPowerPoint(id: FuelCellId, c: GasConditions): PolarizationPoint {
  const curve = polarizationCurve(id, c, 400);
  let best = curve[0]!;
  for (const p of curve) if (p.P > best.P) best = p;
  return best;
}

/** Spannungswirkungsgrad U/U_th (Brennwert, flüssiges Wasser) bzw. Heizwert. */
export function voltageEfficiency(id: FuelCellId, U: number, waterGas = false): number {
  return U / thermoneutralVoltage(id, waterGas);
}

/** Wärmeleistungsdichte (U_th − U)·j in W/cm² (Brennwert bzw. Heizwert). */
export function heatPower(id: FuelCellId, U: number, j: number, waterGas = false): number {
  return Math.max(0, thermoneutralVoltage(id, waterGas) - U) * j;
}

export interface StackFlows {
  /** Brennstoff in mol/s. */
  fuel: number;
  /** Sauerstoff in mol/s. */
  oxygen: number;
  /** Luft in mol/s bei der Luftzahl λ. */
  air: number;
  /** Wasser in mol/s. */
  water: number;
  /** CO₂ in mol/s (nur Methanol). */
  co2: number;
}

/** Stoffströme eines Stapels aus `cells` Zellen in Reihe beim Strom I (A). */
export function stackFlows(id: FuelCellId, current: number, cells: number, lambda = 2): StackFlows {
  const f = fuelCell(id);
  const fuel = (current * cells) / (f.z * FARADAY);
  const oxygen = fuel * oxygenPerFuel(id);
  return { fuel, oxygen, air: (oxygen * lambda) / 0.21, water: fuel * waterPerFuel(id), co2: f.fuel === 'CH3OH(l)' ? fuel : 0 };
}
