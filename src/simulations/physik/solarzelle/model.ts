/**
 * Solarzelle und Solarmodule im Betrieb: Kennlinie, Arbeitspunkt, größte Leistung,
 * Reihen- und Parallelschaltung, Verschattung mit Bypassdioden, Sonnenstand,
 * Bestrahlung geneigter Flächen und Ertrag einer Anlage.
 *
 * Zellenmodell: ideale Diode wie in der Chemie-Simulation „Halbleiter und Solarzelle“
 * (100 cm², 40 mA/cm², U_L = 0,680 V bei 1000 W/m² und 25 °C, etwa −2 mV/K).
 * Dadurch stimmen die Zahlen beider Simulationen überein (I_K = 4,00 A,
 * P_max = 2,29 W). Reihenwiderstände echter Zellen werden vernachlässigt.
 *
 * Alle Wetter-, Last- und Preisangaben sind Richtwerte (Modell, Entwurf).
 */

/* ------------------------------------------------------------------ */
/* Konstanten                                                          */
/* ------------------------------------------------------------------ */

/** Boltzmann-Konstante durch Elementarladung in V/K (CODATA, gerundet). */
export const K_OVER_E = 8.617e-5;
/** Kelvin-Nullpunkt in °C. */
export const T0 = 273.15;
/** Normbedingungen (STC): Bestrahlungsstärke und Zelltemperatur. */
export const G_STC = 1000;
export const T_STC = 25;
/** Kurzschlussstromdichte bei Normbedingungen in A/cm². */
export const J_SC = 0.04;
/** Leerlaufspannung einer Zelle bei Normbedingungen in V und Temperaturbeiwert in V/K. */
export const VOC_REF = 0.68;
export const VOC_TEMP = -0.002;
/** Spannungsabfall an einer leitenden Bypassdiode (Schottky-Diode, Modellwert) in V. */
export const U_BYPASS = 0.5;
/** Zahl der Bypass-Gruppen je Modul. */
export const GROUPS_PER_MODULE = 3;

export type ModuleId = 'klein' | 'dach';

export interface ModuleType {
  id: ModuleId;
  /** Zellen in Reihe. */
  cells: number;
  /** Fläche einer Zelle in cm². */
  area: number;
}

/** Zwei Modelltypen: kleines Schulmodul (Kleinspannung) und Dachmodul. */
export const MODULES: Record<ModuleId, ModuleType> = {
  klein: { id: 'klein', cells: 6, area: 20 },
  dach: { id: 'dach', cells: 60, area: 300 },
};
export const moduleOf = (id: unknown): ModuleType => (id === 'dach' ? MODULES.dach : MODULES.klein);

/** Zellfläche eines Moduls in m² (ohne Rahmen und Zwischenräume). */
export const moduleArea = (m: ModuleType): number => (m.cells * m.area) / 1e4;

/** Auf den Bereich [lo, hi] begrenzen; Unsinn aus Links wird zum Standardwert. */
export function bounded(value: unknown, lo: number, hi: number, fallback: number): number {
  const x = Number(value);
  if (!Number.isFinite(x)) return fallback;
  return Math.min(hi, Math.max(lo, x));
}

/* ------------------------------------------------------------------ */
/* Zelle und Modul                                                     */
/* ------------------------------------------------------------------ */

/** Temperaturspannung U_T = k·T/e in V. */
export const thermalVoltage = (celsius: number): number => K_OVER_E * (celsius + T0);

/** Lichtstrom (praktisch gleich dem Kurzschlussstrom) einer Zelle in A. */
export const photoCurrent = (m: ModuleType, G: number): number => (J_SC * m.area * Math.max(0, G)) / G_STC;

/** Sperrsättigungsstrom einer Zelle, passend zur Leerlaufspannung bei der Temperatur. */
export function saturationCurrent(m: ModuleType, celsius: number): number {
  const voc = VOC_REF + VOC_TEMP * (celsius - T_STC);
  return (J_SC * m.area) / (Math.exp(voc / thermalVoltage(celsius)) - 1);
}

export interface Conditions {
  module: ModuleType;
  /** Bestrahlungsstärke auf die Modulfläche in W/m². */
  G: number;
  /** Zelltemperatur in °C. */
  celsius: number;
}

/** Strom eines Moduls bei der Klemmenspannung U. */
export function moduleCurrent(U: number, c: Conditions): number {
  const ut = thermalVoltage(c.celsius);
  return photoCurrent(c.module, c.G) - saturationCurrent(c.module, c.celsius) * (Math.exp(U / c.module.cells / ut) - 1);
}

/** Leerlaufspannung eines Moduls in V. */
export function openVoltage(c: Conditions): number {
  const iph = photoCurrent(c.module, c.G);
  if (iph <= 0) return 0;
  return c.module.cells * thermalVoltage(c.celsius) * Math.log(iph / saturationCurrent(c.module, c.celsius) + 1);
}

export interface Point {
  U: number;
  I: number;
  P: number;
}

const ZERO: Point = { U: 0, I: 0, P: 0 };

/** Punkt größter Leistung eines Moduls (Goldener Schnitt). */
export function maxPowerPoint(c: Conditions): Point {
  const voc = openVoltage(c);
  if (voc <= 0) return ZERO;
  const g = (Math.sqrt(5) - 1) / 2;
  let a = 0;
  let b = voc;
  for (let k = 0; k < 80; k++) {
    const x = b - g * (b - a);
    const y = a + g * (b - a);
    if (x * moduleCurrent(x, c) > y * moduleCurrent(y, c)) b = y;
    else a = x;
  }
  const U = (a + b) / 2;
  const I = moduleCurrent(U, c);
  return { U, I, P: U * I };
}

/** Füllfaktor P_max / (U_L · I_K). */
export function fillFactor(c: Conditions): number {
  const voc = openVoltage(c);
  const isc = photoCurrent(c.module, c.G);
  return voc > 0 && isc > 0 ? maxPowerPoint(c).P / (voc * isc) : 0;
}

/** Eingestrahlte Lichtleistung auf die Zellfläche in W. */
export const lightPower = (c: Conditions): number => c.G * moduleArea(c.module);

/** Wirkungsgrad im Punkt größter Leistung (0 … 1). */
export function efficiency(c: Conditions): number {
  const p = lightPower(c);
  return p > 0 ? maxPowerPoint(c).P / p : 0;
}

/** Zelltemperatur aus Lufttemperatur und Bestrahlung (Faustformel mit NOCT 45 °C). */
export const cellTemperature = (air: number, G: number): number => air + (Math.max(0, G) * (45 - 20)) / 800;

/* ------------------------------------------------------------------ */
/* Schaltungen und Verschattung                                        */
/* ------------------------------------------------------------------ */

/** Zellengruppe in Reihe mit gemeinsamer Bestrahlungsstärke (eine Bypass-Gruppe). */
export interface Group {
  cells: number;
  G: number;
}

export interface StringSetup {
  module: ModuleType;
  groups: readonly Group[];
  celsius: number;
  /** Mit Bypassdioden je Gruppe. */
  bypass: boolean;
}

/** Spannung einer Gruppe beim Strangstrom I (ohne Bypass wird sie bei zu großem Strom −∞). */
export function groupVoltage(I: number, group: Group, s: StringSetup): number {
  const iph = photoCurrent(s.module, group.G);
  const i0 = saturationCurrent(s.module, s.celsius);
  const arg = (iph - I) / i0 + 1;
  const u = arg > 0 ? group.cells * thermalVoltage(s.celsius) * Math.log(arg) : -Infinity;
  return s.bypass ? Math.max(u, -U_BYPASS) : u;
}

export const stringVoltage = (I: number, s: StringSetup): number => s.groups.reduce((sum, g) => sum + groupVoltage(I, g, s), 0);

/** Größter möglicher Strom: mit Bypass der hellsten, ohne Bypass der dunkelsten Gruppe. */
export function currentLimit(s: StringSetup): number {
  const list = s.groups.map((g) => photoCurrent(s.module, g.G));
  if (!list.length) return 0;
  return s.bypass ? Math.max(...list) : Math.min(...list);
}

/** Strom, bei dem die Spannung des Strangs gleich `target(I)` ist (Spannung fällt mit I). */
function solveCurrent(s: StringSetup, target: (I: number) => number): number {
  let lo = 0;
  let hi = currentLimit(s);
  if (hi <= 0) return 0;
  hi += saturationCurrent(s.module, s.celsius);
  for (let k = 0; k < 80; k++) {
    const mid = (lo + hi) / 2;
    if (stringVoltage(mid, s) > target(mid)) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Leerlaufspannung eines Strangs. */
export const stringOpenVoltage = (s: StringSetup): number => Math.max(0, stringVoltage(0, s));
/** Kurzschlussstrom eines Strangs. */
export const stringShortCurrent = (s: StringSetup): number => solveCurrent(s, () => 0);

/** Kennlinie eines Strangs als Punktfolge von Leerlauf bis Kurzschluss. */
export function stringCurve(s: StringSetup, steps = 600): Point[] {
  const isc = stringShortCurrent(s);
  if (isc <= 0) return [ZERO];
  const set = new Set<number>();
  for (let k = 0; k <= steps; k++) set.add((isc * k) / steps);
  // Knicke an den Lichtströmen fein auflösen.
  for (const g of s.groups) {
    const iph = photoCurrent(s.module, g.G);
    for (let k = 1; k <= 24; k++) {
      const i = iph * (1 - 2 ** -k);
      if (i > 0 && i < isc) set.add(i);
    }
  }
  const points = [...set]
    .sort((a, b) => a - b)
    .map((I) => {
      const U = Math.max(0, stringVoltage(I, s));
      return { U, I, P: U * I };
    });
  // Ohne Bypass fällt die Spannung erst praktisch beim Kurzschlussstrom ab: bis U = 0 fortsetzen.
  const last = points[points.length - 1]!;
  for (let k = 1; k <= 20 && last.U > 0; k++) {
    const U = last.U * (1 - k / 20);
    points.push({ U, I: isc, P: U * isc });
  }
  return points;
}

/** Höchster Punkt und alle deutlichen örtlichen Maxima der Leistung (nach U geordnet). */
export function powerMaxima(curve: readonly Point[]): { best: Point; local: Point[] } {
  let best: Point = ZERO;
  for (const p of curve) if (p.P > best.P) best = p;
  const local: Point[] = [];
  // Ein Maximum zählt, wenn die Kurve danach um mindestens 2 % des Bestwerts fällt.
  const drop = 0.02 * best.P;
  let peak: Point = ZERO;
  let low = 0;
  let rising = true;
  for (const p of curve) {
    if (rising) {
      if (p.P > peak.P) peak = p;
      else if (p.P < peak.P - drop) {
        local.push(peak);
        rising = false;
        low = p.P;
      }
    } else if (p.P < low) low = p.P;
    else if (p.P > low + drop) {
      rising = true;
      peak = p;
    }
  }
  if (rising && peak.P > 0 && !local.includes(peak)) local.push(peak);
  return { best, local: local.sort((a, b) => a.U - b.U) };
}

/** Welche Bypassdioden leiten beim Strom I? */
export const bypassActive = (I: number, s: StringSetup): boolean[] =>
  s.groups.map((g) => s.bypass && groupVoltage(I, g, { ...s, bypass: false }) <= -U_BYPASS);

/**
 * Strang aus `modules` gleichen Modulen mit je drei Gruppen. Die ersten `shaded` Gruppen
 * liegen im Schatten, der den Anteil `strength` des Lichts wegnimmt.
 */
export function shadedString(module: ModuleType, modules: number, shaded: number, strength: number, G: number, celsius: number, bypass: boolean): StringSetup {
  const groups: Group[] = [];
  const total = modules * GROUPS_PER_MODULE;
  for (let k = 0; k < total; k++) groups.push({ cells: module.cells / GROUPS_PER_MODULE, G: k < shaded ? G * (1 - strength) : G });
  return { module, groups, celsius, bypass };
}

export interface ArraySetup {
  c: Conditions;
  /** Module in Reihe je Strang. */
  series: number;
  /** Gleiche Stränge parallel. */
  parallel: number;
}

export function arrayData(a: ArraySetup): { voc: number; isc: number; mpp: Point } {
  const m = maxPowerPoint(a.c);
  const U = m.U * a.series;
  const I = m.I * a.parallel;
  return { voc: openVoltage(a.c) * a.series, isc: photoCurrent(a.c.module, a.c.G) * a.parallel, mpp: { U, I, P: U * I } };
}

export const arrayCurrent = (U: number, a: ArraySetup): number => a.parallel * moduleCurrent(U / a.series, a.c);

export type Load = 'r' | 'kurz' | 'offen';
export const loadOf = (x: unknown): Load => (x === 'kurz' || x === 'offen' ? x : 'r');

/** Arbeitspunkt: Schnitt der Kennlinie mit der Widerstandsgeraden I = U/R. */
export function operatingPoint(a: ArraySetup, R: number, load: Load = 'r'): Point {
  const voc = openVoltage(a.c) * a.series;
  const isc = photoCurrent(a.c.module, a.c.G) * a.parallel;
  if (voc <= 0) return ZERO;
  if (load === 'offen') return { U: voc, I: 0, P: 0 };
  if (load === 'kurz' || R <= 0) return { U: 0, I: isc, P: 0 };
  let lo = 0;
  let hi = voc;
  for (let k = 0; k < 80; k++) {
    const mid = (lo + hi) / 2;
    if (arrayCurrent(mid, a) > mid / R) lo = mid;
    else hi = mid;
  }
  const U = (lo + hi) / 2;
  const I = U / R;
  return { U, I, P: U * I };
}

/* ------------------------------------------------------------------ */
/* Sonnenstand und Bestrahlung                                          */
/* ------------------------------------------------------------------ */

const RAD = Math.PI / 180;

/** Solarkonstante in W/m² (gerundeter Wert des Modells nach Meinel). */
export const SOLAR_CONSTANT = 1353;
/** Tag im Jahr des 21. jedes Monats (kein Schaltjahr). */
export const DAY_21: readonly number[] = [21, 52, 80, 111, 141, 172, 202, 233, 264, 294, 325, 355];

/** Deklination der Sonne in Grad (Näherung nach Cooper). */
export const declination = (day: number): number => 23.45 * Math.sin(((360 / 365) * (284 + day)) * RAD);

export interface SunPosition {
  /** Höhe über dem Horizont in Grad (negativ: untergegangen). */
  elevation: number;
  /** Himmelsrichtung in Grad: 0 Süden, −90 Osten, +90 Westen. */
  azimuth: number;
}

/** Sonnenstand aus Breite, Tag und wahrer Ortszeit (12 Uhr: Sonne im Süden). */
export function sunPosition(latitude: number, day: number, hour: number): SunPosition {
  const phi = latitude * RAD;
  const d = declination(day) * RAD;
  const h = 15 * (hour - 12) * RAD;
  const sinEl = Math.sin(phi) * Math.sin(d) + Math.cos(phi) * Math.cos(d) * Math.cos(h);
  const elevation = Math.asin(Math.max(-1, Math.min(1, sinEl))) / RAD;
  const azimuth = Math.atan2(Math.sin(h), Math.cos(h) * Math.sin(phi) - Math.tan(d) * Math.cos(phi)) / RAD;
  return { elevation, azimuth };
}

/** Kosinus des Einfallswinkels auf eine geneigte Fläche (negativ: Sonne hinter der Fläche). */
export function cosIncidence(sun: SunPosition, tilt: number, azimuth: number): number {
  const e = sun.elevation * RAD;
  const b = tilt * RAD;
  return Math.sin(e) * Math.cos(b) + Math.cos(e) * Math.sin(b) * Math.cos((sun.azimuth - azimuth) * RAD);
}

export type Sky = 'klar' | 'bedeckt';
export const skyOf = (x: unknown): Sky => (x === 'bedeckt' ? 'bedeckt' : 'klar');

/** Luftmasse nach Kasten und Young (1989). */
export function airMass(elevation: number): number {
  return 1 / (Math.sin(elevation * RAD) + 0.50572 * (elevation + 6.07995) ** -1.6364);
}

/** Direktstrahlung senkrecht zur Sonne bei klarem Himmel in W/m² (Meinel-Näherung). */
export function directNormal(elevation: number): number {
  if (elevation <= 0) return 0;
  return SOLAR_CONSTANT * 0.7 ** (airMass(elevation) ** 0.678);
}

export interface Irradiance {
  direct: number;
  diffuse: number;
  total: number;
  /** Einfallswinkel des direkten Lichts in Grad. */
  incidence: number;
}

/** Bestrahlung einer geneigten Fläche: direkter Anteil mit Kosinusgesetz, diffuser Anteil isotrop. */
export function tiltedIrradiance(sun: SunPosition, tilt: number, azimuth: number, sky: Sky): Irradiance {
  const c = cosIncidence(sun, tilt, azimuth);
  const incidence = Math.acos(Math.max(-1, Math.min(1, c))) / RAD;
  if (sun.elevation <= 0) return { direct: 0, diffuse: 0, total: 0, incidence };
  const dn = directNormal(sun.elevation);
  const horizontalDiffuse = 0.1 * dn;
  const seen = (1 + Math.cos(tilt * RAD)) / 2;
  if (sky === 'bedeckt') {
    const diffuse = 0.25 * (dn * Math.sin(sun.elevation * RAD) + horizontalDiffuse) * seen;
    return { direct: 0, diffuse, total: diffuse, incidence };
  }
  const direct = dn * Math.max(0, c);
  const diffuse = horizontalDiffuse * seen;
  return { direct, diffuse, total: direct + diffuse, incidence };
}

/** Bestrahlung eines Tages in kWh/m² (Trapezregel mit 0,1 h). */
export function dayIrradiation(latitude: number, day: number, tilt: number, azimuth: number, sky: Sky): number {
  let sum = 0;
  for (let k = 0; k <= 240; k++) sum += tiltedIrradiance(sunPosition(latitude, day, k / 10), tilt, azimuth, sky).total;
  return (sum * 0.1) / 1000;
}

/** Neigung (in 1°-Schritten) mit der größten Tagesbestrahlung bei Ausrichtung nach Süden. */
export function bestDayTilt(latitude: number, day: number, sky: Sky): number {
  let best = 0;
  let value = -1;
  for (let t = 0; t <= 90; t++) {
    const e = dayIrradiation(latitude, day, t, 0, sky);
    if (e > value + 1e-9) {
      value = e;
      best = t;
    }
  }
  return best;
}

/* ------------------------------------------------------------------ */
/* Ertrag einer Anlage                                                 */
/* ------------------------------------------------------------------ */

/** Breite des Modellstandorts (Mitte Deutschlands). */
export const SITE_LATITUDE = 50;
/** Typische Globalstrahlung auf die Waagerechte je Monat in kWh/m² (Richtwerte). */
export const MONTH_GLOBAL: readonly number[] = [22, 39, 80, 122, 155, 165, 165, 140, 100, 60, 27, 17];
/** Typischer Anteil diffusen Lichts je Monat (Richtwerte). */
export const MONTH_DIFFUSE: readonly number[] = [0.68, 0.62, 0.57, 0.52, 0.49, 0.49, 0.49, 0.48, 0.5, 0.57, 0.66, 0.7];
export const MONTH_DAYS: readonly number[] = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
/** Repräsentativer Tag je Monat (nach Klein). */
export const MID_DAYS: readonly number[] = [17, 47, 75, 105, 135, 162, 198, 228, 258, 288, 318, 344];
/** Verhältnis Wechselstrom-Ertrag zu Nennleistung mal Einstrahlung (Temperatur, Wechselrichter, Kabel). */
export const PERFORMANCE_RATIO = 0.83;
/** Anteil der Bodenreflexion. */
export const ALBEDO = 0.2;
/** Wirkungsgrad beim Laden bzw. Entladen des Speichers. */
export const BATTERY_EFFICIENCY = 0.95;

export interface DayType {
  /** Anteil der Tage. */
  share: number;
  /** Einstrahlung im Verhältnis zum Monatsmittel. */
  factor: number;
}

/**
 * Klare, wechselhafte und trübe Tage (Modell): Das gewichtete Mittel der Faktoren ist 1,
 * die Monatssumme bleibt also erhalten. Ohne diese Mischung wäre der Eigenverbrauch
 * viel zu günstig, weil jeder Tag gleich mittelmäßig wäre.
 */
export const DAY_TYPES: readonly DayType[] = [
  { share: 0.35, factor: 1.7 },
  { share: 0.35, factor: 0.95 },
  { share: 0.3, factor: 0.2416666666666667 },
];

/** Bestrahlung der geneigten Fläche in 24 Stundenwerten (Wh/m²) für einen mittleren Monatstag. */
export function monthProfile(month: number, tilt: number, azimuth: number): number[] {
  const day = MID_DAYS[month]!;
  const steps = 4;
  const sun = Array.from({ length: 24 * steps }, (_, k) => sunPosition(SITE_LATITUDE, day, (k + 0.5) / steps));
  const clear = sun.map((s) => (s.elevation > 0 ? directNormal(s.elevation) * Math.sin(s.elevation * RAD) : 0));
  const height = sun.map((s) => (s.elevation > 0 ? Math.sin(s.elevation * RAD) : 0));
  const sumClear = clear.reduce((a, b) => a + b, 0) / steps;
  const sumHeight = height.reduce((a, b) => a + b, 0) / steps;
  const perDay = (MONTH_GLOBAL[month]! * 1000) / MONTH_DAYS[month]!;
  const d = MONTH_DIFFUSE[month]!;
  const seen = (1 + Math.cos(tilt * RAD)) / 2;
  const ground = (1 - Math.cos(tilt * RAD)) / 2;
  const out = new Array<number>(24).fill(0);
  sun.forEach((s, k) => {
    if (s.elevation <= 0) return;
    const scale = (perDay * (1 - d)) / sumClear;
    const direct = directNormal(s.elevation) * Math.max(0, cosIncidence(s, tilt, azimuth)) * scale;
    const diffuseH = (perDay * d * height[k]!) / sumHeight;
    const globalH = clear[k]! * scale + diffuseH;
    out[Math.floor(k / steps)]! += (direct + diffuseH * seen + globalH * ALBEDO * ground) / steps;
  });
  return out;
}

/** Stromverbrauch eines Haushalts je Stunde (Gewichte, Standardtag des Modells). */
export const LOAD_WEIGHTS: readonly number[] = [1.8, 1.5, 1.4, 1.4, 1.5, 2, 4, 5.5, 4.5, 3.5, 3.2, 3.6, 4.4, 3.8, 3.2, 3.2, 4, 5.8, 8, 8.5, 7.5, 6, 4.2, 2.8];
const LOAD_SUM = LOAD_WEIGHTS.reduce((a, b) => a + b, 0);

export interface Plant {
  /** Nennleistung der Module in kWp. */
  kwp: number;
  tilt: number;
  azimuth: number;
  /** Grenze der Wechselrichterleistung in kW (0 = keine). */
  limit: number;
  /** Jahresverbrauch des Haushalts in kWh. */
  consumption: number;
  /** Nutzbare Speicherkapazität in kWh. */
  battery: number;
}

export interface DayFlow {
  production: number[];
  load: number[];
  /** Direkt genutzte Energie je Stunde. */
  direct: number[];
  charge: number[];
  discharge: number[];
  feed: number[];
  grid: number[];
  /** Ladestand am Ende jeder Stunde in kWh. */
  soc: number[];
}

/** Ein Tag eines Monats (mit Einstrahlungsfaktor) in kWh je Stunde; der Speicher läuft bis zum eingeschwungenen Tag. */
export function dayFlow(p: Plant, month: number, factor = 1, irr: readonly number[] = monthProfile(month, p.tilt, p.azimuth)): DayFlow {
  const perDay = p.consumption / 365;
  const production = irr.map((wh) => {
    const kw = (p.kwp * wh * factor * PERFORMANCE_RATIO) / 1000;
    return p.limit > 0 ? Math.min(kw, p.limit) : kw;
  });
  const load = LOAD_WEIGHTS.map((w) => (perDay * w) / LOAD_SUM);
  let soc = 0;
  let flow: DayFlow | null = null;
  for (let pass = 0; pass < 6; pass++) {
    const f: DayFlow = { production, load, direct: [], charge: [], discharge: [], feed: [], grid: [], soc: [] };
    for (let h = 0; h < 24; h++) {
      const prod = production[h]!;
      const need = load[h]!;
      const direct = Math.min(prod, need);
      const surplus = prod - direct;
      const deficit = need - direct;
      const charge = Math.max(0, Math.min(surplus, (p.battery - soc) / BATTERY_EFFICIENCY));
      soc += charge * BATTERY_EFFICIENCY;
      const discharge = Math.min(deficit, soc * BATTERY_EFFICIENCY);
      soc = Math.max(0, soc - discharge / BATTERY_EFFICIENCY);
      f.direct.push(direct);
      f.charge.push(charge);
      f.discharge.push(discharge);
      f.feed.push(surplus - charge);
      f.grid.push(deficit - discharge);
      f.soc.push(soc);
    }
    flow = f;
  }
  return flow!;
}

export interface YearEnergy {
  production: number;
  /** Im Haus genutzt (direkt und über den Speicher). */
  used: number;
  feed: number;
  /** Verlust im Speicher. */
  loss: number;
  grid: number;
  consumption: number;
  months: { production: number; used: number; feed: number; grid: number }[];
}

const total = (a: readonly number[]): number => a.reduce((x, y) => x + y, 0);

export function yearEnergy(p: Plant): YearEnergy {
  const y: YearEnergy = { production: 0, used: 0, feed: 0, loss: 0, grid: 0, consumption: 0, months: [] };
  for (let m = 0; m < 12; m++) {
    const irr = monthProfile(m, p.tilt, p.azimuth);
    let production = 0;
    let used = 0;
    let feed = 0;
    let grid = 0;
    let need = 0;
    for (const t of DAY_TYPES) {
      const f = dayFlow(p, m, t.factor, irr);
      const n = MONTH_DAYS[m]! * t.share;
      production += total(f.production) * n;
      used += (total(f.direct) + total(f.discharge)) * n;
      feed += total(f.feed) * n;
      grid += total(f.grid) * n;
      need += total(f.load) * n;
    }
    y.months.push({ production, used, feed, grid });
    y.production += production;
    y.used += used;
    y.feed += feed;
    y.grid += grid;
    y.consumption += need;
  }
  y.loss = Math.max(0, y.production - y.used - y.feed);
  return y;
}

export interface Balance {
  production: number;
  used: number;
  feed: number;
  loss: number;
  grid: number;
  consumption: number;
}

/** Auf ganze kWh gerundet, so dass die Summen in der Tabelle aufgehen. */
export function roundedBalance(y: YearEnergy): Balance {
  const production = Math.round(y.production);
  const consumption = Math.round(y.consumption);
  const feed = Math.min(production, Math.round(y.feed));
  const loss = Math.min(production - feed, Math.round(y.loss));
  const used = Math.min(consumption, production - feed - loss);
  return { production, consumption, feed, loss: production - feed - used, used, grid: consumption - used };
}

/** Jährliche Ersparnis in Euro aus angenommenen Preisen in ct/kWh (ohne Anschaffung). */
export const saving = (b: Pick<Balance, 'used' | 'feed'>, buy: number, feedIn: number): number => (b.used * buy + b.feed * feedIn) / 100;

/** Jährliche Bestrahlung der geneigten Fläche in kWh/m². */
export function yearIrradiation(tilt: number, azimuth: number): number {
  let sum = 0;
  for (let m = 0; m < 12; m++) sum += (total(monthProfile(m, tilt, azimuth)) * MONTH_DAYS[m]!) / 1000;
  return sum;
}

/** Ertrag je kWp und Jahr (ohne Begrenzung). */
export const specificYield = (tilt: number, azimuth: number): number => yearIrradiation(tilt, azimuth) * PERFORMANCE_RATIO;
