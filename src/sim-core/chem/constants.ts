/**
 * Naturkonstanten und Normbedingungen für die Chemie (CODATA 2018; seit der
 * SI-Reform 2019 sind N_A, e, k_B exakt, R und F daraus abgeleitet).
 */

/** Avogadro-Konstante in 1/mol. */
export const AVOGADRO = 6.02214076e23;
/** Elementarladung in C. */
export const ELEMENTARY_CHARGE = 1.602176634e-19;
/** Boltzmann-Konstante in J/K. */
export const BOLTZMANN = 1.380649e-23;
/** Universelle Gaskonstante in J/(mol·K). */
export const GAS_CONSTANT = 8.314462618;
/** Faraday-Konstante in C/mol. */
export const FARADAY = 96485.33212;

/** Standardtemperatur der Tabellen in K (25 °C). */
export const T_STANDARD = 298.15;
/** Standarddruck der Tabellen in Pa (1 bar). */
export const P_STANDARD = 100000;
/** 0 °C in K. */
export const T_ZERO_CELSIUS = 273.15;

/** Molares Volumen eines idealen Gases in L/mol bei Temperatur T (K) und Druck p (Pa). */
export function molarVolume(T = T_ZERO_CELSIUS, p = 101325): number {
  return ((GAS_CONSTANT * T) / p) * 1000;
}
