/**
 * Druck: Auflagedruck p = F / A, hydraulische Presse, Schweredruck in
 * Flüssigkeiten und Luftdruck (barometrische Höhenformel, Land-See-Wind).
 */

export const G = 9.81;
/** Luftdruck auf Meereshöhe in hPa */
export const P0 = 1013.25;

/** Druck in Pa aus Kraft (N) und Fläche (m²). */
export function pressure(F: number, A: number): number {
  return F / A;
}

/** Hydraulische Presse: gleicher Druck überall, F₂ = F₁ · A₂ / A₁; der große Kolben bewegt sich um s₂ = s₁ · A₁ / A₂. */
export function hydraulic(F1: number, A1: number, A2: number, s1: number): { p: number; F2: number; s2: number } {
  const p = F1 / A1;
  return { p, F2: p * A2, s2: (s1 * A1) / A2 };
}

/** Schweredruck p = ρ · g · h in Pa (h in m). */
export function hydrostatic(rho: number, h: number, g = G): number {
  return rho * g * h;
}

/** Barometrische Höhenformel (isotherm, Skalenhöhe ≈ 8,4 km): Druck in hPa in der Höhe h (m). */
export function airPressure(h: number, p0 = P0, scale = 8400): number {
  return p0 * Math.exp(-h / scale);
}

/**
 * Land-See-Wind (stark vereinfacht): Die wärmere Fläche erwärmt die Luft
 * darüber, dort entsteht am Boden tiefer Druck. Liefert, wo der Bodenwind
 * hinweht: 'land' (Seewind, tagsüber) oder 'sea' (Landwind, nachts).
 */
export function breeze(tLand: number, tSea: number): 'land' | 'sea' | 'none' {
  if (Math.abs(tLand - tSea) < 0.5) return 'none';
  return tLand > tSea ? 'land' : 'sea';
}

/* ------------------------------------------------------------------ */
/* Verbundene Gefäße, Wasserturm                                       */
/* ------------------------------------------------------------------ */

/**
 * Hydrostatisches Paradoxon: Der Druck am Boden hängt nur von der Füllhöhe ab,
 * nicht von der Form des Gefäßes. Liefert Bodendruck (Pa, ohne Luftdruck) und
 * die Kraft auf eine Bodenfläche A (m²).
 */
export function bottomPressure(rho: number, h: number, A: number, g = G): { p: number; F: number } {
  const p = rho * g * h;
  return { p, F: p * A };
}

/**
 * Wasserturm: Wasserspiegel in der Höhe H (m). Ein Hahn in der Höhe z hat den
 * Überdruck ρ · g · (H − z); liegt er höher als der Wasserspiegel, kommt kein Wasser.
 */
export function tapPressure(H: number, z: number, rho = 1000, g = G): number {
  return Math.max(0, rho * g * (H - z));
}

/**
 * Ausflussgeschwindigkeit aus einem Hahn (Torricelli, ohne Reibung):
 * v = √(2 · g · Δh). Für die Animation der Wasserstrahlen.
 */
export function outflowSpeed(dh: number, g = G): number {
  return dh > 0 ? Math.sqrt(2 * g * dh) : 0;
}

/* ------------------------------------------------------------------ */
/* Druck messen                                                        */
/* ------------------------------------------------------------------ */

/** Höhe einer Flüssigkeitssäule (m), die dem Luftdruck p (hPa) das Gleichgewicht hält. */
export function barometerHeight(pHpa: number, rho: number, g = G): number {
  return (pHpa * 100) / (rho * g);
}

/**
 * Magdeburger Halbkugeln (Radius r in m): Kraft, die man zum Trennen braucht,
 * wenn innen der Druck pIn und außen pOut (beide hPa) herrscht.
 * Maßgeblich ist die Querschnittsfläche π · r².
 */
export function hemisphereForce(r: number, pIn: number, pOut = P0): number {
  return Math.max(0, (pOut - pIn) * 100 * Math.PI * r * r);
}

/* ------------------------------------------------------------------ */
/* Hydraulische Presse: Pumpen                                         */
/* ------------------------------------------------------------------ */

/**
 * Nach n Hüben (je Hub s₁ in m am kleinen Kolben) ist der große Kolben um
 * n · s₁ · A₁ / A₂ gestiegen. Die Arbeit am kleinen Kolben ist gleich der
 * Arbeit am großen (ohne Reibung): F₁ · n · s₁ = F₂ · s₂.
 */
export function pumpLift(n: number, s1: number, A1: number, A2: number): number {
  return (n * s1 * A1) / A2;
}

/* ------------------------------------------------------------------ */
/* Strohhalm und Blutdruck                                             */
/* ------------------------------------------------------------------ */

/**
 * Strohhalm: Wie hoch drückt der äußere Luftdruck eine Flüssigkeit, wenn im
 * Mund ein Unterdruck von dpHpa (hPa) herrscht? h = Δp / (ρ · g) in m.
 */
export function strawHeight(dpHpa: number, rho: number, g = G): number {
  return (dpHpa * 100) / (rho * g);
}

/** 1 mmHg in Pa */
export const MMHG = 133.322;
/** Dichte von Blut in kg/m³ */
export const BLOOD_RHO = 1060;

/**
 * Blutdruck an einer Stelle, die dh (m) unter dem Herzen liegt (negativ: über dem
 * Herzen), in mmHg: p = p_Herz + ρ · g · dh.
 */
export function bloodPressureAt(pHeartMmHg: number, dh: number, g = G): number {
  return pHeartMmHg + (BLOOD_RHO * g * dh) / MMHG;
}

/* ------------------------------------------------------------------ */
/* Werte für Ansichten, Tabellen und Aufgaben                          */
/* ------------------------------------------------------------------ */

/** Luftdruck auf Meereshöhe in bar. */
export const P0_BAR = P0 / 1000;

/** Dichte von Süß- und Meerwasser (kg/m³), Lehrbuchwerte. */
export const RHO_FRESH = 1000;
export const RHO_SEA = 1025;
/** Dichte von Quecksilber bei etwa 20 °C (kg/m³), Tabellenwert. */
export const RHO_HG = 13546;

/**
 * Elefant als Vergleich (Richtwerte): etwa 5 t Masse, vier Füße mit je rund
 * 0,12 m² Standfläche. Nur zum Vergleichen der Größenordnung.
 */
export const ELEPHANT = { mass: 5000, area: 4800 } as const;
export const elephantForce = (g = G): number => ELEPHANT.mass * g;

/** Auflageflächen in cm² (beide Füße zusammen), Richtwerte. */
export const AREAS = { absatz: 4, schuh: 300, schneeschuh: 2000, ski: 3200 } as const;
export type Footwear = keyof typeof AREAS;

/** Druck in Pa aus Kraft (N) und Fläche (cm²). */
export const pressureCm2 = (F: number, cm2: number): number => pressure(F, cm2 / 1e4);

/**
 * Schweredruck in bar (ohne Luftdruck) und Gesamtdruck in bar (mit Luftdruck),
 * beide auf zwei Nachkommastellen gerundet, so dass die angezeigte Summe aufgeht.
 */
export function waterPressureBar(h: number, rho: number, g = G): { water: number; air: number; total: number } {
  const water = Math.round((hydrostatic(rho, h, g) / 1e5) * 100) / 100;
  const air = 1.013;
  return { water, air, total: Math.round((air + water) * 1000) / 1000 };
}

/** Kreisfläche in m² aus dem Durchmesser in cm. */
export const circleArea = (dCm: number): number => (Math.PI * (dCm / 100) ** 2) / 4;

/**
 * Hydraulik ohne Reibung: n Hübe zu je s1 (m) am kleinen Kolben. Liefert Kräfte,
 * Wege und die (gleiche) Arbeit auf beiden Seiten in J.
 */
export function pumpWork(F1: number, d1: number, d2: number, s1: number, n: number): { F2: number; way1: number; way2: number; W1: number; W2: number } {
  const A1 = circleArea(d1);
  const A2 = circleArea(d2);
  const F2 = (F1 / A1) * A2;
  const way1 = n * s1;
  const way2 = pumpLift(n, s1, A1, A2);
  return { F2, way1, way2, W1: F1 * way1, W2: F2 * way2 };
}

/** Wassermenge (l) und Bodenfläche (m²) der drei Gefäße bei der Füllhöhe h (cm): Röhre, Eimer, Schüssel. */
export function vessels(hCm: number): { litres: number; bottom: number }[] {
  const h = hCm / 10; // dm
  const disc = (r: number) => Math.PI * r * r; // dm²
  const r2 = 1 + h; // Schüssel: Wand mit 45°, unten Radius 1 dm
  return [
    { litres: disc(0.25) * h, bottom: disc(0.25) / 100 },
    { litres: disc(1) * h, bottom: disc(1) / 100 },
    { litres: (Math.PI * h * (1 + r2 + r2 * r2)) / 3, bottom: disc(1) / 100 },
  ];
}

/** Molare Verdampfungsenthalpie von Wasser (J/mol, Tabellenwert bei 100 °C) und Gaskonstante. */
export const WATER_EVAP = 40700;
export const R_GAS = 8.314;

/**
 * Siedetemperatur von Wasser (°C) beim Luftdruck pHpa (Näherung nach
 * Clausius-Clapeyron mit konstanter Verdampfungsenthalpie).
 */
export function boilingPoint(pHpa: number): number {
  return 1 / (1 / 373.15 - (R_GAS / WATER_EVAP) * Math.log(pHpa / P0)) - 273.15;
}

/** Höhen der Vergleichsorte in m. */
export const PLACES = [
  { id: 'sea', h: 0 },
  { id: 'zug', h: 2962 },
  { id: 'blanc', h: 4806 },
  { id: 'everest', h: 8849 },
] as const;

/** Beispieltemperaturen (°C) an der Küste, nur zur Veranschaulichung. */
export const COAST = { day: { land: 28, sea: 20 }, night: { land: 12, sea: 18 } } as const;

/** Dichte der Flüssigkeiten in der Strohhalm-Ansicht (kg/m³). */
export const LIQUIDS = { wasser: 1000, saft: 1050, quecksilber: RHO_HG } as const;
export type Liquid = keyof typeof LIQUIDS;

/** Blutdruck an Kopf (45 cm über), Herz und Füßen (128 cm unter dem Herzen) in mmHg. */
export const BODY_POINTS = { head: 0.45, heart: 0, feet: -1.28 } as const;
