/**
 * Schleifenbahnen der Planeten. Rechenlogik ohne Zeichencode.
 *
 * Modell: Erde und Planet laufen gleichförmig auf Kreisbahnen um die Sonne (keine Ellipsen, keine
 * Störungen). Die Bahnebene des Planeten ist gegen die Ekliptik geneigt. Zur Zeit τ = 0 haben Erde
 * und Planet dieselbe heliozentrische Länge: äußere Planeten stehen in Opposition, innere in unterer
 * Konjunktion. Zeiten in Tagen relativ dazu, Entfernungen in AE, Winkel in Grad.
 *
 * Konstanten: NASA Planetary Fact Sheet (gerundet), AE nach IAU 2012 (149 597 870,7 km).
 */

export const RAD = Math.PI / 180;
/** Astronomische Einheit in km (IAU 2012, exakt). */
export const AU_KM = 149_597_870.7;
/** Siderisches Jahr der Erde in Tagen. */
export const EARTH_T = 365.256;
/** Durchmesser der Venus in km (NASA Fact Sheet). */
export const VENUS_D_KM = 12_104;
/** Scheinbarer Durchmesser der Venus in Bogensekunden bei 1 AE Abstand. */
export const VENUS_ARCSEC_1AU = (VENUS_D_KM / AU_KM) * (180 / Math.PI) * 3600;

export type PlanetId = 'merkur' | 'venus' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptun';

export interface Planet {
  id: PlanetId;
  /** Bahnradius (große Halbachse) in AE. */
  a: number;
  /** Siderische Umlaufzeit in Tagen. */
  T: number;
  /** Bahnneigung gegen die Ekliptik in Grad. */
  inc: number;
}

export const PLANETS: Record<PlanetId, Planet> = {
  merkur: { id: 'merkur', a: 0.3871, T: 87.969, inc: 7.0 },
  venus: { id: 'venus', a: 0.7233, T: 224.701, inc: 3.39 },
  mars: { id: 'mars', a: 1.5237, T: 686.98, inc: 1.85 },
  jupiter: { id: 'jupiter', a: 5.2029, T: 4332.59, inc: 1.3 },
  saturn: { id: 'saturn', a: 9.5367, T: 10759.22, inc: 2.49 },
  uranus: { id: 'uranus', a: 19.189, T: 30685.4, inc: 0.77 },
  neptun: { id: 'neptun', a: 30.07, T: 60189, inc: 1.77 },
};

/** Die fünf mit bloßem Auge sichtbaren Planeten, die die Ansichten zur Wahl stellen. */
export const SHOWN: readonly PlanetId[] = ['merkur', 'venus', 'mars', 'jupiter', 'saturn'];

export const planetById = (id: string): Planet => PLANETS[(id in PLANETS ? id : 'mars') as PlanetId];
export const isInner = (p: Planet): boolean => p.a < 1;

export type Vec3 = readonly [number, number, number];

/** Winkelgeschwindigkeit um die Sonne in °/Tag. */
export const meanMotion = (p: Pick<Planet, 'T'>): number => 360 / p.T;
export const EARTH_N = 360 / EARTH_T;
/** Winkelgeschwindigkeit, mit der sich die Stellung Planet–Erde ändert, in °/Tag (Betrag). */
export const relativeMotion = (p: Planet): number => Math.abs(EARTH_N - meanMotion(p));

/** Synodische Umlaufzeit in Tagen: 1/S = |1/T_Erde − 1/T_Planet|. */
export const synodic = (p: Planet): number => 1 / Math.abs(1 / EARTH_T - 1 / p.T);
/** Siderische Umlaufzeit aus der synodischen (äußerer bzw. innerer Planet). */
export const siderealFromSynodic = (S: number, inner: boolean): number => 1 / (1 / EARTH_T + (inner ? 1 : -1) / S);

export const earthPos = (tau: number): Vec3 => {
  const a = EARTH_N * tau * RAD;
  return [Math.cos(a), Math.sin(a), 0];
};

export interface Orientation {
  /** Argument der Breite des Planeten zur Zeit 0 in Grad (0 = aufsteigender Knoten). */
  u0: number;
  /** Faktor, mit dem die wirkliche Bahnneigung multipliziert wird (0 = flach). */
  nf: number;
}

export const FLAT: Orientation = { u0: 90, nf: 0 };
export const DEFAULT_ORIENT: Orientation = { u0: 90, nf: 1 };

/** Ort des Planeten; die Knotenlinie zeigt in Richtung Ω = −u0. */
export function planetPos(p: Planet, tau: number, o: Orientation = DEFAULT_ORIENT): Vec3 {
  const theta = meanMotion(p) * tau * RAD;
  const u = theta + o.u0 * RAD;
  const node = -o.u0 * RAD;
  const i = p.inc * o.nf * RAD;
  const cn = Math.cos(node);
  const sn = Math.sin(node);
  const cu = Math.cos(u);
  const su = Math.sin(u) * Math.cos(i);
  return [p.a * (cu * cn - su * sn), p.a * (cu * sn + su * cn), p.a * Math.sin(u) * Math.sin(i)];
}

/** Vektor Erde → Planet. */
export function geoVector(p: Planet, tau: number, o: Orientation = DEFAULT_ORIENT): Vec3 {
  const e = earthPos(tau);
  const q = planetPos(p, tau, o);
  return [q[0] - e[0], q[1] - e[1], q[2] - e[2]];
}

export interface Sky {
  /** Ekliptikale Länge in Grad, 0 … 360 (nur die Differenzen haben eine Bedeutung). */
  lon: number;
  /** Ekliptikale Breite in Grad. */
  lat: number;
  /** Entfernung von der Erde in AE. */
  dist: number;
}

export function skyOfVector(d: Vec3): Sky {
  const flat = Math.hypot(d[0], d[1]);
  return { lon: (Math.atan2(d[1], d[0]) / RAD + 360) % 360, lat: Math.atan2(d[2], flat) / RAD, dist: Math.hypot(flat, d[2]) };
}
export const geocentric = (p: Planet, tau: number, o: Orientation = DEFAULT_ORIENT): Sky => skyOfVector(geoVector(p, tau, o));

export const wrap180 = (d: number): number => ((((d + 180) % 360) + 360) % 360) - 180;

/** Änderung Δλ der Länge gegenüber τ = 0 in Grad, stetig (ohne Sprünge um 360°). */
export function deltaLon(p: Planet, tau: number, o: Orientation = DEFAULT_ORIENT): number {
  const steps = Math.max(1, Math.ceil(Math.abs(tau) / 4));
  let prev = geocentric(p, 0, o).lon;
  let sum = 0;
  for (let k = 1; k <= steps; k++) {
    const lon = geocentric(p, (tau * k) / steps, o).lon;
    sum += wrap180(lon - prev);
    prev = lon;
  }
  return sum;
}

/** Winkeltempo der ekliptikalen Länge in °/Tag (+ rechtläufig, − rückläufig). */
export function lonRate(p: Planet, tau: number, o: Orientation = DEFAULT_ORIENT): number {
  const h = 0.01;
  return wrap180(geocentric(p, tau + h, o).lon - geocentric(p, tau - h, o).lon) / (2 * h);
}

/** Tempo bei τ = 0 in der Ebene: (a·ω_P − ω_E) / (a − 1) in °/Tag. */
export const rateAtAlignment = (p: Planet): number => (p.a * meanMotion(p) - EARTH_N) / (p.a - 1);

export interface Retro {
  /** Stillstand vor und nach τ = 0 (Tage). */
  start: number;
  end: number;
  /** Dauer der Rückläufigkeit in Tagen. */
  days: number;
  /** Winkel, um den der Planet zurückläuft (Grad, positiv). */
  arc: number;
}

function bisect(f: (x: number) => number, lo: number, hi: number): number {
  let flo = f(lo);
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    const fm = f(mid);
    if (fm === 0) return mid;
    if (flo < 0 === fm < 0) {
      lo = mid;
      flo = fm;
    } else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Erste Nullstelle von `f` ab 0 in Richtung `end` (Schritte von `step`). */
function firstSignChange(f: (x: number) => number, end: number, step: number): number {
  let x = 0;
  let fx = f(0);
  const dir = Math.sign(end);
  while (Math.abs(x) < Math.abs(end)) {
    const nx = x + dir * step;
    const fn = f(nx);
    if (fn < 0 !== fx < 0) return bisect(f, Math.min(x, nx), Math.max(x, nx));
    x = nx;
    fx = fn;
  }
  return end;
}

const retroCache = new Map<string, Retro>();

/** Stillstände um τ = 0, Dauer und Bogen der Rückläufigkeit. */
export function retrograde(p: Planet, o: Orientation = DEFAULT_ORIENT): Retro {
  const key = `${p.id}|${o.u0}|${o.nf}`;
  let r = retroCache.get(key);
  if (!r) {
    const half = synodic(p) / 2;
    const step = synodic(p) / 400;
    const rate = (t: number) => lonRate(p, t, o);
    const start = firstSignChange(rate, -half, step);
    const end = firstSignChange(rate, half, step);
    r = { start, end, days: end - start, arc: deltaLon(p, start, o) - deltaLon(p, end, o) };
    if (retroCache.size > 200) retroCache.clear();
    retroCache.set(key, r);
  }
  return r;
}

/**
 * Geschlossene Formel für Kreisbahnen in einer Ebene: Stillstand, wenn der Winkel δ an der Sonne
 * zwischen Erde und Planet cos δ = √a / (a − √a + 1) erfüllt (setzt T² ∝ a³ voraus).
 */
export const stationaryAngle = (a: number): number => Math.acos(Math.sqrt(a) / (a - Math.sqrt(a) + 1)) / RAD;

export type Shape = 'schleife' | 'sbogen' | 'linie';

/** Schneiden sich die Strecken AB und CD (auch in Endpunkten)? */
function cross(a: readonly number[], b: readonly number[], c: readonly number[], d: readonly number[]): boolean {
  const side = (p: readonly number[], q: readonly number[], r: readonly number[]) => Math.sign((q[0]! - p[0]!) * (r[1]! - p[1]!) - (q[1]! - p[1]!) * (r[0]! - p[0]!));
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

/** Bahnpunkte (Δλ, β) von τ0 bis τ1. */
export function skyPath(p: Planet, o: Orientation, tau0: number, tau1: number, n = 240): [number, number][] {
  const out: [number, number][] = [];
  let lon = deltaLon(p, tau0, o);
  let prev = geocentric(p, tau0, o).lon;
  for (let k = 0; k <= n; k++) {
    const s = geocentric(p, tau0 + ((tau1 - tau0) * k) / n, o);
    lon += wrap180(s.lon - prev);
    prev = s.lon;
    out.push([lon, s.lat]);
  }
  return out;
}

/**
 * Form der Bahn um die Rückläufigkeit: Kreuzt sie sich selbst, ist es eine Schleife; liegt sie auf
 * einer Linie (Breite praktisch null), eine Hin-und-Her-Linie; sonst ein S- bzw. Z-Bogen.
 */
export function shape(p: Planet, o: Orientation = DEFAULT_ORIENT): Shape {
  const r = retrograde(p, o);
  const span = 2.6 * Math.max(-r.start, r.end);
  const pts = skyPath(p, o, -span, span, 301);
  const maxLat = Math.max(...pts.map((q) => Math.abs(q[1])));
  if (maxLat < 0.05) return 'linie';
  for (let i = 0; i + 1 < pts.length; i++) {
    for (let j = i + 2; j + 1 < pts.length; j++) if (cross(pts[i]!, pts[i + 1]!, pts[j]!, pts[j + 1]!)) return 'schleife';
  }
  return 'sbogen';
}

/** Winkel zwischen Sonne und Planet, von der Erde aus gesehen (Grad, 0 … 180). */
export function elongation(p: Planet, tau: number, o: Orientation = DEFAULT_ORIENT): number {
  const e = earthPos(tau);
  const d = geoVector(p, tau, o);
  const c = -(e[0] * d[0] + e[1] * d[1] + e[2] * d[2]) / (Math.hypot(...e) * Math.hypot(...d));
  return Math.acos(Math.max(-1, Math.min(1, c))) / RAD;
}

/** Steht der Planet östlich der Sonne (Abendhimmel)? */
export function isEast(p: Planet, tau: number, o: Orientation = DEFAULT_ORIENT): boolean {
  const e = earthPos(tau);
  const sun = skyOfVector([-e[0], -e[1], 0]).lon;
  return wrap180(geocentric(p, tau, o).lon - sun) > 0;
}

export type Visibility = 'unsichtbar' | 'nacht' | 'abend' | 'morgen';

/**
 * Grobe Regel für die Sichtbarkeit (Schulbuchniveau): näher als 15° an der Sonne nicht zu sehen,
 * über 150° die ganze Nacht, östlich der Sonne am Abend, westlich am Morgen.
 */
export function visibility(elong: number, east: boolean): Visibility {
  if (elong < 15) return 'unsichtbar';
  if (elong > 150) return 'nacht';
  return east ? 'abend' : 'morgen';
}

export type ConfigId = 'opposition' | 'konjunktion' | 'oquad' | 'wquad' | 'unten' | 'oben' | 'oelong' | 'welong';

export interface Config {
  id: ConfigId;
  /** Zeit in Tagen relativ zu τ = 0 (in (−S/2, S/2]). */
  tau: number;
}

/**
 * Die besonderen Stellungen eines Umlaufs gegenüber der Erde. Äußere Planeten: Opposition,
 * östliche Quadratur (abends), Konjunktion, westliche Quadratur (morgens). Innere Planeten: untere
 * Konjunktion, größte westliche (Morgen) bzw. östliche (Abend) Elongation, obere Konjunktion.
 */
export function configurations(p: Planet): Config[] {
  const S = synodic(p);
  const w = relativeMotion(p);
  if (isInner(p)) {
    const t = Math.acos(p.a) / RAD / w;
    return [
      { id: 'unten', tau: 0 },
      { id: 'welong', tau: t },
      { id: 'oben', tau: S / 2 },
      { id: 'oelong', tau: -t },
    ];
  }
  const t = Math.acos(1 / p.a) / RAD / w;
  return [
    { id: 'opposition', tau: 0 },
    { id: 'oquad', tau: t },
    { id: 'konjunktion', tau: S / 2 },
    { id: 'wquad', tau: -t },
  ];
}

/** Größte Elongation eines inneren Planeten bei Kreisbahnen: sin e = a. */
export const maxElongation = (p: Planet): number => Math.asin(Math.min(1, p.a)) / RAD;

/** Nächstgelegene besondere Stellung innerhalb von `tol` Tagen, sonst null. */
export function configurationAt(p: Planet, tau: number, tol: number): ConfigId | null {
  const S = synodic(p);
  const wrapped = (x: number) => ((((x + S / 2) % S) + S) % S) - S / 2;
  for (const c of configurations(p)) if (Math.abs(wrapped(tau - c.tau)) <= tol) return c.id;
  return null;
}

/** Entfernung bei τ = 0 (Opposition bzw. untere Konjunktion) in AE. */
export const alignDistance = (p: Planet): number => Math.abs(p.a - 1);

/** Bahngeschwindigkeit in km/s. */
export const orbitalSpeed = (a: number, Tdays: number): number => (2 * Math.PI * a * AU_KM) / (Tdays * 86400);

/* ---------------- Phasen ---------------- */

export type Weltbild = 'kopernikus' | 'ptolemaeus';

/** Abstand des ptolemäischen Epizykel-Mittelpunkts von der Erde in Einheiten Erde–Sonne. */
export const PTOLEMY_C = 0.55;

export interface Phase {
  /** Entfernung Erde–Venus in AE (beim ptolemäischen Modell Einheit Erde–Sonne). */
  dist: number;
  /** Phasenwinkel am Planeten zwischen Sonne und Erde in Grad. */
  angle: number;
  /** Beleuchteter Anteil der sichtbaren Scheibe, 0 … 1. */
  lit: number;
  /** Scheinbarer Durchmesser in Bogensekunden. */
  size: number;
  elong: number;
  east: boolean;
}

/** Venus im Blick von der Erde, im heliozentrischen oder im (vereinfachten) ptolemäischen Modell. */
export function venusPhase(tau: number, model: Weltbild): Phase {
  const p = PLANETS.venus;
  const e = earthPos(tau);
  const d = geoVector(p, tau, FLAT);
  const scale = model === 'ptolemaeus' ? PTOLEMY_C : 1;
  const v: Vec3 = [d[0] * scale, d[1] * scale, d[2] * scale];
  const toEarth: Vec3 = [-v[0], -v[1], -v[2]];
  // Sonne von der Erde aus: −e. Richtung Venus → Sonne: (−e) − v.
  const toSun: Vec3 = [-e[0] - v[0], -e[1] - v[1], -e[2] - v[2]];
  const c = (toSun[0] * toEarth[0] + toSun[1] * toEarth[1] + toSun[2] * toEarth[2]) / (Math.hypot(...toSun) * Math.hypot(...toEarth));
  const angle = Math.acos(Math.max(-1, Math.min(1, c))) / RAD;
  const dist = Math.hypot(...v);
  return {
    dist,
    angle,
    lit: (1 + Math.cos(angle * RAD)) / 2,
    size: VENUS_ARCSEC_1AU / dist,
    elong: elongation(p, tau, FLAT),
    east: isEast(p, tau, FLAT),
  };
}

/** Grobes Helligkeitsmaß: beleuchteter Anteil durch Abstand² (ohne Streueigenschaften). */
export const brightness = (ph: Pick<Phase, 'lit' | 'dist'>): number => ph.lit / (ph.dist * ph.dist);

/* ---------------- Geozentrisches Modell ---------------- */

export interface Epicycle {
  /** Radius des Trägerkreises (Deferent) in AE. */
  deferent: number;
  /** Radius des Aufsatzkreises (Epizykel) in AE. */
  epicycle: number;
  /** Mittelpunkt des Epizykels (relativ zur Erde). */
  center: Vec3;
  /** Ort des Planeten (relativ zur Erde). */
  pos: Vec3;
}

/**
 * Deferent und Epizykel, in der Ebene. Äußere Planeten: Deferent mit dem Bahnradius des Planeten,
 * Epizykel spiegelt die Erdbewegung. Innere Planeten: Deferent ist die scheinbare Sonnenbahn,
 * Epizykel mit dem Bahnradius des Planeten.
 */
export function epicycle(p: Planet, tau: number): Epicycle {
  const e = earthPos(tau);
  const q = planetPos(p, tau, FLAT);
  const center: Vec3 = isInner(p) ? [-e[0], -e[1], 0] : [q[0], q[1], 0];
  const arm: Vec3 = isInner(p) ? [q[0], q[1], 0] : [-e[0], -e[1], 0];
  return {
    deferent: isInner(p) ? 1 : p.a,
    epicycle: isInner(p) ? p.a : 1,
    center,
    pos: [center[0] + arm[0], center[1] + arm[1], 0],
  };
}

/* ---------------- Angezeigte Werte ---------------- */

const round = (x: number, d: number): number => {
  const f = 10 ** d;
  return Math.round(x * f) / f + 0;
};

export interface ShownRetro {
  start: number;
  end: number;
  days: number;
  lonStart: number;
  lonEnd: number;
  arc: number;
}

/**
 * Gerundete Angaben zur Rückläufigkeit, bei denen die Differenzen aufgehen: Dauer = Ende − Anfang
 * und Bogen = Δλ(Anfang) − Δλ(Ende), jeweils aus den angezeigten Zahlen (Zeiten auf 0,1 d, Winkel auf 0,1°).
 */
export function shownRetro(p: Planet, o: Orientation = DEFAULT_ORIENT): ShownRetro {
  const r = retrograde(p, o);
  const start = round(r.start, 1);
  const end = round(r.end, 1);
  const lonStart = round(deltaLon(p, r.start, o), 1);
  const lonEnd = round(deltaLon(p, r.end, o), 1);
  return { start, end, days: round(end - start, 1), lonStart, lonEnd, arc: round(lonStart - lonEnd, 1) };
}

/* ---------------- Fenster ---------------- */

/** Zeitfenster (Tage) um τ = 0, das die Ansichten zeigen. */
export const windowOf = (p: Planet): number => ({ merkur: 60, venus: 100, mars: 150, jupiter: 180, saturn: 200, uranus: 210, neptun: 220 })[p.id];

export const T_MIN = -400;
export const T_MAX = 400;
