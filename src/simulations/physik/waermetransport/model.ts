/**
 * Wärmetransport: Wärmeleitung in einem Stab, Wärmeströmung (Konvektion),
 * Wärmestrahlung (Stefan-Boltzmann) und Wärmedämmung einer Hauswand (U-Wert).
 */

export type MaterialId = 'copper' | 'aluminium' | 'iron' | 'glass' | 'brick' | 'wood' | 'polystyrene' | 'air';

/** Wärmeleitfähigkeit λ in W/(m·K), Dichte ρ in kg/m³, spezifische Wärmekapazität c in J/(kg·K) (gerundete Tabellenwerte; ρ und c nach der IQB-Formelsammlung, soweit dort aufgeführt; Eisen mit den Werten für Stahl). */
export const MATERIALS: Record<MaterialId, { lambda: number; rho: number; c: number }> = {
  copper: { lambda: 390, rho: 8960, c: 380 },
  aluminium: { lambda: 220, rho: 2700, c: 900 },
  iron: { lambda: 60, rho: 7860, c: 470 },
  glass: { lambda: 1, rho: 2500, c: 800 },
  brick: { lambda: 0.8, rho: 1800, c: 860 },
  wood: { lambda: 0.13, rho: 600, c: 1600 },
  polystyrene: { lambda: 0.035, rho: 20, c: 1400 },
  air: { lambda: 0.025, rho: 1.2, c: 1010 },
};

/** Temperaturleitfähigkeit a = λ / (ρ c) in m²/s. */
export function diffusivity(m: MaterialId): number {
  const x = MATERIALS[m];
  return x.lambda / (x.rho * x.c);
}

/** Wärmestrom durch eine Schicht im Gleichgewicht: P = λ · A · ΔT / d (W). */
export function conductionPower(lambda: number, area: number, dT: number, d: number): number {
  return (lambda * area * dT) / d;
}

/**
 * Ein Zeitschritt der Wärmeleitungsgleichung ∂T/∂t = a ∂²T/∂x² (explizit, Enden fest).
 * `T` wird überschrieben. Für Stabilität wird intern in Teilschritte zerlegt.
 */
export function conductionStep(T: number[], a: number, dx: number, dt: number): void {
  const n = T.length;
  const maxDt = (0.45 * dx * dx) / a;
  const steps = Math.max(1, Math.ceil(dt / maxDt));
  const h = dt / steps;
  const k = (a * h) / (dx * dx);
  const next = T.slice();
  for (let s = 0; s < steps; s++) {
    for (let i = 1; i < n - 1; i++) next[i] = T[i]! + k * (T[i - 1]! - 2 * T[i]! + T[i + 1]!);
    for (let i = 1; i < n - 1; i++) T[i] = next[i]!;
  }
}

export const SIGMA = 5.670_374e-8;

/** Abgestrahlte Leistung P = ε σ A T⁴ (T in K). */
export function radiatedPower(emissivity: number, area: number, tempK: number): number {
  return emissivity * SIGMA * area * tempK ** 4;
}

/** Netto-Strahlungsleistung zwischen Körper (T) und Umgebung (Tu): ε σ A (T⁴ − Tu⁴). */
export function netRadiation(emissivity: number, area: number, tempK: number, envK: number): number {
  return emissivity * SIGMA * area * (tempK ** 4 - envK ** 4);
}

/** Wärmeübergangswiderstände innen/außen in m²K/W (Bauphysik, Richtwerte). */
export const R_SI = 0.13;
export const R_SE = 0.04;

export interface Layer {
  lambda: number;
  /** Dicke in m */
  d: number;
}

/** U-Wert einer Wand aus Schichten: U = 1 / (R_si + Σ d/λ + R_se) in W/(m²·K). */
export function uValue(layers: readonly Layer[]): number {
  const r = R_SI + R_SE + layers.reduce((s, l) => s + (l.d > 0 ? l.d / l.lambda : 0), 0);
  return 1 / r;
}

/** Temperaturen an den Schichtgrenzen von innen nach außen (Gleichgewicht). */
export function wallTemperatures(layers: readonly Layer[], tIn: number, tOut: number): number[] {
  const u = uValue(layers);
  const q = u * (tIn - tOut);
  const out = [tIn - q * R_SI];
  for (const l of layers) out.push(out[out.length - 1]! - (l.d > 0 ? (q * l.d) / l.lambda : 0));
  return out;
}

/* ------------------------------------------------------------------ */
/* Abkühlen: Becher, Deckel, Thermoskanne                              */
/* ------------------------------------------------------------------ */

export type ContainerId = 'becher' | 'deckel' | 'doppel' | 'thermos';

/**
 * Abkühlkonstanten k in 1/min (Newton’sches Abkühlungsgesetz) und die
 * ungefähren Anteile der drei Transportarten am Wärmeverlust (Richtwerte
 * für einen Becher Tee mit etwa 0,3 l, Raum 20 °C). „Strömung“ schließt die
 * Verdunstung an der offenen Oberfläche mit ein.
 */
export const CONTAINERS: Record<ContainerId, { k: number; share: { leitung: number; stroemung: number; strahlung: number } }> = {
  becher: { k: 0.024, share: { leitung: 0.25, stroemung: 0.55, strahlung: 0.2 } },
  deckel: { k: 0.014, share: { leitung: 0.4, stroemung: 0.3, strahlung: 0.3 } },
  doppel: { k: 0.008, share: { leitung: 0.3, stroemung: 0.35, strahlung: 0.35 } },
  thermos: { k: 0.0006, share: { leitung: 0.55, stroemung: 0.1, strahlung: 0.35 } },
};

/** Temperatur nach t Minuten: T(t) = T_U + (T₀ − T_U) · e^(−k · t). */
export function cooling(T0: number, Tenv: number, k: number, tMin: number): number {
  return Tenv + (T0 - Tenv) * Math.exp(-k * tMin);
}

/** Zeit in Minuten, bis die Temperatur von T₀ auf T gesunken ist (T zwischen T_U und T₀). */
export function coolingTime(T0: number, Tenv: number, k: number, T: number): number {
  if (T >= T0) return 0;
  if (T <= Tenv) return Infinity;
  return Math.log((T0 - Tenv) / (T - Tenv)) / k;
}

/* ------------------------------------------------------------------ */
/* Fenster                                                             */
/* ------------------------------------------------------------------ */

export type WindowId = 'einfach' | 'doppel' | 'waerme' | 'dreifach';

/** U-Werte von Fenstern in W/(m²·K) (Richtwerte). */
export const WINDOWS: Record<WindowId, number> = { einfach: 5.8, doppel: 2.8, waerme: 1.3, dreifach: 0.7 };

/** Wärmeverlust P = U · A · ΔT in W. */
export function heatLoss(U: number, A: number, dT: number): number {
  return U * A * dT;
}

/** Energie in kWh für eine Leistung P (W) über eine Zahl von Stunden. */
export function energyKWh(P: number, hours: number): number {
  return (P * hours) / 1000;
}

/* ------------------------------------------------------------------ */
/* Mensch: Kleidung und Wind                                           */
/* ------------------------------------------------------------------ */

/** Hautfläche eines Erwachsenen (m²) und mittlere Hauttemperatur (°C) */
export const BODY_AREA = 1.8;
export const SKIN_T = 33;
/** Wärmedämmung von 1 clo (m²·K/W) */
export const CLO = 0.155;

/** Wärmeübergang an der Luft (W/(m²·K)): Strahlung etwa 4,7, Strömung je nach Wind. */
export function airTransfer(windMs: number): number {
  return 4.7 + Math.max(3, 8.3 * Math.sqrt(Math.max(0, windMs)));
}

/** Wärmeabgabe des Körpers in W (ohne Schwitzen): P = A · ΔT / (R_Kleidung + R_Luft). */
export function bodyLoss(clo: number, airT: number, windMs: number): number {
  return (BODY_AREA * (SKIN_T - airT)) / (clo * CLO + 1 / airTransfer(windMs));
}

/** Wärme, die der Körper selbst erzeugt (W) */
export const BODY_MAKES: Record<'ruhe' | 'gehen', number> = { ruhe: 100, gehen: 250 };

/* ---------- Sonnenkollektor ---------- */

/** Wirkungsgrad eines Flachkollektors: η = α · τ − U · (T_K − T_L) / G, nicht unter 0. */
export function collectorEfficiency(G: number, tColl: number, tAir: number, glass: boolean, black: boolean): number {
  const alpha = black ? 0.95 : 0.3;
  const tau = glass ? 0.9 : 1;
  const U = glass ? 4 : 12;
  // Vereinfachung: Ist das Wasser kälter als die Luft, wird der Wärmegewinn aus der Luft nicht mitgezählt.
  return Math.max(0, alpha * tau - (U * Math.max(0, tColl - tAir)) / G);
}

/** Kollektorfläche in m² */
export const COLLECTOR_AREA = 2;

/** Bilanz des Kollektors in W (2 m²): Einstrahlung = optische Verluste + Wärmeverluste + Nutzen. */
export function collectorBalance(G: number, tColl: number, tAir: number, glass: boolean, black: boolean): { sun: number; optical: number; thermal: number; useful: number } {
  const sun = G * COLLECTOR_AREA;
  const optical = sun * (1 - (black ? 0.95 : 0.3) * (glass ? 0.9 : 1));
  const useful = collectorEfficiency(G, tColl, tAir, glass, black) * sun;
  // Wenn der Wirkungsgrad auf 0 begrenzt ist, geht alles Aufgenommene als Wärme verloren.
  return { sun, optical, thermal: sun - optical - useful, useful };
}

/* ------------------------------------------------------------------ */
/* Anfassen: Kontakttemperatur                                         */
/* ------------------------------------------------------------------ */

/** Wärmeeindringkoeffizient b = √(λ ρ c) in W·s^0,5/(m²·K). */
export function effusivity(m: MaterialId): number {
  const x = MATERIALS[m];
  return Math.sqrt(x.lambda * x.rho * x.c);
}

/** Haut: Richtwert des Wärmeeindringkoeffizienten (W·s^0,5/(m²·K)) und Temperatur an den Fingern in °C. */
export const SKIN_B = 1200;

/**
 * Temperatur an der Berührstelle im ersten Augenblick (zwei sehr dicke Körper):
 * T = (b₁ T₁ + b₂ T₂) / (b₁ + b₂). Grobes Modell ohne Durchblutung.
 */
export function contactTemperature(b1: number, t1: number, b2: number, t2: number): number {
  return (b1 * t1 + b2 * t2) / (b1 + b2);
}

/* ------------------------------------------------------------------ */
/* Dichte von Wasser und Luft (Antrieb der Strömung)                   */
/* ------------------------------------------------------------------ */

/**
 * Dichte von Wasser bei Normaldruck in kg/m³ (IAPWS-IF97, mit dem Python-Paket
 * `iapws` nachgerechnet und auf 0,1 gerundet).
 */
export const WATER_DENSITY: readonly (readonly [number, number])[] = [
  [4, 1000.0],
  [20, 998.2],
  [40, 992.2],
  [60, 983.2],
  [80, 971.8],
  [99, 959.1],
];

/** Dichte von Wasser zwischen 4 °C und 99 °C, linear zwischen den Tabellenwerten. */
export function waterDensity(t: number): number {
  const table = WATER_DENSITY;
  const x = Math.max(table[0]![0], Math.min(table[table.length - 1]![0], t));
  let i = 1;
  while (i < table.length - 1 && table[i]![0] < x) i++;
  const [t0, r0] = table[i - 1]!;
  const [t1, r1] = table[i]!;
  return r0 + ((x - t0) / (t1 - t0)) * (r1 - r0);
}

/** Dichte trockener Luft bei 1013 hPa als ideales Gas: ρ = p M / (R T). */
export function airDensity(t: number): number {
  return (101_325 * 0.028_97) / (8.314_46 * (t + 273.15));
}

/* ------------------------------------------------------------------ */
/* Eiswürfel im Wolltuch                                               */
/* ------------------------------------------------------------------ */

/** Masse (kg), Oberfläche (m²) eines Eiswürfels mit 2,8 cm Kante und Schmelzwärme (J/kg). */
export const ICE_MASS = 0.02;
export const ICE_AREA = 6 * 0.028 * 0.028;
export const ICE_HEAT = 334_000;
/** Wärmeübergang an ruhender Luft (W/(m²·K)) und Leitfähigkeit von Wolle (W/(m·K)), Richtwerte. */
export const ICE_ALPHA = 10;
export const WOOL_LAMBDA = 0.04;

/** Wärmestrom in den Eiswürfel in W; `wool` = Dicke des Wolltuchs in m (Fläche bleibt vereinfacht gleich). */
export function icePower(roomT: number, wool: number): number {
  return (ICE_AREA * Math.max(0, roomT)) / (1 / ICE_ALPHA + wool / WOOL_LAMBDA);
}

/** Schmelzzeit in Stunden; bei 0 °C oder kälter nie. */
export function iceMeltHours(roomT: number, wool: number): number {
  const P = icePower(roomT, wool);
  return P > 0 ? (ICE_MASS * ICE_HEAT) / P / 3600 : Infinity;
}

/** Noch nicht geschmolzener Anteil (0 bis 1) nach t Stunden. */
export function iceLeft(roomT: number, wool: number, hours: number): number {
  return Math.max(0, 1 - hours / iceMeltHours(roomT, wool));
}

export { checkTask, makeTask, parseAnswer, type HeatTask, type TaskKind } from './tasks';
