/**
 * Laser: Rechenlogik ohne Zeichnen.
 * Konstanten (SI, exakt festgelegt seit 2019): h, c, e, k. Alle anderen Zahlen sind
 * gerundete Lehrbuchwerte; Modellannahmen stehen an der jeweiligen Stelle.
 */
import { seededRandom } from '../../../sim-core';

export const H = 6.62607015e-34;
export const C = 299_792_458;
export const E_CHARGE = 1.602176634e-19;
export const K_B = 1.380649e-23;
/** h·c in eV·nm (≈ 1239,84). */
export const HC_EV_NM = (H * C) / E_CHARGE / 1e-9;

/** Zahl aus einem (möglicherweise kaputten) Link auf einen Bereich begrenzen. */
export function bounded(x: unknown, min: number, max: number, fallback: number): number {
  const n = typeof x === 'number' ? x : Number(x);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

/** Auf `d` Nachkommastellen runden (wie angezeigt, damit Summen aufgehen). */
export const roundTo = (x: number, d: number): number => Math.round((x + Number.EPSILON * Math.sign(x)) * 10 ** d) / 10 ** d;

/** Photonenenergie in eV zur Wellenlänge in nm. */
export const photonEnergy = (lambdaNm: number): number => HC_EV_NM / lambdaNm;

/* ---------------- Atom und Licht ---------------- */

export const TRANSITIONS = {
  hene: { nm: 632.8, de: 'Helium-Neon', en: 'helium–neon', color: 'red' },
  rubin: { nm: 694.3, de: 'Rubin', en: 'ruby', color: 'red' },
  ndyag: { nm: 1064, de: 'Nd:YAG', en: 'Nd:YAG', color: 'infrared' },
} as const;
export type TransitionId = keyof typeof TRANSITIONS;
export const transitionOf = (id: unknown): TransitionId => (typeof id === 'string' && Object.hasOwn(TRANSITIONS, id) ? (id as TransitionId) : 'hene');

export type Process = 'abs' | 'spon' | 'stim';
export const processOf = (id: unknown): Process => (id === 'spon' || id === 'stim' ? id : 'abs');
export type PhotonKind = 'match' | 'high' | 'low';
export const photonKindOf = (id: unknown): PhotonKind => (id === 'high' || id === 'low' ? id : 'match');

/** Energie des eintreffenden Photons: passend oder deutlich (10 %) daneben. */
export function incomingEnergy(gap: number, kind: PhotonKind): number {
  return kind === 'match' ? gap : kind === 'high' ? gap * 1.1 : gap * 0.9;
}

export interface Balance {
  /** Atom angeregt vor und nach dem Vorgang. */
  before: boolean;
  after: boolean;
  /** Zahl der Photonen vorher und nachher. */
  photonsIn: number;
  photonsOut: number;
  /** Energie je Photon (eintreffend bzw. ausgesandt) in eV. */
  photon: number;
  gap: number;
  /** Ob der Vorgang überhaupt stattfindet. */
  happens: boolean;
}

/**
 * Was bei einem Vorgang passiert. Ein Photon unpassender Energie läuft ungestört weiter
 * (Modell: scharfes Niveau, Linienbreite vernachlässigt).
 */
export function interact(process: Process, gap: number, kind: PhotonKind): Balance {
  if (process === 'spon') return { before: true, after: false, photonsIn: 0, photonsOut: 1, photon: gap, gap, happens: true };
  const photon = incomingEnergy(gap, kind);
  const happens = kind === 'match';
  const before = process === 'stim';
  return { before, after: happens ? !before : before, photonsIn: 1, photonsOut: happens ? (process === 'stim' ? 2 : 0) : 1, photon, gap, happens };
}

/** Energie-Bilanz mit den angezeigten (gerundeten) Zahlen, Summe links = Summe rechts. */
export function energyBook(b: Balance): { atomIn: number; lightIn: number; atomOut: number; lightOut: number; totalIn: number; totalOut: number } {
  const g = roundTo(b.gap, 2);
  const ph = roundTo(b.photon, 2);
  const atomIn = b.before ? g : 0;
  const atomOut = b.after ? g : 0;
  const lightIn = b.photonsIn * ph;
  const lightOut = b.photonsOut * ph;
  return { atomIn, lightIn, atomOut, lightOut, totalIn: roundTo(atomIn + lightIn, 2), totalOut: roundTo(atomOut + lightOut, 2) };
}

/** Richtung (Grad) eines spontan ausgesandten Photons für den Versuch `n`: zufällig, aber wiederholbar. */
export function emissionAngle(n: number): number {
  const r = seededRandom(Math.floor(bounded(n, 1, 999, 1)) * 131 + 7);
  r();
  return Math.floor(r() * 360);
}

/* ---------------- Besetzung der Niveaus ---------------- */

/** Boltzmann-Verhältnis N₂/N₁ im thermischen Gleichgewicht (gleiche Entartung angenommen). */
export function boltzmannRatio(gapEv: number, T: number): number {
  return Math.exp(-(gapEv * E_CHARGE) / (K_B * Math.max(1, T)));
}

export type System = 'therm' | '2' | '3' | '4';
export const systemOf = (id: unknown): System => (id === '2' || id === '3' || id === '4' ? id : 'therm');

export interface PumpState {
  sys: System;
  /** Pumprate in Einheiten der spontanen Emissionsrate des oberen Laserniveaus. */
  w: number;
  /** Entleerrate des unteren Niveaus beim Vier-Niveau-System (gleiche Einheit). */
  g1: number;
  T: number;
  gap: number;
}

export interface Populations {
  /** Anteile: Grundzustand (nur 4 Niveaus), unteres und oberes Laserniveau; Summe 1. */
  ground: number;
  lower: number;
  upper: number;
  /** Oberes minus unteres Laserniveau. */
  inversion: number;
}

/**
 * Gleichgewicht der Ratengleichungen. Annahmen: das Pumpniveau leert sich sehr schnell,
 * gleiche Entartung, keine stimulierte Emission durch Laserlicht (Resonator aus).
 * 2 Niveaus: Pumpen regt an und stößt gleich stark stimuliert ab: N₂ = w/(1 + 2w) < ½.
 * 3 Niveaus: N₂ = w/(1 + w). 4 Niveaus: N₂ = w/(1 + w·(1 + 1/g1)), N₁ = N₂/g1.
 */
export function populations(s: PumpState): Populations {
  let ground = 0;
  let lower: number;
  let upper: number;
  if (s.sys === 'therm') {
    const r = boltzmannRatio(s.gap, s.T);
    upper = r / (1 + r);
    lower = 1 - upper;
  } else if (s.sys === '2') {
    upper = s.w / (1 + 2 * s.w);
    lower = 1 - upper;
  } else if (s.sys === '3') {
    upper = s.w / (1 + s.w);
    lower = 1 - upper;
  } else {
    const g1 = Math.max(0.01, s.g1);
    upper = s.w / (1 + s.w * (1 + 1 / g1));
    lower = upper / g1;
    ground = 1 - upper - lower;
  }
  return { ground, lower, upper, inversion: upper - lower };
}

/** Prozente mit `d` Stellen, die zusammen genau 100 ergeben (Verfahren der größten Reste). */
export function percentShares(shares: readonly number[], d = 1): number[] {
  const unit = 100 * 10 ** d;
  const raw = shares.map((x) => x * unit);
  const out = raw.map((x) => Math.floor(x + 1e-9));
  let rest = unit - out.reduce((a, b) => a + b, 0);
  const order = raw.map((x, i) => [x - out[i]!, i] as const).sort((a, b) => b[0] - a[0]);
  for (const [, i] of order) {
    if (rest <= 0) break;
    out[i] = out[i]! + 1;
    rest--;
  }
  return out.map((x) => x / 10 ** d);
}

/** Kleinste Pumprate mit Inversion (`null`: nie). */
export function inversionPump(sys: System, g1: number): number | null {
  if (sys === '3') return 1;
  if (sys === '4' && g1 > 1) return 0;
  return null;
}

/* ---------------- Resonator ---------------- */

/** Sonstige Verluste je Umlauf (Annahme: 0,5 %). */
export const LOSS = 0.005;
/** Breite (FWHM) der Verstärkungskurve: Doppler-Breite eines He-Ne-Lasers, etwa 1,5 GHz. */
export const GAIN_WIDTH_HZ = 1.5e9;

/** Faktor je Umlauf: zweimal durch das Medium, zwei Spiegel (einer als 100 % angenommen), Verluste. */
export function roundFactor(gain: number, R: number, loss = LOSS): number {
  return R * (1 - loss) * (1 + gain) ** 2;
}

/** Verstärkung je Durchgang, bei der Verstärkung und Verluste gleich sind. */
export function thresholdGain(R: number, loss = LOSS): number {
  return 1 / Math.sqrt(R * (1 - loss)) - 1;
}

/** Sättigung: Viel Licht verbraucht die Inversion, die Verstärkung sinkt: g = g₀/(1 + I). */
export const saturatedGain = (g0: number, I: number): number => g0 / (1 + I);

/** Gleichgewichtsintensität im Resonator (in Einheiten der Sättigungsintensität). */
export function steadyIntensity(g0: number, R: number, loss = LOSS): number {
  return Math.max(0, g0 / thresholdGain(R, loss) - 1);
}

/** Ausgekoppelte Leistung (relativ): Anteil 1 − R der Intensität im Resonator. */
export const outputRel = (g0: number, R: number, loss = LOSS): number => (1 - R) * steadyIntensity(g0, R, loss);

/** Startlicht: etwas spontane Emission in Strahlrichtung (relativ). */
export const SEED = 1e-6;

/** Intensität nach jedem Umlauf, beginnend bei der spontanen Emission. */
export function roundTrips(g0: number, R: number, count: number): number[] {
  const out = [SEED];
  let I = SEED;
  for (let i = 0; i < count; i++) {
    I = I * roundFactor(saturatedGain(g0, I), R) + SEED;
    out.push(I);
  }
  return out;
}

/** Dauer eines Umlaufs (hin und zurück) in Sekunden bei der Länge L (m). */
export const roundTripTime = (L: number): number => (2 * L) / C;

/** Abstand der longitudinalen Moden in Hz. */
export const modeSpacing = (L: number): number => C / (2 * L);

/** Verstärkung bei der Frequenzabweichung `d` von der Linienmitte (Gaußkurve). */
export const lineGain = (g0: number, d: number, width = GAIN_WIDTH_HZ): number => g0 * Math.exp(-4 * Math.LN2 * (d / width) ** 2);

/** Ordnungen k (bezogen auf eine Mode in der Linienmitte), die über der Schwelle liegen. */
export function lasingModes(g0: number, R: number, L: number): number[] {
  const gth = thresholdGain(R);
  if (g0 <= gth) return [];
  const spacing = modeSpacing(L);
  const half = (GAIN_WIDTH_HZ / 2) * Math.sqrt(Math.log(g0 / gth) / Math.LN2);
  const k = Math.floor(half / spacing);
  return Array.from({ length: 2 * k + 1 }, (_, i) => i - k);
}

/** Spiegelreflexion mit der größten Ausgangsleistung (abgetastet in 0,1-%-Schritten). */
export function bestReflectance(g0: number): number | null {
  let best: number | null = null;
  let value = 0;
  for (let i = 900; i <= 999; i++) {
    const v = outputRel(g0, i / 1000);
    if (v > value + 1e-12) [best, value] = [i / 1000, v];
  }
  return best;
}

/* ---------------- Lichtquellen ---------------- */

export type Source = 'lamp' | 'led' | 'laser';
export const sourceOf = (id: unknown): Source => (id === 'lamp' || id === 'led' ? id : 'laser');

/** Gleiche Lichtleistung für den Vergleich (Annahme): 5 mW. */
export const LIGHT_POWER_W = 0.005;
/** Halber Öffnungswinkel der LED mit Linse (Annahme). */
export const LED_HALF_ANGLE = (15 * Math.PI) / 180;
/** Durchmesser der LED-Linse in m. */
export const LED_SIZE = 0.005;

/** Mittenwellenlänge (nm) und Linienbreite (nm); Lampe und LED sind Richtwerte. */
export const SPECTRA: Record<Source, { nm: number; width: number }> = {
  lamp: { nm: 600, width: 500 },
  led: { nm: 630, width: 20 },
  // He-Ne: Δλ = λ²·Δν/c mit Δν = 1,5 GHz
  laser: { nm: 632.8, width: ((632.8e-9) ** 2 * GAIN_WIDTH_HZ) / C / 1e-9 },
};

/** Kohärenzlänge l ≈ λ²/Δλ in m. */
export function coherenceLength(src: Source): number {
  const s = SPECTRA[src];
  return (s.nm * 1e-9) ** 2 / (s.width * 1e-9);
}

/** Voller Öffnungswinkel eines idealen (Gauß-)Strahls mit Durchmesser d0 (m): θ = 4λ/(π·d0). */
export const divergence = (lambdaM: number, d0: number): number => (4 * lambdaM) / (Math.PI * d0);

/** Durchmesser des Lichtflecks in m in der Entfernung D; `null`: strahlt in alle Richtungen. */
export function spotDiameter(src: Source, D: number, d0: number): number | null {
  if (src === 'lamp') return null;
  if (src === 'led') return LED_SIZE + 2 * D * Math.tan(LED_HALF_ANGLE);
  return Math.hypot(d0, divergence(SPECTRA.laser.nm * 1e-9, d0) * D);
}

/** Mittlere Bestrahlungsstärke in W/m² bei gleicher Lichtleistung. */
export function irradiance(src: Source, D: number, d0: number): number {
  const d = spotDiameter(src, D, d0);
  return d === null ? LIGHT_POWER_W / (4 * Math.PI * D * D) : LIGHT_POWER_W / (Math.PI * (d / 2) ** 2);
}

/** Relative Intensität (0 bis 1) im Spektrum: Lampe nach Planck (2700 K), LED als Glockenkurve, Laser als Linie. */
export function spectrumRel(src: Source, nm: number): number {
  if (src === 'led') return Math.exp(-4 * Math.LN2 * ((nm - SPECTRA.led.nm) / SPECTRA.led.width) ** 2);
  if (src === 'laser') return Math.abs(nm - SPECTRA.laser.nm) < 1.5 ? 1 : 0;
  const planck = (l: number): number => {
    const m = l * 1e-9;
    return 1 / (m ** 5 * (Math.exp((H * C) / (m * K_B * 2700)) - 1));
  };
  return planck(nm) / planck(800);
}

/* ---------------- Anwendungen ---------------- */

export type Use = 'dist' | 'moon' | 'scan' | 'cut';
export const useOf = (id: unknown): Use => (id === 'moon' || id === 'scan' || id === 'cut' ? id : 'dist');

/** Mittlere Entfernung Erde–Mond in m. */
export const MOON_M = 3.844e8;
/** Laufzeit hin und zurück in s. */
export const echoTime = (d: number): number => (2 * d) / C;
/** Entfernung aus der Laufzeit. */
export const distanceFromTime = (t: number): number => (C * t) / 2;

/** Strichmuster des Beispiel-Codes (true = schwarz), keine echte Kennzeichnung. */
export const BARS: readonly boolean[] = '1101001110010110001011011100100110101'.split('').map((x) => x === '1');
/** Reflexion an der Stelle u (0 bis 1): weiß reflektiert viel, schwarz wenig. */
export function reflectance(u: number): number {
  const i = Math.floor(bounded(u, 0, 0.9999, 0) * BARS.length);
  return BARS[i] ? 0.05 : 0.8;
}

/** Leistungsdichte in W/m² eines Strahls der Leistung P (W) mit Durchmesser d (m). */
export const powerDensity = (P: number, d: number): number => P / (Math.PI * (d / 2) ** 2);
/** Sonnenlicht am Boden (Richtwert) in W/m². */
export const SUN_W_M2 = 1000;

/* ---------------- Sicherheit ---------------- */

export type LaserClass = '1' | '2' | '3R' | '3B' | '4';
/** Leistungen zur Auswahl in mW (sichtbares Dauerlicht). */
export const POWERS = ['0.2', '1', '5', '50', '500', '2000'] as const;
export const powerOf = (id: unknown): number => ((POWERS as readonly string[]).includes(String(id)) ? Number(id) : 1);

/**
 * Stark vereinfachte Klasseneinteilung nach DIN EN 60825-1 für sichtbares Dauerlicht
 * (400–700 nm) eines punktförmigen, gebündelten Strahls. Entwurf: maßgeblich sind Norm
 * und Geräteschild. Die Klassen 1M und 2M (mit optischen Instrumenten) fehlen hier.
 */
export function classOf(mW: number): LaserClass {
  if (mW <= 0.39) return '1';
  if (mW <= 1) return '2';
  if (mW <= 5) return '3R';
  if (mW <= 500) return '3B';
  return '4';
}

/** Annahme: Durchmesser des Bildes, das ein gebündelter Strahl auf der Netzhaut erzeugt. */
export const RETINA_SPOT_M = 20e-6;
/** Bildweite des Auges (etwa 17 mm) und scheinbarer Durchmesser der Sonne (0,0093 rad). */
export const EYE_F = 0.017;
export const SUN_ANGLE = 0.0093;

/** Bestrahlungsstärke auf der Netzhaut durch einen Strahl (ganz in die Pupille). */
export const retinaLaser = (mW: number): number => powerDensity(mW / 1000, RETINA_SPOT_M);

/** Ebenso beim Blick in die Sonne mit Pupillendurchmesser `pupil` (m). */
export function retinaSun(pupil: number): number {
  const power = SUN_W_M2 * Math.PI * (pupil / 2) ** 2;
  return powerDensity(power, EYE_F * SUN_ANGLE);
}
