/**
 * Rechenlogik „Stoßtheorie und Aktivierungsenergie“: Zünden eines Gemischs
 * (Wärmebilanz mit Arrhenius-Geschwindigkeit), Einzelstoß mit Energie und
 * Ausrichtung, Energieverteilung (Maxwell-Boltzmann) und Arrhenius-Auswertung.
 *
 * Energien in kJ/mol, Temperaturen in K (Eingaben in °C werden umgerechnet).
 */
import {
  activationEnergy,
  arrhenius,
  arrheniusFactor,
  fractionAbove,
  GAS_CONSTANT,
  molarMass,
  parseEquation,
  reactionEnergetics,
  type EnergyStage,
} from '../../../sim-core/chem';

export type Localized = { de: string; en: string };
const L = (de: string, en: string): Localized => ({ de, en });

/** °C → K */
export const K0 = 273.15;
/** Raumtemperatur (K) */
export const T_ROOM = 293.15;

/* ------------------------------------------------------------------ */
/* Zünden: Gemisch im Reagenzglas über dem Brenner                     */
/* ------------------------------------------------------------------ */

export const MIXTURES = ['fes', 'cuso4', 'knallgas'] as const;
export type MixtureId = (typeof MIXTURES)[number];

export interface Mixture {
  id: MixtureId;
  name: Localized;
  /** Gleichung in Kern-Schreibweise (mit Zuständen, soweit die Tabelle sie kennt) */
  equation: string;
  /** Reaktionsenthalpie (kJ/mol Formelumsatz) */
  dH: number;
  /** Herkunft von Δ_rH */
  dHSource: 'table' | 'lit';
  /** Bezug von Δ_rH, E_A und n, wenn nicht der Formelumsatz der Gleichung */
  basis?: Localized;
  /** Aktivierungsenergie im Modell (kJ/mol) */
  ea: number;
  /** Vorfaktor A (1/s, Modell) */
  A: number;
  /** Stoffmenge Formelumsatz in der Probe (mol) */
  n: number;
  /** Wärmekapazität der Probe samt Glas (J/K, Modell) */
  C: number;
  /** Wärmeabgabe an die Umgebung (W/K, Modell) */
  h: number;
  /** Heizen von unten (Brenner) oder Zünden an der Öffnung (Flamme an das Glas halten) */
  ignition: 'heat' | 'flame';
  /** Farben vorher/nachher (Stofffarben) */
  colors: [string, string];
}

/** Heizleistung des Brenners an der Probe (W, Modell) */
export const BURNER_POWER = 40;
/** Temperatur, auf die die Flamme an der Öffnung das Gas bringt (K) */
export const FLAME_T = 900;
/** Länge des gerechneten Ablaufs (s) */
export const IGNITE_T = 90;
/** Abstand der gespeicherten Werte (s) */
export const IGNITE_DT = 0.1;

/** Δ_rH aus der Kern-Tabelle (Satz von Hess) */
export function tableEnthalpy(eq: string): number {
  return reactionEnergetics(parseEquation(eq)).dH;
}

/** Vorfaktor für das Entwässern (1/s, Modell) */
const CUSO4_A = 1e9;

export const MIXTURE: Record<MixtureId, Mixture> = {
  fes: {
    id: 'fes',
    name: L('Eisen und Schwefel', 'Iron and sulfur'),
    equation: 'Fe + S -> FeS',
    // Δ_fH(FeS) ≈ −100 kJ/mol (Literatur, gerundet); FeS fehlt in der Kern-Tabelle
    dH: -100,
    dHSource: 'lit',
    ea: 100,
    A: 2.5e7,
    n: 0.02,
    C: 2,
    h: 0.05,
    ignition: 'heat',
    colors: ['#8d8a6a', '#3b3b3f'],
  },
  cuso4: {
    id: 'cuso4',
    name: L('Kupfersulfat-Hydrat entwässern', 'Dehydrating copper sulfate hydrate'),
    equation: 'CuSO4·5H2O(s) -> CuSO4(s) + 5 H2O(g)',
    // je mol abgegebenes Wasser: Das Wasser geht in Stufen weg; je Schritt liegt der
    // Übergangszustand über den Produkten (E_A > Δ_rH), für die ganze Gleichung wäre
    // Δ_rH ≈ +299 kJ/mol größer als jede einzelne Aktivierungsenergie.
    dH: tableEnthalpy('CuSO4·5H2O(s) -> CuSO4(s) + 5 H2O(g)') / 5,
    dHSource: 'table',
    basis: L('je mol Wasser', 'per mol of water'),
    ea: 80,
    A: CUSO4_A,
    n: 0.05,
    C: 3,
    h: 0.05,
    ignition: 'heat',
    colors: ['#2f7fd0', '#eeeeea'],
  },
  knallgas: {
    id: 'knallgas',
    name: L('Knallgasprobe', 'Hydrogen pop test'),
    equation: '2 H2(g) + O2(g) -> 2 H2O(g)',
    dH: tableEnthalpy('2 H2(g) + O2(g) -> 2 H2O(g)'),
    dHSource: 'table',
    ea: 150,
    A: 6e10,
    n: 0.00027,
    C: 0.05,
    h: 0.02,
    ignition: 'flame',
    colors: ['#dfe8f1', '#dfe8f1'],
  },
};

export interface IgniteSetup {
  mix: MixtureId;
  /** Brenner bzw. Flamme bis zum Ende ('dauer') oder nur bis toff ('kurz') */
  heat: 'dauer' | 'kurz';
  /** Zeitpunkt, an dem die Wärmequelle entfernt wird (s) */
  toff: number;
}

export interface IgniteSample {
  t: number;
  /** Temperatur (K) */
  T: number;
  /** Umsatz 0…1 */
  x: number;
  /** Geschwindigkeit dx/dt (1/s) */
  r: number;
  /** Wärmequelle an? */
  on: boolean;
}

/** Geschwindigkeitskonstante des Gemischs bei T (1/s) */
export function mixK(m: Mixture, T: number): number {
  return arrhenius(m.A, m.ea, T);
}

/** Knallgas: Die Flamme wird von FLAME_AT bis FLAME_AT + FLAME_DUR an die Öffnung gehalten (s). */
export const FLAME_AT = 3;
export const FLAME_DUR = 1;

/** Ist die Wärmequelle zur Zeit t an? */
export function heaterOn(s: IgniteSetup, t: number): boolean {
  if (MIXTURE[s.mix].ignition === 'flame') return t >= FLAME_AT && t < FLAME_AT + FLAME_DUR;
  return s.heat === 'dauer' || t < s.toff;
}

/** Größte adiabatische Temperaturerhöhung (K): Reaktionswärme / Wärmekapazität */
export function adiabaticRise(m: Mixture): number {
  return (-m.dH * 1000 * m.n) / m.C;
}

/** Endtemperatur ohne Reaktion bei dauerndem Heizen (K) */
export function heatingLimit(m: Mixture): number {
  return T_ROOM + BURNER_POWER / m.h;
}

/**
 * Ablauf des Zündversuchs: C·dT/dt = P − h·(T − T_Raum) − Δ_rH·n·dx/dt,
 * dx/dt = k(T)·(1 − x). Explizit mit kleinen Schritten, die so gewählt
 * werden, dass sich Umsatz und Temperatur je Schritt nur wenig ändern.
 */
export function igniteRun(s: IgniteSetup, tEnd = IGNITE_T, dtOut = IGNITE_DT): IgniteSample[] {
  const m = MIXTURE[s.mix];
  let T = T_ROOM;
  let x = 0;
  let t = 0;
  const out: IgniteSample[] = [{ t: 0, T, x, r: 0, on: heaterOn(s, 0) }];
  let next = dtOut;
  while (t < tEnd - 1e-9) {
    const on = heaterOn(s, t);
    if (m.ignition === 'flame' && on) T = Math.max(T, FLAME_T);
    const r = mixK(m, T) * (1 - x);
    const P = m.ignition === 'heat' && on ? BURNER_POWER : 0;
    const dTdt = (P - m.h * (T - T_ROOM) - m.dH * 1000 * m.n * r) / m.C;
    // Schrittweite: höchstens 1 % Umsatz und 5 K je Schritt, höchstens 0,01 s
    let dt = Math.min(0.01, next - t);
    if (r > 0) dt = Math.min(dt, 0.01 / r);
    if (Math.abs(dTdt) > 0) dt = Math.min(dt, 5 / Math.abs(dTdt));
    dt = Math.max(dt, 1e-6);
    // Umsatz begrenzen und die Wärme aus dem tatsächlichen Umsatz rechnen (Energiebilanz)
    const dx = Math.min(1 - x, r * dt);
    x += dx;
    T = Math.max(T_ROOM - 1e-9, T + ((P - m.h * (T - T_ROOM)) * dt - m.dH * 1000 * m.n * dx) / m.C);
    t += dt;
    if (t >= next - 1e-9) {
      out.push({ t: next, T, x, r: mixK(m, T) * (1 - x), on: heaterOn(s, t) });
      next += dtOut;
    }
  }
  return out;
}

/** Zeitpunkt, an dem der Umsatz erstmals frac erreicht (s), sonst null */
export function timeToConversion(run: readonly IgniteSample[], frac: number): number | null {
  const s = run.find((p) => p.x >= frac);
  return s ? s.t : null;
}

/** Höchste Temperatur im Ablauf (K) */
export function peakTemperature(run: readonly IgniteSample[]): number {
  return Math.max(...run.map((p) => p.T));
}

/** Wert zur Zeit t (Stützstelle davor) */
export function igniteAt(run: readonly IgniteSample[], t: number): IgniteSample {
  const i = Math.max(0, Math.min(run.length - 1, Math.round(t / IGNITE_DT)));
  return run[i]!;
}

/**
 * Zustand für die Ansicht: Reaktion läuft (Geschwindigkeit nennenswert),
 * läuft von selbst weiter (ohne Wärmequelle), ist beendet oder steht.
 */
export function igniteState(s: IgniteSample, mix: Mixture): 'cold' | 'running' | 'self' | 'stopped' | 'done' {
  if (s.x >= 0.99) return 'done';
  const active = s.r > 0.005;
  if (active) return s.on ? 'running' : 'self';
  if (s.x > 0.01 && !s.on) return 'stopped';
  return mix.dH > 0 && s.x > 0.01 ? 'running' : 'cold';
}

/* ------------------------------------------------------------------ */
/* Einzelstoß                                                           */
/* ------------------------------------------------------------------ */

export const COLLISIONS = ['no2co', 'o3no', 'h2i2'] as const;
export type CollisionId = (typeof COLLISIONS)[number];

export const ORIENTATIONS = ['gut', 'ende', 'seite'] as const;
export type Orientation = (typeof ORIENTATIONS)[number];

export interface CollisionReaction {
  id: CollisionId;
  equation: string;
  /** die beiden stoßenden Teilchen */
  a: string;
  b: string;
  /** Aktivierungsenergie (kJ/mol, Literatur, gerundet) */
  ea: number;
  dH: number;
  /** Was die passende Ausrichtung ist */
  fit: Localized;
}

export const COLLISION: Record<CollisionId, CollisionReaction> = {
  no2co: {
    id: 'no2co',
    equation: 'NO2(g) + CO(g) -> NO(g) + CO2(g)',
    a: 'NO2',
    b: 'CO',
    ea: 134,
    dH: tableEnthalpy('NO2(g) + CO(g) -> NO(g) + CO2(g)'),
    fit: L('Ein O-Atom des NO₂ trifft auf das C-Atom des CO.', 'An O atom of NO₂ hits the C atom of CO.'),
  },
  o3no: {
    id: 'o3no',
    equation: 'O3(g) + NO(g) -> NO2(g) + O2(g)',
    a: 'O3',
    b: 'NO',
    ea: 12,
    dH: tableEnthalpy('O3(g) + NO(g) -> NO2(g) + O2(g)'),
    fit: L('Ein äußeres O-Atom des O₃ trifft auf das N-Atom des NO.', 'An outer O atom of O₃ hits the N atom of NO.'),
  },
  h2i2: {
    id: 'h2i2',
    equation: 'H2(g) + I2(g) -> 2 HI(g)',
    a: 'H2',
    b: 'I2',
    ea: 165,
    dH: tableEnthalpy('H2(g) + I2(g) -> 2 HI(g)'),
    fit: L('H₂ und I₂ treffen sich Seite an Seite (parallel).', 'H₂ and I₂ meet side by side (parallel).'),
  },
};

/** Reduzierte Masse der Stoßpartner (kg/mol) */
export function reducedMass(rx: CollisionReaction): number {
  const ma = molarMass(rx.a);
  const mb = molarMass(rx.b);
  return (ma * mb) / (ma + mb) / 1000;
}

/** Relativgeschwindigkeit (m/s) für die Stoßenergie e (kJ/mol): ½ μ v² = E */
export function relativeSpeed(rx: CollisionReaction, e: number): number {
  return Math.sqrt((2 * e * 1000) / reducedMass(rx));
}

/** Mittlere Relativgeschwindigkeit bei T (K): √(8RT/(πμ)) */
export function meanRelativeSpeed(rx: CollisionReaction, T: number): number {
  return Math.sqrt((8 * GAS_CONSTANT * T) / (Math.PI * reducedMass(rx)));
}

/** Wirksam, wenn die Ausrichtung passt und die Energie mindestens E_A ist */
export function effectiveCollision(rx: CollisionReaction, e: number, o: Orientation): boolean {
  return o === 'gut' && e >= rx.ea;
}

/** Warum ein Stoß nicht wirksam ist */
export function collisionVerdict(rx: CollisionReaction, e: number, o: Orientation): 'ok' | 'energy' | 'orientation' | 'both' {
  const enough = e >= rx.ea;
  if (o === 'gut') return enough ? 'ok' : 'energy';
  return enough ? 'orientation' : 'both';
}

/** Energiediagramm: Edukte (0), Übergangszustand (E_A), Produkte (Δ_rH) */
export function collisionProfile(ea: number, dH: number): EnergyStage[] {
  return [
    { kind: 'state', energy: 0 },
    { kind: 'ts', energy: ea },
    { kind: 'state', energy: dH },
  ];
}

/** Aktivierungsenergie der Rückreaktion */
export function reverseEa(ea: number, dH: number): number {
  return ea - dH;
}

/** Wie hoch die Kugel im Energiediagramm kommt (Anteil von E_A, höchstens 1) */
export function climbFraction(e: number, ea: number): number {
  return ea <= 0 ? 1 : Math.max(0, Math.min(1, e / ea));
}

/** Zufallszahlen (xorshift), reproduzierbar */
export function rng(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

/**
 * Zufallsstoß bei T: Die Stoßenergie längs der Verbindungslinie ist
 * exponentialverteilt (Anteil mit E ≥ E₀ ist e^(−E₀/RT)), die Ausrichtung
 * ist zufällig eine der drei.
 */
export function randomCollision(T: number, rand: () => number): { e: number; o: Orientation } {
  const e = (-GAS_CONSTANT * T * Math.log(Math.max(1e-12, rand()))) / 1000;
  const o = ORIENTATIONS[Math.min(2, Math.floor(rand() * 3))]!;
  return { e, o };
}

/** Anteil der Stöße mit E ≥ E_A längs der Verbindungslinie */
export function collisionFractionAbove(ea: number, T: number): number {
  return Math.exp((-ea * 1000) / (GAS_CONSTANT * T));
}

/* ------------------------------------------------------------------ */
/* Energieverteilung                                                    */
/* ------------------------------------------------------------------ */

/** Dichte der Energieverteilung (Maxwell-Boltzmann, 3D) in 1/(kJ/mol) */
export function mbDensity(e: number, T: number): number {
  if (e <= 0) return 0;
  const rt = (GAS_CONSTANT * T) / 1000;
  return (2 / Math.sqrt(Math.PI)) * Math.pow(rt, -1.5) * Math.sqrt(e) * Math.exp(-e / rt);
}

/** Häufigste Energie (kJ/mol): ½RT */
export function mostProbableEnergy(T: number): number {
  return (0.5 * GAS_CONSTANT * T) / 1000;
}

/** Mittlere Energie (kJ/mol): 3/2 RT */
export function meanEnergy(T: number): number {
  return (1.5 * GAS_CONSTANT * T) / 1000;
}

/** Anteil über E_A (aus dem Kern) */
export function aboveEa(ea: number, T: number): number {
  return fractionAbove(ea, T);
}

/** Energie, unter der der Anteil p der Teilchen liegt (kJ/mol), durch Halbieren */
export function energyQuantile(p: number, T: number): number {
  let lo = 0;
  let hi = (60 * GAS_CONSTANT * T) / 1000;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (1 - fractionAbove(mid, T) < p) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** n Teilchen mit den Energien der Quantile (i + ½)/n, aufsteigend */
export function particleEnergies(n: number, T: number): number[] {
  return Array.from({ length: n }, (_, i) => energyQuantile((i + 0.5) / n, T));
}

/** Anteil in Zahlen „x von 10^k Teilchen“: wählt k so, dass x ≥ 1 ist */
export function perPower(frac: number): { count: number; power: number } {
  if (frac <= 0) return { count: 0, power: 0 };
  let power = 2;
  while (frac * Math.pow(10, power) < 1 && power < 60) power++;
  return { count: frac * Math.pow(10, power), power };
}

/** Vergrößerungsfaktor (Zehnerpotenz) für den Ausschnitt ab E_A */
export function tailZoom(ea: number, T: number, peak: number): number {
  const d = mbDensity(ea, T);
  if (d <= 0) return 1;
  const k = Math.ceil(Math.log10((0.35 * peak) / d));
  return Math.pow(10, Math.max(0, k));
}

/* ------------------------------------------------------------------ */
/* Arrhenius                                                            */
/* ------------------------------------------------------------------ */

export const DATASETS = ['n2o5', 'hi', 'modell'] as const;
export type DatasetId = (typeof DATASETS)[number];

export interface Dataset {
  id: DatasetId;
  name: Localized;
  equation: string;
  /** Temperaturen (K) */
  T: number[];
  /** Geschwindigkeitskonstanten */
  k: number[];
  unit: string;
  source: 'lit' | 'model';
}

/** Vorfaktor der Modellreaktion (1/s) */
export const MODEL_A = 1e10;
/** Temperaturen der Modellreaktion (°C) */
export const MODEL_T = [10, 20, 30, 40, 50, 60];

export const DATA: Record<Exclude<DatasetId, 'modell'>, Dataset> = {
  n2o5: {
    id: 'n2o5',
    name: L('Zerfall von N₂O₅ (gelöst)', 'Decomposition of N₂O₅ (in solution)'),
    equation: '2 N2O5 -> 4 NO2 + O2',
    T: [25, 35, 45, 55, 65].map((c) => c + K0),
    k: [3.46e-5, 1.35e-4, 4.98e-4, 1.5e-3, 4.87e-3],
    unit: '1/s',
    source: 'lit',
  },
  hi: {
    id: 'hi',
    name: L('Zerfall von Iodwasserstoff', 'Decomposition of hydrogen iodide'),
    equation: '2 HI -> H2 + I2',
    T: [556, 575, 629, 666, 700],
    k: [3.52e-7, 1.22e-6, 3.02e-5, 2.19e-4, 1.16e-3],
    unit: 'L/(mol·s)',
    source: 'lit',
  },
};

/** Datensatz; die Modellreaktion hängt von E_A ab */
export function dataset(id: DatasetId, ea: number): Dataset {
  if (id !== 'modell') return DATA[id];
  const T = MODEL_T.map((c) => c + K0);
  return {
    id: 'modell',
    name: L('Modellreaktion', 'Model reaction'),
    equation: 'A -> B',
    T,
    k: T.map((t) => arrhenius(MODEL_A, ea, t)),
    unit: '1/s',
    source: 'model',
  };
}

/** Punkte der Arrhenius-Auftragung: (1/T in 1/K, ln k) */
export function arrheniusPoints(d: Dataset): [number, number][] {
  return d.T.map((t, i) => [1 / t, Math.log(d.k[i]!)]);
}

/** Ausgleichsgerade y = a + b·x mit Bestimmtheitsmaß */
export function linearFit(points: readonly [number, number][]): { a: number; b: number; r2: number } {
  const n = points.length;
  const mx = points.reduce((s, p) => s + p[0], 0) / n;
  const my = points.reduce((s, p) => s + p[1], 0) / n;
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const [x, y] of points) {
    sxx += (x - mx) ** 2;
    sxy += (x - mx) * (y - my);
    syy += (y - my) ** 2;
  }
  const b = sxx > 0 ? sxy / sxx : 0;
  const a = my - b * mx;
  const r2 = syy > 0 ? (sxy * sxy) / (sxx * syy) : 1;
  return { a, b, r2 };
}

/** E_A (kJ/mol) aus der Steigung von ln k gegen 1/T */
export function eaFromSlope(slope: number): number {
  return (-slope * GAS_CONSTANT) / 1000;
}

/** E_A (kJ/mol) aus zwei Messpunkten (Kern) */
export function eaTwoPoint(d: Dataset, i: number, j: number): number {
  return activationEnergy(d.k[i]!, d.T[i]!, d.k[j]!, d.T[j]!);
}

/** RGT-Faktor für +10 K bei E_A, ausgehend von T1 (K) */
export function rgtFactor(ea: number, T1 = T_ROOM): number {
  return arrheniusFactor(ea, T1, T1 + 10);
}

/** E_A, die zu einem Faktor f für T1 → T2 gehört (kJ/mol) */
export function eaForFactor(f: number, T1: number, T2: number): number {
  return (GAS_CONSTANT * Math.log(f)) / (1 / T1 - 1 / T2) / 1000;
}

/** Temperatur (K), bei der k einen Zielwert erreicht: k = A·e^(−E_A/RT) */
export function temperatureForK(A: number, ea: number, k: number): number {
  return (ea * 1000) / (GAS_CONSTANT * Math.log(A / k));
}
