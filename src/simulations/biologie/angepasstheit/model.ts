/** Modell „Angepasstheit“: Überwintern, Winterschlaf, Körpergröße, Wärmedämmung, Wasser sparen. */

/* ---------- Winter ---------- */
/** Monate seit dem 1. September */
export const MONTHS = 8;
export const WINTER = ['igel', 'eichhoernchen', 'zauneidechse', 'reh', 'storch'] as const;
export type WinterAnimal = (typeof WINTER)[number];
export type Strategy = 'schlaf' | 'ruhe' | 'starre' | 'aktiv' | 'zug';
export const STRATEGY: Record<WinterAnimal, Strategy> = { igel: 'schlaf', eichhoernchen: 'ruhe', zauneidechse: 'starre', reh: 'aktiv', storch: 'zug' };
/** mittlere Außentemperatur in °C (Modell) */
export const outside = (m: number): number => 0.5 + 15 * ((m - 4.6) / 4.6) ** 2;
export const ASLEEP = [2, 6.6] as const;
const asleep = (m: number): boolean => m >= ASLEEP[0] && m <= ASLEEP[1];
/** Körpertemperatur in °C im Verlauf des Winters (Modell) */
export function bodyTemp(a: WinterAnimal, m: number): number {
  if (a === 'eichhoernchen') return 37.5;
  if (a === 'reh') return 38;
  if (a === 'storch') return 40;
  // frostfreies Versteck
  if (a === 'zauneidechse') return Math.max(4, outside(m));
  if (!asleep(m)) return 35;
  // kurzes Aufwachen etwa alle drei Wochen
  const u = ((m - ASLEEP[0]) / 0.72) % 1;
  return m > ASLEEP[0] + 0.3 && u < 0.09 ? 35 : Math.max(5, outside(m));
}
/** ist das Tier da und unterwegs? */
export const active = (a: WinterAnimal, m: number): boolean => (a === 'igel' ? !asleep(m) : a === 'zauneidechse' ? m < 1 || m > 6.8 : a === 'storch' ? m > 6.2 : true);

/* ---------- Winterschlaf des Igels ---------- */
export const HEDGEHOG = { wach: { puls: 180, atem: 45, temp: 35 }, schlaf: { puls: 9, atem: 4, temp: 5 } } as const;
export const LOSS = 0.3;
export const massAfter = (m: number): number => m * (1 - LOSS);

/* ---------- Körpergröße ---------- */
/** Würfel mit Kantenlänge a in cm: Oberfläche je Volumen in 1/cm */
export const ratio = (a: number): number => 6 / a;
const H = 10; // Wärmeübergang an ruhiger Luft in W/(m² K)
const CV = 4.19e6; // Wasser: Wärme je Volumen in J/(m³ K)
export const T_START = 40;
export const T_AIR = 0;
/** Temperatur eines Wasserwürfels (Kante a in cm) nach t Minuten */
export const cooled = (a: number, t: number): number => T_AIR + (T_START - T_AIR) * Math.exp((-H * (6 / (a / 100)) * t * 60) / CV);
/** Zeit bis zur halben Temperatur in Minuten */
export const halfTime = (a: number): number => (Math.log(2) * CV * (a / 100)) / (6 * H * 60);

/* ---------- Pinguine ---------- */
export interface Penguin {
  id: 'galapagos' | 'humboldt' | 'magellan' | 'koenig' | 'kaiser';
  /** mittlere südliche Breite in Grad */
  lat: number;
  /** Höhe in cm */
  h: number;
  /** Masse in kg */
  m: number;
}
export const PENGUINS: readonly Penguin[] = [
  { id: 'galapagos', lat: 0, h: 50, m: 2.2 },
  { id: 'humboldt', lat: 20, h: 65, m: 4.5 },
  { id: 'magellan', lat: 45, h: 70, m: 4.9 },
  { id: 'koenig', lat: 55, h: 95, m: 15 },
  { id: 'kaiser', lat: 71, h: 120, m: 40 },
];

/* ---------- Dämmung ---------- */
export const LAYERS = ['fell', 'fett', 'nass'] as const;
export type Layer = (typeof LAYERS)[number];
/** Wärmeleitfähigkeit in W/(m K), Richtwerte */
export const LAMBDA: Record<Layer, number> = { fell: 0.04, fett: 0.2, nass: 0.5 };
export const T_BODY = 37;
/** Wärmeverlust in W je m² Haut; d in cm */
export const heatLoss = (l: Layer, d: number, t: number): number => (LAMBDA[l] * Math.max(0, T_BODY - t)) / (d / 100);

/* ---------- Wüste ---------- */
export const CAMEL = { mass: 500, c: 3.5, evap: 2400, night: 34 };
/** Körpertemperatur des Dromedars über den Tag; rise: erlaubte Erwärmung in °C */
export function camelTemp(rise: number, hour: number): number {
  const u = (1 - Math.cos((2 * Math.PI * (hour - 5)) / 24)) / 2;
  return CAMEL.night + rise * u;
}
/** gespeicherte Wärme in kJ und dadurch gespartes Schweißwasser in Litern */
export const storedHeat = (rise: number, mass = CAMEL.mass): number => mass * CAMEL.c * rise;
export const savedWater = (rise: number, mass = CAMEL.mass): number => storedHeat(rise, mass) / CAMEL.evap;
