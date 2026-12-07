/**
 * Elektrische Leitfähigkeit von Elektrolytlösungen nach Kohlrausch:
 * κ = Σ c_i · λ_i mit den Ionenleitfähigkeiten bei unendlicher Verdünnung.
 *
 * Modellgrenze: Bei echten Lösungen sinkt λ mit wachsender Konzentration
 * (Kohlrauschsches Quadratwurzelgesetz); ab etwa 0,01 mol/L liegt der echte
 * Wert merklich (5–10 %) unter dem gerechneten. Für den Verlauf einer
 * Titrationskurve und die Lage der Knicke spielt das kaum eine Rolle.
 */
import { molarIonConductivity } from '../data/conductivity';

/** Ion mit Konzentration in mol/L. */
export interface IonAmount {
  ion: string;
  c: number;
}

/** Beitrag jedes Ions zur Leitfähigkeit in mS/cm (gleiche Reihenfolge). */
export function conductivityContributions(ions: readonly IonAmount[]): number[] {
  return ions.map((x) => Math.max(0, x.c) * molarIonConductivity(x.ion));
}

/** Leitfähigkeit κ in mS/cm (c in mol/L, λ in S·cm²/mol). */
export function conductivity(ions: readonly IonAmount[]): number {
  return conductivityContributions(ions).reduce((a, b) => a + b, 0);
}

/** Leitwert G in mS einer Messzelle mit Zellkonstante K in 1/cm: G = κ / K. */
export function conductance(kappa: number, cellConstant = 1): number {
  return kappa / cellConstant;
}

/**
 * Temperaturkorrektur mit linearem Koeffizienten (Standard 2 % je Kelvin,
 * typisch für Salzlösungen): κ(T) = κ(25 °C) · (1 + α · (T − 25)).
 */
export function conductivityAt(kappa25: number, celsius: number, alpha = 0.02): number {
  return kappa25 * (1 + alpha * (celsius - 25));
}
