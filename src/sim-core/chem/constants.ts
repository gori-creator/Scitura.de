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
/** Planck-Konstante in J·s (exakt seit 2019). */
export const PLANCK = 6.62607015e-34;
/** Lichtgeschwindigkeit im Vakuum in m/s (exakt). */
export const SPEED_OF_LIGHT = 299792458;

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

/**
 * Wellenlänge in nm, deren Photonen je Teilchen die Energie `energyKJPerMol`
 * (kJ/mol, z. B. eine Bindungsdissoziationsenthalpie) liefern:
 * λ = h·c·N_A / E. Beispiel: Cl–Cl 242,6 kJ/mol → 493 nm.
 */
export function photonWavelengthNm(energyKJPerMol: number): number {
  return ((PLANCK * SPEED_OF_LIGHT * AVOGADRO) / (energyKJPerMol * 1000)) * 1e9;
}

/** Energie eines Mols Photonen (kJ/mol) der Wellenlänge `nm`: E = h·c·N_A / λ. */
export function photonEnergyKJPerMol(nm: number): number {
  return (PLANCK * SPEED_OF_LIGHT * AVOGADRO) / (nm * 1e-9) / 1000;
}

/** Atomare Masseneinheit u in kg (CODATA 2018). */
export const ATOMIC_MASS_UNIT = 1.6605390666e-27;
/** Ruhemasse des Protons in u (CODATA 2018). */
export const PROTON_MASS_U = 1.007276467;
/** Ruhemasse des Neutrons in u (CODATA 2018). */
export const NEUTRON_MASS_U = 1.00866491595;
/** Ruhemasse des Elektrons in u (CODATA 2018). */
export const ELECTRON_MASS_U = 5.48579909065e-4;
