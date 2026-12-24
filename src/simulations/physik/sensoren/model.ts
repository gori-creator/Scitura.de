/**
 * Rechenlogik zu den Sensoren: Kennlinien, Spannungsteiler, Schaltschwelle mit Hysterese,
 * Ultraschall, Dehnungsmessstreifen, Impulsgeber und Kalibrieren.
 * Alle Widerstände in Ω, Spannungen in V, Temperaturen in °C.
 */

/** Nullpunkt der Celsius-Skala in Kelvin (SI-Definition). */
export const KELVIN = 273.15;

/* ---------------- Heißleiter (NTC) ---------------- */

/** Beispielwerte eines handelsüblichen NTC: Nennwiderstand bei 25 °C und B-Wert. */
export const NTC_R25 = 10_000;
export const NTC_B = 3950;
const T25 = 25 + KELVIN;

/** Beta-Formel R = R₂₅·e^(B·(1/T − 1/T₂₅)) mit T in Kelvin (Näherung für einen begrenzten Bereich). */
export const ntcResistance = (tempC: number): number => NTC_R25 * Math.exp(NTC_B * (1 / (tempC + KELVIN) - 1 / T25));

/** Umkehrung der Beta-Formel. */
export const ntcTemperature = (r: number): number => 1 / (1 / T25 + Math.log(r / NTC_R25) / NTC_B) - KELVIN;

/** Steigung dR/dT in Ω/K: −B·R/T². */
export const ntcSlope = (tempC: number): number => (-NTC_B * ntcResistance(tempC)) / (tempC + KELVIN) ** 2;

/* ---------------- Platin-Widerstandsthermometer ---------------- */

/** Koeffizienten nach DIN EN IEC 60751 (Callendar-Van-Dusen), R₀ = 100 Ω. */
export const PT_R0 = 100;
const PT_A = 3.9083e-3;
const PT_B = -5.775e-7;
const PT_C = -4.183e-12;

export function ptResistance(tempC: number): number {
  const t = tempC;
  const base = 1 + PT_A * t + PT_B * t * t;
  return PT_R0 * (t < 0 ? base + PT_C * (t - 100) * t ** 3 : base);
}

/** Steigung in Ω/K. */
export const ptSlope = (tempC: number): number => (ptResistance(tempC + 0.001) - ptResistance(tempC - 0.001)) / 0.002;

/* ---------------- Fotowiderstand (LDR) ---------------- */

/** Richtwerte mit großer Streuung: 10 kΩ bei 10 lx, Exponent 0,7. */
export const LDR_R10 = 10_000;
export const LDR_GAMMA = 0.7;

export const ldrResistance = (lux: number): number => LDR_R10 * Math.pow(Math.max(lux, 1e-3) / 10, -LDR_GAMMA);
export const ldrLux = (r: number): number => 10 * Math.pow(r / LDR_R10, -1 / LDR_GAMMA);

/* ---------------- Spannungsteiler ---------------- */

/** Ersatzwiderstand zweier parallel geschalteter Widerstände; `Infinity` heißt „nicht vorhanden“. */
export const parallel = (a: number, b: number): number => (!Number.isFinite(b) ? a : !Number.isFinite(a) ? b : (a * b) / (a + b));

export interface Divider {
  /** Spannung am oberen Widerstand. */
  u1: number;
  /** Ausgangsspannung am unteren Widerstand (parallel zur Last). */
  u2: number;
  /** Strom aus der Quelle in A. */
  i: number;
  /** Ersatzwiderstand aus unterem Widerstand und Last. */
  r2eff: number;
}

/** Spannungsteiler: r1 oben, r2 unten, Last parallel zu r2 (ohne Last: unbelastet). */
export function divider(U: number, r1: number, r2: number, load = Infinity): Divider {
  const r2eff = parallel(r2, load);
  const i = U / (r1 + r2eff);
  return { u1: i * r1, u2: i * r2eff, i, r2eff };
}

/** Ausgangsspannung am unteren Widerstand. */
export const dividerOutput = (U: number, r1: number, r2: number, load = Infinity): number => divider(U, r1, r2, load).u2;

/** Gesuchter oberer Widerstand aus der gemessenen Ausgangsspannung (unbelastet). */
export const upperFromOutput = (U: number, u2: number, r2: number): number => (r2 * (U - u2)) / u2;

export type SensorKind = 'ntc' | 'ldr';
export type Position = 'oben' | 'unten';

/** Sensorwiderstand aus Temperatur (°C) oder Zehnerlogarithmus der Beleuchtungsstärke. */
export const sensorResistance = (kind: SensorKind, temp: number, lg: number): number => (kind === 'ntc' ? ntcResistance(temp) : ldrResistance(10 ** lg));

export interface Circuit {
  U: number;
  rSensor: number;
  rFixed: number;
  position: Position;
  load: number;
}

/** Widerstände oben/unten je nach Lage des Sensors. */
export const arms = (c: Circuit): { r1: number; r2: number } => (c.position === 'oben' ? { r1: c.rSensor, r2: c.rFixed } : { r1: c.rFixed, r2: c.rSensor });

export const solve = (c: Circuit): Divider => {
  const a = arms(c);
  return divider(c.U, a.r1, a.r2, c.load);
};

export const LOADS = { none: Infinity, m10: 10e6, k100: 100e3, k10: 10e3, k1: 1e3 } as const;
export type LoadKey = keyof typeof LOADS;
export const loadOf = (key: unknown): LoadKey => (typeof key === 'string' && Object.hasOwn(LOADS, key) ? (key as LoadKey) : 'none');

/** Auf zwei Nachkommastellen gerundete Spannungen, sodass U₁ + U₂ = U in der Anzeige aufgeht. */
export function shownVoltages(U: number, u2: number): { u1: number; u2: number } {
  const r2 = Math.round(u2 * 100) / 100;
  return { u2: r2, u1: Math.round((U - r2) * 100) / 100 };
}

/* ---------------- Schalten mit Schwelle ---------------- */

export type App = 'licht' | 'heizen' | 'luefter';
export const appOf = (v: unknown): App => (v === 'heizen' || v === 'luefter' ? v : 'licht');

/** Zahl der Abtastpunkte des Verlaufs. */
export const SAMPLES = 600;

export interface AppSetting {
  /** Vorgabe für die Schwelle in V. */
  us: number;
  /** Vorgabe für die Hysterese in V. */
  h: number;
  /** Der Ausgang ist an, wenn die Spannung klein ist (kalt bzw. dunkel). */
  onBelow: boolean;
}

export const APPS: Record<App, AppSetting> = {
  licht: { us: 2.5, h: 0.4, onBelow: true },
  heizen: { us: 2.2, h: 0.4, onBelow: true },
  luefter: { us: 2.8, h: 0.4, onBelow: false },
};

/**
 * Vorgegebener Verlauf der Messgröße über die Zeit t von 0 bis 1
 * (die Wirkung der Heizung oder des Lüfters auf die Temperatur ist nicht modelliert).
 */
export function course(app: App, t: number): number {
  const c = Math.cos(2 * Math.PI * t);
  if (app === 'licht') return 1.75 + 1.75 * c; // lg(E in lx): hell – dunkel – hell
  if (app === 'heizen') return 20 + 6 * c; // °C: 26 – 14 – 26
  return 31 - 9 * c; // °C: 22 – 40 – 22
}

/** Spannung der Schaltung: Sensor oben, 10 kΩ unten, 5 V. */
export const signalVoltage = (app: App, t: number): number => dividerOutput(5, app === 'licht' ? ldrResistance(10 ** course(app, t)) : ntcResistance(course(app, t)), 10_000);

/** Störung (deterministisch), höchstens ±z Volt. */
export const noise = (t: number, z: number): number => z * (0.6 * Math.sin(2 * Math.PI * 83 * t) + 0.4 * Math.sin(2 * Math.PI * 131 * t + 1.3));

export const series = (app: App, z: number): number[] => Array.from({ length: SAMPLES + 1 }, (_, i) => signalVoltage(app, i / SAMPLES) + noise(i / SAMPLES, z));

export interface SwitchRun {
  states: boolean[];
  /** Zahl der Umschaltungen. */
  count: number;
  low: number;
  high: number;
}

/**
 * Schalter mit zwei Schwellen (Hysterese h): Er wechselt erst, wenn die Spannung
 * unter `low` fällt bzw. über `high` steigt. Mit h = 0 ist es ein einfacher Vergleich.
 */
export function runSwitch(u: readonly number[], us: number, h: number, onBelow: boolean): SwitchRun {
  const low = us - h / 2;
  const high = us + h / 2;
  let on = onBelow ? (u[0] ?? 0) < us : (u[0] ?? 0) > us;
  let count = 0;
  const states = u.map((x) => {
    const before = on;
    if (x < low) on = onBelow;
    else if (x > high) on = !onBelow;
    if (on !== before) count++;
    return on;
  });
  return { states, count, low, high };
}

/** Messgröße, bei der die Spannung u erreicht wird: °C oder lx; `null` außerhalb des Bereichs. */
export function quantityAt(app: App, u: number): number | null {
  if (!(u > 0 && u < 5)) return null;
  const r = upperFromOutput(5, u, 10_000);
  return app === 'licht' ? ldrLux(r) : ntcTemperature(r);
}

/* ---------------- Ultraschall ---------------- */

/** Schallgeschwindigkeit in trockener Luft in m/s (Näherung 331,3·√(1 + ϑ/273,15)). */
export const soundSpeed = (tempC: number): number => 331.3 * Math.sqrt(1 + tempC / KELVIN);

/** Laufzeit hin und zurück in s. */
export const echoTime = (d: number, tempC: number): number => (2 * d) / soundSpeed(tempC);

/** Angezeigter Abstand, wenn das Gerät mit `assumed` °C rechnet. */
export const shownDistance = (d: number, airC: number, assumed: number): number => (soundSpeed(assumed) * echoTime(d, airC)) / 2;

/* ---------------- Dehnungsmessstreifen ---------------- */

/** k-Faktor eines Folienstreifens aus Metall (Richtwert). */
export const GAUGE_K = 2;
export const GAUGE_R = 120;

/** Widerstandsänderung in Ω bei der Dehnung ε in µm/m. */
export const gaugeDelta = (eps: number): number => GAUGE_K * eps * 1e-6 * GAUGE_R;

/** Änderung der Ausgangsspannung in V im Teiler mit 5 V und gleichem Festwiderstand. */
export const gaugeVoltageChange = (eps: number): number => dividerOutput(5, GAUGE_R, GAUGE_R + gaugeDelta(eps)) - 2.5;

/* ---------------- Impulsgeber (Reedkontakt, Hall-Sensor) ---------------- */

/** Zeit zwischen zwei Impulsen in s bei Geschwindigkeit v (km/h) und Radumfang u (m). */
export const pulsePeriod = (kmh: number, circumference: number): number => circumference / (kmh / 3.6);
/** Geschwindigkeit in km/h aus Umfang und Zeit zwischen zwei Impulsen. */
export const speedFromPeriod = (circumference: number, period: number): number => (circumference / period) * 3.6;

/* ---------------- Messen und Kalibrieren ---------------- */

export type RangeKey = 'schmal' | 'weit';
export const RANGES: Record<RangeKey, readonly [number, number]> = { schmal: [10, 40], weit: [-20, 90] };
export const rangeOf = (v: unknown): RangeKey => (v === 'weit' ? 'weit' : 'schmal');

export interface CalSetup {
  range: RangeKey;
  points: number;
  /** Zufälliger Messfehler in V (höchstens). */
  noise: number;
  /** Kleinste Stufe der Anzeige in V. */
  resolution: number;
  /** Fester Fehler des Spannungsmessers in V. */
  offset: number;
}

/** Spannung der Messschaltung (NTC oben, 10 kΩ unten, 5 V). */
export const probeVoltage = (tempC: number): number => dividerOutput(5, ntcResistance(tempC), 10_000);

/** Ablesung: wahre Spannung plus fester und zufälliger Fehler, auf die Anzeigestufe gerundet. */
export function reading(tempC: number, s: Pick<CalSetup, 'offset' | 'resolution'>, random = 0): number {
  return Math.round((probeVoltage(tempC) + s.offset + random) / s.resolution) * s.resolution;
}

/** Feste „Zufallszahlen“ zwischen −1 und 1, damit Bild und Tabelle stabil bleiben. */
const SCATTER = [0.7, -0.45, 0.15, -0.9, 0.55, -0.2, 0.95, -0.65, 0.3];

export interface Point {
  t: number;
  u: number;
}

export function measurements(s: CalSetup): Point[] {
  const [a, b] = RANGES[s.range];
  const n = Math.max(2, Math.min(SCATTER.length, Math.round(s.points)));
  return Array.from({ length: n }, (_, i) => {
    const t = a + ((b - a) * i) / (n - 1);
    return { t, u: reading(t, s, s.noise * SCATTER[i]!) };
  });
}

export interface Line {
  /** Steigung in K/V. */
  m: number;
  /** Achsenabschnitt in °C. */
  c: number;
}

/** Ausgleichsgerade ϑ = m·U + c nach der Methode der kleinsten Quadrate. */
export function fitLine(points: readonly Point[]): Line {
  const n = points.length;
  const mu = points.reduce((a, p) => a + p.u, 0) / n;
  const mt = points.reduce((a, p) => a + p.t, 0) / n;
  const sxx = points.reduce((a, p) => a + (p.u - mu) ** 2, 0);
  const sxy = points.reduce((a, p) => a + (p.u - mu) * (p.t - mt), 0);
  const m = sxx > 0 ? sxy / sxx : 0;
  return { m, c: mt - m * mu };
}

/** Umrechnung nach Datenblatt (ideale Kennlinie, ohne Kenntnis des Messfehlers). */
export function datasheetTemperature(u: number): number {
  const x = Math.min(4.999, Math.max(0.001, u));
  return ntcTemperature(upperFromOutput(5, x, 10_000));
}

/** Angezeigte Temperatur: eigene Ausgleichsgerade oder Datenblatt. */
export const indicated = (u: number, line: Line | null): number => (line ? line.m * u + line.c : datasheetTemperature(u));

/** Größte Abweichung der Anzeige von der wahren Temperatur im Bereich (ohne Zufallsfehler). */
export function worstError(s: CalSetup, line: Line | null): number {
  const [a, b] = RANGES[s.range];
  let worst = 0;
  for (let i = 0; i <= 120; i++) {
    const t = a + ((b - a) * i) / 120;
    worst = Math.max(worst, Math.abs(indicated(reading(t, s), line) - t));
  }
  return worst;
}

/** Empfindlichkeit der Schaltung in V/K. */
export const sensitivity = (tempC: number): number => (probeVoltage(tempC + 0.5) - probeVoltage(tempC - 0.5)) / 1;

/* ---------------- Eingaben ---------------- */

/** Unsinnige Werte aus Links abfangen. */
export function bounded(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
}
