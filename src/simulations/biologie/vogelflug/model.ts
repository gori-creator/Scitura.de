/** Rechnungen „Vögel und Fliegen“: Auftrieb, Gleiten mit Aufwind, Knochen als Rohr, Flügelschläge. */

/* ---------- Federn ---------- */
/** Lücken zwischen den gezeichneten Federästen */
export const GAPS = 7;

/* ---------- Auftrieb ---------- */
export const AIR = 1.2;
export const G = 9.81;
/** Masse des Bussards in kg und Fläche beider Flügel in m² (Annahme) */
export const MASS = 0.9;
export const WEIGHT = MASS * G;
export const AREAS = { klein: 0.12, normal: 0.23, gross: 0.34 } as const;
export type Area = keyof typeof AREAS;
export const AREA_KEYS = Object.keys(AREAS) as Area[];
export const STALL = 15;
/** Auftriebsbeiwert: steigt bis 15°, danach reißt die Strömung ab */
export const liftCoefficient = (deg: number): number => (deg <= STALL ? 0.1 * deg : Math.max(0, 1.5 - 0.15 * (deg - STALL)));
export const lift = (v: number, deg: number, area: number): number => 0.5 * AIR * liftCoefficient(deg) * area * v * v;
/** Geschwindigkeit, bei der der Auftrieb das Gewicht trägt */
export const liftOff = (deg: number, area: number): number => Math.sqrt(WEIGHT / (0.5 * AIR * liftCoefficient(deg) * area));

/* ---------- Gleiten und Segeln ---------- */
export const GLIDERS = ['bussard', 'mauersegler', 'albatros'] as const;
export type Glider = (typeof GLIDERS)[number];
/** Meter vorwärts je Meter Höhe; Fluggeschwindigkeit in m/s (Richtwert) */
export const GLIDE: Record<Glider, { ratio: number; speed: number }> = { bussard: { ratio: 11, speed: 11 }, mauersegler: { ratio: 12.5, speed: 9.5 }, albatros: { ratio: 21, speed: 16 } };
/** Sinken in der Luft in m/s */
export const sink = (b: Glider): number => GLIDE[b].speed / GLIDE[b].ratio;
/** Weite ohne Aufwind */
export const reach = (b: Glider, h: number): number => h * GLIDE[b].ratio;
/** hier beginnt der Aufwind; darin kreist der Vogel */
export const THERMAL = 300;
/** Oberkante des Aufwinds */
export const CEILING = 250;
export interface Flight {
  x: number;
  y: number;
  /** kreist im Aufwind */
  circling: boolean;
  landed: boolean;
}
export function flight(b: Glider, h: number, up: number, t: number): Flight {
  const s = sink(b);
  const { speed } = GLIDE[b];
  const t1 = up > 0 ? THERMAL / speed : Infinity;
  const ground = h / s;
  if (t <= t1 || ground <= t1) {
    const q = Math.min(t, ground);
    return { x: speed * q, y: Math.max(0, h - s * q), circling: false, landed: t >= ground };
  }
  const y = h - s * t1 + (up - s) * (t - t1);
  return { x: THERMAL, y: Math.min(CEILING, Math.max(0, y)), circling: true, landed: y <= 0 };
}
export const T_MAX = 240;

/* ---------- Knochen ---------- */
/** Steifigkeit des Rohrs im Verhältnis zum vollen Stab gleicher Masse und Länge; q: innerer durch äußeren Radius */
export const stiffness = (q: number): number => (1 + q * q) / (1 - q * q);
/** äußerer Radius des Rohrs, voller Stab = 1 */
export const outerRadius = (q: number): number => 1 / Math.sqrt(1 - q * q);

/* ---------- Flugarten ---------- */
export const STYLES = ['gleiten', 'segeln', 'schlagen', 'schwirren'] as const;
export type Style = (typeof STYLES)[number];
/** Flügelschläge in einer Sekunde (Richtwerte) */
export const BEATS: Record<Style, number> = { gleiten: 0, segeln: 0, schlagen: 8, schwirren: 50 };
