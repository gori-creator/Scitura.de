/**
 * Korrosion: Kontaktpaare, Abtrag nach Faraday, Opferanoden, Rostmenge.
 * Stoffdaten in `data/corrosion.ts`.
 */
import { FARADAY, molarVolume, T_STANDARD } from '../constants';
import { corrosionMetal, RUST, type CorrosionMetal } from '../data/corrosion';
import { nernst, nernstSlope } from './electrochem';

/** Sekunden je Jahr (365,25 Tage). */
export const SECONDS_PER_YEAR = 365.25 * 86400;
/** Stunden je Jahr. */
export const HOURS_PER_YEAR = 365.25 * 24;

export interface ContactPair {
  /** Unedleres Metall: wird oxidiert, löst sich auf. */
  anode: CorrosionMetal;
  /** Edleres Metall: an ihm wird Sauerstoff (oder H⁺) reduziert. */
  cathode: CorrosionMetal;
  /** Spannung aus den Standardpotenzialen in V (≥ 0). */
  voltage: number;
  /** Beide Metalle gleich: kein Kontaktelement. */
  same: boolean;
}

/** Kontaktkorrosion zweier Metalle nach der Spannungsreihe. */
export function contactPair(a: string, b: string): ContactPair {
  const ma = corrosionMetal(a);
  const mb = corrosionMetal(b);
  const [anode, cathode] = ma.E0 <= mb.E0 ? [ma, mb] : [mb, ma];
  return { anode, cathode, voltage: cathode.E0 - anode.E0, same: ma.id === mb.id };
}

/** Abtrag in µm pro Jahr bei der Korrosionsstromdichte i (A/cm²): v = i·M/(z·F·ρ). */
export function penetrationRate(metal: string, currentDensity: number): number {
  const x = corrosionMetal(metal);
  return ((currentDensity * SECONDS_PER_YEAR * x.molarMass) / (x.z * FARADAY * x.density)) * 1e4;
}

/** Korrosionsstromdichte in A/cm² für einen Abtrag von `umPerYear` µm pro Jahr. */
export function currentDensityForRate(metal: string, umPerYear: number): number {
  return umPerYear / penetrationRate(metal, 1);
}

/** Masse in g, die der Strom I (A) in t Sekunden auflöst. */
export function dissolvedMass(metal: string, current: number, seconds: number): number {
  const x = corrosionMetal(metal);
  return (current * seconds * x.molarMass) / (x.z * FARADAY);
}

/** Theoretische Ladung je kg Metall in Ah/kg: z·F/M. */
export function theoreticalCapacity(metal: string): number {
  const x = corrosionMetal(metal);
  return (x.z * FARADAY) / x.molarMass / 3.6;
}

/**
 * Masse einer Opferanode in kg, die den Schutzstrom I (A) für `years` Jahre
 * liefert. Ohne `practical` mit der theoretischen Ladung, sonst mit der
 * praktischen Ladung aus den Daten (Richtwert, berücksichtigt Eigenkorrosion).
 */
export function anodeMass(metal: string, current: number, years: number, practical = false): number {
  const x = corrosionMetal(metal);
  const cap = practical && x.anodeCapacity ? x.anodeCapacity : theoreticalCapacity(metal);
  return (current * years * HOURS_PER_YEAR) / cap;
}

/** Schutzstrom in A für die Fläche A (m²) bei der Schutzstromdichte j (mA/m²). */
export function protectionCurrent(areaM2: number, mAperM2: number): number {
  return (areaM2 * mAperM2) / 1000;
}

/** Jahre, bis eine Schicht der Dicke d (µm) bei `rate` µm/Jahr abgetragen ist. */
export function layerLifetime(thicknessUm: number, rateUmPerYear: number): number {
  return rateUmPerYear > 0 ? thicknessUm / rateUmPerYear : Infinity;
}

export interface RustAmounts {
  /** Masse FeO(OH) in g. */
  rust: number;
  /** Volumen Rost / Volumen Eisen. */
  volumeRatio: number;
  /** Benötigter Sauerstoff in mol und in L (bei T, 1,013 bar). */
  oxygenMol: number;
  oxygenL: number;
  /** Benötigte Luft in L (20,95 % Sauerstoff). */
  airL: number;
  /** Benötigtes Wasser in g (4 Fe + 3 O₂ + 2 H₂O → 4 FeO(OH)). */
  water: number;
}

/** Rost aus `ironG` Gramm Eisen nach 4 Fe + 3 O₂ + 2 H₂O → 4 FeO(OH). */
export function rustFromIron(ironG: number, T = T_STANDARD): RustAmounts {
  const fe = corrosionMetal('fe');
  const n = ironG / fe.molarMass;
  const oxygenMol = (n * 3) / 4;
  const oxygenL = oxygenMol * molarVolume(T, 101325);
  return {
    rust: n * RUST.molarMass,
    volumeRatio: (n * RUST.molarMass) / RUST.density / (ironG / fe.density),
    oxygenMol,
    oxygenL,
    airL: oxygenL / 0.2095,
    water: (n / 2) * 18.015,
  };
}

/** Potenzial O₂/H₂O beim pH-Wert (Partialdruck pO₂ in bar): E = 1,229 V + (0,0592 V/4)·lg pO₂ − 0,0592 V·pH. */
export function oxygenPotential(pH: number, pO2 = 1, T = T_STANDARD): number {
  const s = nernstSlope(T);
  return 1.229 + (s / 4) * Math.log10(pO2) - s * pH;
}

/** Potenzial H⁺/H₂ beim pH-Wert (pH₂ = 1 bar). */
export function hydrogenPotential(pH: number, T = T_STANDARD): number {
  return -nernstSlope(T) * pH;
}

/** Potenzial Metall-Ion/Metall bei der Ionenkonzentration c (mol/L). */
export function metalPotential(metal: string, c = 1, T = T_STANDARD): number {
  const x = corrosionMetal(metal);
  return nernst(x.E0, x.z, 1 / Math.max(c, 1e-12), T);
}
