/**
 * Wärmeausdehnung fester, flüssiger und gasförmiger Stoffe sowie die
 * Dichteanomalie des Wassers.
 */

export type SolidId = 'aluminium' | 'copper' | 'steel' | 'glass' | 'invar' | 'concrete';

/**
 * Linearer Ausdehnungskoeffizient α in 1/K. Quelle: IQB-Formelsammlung
 * (Tabellierte Werte, Glas = Floatglas); Invar fehlt dort (Schulbuchwert 1,2 · 10⁻⁶ 1/K).
 */
export const ALPHA: Record<SolidId, number> = {
  aluminium: 23.1e-6,
  copper: 16.5e-6,
  steel: 11.7e-6,
  concrete: 12e-6,
  glass: 8.7e-6,
  invar: 1.2e-6,
};

/** Längenänderung ΔL = α · L₀ · ΔT. */
export function lengthChange(alpha: number, L0: number, dT: number): number {
  return alpha * L0 * dT;
}

/** Volumenausdehnung (näherungsweise γ = 3α bei festen Stoffen). */
export function volumeChange(gamma: number, V0: number, dT: number): number {
  return gamma * V0 * dT;
}

/**
 * Volumenausdehnungskoeffizienten in 1/K (bei etwa 20 °C). Ethanol nach IQB-Formelsammlung.
 * Wasser bewusst 0,21 · 10⁻³ 1/K (Wert bei 20 °C); die IQB-Angabe 0,18 · 10⁻³ 1/K passt nicht dazu.
 */
export const GAMMA_LIQ = { water: 0.21e-3, ethanol: 1.1e-3, mercury: 0.18e-3, oil: 0.7e-3 };

/** Gase bei konstantem Druck: V = V₀ · T / T₀ (Gay-Lussac), etwa 1/273 pro Kelvin. */
export function gasVolume(V0: number, t0C: number, tC: number): number {
  return (V0 * (tC + 273.15)) / (t0C + 273.15);
}

/**
 * Dichte von Wasser in kg/m³ zwischen 0 °C und 100 °C (Näherungsformel nach
 * Tanaka et al. 2001, Atmosphärendruck); für Eis bei 0 °C gilt 916,7 kg/m³.
 */
export function waterDensity(tC: number): number {
  const a1 = -3.983035;
  const a2 = 301.797;
  const a3 = 522528.9;
  const a4 = 69.34881;
  const a5 = 999.97495;
  return a5 * (1 - ((tC + a1) ** 2 * (tC + a2)) / (a3 * (tC + a4)));
}

export const ICE_DENSITY = 916.7;

/* ------------------------------------------------------------------ */
/* Flüssigkeiten und Thermometer                                       */
/* ------------------------------------------------------------------ */

export type LiquidId = 'ethanol' | 'mercury' | 'water';

/**
 * Volumen von 1 L Flüssigkeit (bei 20 °C) bei der Temperatur t in L.
 * Wasser über die Dichte (mit Anomalie), Ethanol und Quecksilber linear.
 */
export function liquidVolume(id: LiquidId, tC: number): number {
  if (id === 'water') return waterDensity(20) / waterDensity(Math.max(0, tC));
  const g = id === 'ethanol' ? GAMMA_LIQ.ethanol : GAMMA_LIQ.mercury;
  return 1 + g * (tC - 20);
}

/**
 * Steighöhe im Thermometer: Die Flüssigkeit im Vorratsgefäß (Volumen V in mm³)
 * dehnt sich um γ · V · ΔT aus und steigt in der Kapillare (Radius r in mm)
 * um Δh = γ · V · ΔT / (π · r²) (in mm).
 */
export function capillaryRise(gamma: number, Vmm3: number, rmm: number, dT: number): number {
  return (gamma * Vmm3 * dT) / (Math.PI * rmm * rmm);
}

/* ------------------------------------------------------------------ */
/* Alltag: Fugen, Schienen, Leitungen                                  */
/* ------------------------------------------------------------------ */

/**
 * Breite einer Dehnungsfuge (m) bei der Temperatur t: Bei T₀ ist sie gap0 breit,
 * das Bauteil der Länge L wird um α · L · (t − T₀) länger. Nie kleiner als 0.
 */
export function gapWidth(alpha: number, L: number, gap0: number, tC: number, t0C = 20): number {
  return Math.max(0, gap0 - lengthChange(alpha, L, tC - t0C));
}

/**
 * Durchhang einer Freileitung (m) zwischen zwei Masten im Abstand `span` (m):
 * Bei T₀ hängt sie f0 durch. Näherung für flache Bögen: Seillänge
 * s ≈ span + 8 f² / (3 · span); das Seil wird um α · s · ΔT länger.
 */
export function cableSag(span: number, f0: number, alpha: number, tC: number, t0C = 20): number {
  const s0 = span + (8 * f0 * f0) / (3 * span);
  const s = s0 * (1 + alpha * (tC - t0C));
  return Math.sqrt(Math.max(0, ((s - span) * 3 * span) / 8));
}

/* ------------------------------------------------------------------ */
/* Bimetall-Thermostat                                                 */
/* ------------------------------------------------------------------ */

/**
 * Krümmung eines Bimetallstreifens: Die Spitze eines Streifens der Länge L
 * (Dicke d) biegt sich um etwa y = 3 · Δα · ΔT · L² / (4 · d) aus
 * (beide Schichten gleich dick und gleich steif).
 */
export function bimetalDeflection(dAlpha: number, dT: number, L: number, d: number): number {
  return (3 * dAlpha * dT * L * L) / (4 * d);
}

/**
 * Ein Zeitschritt des Thermostaten (z. B. Bügeleisen): Heizt, solange er
 * eingeschaltet ist, kühlt immer zur Umgebung hin ab. Der Bimetallschalter
 * öffnet bei set + hyst/2 und schließt bei set − hyst/2.
 */
export function thermostatStep(state: { T: number; on: boolean }, dt: number, opts: { set: number; hyst: number; heat: number; k: number; env: number }): { T: number; on: boolean } {
  const dTdt = (state.on ? opts.heat : 0) - opts.k * (state.T - opts.env);
  const T = state.T + dTdt * dt;
  let on = state.on;
  if (on && T >= opts.set + opts.hyst / 2) on = false;
  else if (!on && T <= opts.set - opts.hyst / 2) on = true;
  return { T, on };
}

/* ------------------------------------------------------------------ */
/* Heißluftballon                                                      */
/* ------------------------------------------------------------------ */

/** Luftdichte (kg/m³) bei Normaldruck und Temperatur t (°C): ρ = 1,293 · 273,15 / T. */
export function airDensity(tC: number): number {
  return (1.293 * 273.15) / (tC + 273.15);
}

/** Tragkraft (kg) eines Ballons mit Volumen V (m³): (ρ_außen − ρ_innen) · V. */
export function balloonLift(V: number, tOut: number, tIn: number): number {
  return (airDensity(tOut) - airDensity(tIn)) * V;
}

/* ------------------------------------------------------------------ */
/* Eis                                                                 */
/* ------------------------------------------------------------------ */

/** Volumenfaktor beim Gefrieren: ρ_Wasser / ρ_Eis ≈ 1,09. */
export const ICE_EXPANSION = 1000 / ICE_DENSITY;
/** Dichte von Meerwasser (kg/m³). */
export const SEA_DENSITY = 1025;

/** Anteil eines schwimmenden Eisbergs unter Wasser: ρ_Eis / ρ_Wasser. */
export function submergedFraction(waterDensity = 1000): number {
  return ICE_DENSITY / waterDensity;
}

/* ------------------------------------------------------------------ */
/* Stab, Platte mit Loch, Teilchenbild                                 */
/* ------------------------------------------------------------------ */

/** Ausgangstemperatur aller Längen und Volumina (°C). */
export const T0 = 20;

/** Länge (in der Einheit von L0) nach der Erwärmung auf t: L = L₀ · (1 + α · ΔT). */
export function lengthAt(alpha: number, L0: number, tC: number, t0C = T0): number {
  return L0 * (1 + alpha * (tC - t0C));
}

/** Flüssigkeit im randvollen Gefäß: Es läuft (γ_fl − 3 α_Gefäß) · V · ΔT über (in mL, V in L). */
export function overflow(gammaLiquid: number, alphaVessel: number, litres: number, dT: number): number {
  return (gammaLiquid - 3 * alphaVessel) * litres * 1000 * dT;
}

/** Volumen von 1 kg Wasser in mL (= 1 000 000 / Dichte in kg/m³). */
export function waterVolumePerKg(tC: number): number {
  return 1e6 / waterDensity(tC);
}

export type CompareId = 'steel' | 'mercury' | 'water' | 'ethanol' | 'air';
export const COMPARE: readonly CompareId[] = ['steel', 'mercury', 'water', 'ethanol', 'air'];

/**
 * Volumenänderung (mL) von 1 L Stoff, der von 20 °C auf t gebracht wird.
 * Fest: γ ≈ 3 α; Flüssigkeiten: γ (Wasser über die Dichte); Luft: V ~ T in Kelvin bei gleichem Druck.
 */
export function volumeDelta(id: CompareId, tC: number): number {
  if (id === 'steel') return volumeChange(3 * ALPHA.steel, 1000, tC - T0);
  if (id === 'air') return gasVolume(1000, T0, tC) - 1000;
  return (liquidVolume(id, tC) - 1) * 1000;
}

/* ------------------------------------------------------------------ */
/* Bügelstufen                                                         */
/* ------------------------------------------------------------------ */

/** Höchste Sohlentemperatur je Bügelsymbol (1 bis 3 Punkte) nach der Textilpflegenorm ISO 3758. */
export const IRON_LEVELS = [110, 150, 200] as const;

/* ------------------------------------------------------------------ */
/* See                                                                 */
/* ------------------------------------------------------------------ */

/**
 * Schematisches Temperaturprofil eines Sees von oben (z = 0) bis zum Grund (z = 1) in °C.
 * Kein Messprofil: es zeigt nur, wo welches Wasser liegt.
 */
export function lakeProfile(air: number, z: number): number {
  if (air >= 4) return 4 + (air - 4) * Math.max(0, 1 - z / 0.35);
  if (air > 0) return 4 - (4 - air) * Math.max(0, 1 - z / 0.25);
  // unter Eis: 0 °C an der Eisunterseite, 4 °C im unteren Fünftel
  return Math.min(4, 4 * (z / 0.8) ** 0.5);
}

/* ------------------------------------------------------------------ */
/* Alltag und Bügeleisen: feste Werte der Beispiele                     */
/* ------------------------------------------------------------------ */

/** Brücke 100 m (Fuge 40 mm bei 20 °C), Schiene 30 m (Lücke 11 mm), Freileitung 200 m (Durchhang 5 m). */
export const BRIDGE = { L: 100, gap0: 0.04 };
export const RAIL = { L: 30, gap0: 0.011 };
export const LINE = { span: 200, f0: 5 };
/** Thermometer: Kugel 150 mm³, Kapillare mit 0,15 mm Radius. */
export const BULB = 150;
export const CAP_R = 0.15;
/** Bügeleisen (Modellwerte): Heizrate (K/s), Abkühlkonstante (1/s), Dauer (s), Zeitraffer. */
export const IRON = { heat: 9, k: 0.025, env: 20, dur: 120, speed: 4 };

/** Steighöhe (mm) der Flüssigkeit über der 20-°C-Marke im Modellthermometer. */
export function riseOf(id: LiquidId, tC: number): number {
  return ((liquidVolume(id, tC) - 1) * BULB) / (Math.PI * CAP_R * CAP_R);
}
