/**
 * Rechenlogik zum Strahlungshaushalt der Erde und zum Treibhauseffekt.
 *
 * Konstanten und Quellen:
 * - σ (Stefan-Boltzmann): 5,670374419·10⁻⁸ W/(m²·K⁴), CODATA 2018
 * - Wien’sche Konstante b = 2897,772 µm·K, CODATA 2018
 * - Solarkonstante 1361 W/m² (Kopp und Lean 2011)
 * - h, c, k für das Planck-Gesetz: SI-Festlegungen 2019
 * - CO₂-Antrieb ΔF = 5,35·ln(C/C₀) W/m² (Myhre u. a. 1998); IPCC AR6 gibt für die
 *   Verdopplung mit neueren Rechnungen rund 3,9 W/m² an (hier 3,7)
 * - Klimaempfindlichkeit: IPCC AR6, wahrscheinlicher Bereich 2,5 bis 4 °C je
 *   Verdopplung, beste Schätzung 3 °C
 * - Planetendaten: NASA Planetary Fact Sheet (gerundet)
 *
 * Alle Modelle sind stark vereinfachte Lernmodelle mit globalen Mittelwerten.
 */

export const SIGMA = 5.670_374_419e-8;
export const WIEN = 2897.771_955;
export const PLANCK_H = 6.626_070_15e-34;
export const LIGHT_C = 299_792_458;
export const BOLTZMANN_K = 1.380_649e-23;
export const SOLAR = 1361;
export const SUN_TEMPERATURE = 5772;
export const ALBEDO_EARTH = 0.3;
export const EPS_TODAY = 0.78;
export const ZERO_C = 273.15;

export const celsius = (kelvin: number): number => kelvin - ZERO_C;

export const clamp = (x: number, lo: number, hi: number): number => (Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : lo);

/* ---------------- Strahlungsbilanz ohne Atmosphäre ---------------- */

/** Mittel über die ganze Kugel: Scheibe πR² fängt auf, Kugel 4πR² verteilt. */
export const meanIrradiance = (solar: number): number => solar / 4;

export const absorbedFlux = (solar: number, albedo: number): number => meanIrradiance(solar) * (1 - albedo);

/** Temperatur eines schwarzen Körpers, der den Fluss (W/m²) abstrahlt. */
export const temperatureOf = (flux: number): number => (Math.max(0, flux) / SIGMA) ** 0.25;

export const emissionOf = (kelvin: number): number => SIGMA * kelvin ** 4;

/** Gleichgewichtstemperatur ohne Atmosphäre (K). */
export const equilibriumTemperature = (solar: number, albedo: number): number => temperatureOf(absorbedFlux(solar, albedo));

/* ---------------- Ein-Schicht-Modell ---------------- */

export interface LayerBudget {
  /** Mittlere Einstrahlung S/4. */
  incoming: number;
  reflected: number;
  absorbed: number;
  surfaceK: number;
  /** Abstrahlung des Bodens σT⁴. */
  surfaceEmission: number;
  /** Teil der Bodenstrahlung, den die Schicht aufnimmt. */
  layerAbsorbs: number;
  /** Teil, der ungehindert ins All geht. */
  window: number;
  /** Abstrahlung der Schicht je Richtung (oben und unten gleich). */
  layerEach: number;
  /** Temperatur der Schicht in K; 0 ohne Schicht. */
  layerK: number;
}

/** Strahlungsgleichgewicht mit einer Schicht vom Absorptionsgrad ε (0 bis 1). */
export function layerBudget(albedo: number, eps: number, solar = SOLAR): LayerBudget {
  const e = clamp(eps, 0, 1);
  const incoming = meanIrradiance(solar);
  const absorbed = absorbedFlux(solar, albedo);
  const surfaceEmission = (absorbed * 2) / (2 - e);
  const surfaceK = temperatureOf(surfaceEmission);
  const layerEach = (e * surfaceEmission) / 2;
  return {
    incoming,
    reflected: incoming - absorbed,
    absorbed,
    surfaceK,
    surfaceEmission,
    layerAbsorbs: e * surfaceEmission,
    window: (1 - e) * surfaceEmission,
    layerEach,
    layerK: e > 0 ? temperatureOf(layerEach / e) : 0,
  };
}

export interface RoundedFlows {
  incoming: number;
  reflected: number;
  absorbed: number;
  emission: number;
  layer: number;
  window: number;
  each: number;
}

/**
 * Ganze Zahlen für die Anzeige, so gerundet, dass jede Summe im Bild aufgeht:
 * Sonne = reflektiert + aufgenommen, Boden: aufgenommen + Gegenstrahlung = Abstrahlung,
 * oben: aufgenommen = Fenster + Schicht nach oben, Schicht: aufgenommen = 2 · abgegeben.
 */
export function roundedFlows(b: LayerBudget): RoundedFlows {
  const incoming = Math.round(b.incoming);
  const absorbed = Math.round(b.absorbed);
  const each = Math.round(b.layerEach);
  return {
    incoming,
    reflected: incoming - absorbed,
    absorbed,
    emission: absorbed + each,
    layer: 2 * each,
    window: absorbed - each,
    each,
  };
}

/** Absorptionsgrad, bei dem sich die Bodentemperatur (K) einstellt; außerhalb 0…1 `null`. */
export function epsForTemperature(albedo: number, surfaceK: number, solar = SOLAR): number | null {
  if (!(surfaceK > 0)) return null;
  const eps = 2 - (2 * absorbedFlux(solar, albedo)) / emissionOf(surfaceK);
  return eps >= -1e-9 && eps <= 1 + 1e-9 ? clamp(eps, 0, 1) : null;
}

/**
 * Gegenbeispiel „Spiegel“: Die Schicht wirft den Anteil ε zurück, ohne selbst warm zu
 * werden. Bilanz: (1 − ε)·σT⁴ = aufgenommene Sonnenstrahlung. Für ε = 1 gibt es kein Gleichgewicht.
 */
export function mirrorTemperature(albedo: number, eps: number, solar = SOLAR): number | null {
  if (eps >= 0.999) return null;
  return temperatureOf(absorbedFlux(solar, albedo) / (1 - clamp(eps, 0, 1)));
}

/* ---------------- Planck und Wien ---------------- */

/** Spektrale Strahldichte B_λ; λ in µm. */
export function planck(lambdaMicro: number, kelvin: number): number {
  const l = lambdaMicro * 1e-6;
  const x = (PLANCK_H * LIGHT_C) / (l * BOLTZMANN_K * kelvin);
  return (2 * PLANCK_H * LIGHT_C * LIGHT_C) / (l ** 5 * Math.expm1(x));
}

export const wienPeak = (kelvin: number): number => WIEN / kelvin;

/** B_λ bezogen auf das eigene Maximum (0 bis 1). */
export const planckNormalized = (lambdaMicro: number, kelvin: number): number => planck(lambdaMicro, kelvin) / planck(wienPeak(kelvin), kelvin);

/* ---------------- Gase: vereinfachtes Absorptionsschema ---------------- */

export const GASES = ['h2o', 'co2', 'ch4', 'o3', 'n2'] as const;
export type Gas = (typeof GASES)[number];

export const LAMBDA_MIN = 0.2;
export const LAMBDA_MAX = 50;

/** Absorptionsbereiche in µm, stark vereinfacht; `strong` = fast vollständig. */
export interface Band {
  from: number;
  to: number;
  strong: boolean;
}

export const BANDS: Record<Gas, readonly Band[]> = {
  h2o: [
    { from: 0.93, to: 0.97, strong: false },
    { from: 1.1, to: 1.17, strong: false },
    { from: 1.35, to: 1.45, strong: true },
    { from: 1.8, to: 1.95, strong: true },
    { from: 2.5, to: 3.0, strong: true },
    { from: 5.0, to: 8.0, strong: true },
    { from: 8, to: 13, strong: false },
    { from: 17, to: 50, strong: true },
  ],
  co2: [
    { from: 2.65, to: 2.8, strong: false },
    { from: 4.2, to: 4.4, strong: true },
    { from: 13, to: 17, strong: true },
  ],
  ch4: [
    { from: 3.2, to: 3.45, strong: false },
    { from: 7.2, to: 8.2, strong: true },
  ],
  o3: [
    { from: LAMBDA_MIN, to: 0.31, strong: true },
    { from: 9.3, to: 9.9, strong: true },
  ],
  n2: [{ from: LAMBDA_MIN, to: 0.24, strong: false }],
};

/** Atmosphärisches Fenster: Hier geht Wärmestrahlung zum großen Teil direkt ins All. */
export const WINDOW: Band = { from: 8, to: 13, strong: false };

export function bandAt(gas: Gas, lambda: number): Band | null {
  const hits = BANDS[gas].filter((b) => lambda >= b.from && lambda <= b.to);
  return hits.find((b) => b.strong) ?? hits[0] ?? null;
}

/** 2 = stark, 1 = schwach, 0 = praktisch nicht. */
export function absorption(gas: Gas, lambda: number): 0 | 1 | 2 {
  const b = bandAt(gas, lambda);
  return b ? (b.strong ? 2 : 1) : 0;
}

export type Range = 'uv' | 'visible' | 'nir' | 'thermal';
export const rangeOf = (lambda: number): Range => (lambda < 0.38 ? 'uv' : lambda <= 0.78 ? 'visible' : lambda < 4 ? 'nir' : 'thermal');

/** Logarithmische Achse: 0 bis 1 für LAMBDA_MIN bis LAMBDA_MAX und zurück. */
export const lambdaToUnit = (lambda: number): number => Math.log(lambda / LAMBDA_MIN) / Math.log(LAMBDA_MAX / LAMBDA_MIN);
export const unitToLambda = (u: number): number => LAMBDA_MIN * (LAMBDA_MAX / LAMBDA_MIN) ** clamp(u, 0, 1);

/** Masse eines Gases in der Luftsäule über 1 m² (kg) aus dem Anteil in ppm. */
export function gasColumn(ppm: number, molarMass: number): number {
  const air = 101_325 / 9.81;
  return air * ppm * 1e-6 * (molarMass / 28.97);
}

/* ---------------- Zusätzlicher Treibhauseffekt durch CO₂ ---------------- */

export const CO2_PRE = 280;
export const CO2_MAX = 1120;
export const CO2_TODAY = 420;
export const FORCING_FACTOR = 5.35;
export const SENSITIVITIES = [2.5, 3, 4] as const;
export const sensitivityOf = (s: unknown): number => SENSITIVITIES.find((x) => String(x) === String(s)) ?? 3;

/** Strahlungsantrieb in W/m² gegenüber dem vorindustriellen Wert. */
export const forcing = (ppm: number, base = CO2_PRE): number => FORCING_FACTOR * Math.log(ppm / base);
export const FORCING_DOUBLING = FORCING_FACTOR * Math.LN2;

/** Gleichgewichtserwärmung in °C (nur CO₂, nach sehr langer Zeit). */
export const warming = (ppm: number, sensitivity: number, base = CO2_PRE): number => sensitivity * Math.log2(ppm / base);

export const doublings = (ppm: number, base = CO2_PRE): number => Math.log2(ppm / base);

/** Natürlicher Treibhauseffekt im Modell: gemessene Mitteltemperatur minus Gleichgewicht ohne Luft. */
export const SURFACE_MEASURED_K = 288;
export const naturalEffect = (): number => SURFACE_MEASURED_K - equilibriumTemperature(SOLAR, ALBEDO_EARTH);

/** Von `parts` Teilchen ist im Mittel so viele CO₂ (nicht gerundet). */
export const co2PerParts = (ppm: number, parts: number): number => (ppm * parts) / 1_000_000;

/* ---------------- Rückkopplungen ---------------- */

/** Erwärmung bei CO₂-Verdopplung ohne weitere Rückkopplungen (nur Planck-Abstrahlung), Richtwert. */
export const PLANCK_PARAMETER = 3.22;
export const BASE_WARMING = FORCING_DOUBLING / PLANCK_PARAMETER;

export interface Factors {
  /** Wasserdampf samt Temperaturprofil. */
  water: number;
  /** Eis und Schnee. */
  ice: number;
  /** Wolken (besonders unsicher). */
  clouds: number;
}

/** Richtwerte nach IPCC AR6, auf den Faktor f je Runde umgerechnet (Entwurf, gerundet). */
export const DEFAULT_FACTORS: Factors = { water: 0.4, ice: 0.11, clouds: 0.13 };
export const F_LIMIT = 0.95;

export const totalFactor = (f: Factors): number => clamp(f.water + f.ice + f.clouds, -F_LIMIT, F_LIMIT);

export interface FeedbackStep {
  n: number;
  /** Zuwachs in dieser Runde. */
  add: number;
  total: number;
}

/** ΔT_0 = Anfangswert, danach je Runde `f` mal den letzten Zuwachs. */
export function feedbackSteps(start: number, f: number, n: number): FeedbackStep[] {
  const out: FeedbackStep[] = [{ n: 0, add: start, total: start }];
  let add = start;
  let total = start;
  for (let i = 1; i <= n; i++) {
    add *= f;
    total += add;
    out.push({ n: i, add, total });
  }
  return out;
}

/** Grenzwert der Reihe; für f ≥ 1 gibt es keinen. */
export const feedbackLimit = (start: number, f: number): number | null => (f < 1 ? start / (1 - f) : null);

/* ---------------- Planeten ---------------- */

export const PLANETS = ['venus', 'earth', 'mars', 'moon'] as const;
export type Planet = (typeof PLANETS)[number];

export interface PlanetData {
  /** Sonneneinstrahlung in W/m². */
  solar: number;
  /** Bond-Albedo. */
  albedo: number;
  /** Gemessene mittlere Bodentemperatur in K (Mond: Mittel am Äquator). */
  measuredK: number;
  /** Bodendruck in bar. */
  pressure: number;
  /** CO₂-Anteil in Prozent. */
  co2: number;
  /** Abstand zur Sonne in AE. */
  distance: number;
}

export const PLANET_DATA: Record<Planet, PlanetData> = {
  venus: { solar: 2601, albedo: 0.77, measuredK: 737, pressure: 92, co2: 96.5, distance: 0.72 },
  earth: { solar: SOLAR, albedo: ALBEDO_EARTH, measuredK: SURFACE_MEASURED_K, pressure: 1.013, co2: 0.042, distance: 1 },
  mars: { solar: 586, albedo: 0.25, measuredK: 210, pressure: 0.006, co2: 95, distance: 1.52 },
  moon: { solar: SOLAR, albedo: 0.11, measuredK: 215, pressure: 0, co2: 0, distance: 1 },
};

export const planetEquilibrium = (p: Planet): number => equilibriumTemperature(PLANET_DATA[p].solar, PLANET_DATA[p].albedo);
export const planetDifference = (p: Planet): number => PLANET_DATA[p].measuredK - planetEquilibrium(p);

/** Sonneneinstrahlung im Abstand d (AE). */
export const solarAt = (distance: number): number => SOLAR / distance ** 2;

/* ---------------- Oberflächen ---------------- */

export const SURFACES = [
  { id: 'ozean', albedo: 0.06 },
  { id: 'wald', albedo: 0.15 },
  { id: 'wueste', albedo: 0.35 },
  { id: 'eis', albedo: 0.6 },
  { id: 'neuschnee', albedo: 0.85 },
] as const;
