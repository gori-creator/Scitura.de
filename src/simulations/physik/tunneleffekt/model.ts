/**
 * Tunneleffekt: Rechteckbarriere (stationäre Schrödinger-Gleichung), Rastertunnelmikroskop,
 * Alphazerfall (Gamow-Modell), Flash-Speicher, Tunneldiode und Kernfusion.
 *
 * Alle Rechnungen stehen hier; die Ansichten zeichnen nur.
 * Konstanten nach CODATA 2018 (physics.nist.gov/cuu/Constants).
 */
import { seededRandom } from '../../../sim-core';

export const HBAR = 1.054571817e-34; // J·s
export const M_E = 9.1093837015e-31; // kg
export const E_CHARGE = 1.602176634e-19; // C
/** ħ²/(2mₑ) in eV·nm². */
export const H2M = ((HBAR * HBAR) / (2 * M_E * E_CHARGE)) * 1e18;
/** Boltzmann-Konstante in eV/K. */
export const K_B = 8.617333262e-5;

/** Gültigen, endlichen Wert im Bereich liefern (kaputte Links). */
export function bounded(x: unknown, min: number, max: number, fallback: number): number {
  const v = typeof x === 'number' ? x : Number.NaN;
  return Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
}

/* ------------------------------------------------------------------ */
/* Teilchen                                                            */
/* ------------------------------------------------------------------ */

export const PARTICLES = {
  /** Masse in Elektronenmassen (CODATA 2018). */
  e: { mass: 1 },
  mu: { mass: 206.7682830 },
  p: { mass: 1836.15267343 },
} as const;
export type ParticleId = keyof typeof PARTICLES;
export const particleOf = (x: unknown): ParticleId => (x === 'mu' || x === 'p' ? x : 'e');

/* ------------------------------------------------------------------ */
/* Komplexe Zahlen                                                     */
/* ------------------------------------------------------------------ */

export type Cx = readonly [number, number];
const add = (a: Cx, b: Cx): Cx => [a[0] + b[0], a[1] + b[1]];
const sub = (a: Cx, b: Cx): Cx => [a[0] - b[0], a[1] - b[1]];
export const mul = (a: Cx, b: Cx): Cx => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const div = (a: Cx, b: Cx): Cx => {
  const d = b[0] * b[0] + b[1] * b[1];
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
};
const cexp = (a: Cx): Cx => {
  const m = Math.exp(a[0]);
  return [m * Math.cos(a[1]), m * Math.sin(a[1])];
};
export const abs2 = (a: Cx): number => a[0] * a[0] + a[1] * a[1];

/* ------------------------------------------------------------------ */
/* Rechteckbarriere                                                    */
/* ------------------------------------------------------------------ */

/** ħ²/(2m) in eV·nm² für ein Teilchen der Masse `mass` (in mₑ). */
export const h2m = (mass = 1): number => H2M / mass;

/** Wellenzahl außerhalb der Barriere, k = √(2mE)/ħ, in 1/nm. */
export const waveNumber = (E: number, mass = 1): number => Math.sqrt(Math.max(0, E) / h2m(mass));
/** Abklingkonstante in der Barriere, κ = √(2m(V−E))/ħ in 1/nm (0, wenn E ≥ V). */
export const kappa = (E: number, V: number, mass = 1): number => Math.sqrt(Math.max(0, V - E) / h2m(mass));
/** Wellenzahl über der Barriere, k′ = √(2m(E−V))/ħ in 1/nm (0, wenn E ≤ V). */
export const innerWaveNumber = (E: number, V: number, mass = 1): number => Math.sqrt(Math.max(0, E - V) / h2m(mass));
/** Wellenlänge 2π/k in nm. */
export const wavelength = (E: number, mass = 1): number => (2 * Math.PI) / waveNumber(E, mass);

/** Grenze, ab der E und V als gleich gelten. */
const EQUAL = 1e-9;
export type Regime = 'below' | 'equal' | 'above';
export const regimeOf = (E: number, V: number): Regime => (Math.abs(E - V) < EQUAL ? 'equal' : E < V ? 'below' : 'above');

/**
 * Natürlicher Logarithmus der Durchlasswahrscheinlichkeit nach den Lehrbuchformeln
 * (auch für sehr große κd ohne Überlauf).
 */
export function lnTransmission(E: number, V: number, d: number, mass = 1): number {
  if (!(E > 0) || !(V > 0) || !(d >= 0)) return Number.NaN;
  const regime = regimeOf(E, V);
  if (regime === 'equal') return -Math.log1p((V * d * d) / (4 * h2m(mass)));
  if (regime === 'above') {
    const s = Math.sin(innerWaveNumber(E, V, mass) * d);
    return -Math.log1p((V * V * s * s) / (4 * E * (E - V)));
  }
  const x = kappa(E, V, mass) * d;
  const pre = (V * V) / (4 * E * (V - E));
  // sinh²(x) = e^{2x}(1 − e^{−2x})²/4
  if (x > 20) return -(2 * x + Math.log(pre / 4));
  const s = Math.sinh(x);
  return -Math.log1p(pre * s * s);
}

export const transmission = (E: number, V: number, d: number, mass = 1): number => Math.exp(lnTransmission(E, V, d, mass));
export const log10T = (E: number, V: number, d: number, mass = 1): number => lnTransmission(E, V, d, mass) / Math.LN10;

/** Näherung für dicke Barrieren ohne Vorfaktor: T ≈ e^{−2κd} (nur E < V). */
export const approxExp = (E: number, V: number, d: number, mass = 1): number => Math.exp(-2 * kappa(E, V, mass) * d);
/** Vorfaktor 16E(V−E)/V² der genaueren Näherung. */
export const prefactor = (E: number, V: number): number => (E < V ? (16 * E * (V - E)) / (V * V) : Number.NaN);
/** Näherung mit Vorfaktor. */
export const approxFull = (E: number, V: number, d: number, mass = 1): number => prefactor(E, V) * approxExp(E, V, d, mass);

/** Kleinste Energie über der Barriere mit vollem Durchlass (n-te Resonanz: k′d = nπ). */
export const resonanceEnergy = (V: number, d: number, n: number, mass = 1): number => V + h2m(mass) * ((n * Math.PI) / d) ** 2;

export interface Barrier {
  E: number;
  V: number;
  d: number;
  /** Durchlass |t|² und Reflexion |r|², getrennt aus den Amplituden berechnet. */
  T: number;
  R: number;
  /** Wellenfunktion ψ(x) bei einlaufender Welle der Amplitude 1 (x in nm, Barriere 0 … d). */
  psi: (x: number) => Cx;
  /** Ableitung dψ/dx. */
  dpsi: (x: number) => Cx;
}

/**
 * Stationäre Lösung: links e^{ikx} + r·e^{−ikx}, in der Barriere A·e^{iqx} + B·e^{−iqx}
 * (bei E = V linear), rechts t·e^{ikx}. Stetigkeit von ψ und ψ′ an beiden Rändern.
 * Nur für κd bis etwa 300 (Elektronen der Simulation: höchstens etwa 25).
 */
export function solveBarrier(E: number, V: number, d: number, mass = 1): Barrier {
  const s = h2m(mass);
  const k = Math.sqrt(E / s);
  const regime = regimeOf(E, V);
  const diff = (E - V) / s;
  const q: Cx = diff >= 0 ? [Math.sqrt(diff), 0] : [0, Math.sqrt(-diff)];
  const i: Cx = [0, 1];
  const ik: Cx = [0, k];
  const iq = mul(i, q);
  const half: Cx = [0.5, 0];
  // erst rechts mit Amplitude 1, dann normieren
  const psiD = cexp(mul(ik, [d, 0]));
  const dpsiD = mul(ik, psiD);
  let inner: (x: number) => Cx;
  let dinner: (x: number) => Cx;
  if (regime === 'equal') {
    const p0 = sub(psiD, mul([d, 0], dpsiD));
    inner = (x) => add(p0, mul([x, 0], dpsiD));
    dinner = () => dpsiD;
  } else {
    const A = mul(mul(half, add(psiD, div(dpsiD, iq))), cexp(mul(iq, [-d, 0])));
    const B = mul(mul(half, sub(psiD, div(dpsiD, iq))), cexp(mul(iq, [d, 0])));
    inner = (x) => add(mul(A, cexp(mul(iq, [x, 0]))), mul(B, cexp(mul(iq, [-x, 0]))));
    dinner = (x) => mul(iq, sub(mul(A, cexp(mul(iq, [x, 0]))), mul(B, cexp(mul(iq, [-x, 0])))));
  }
  const psi0 = inner(0);
  const dpsi0 = dinner(0);
  const a = mul(half, add(psi0, div(dpsi0, ik)));
  const b = mul(half, sub(psi0, div(dpsi0, ik)));
  const t = div([1, 0], a);
  const r = mul(b, t);
  const psi = (x: number): Cx => {
    if (x < 0) return add(cexp(mul(ik, [x, 0])), mul(r, cexp(mul(ik, [-x, 0]))));
    if (x <= d) return mul(t, inner(x));
    return mul(t, cexp(mul(ik, [x, 0])));
  };
  const dpsi = (x: number): Cx => {
    if (x < 0) return mul(ik, sub(cexp(mul(ik, [x, 0])), mul(r, cexp(mul(ik, [-x, 0])))));
    if (x <= d) return mul(t, dinner(x));
    return mul(mul(ik, t), cexp(mul(ik, [x, 0])));
  };
  return { E, V, d, T: abs2(t), R: abs2(r), psi, dpsi };
}

/** Größtes und kleinstes |ψ|² vor der Barriere (teilweise stehende Welle). */
export function standingRange(R: number): { max: number; min: number } {
  const a = Math.sqrt(Math.max(0, R));
  return { max: (1 + a) ** 2, min: (1 - a) ** 2 };
}

/* ------------------------------------------------------------------ */
/* Zählversuch mit einzelnen Elektronen                                */
/* ------------------------------------------------------------------ */

export const SHOTS = 200;

/** Ergebnis für jedes einzelne Elektron (wahr = durchgekommen), aus der Versuchsnummer. */
export function shots(T: number, nr: number, count = SHOTS): boolean[] {
  const rand = seededRandom(Math.round(bounded(nr, 1, 999, 1)) * 104729 + 17);
  rand();
  return Array.from({ length: count }, () => rand() < T);
}

export const countThrough = (list: readonly boolean[]): number => list.reduce((n, x) => n + (x ? 1 : 0), 0);

/* ------------------------------------------------------------------ */
/* Rastertunnelmikroskop                                               */
/* ------------------------------------------------------------------ */

/** Länge der Abtastlinie in nm. */
export const SCAN_L = 3;
/** Abstand benachbarter Atome in nm (Modell). */
export const SPACING = 0.3;
/** Welligkeit der Elektronendichte über einer Atomreihe in nm (Modell, etwas übertrieben). */
export const CORRUGATION = 0.03;
/** Lage der Besonderheiten auf der Linie. */
export const VACANCY_X = 0.9;
export const FOREIGN_X = 1.8;
export const ADATOM_X = 2.4;
export const ADATOM_H = 0.12;
/** Faktor, um den das Fremdatom weniger Strom liefert (bei gleicher Höhe). */
export const FOREIGN_FACTOR = 0.35;
/** Bezugsabstand: bei s = 0,5 nm fließt im Modell 1 nA. */
export const REF_GAP = 0.5;
export const REF_CURRENT = 1;

export type StmMode = 'h' | 'i';
export const stmModeOf = (x: unknown): StmMode => (x === 'i' ? 'i' : 'h');

export const stmKappa = (phi: number): number => Math.sqrt(phi / H2M);
/** Faktor, um den der Strom steigt, wenn die Spitze um `ds` nm näher kommt. */
export const stmFactor = (phi: number, ds = 0.1): number => Math.exp(2 * stmKappa(phi) * ds);

const bump = (x: number, x0: number, w: number) => Math.exp(-(((x - x0) / w) ** 2));

/** Höhe der Elektronendichte (nm) über der mittleren Atomlage, ohne Fremdatom-Wirkung. */
export function surfaceHeight(x: number): number {
  let h = 0;
  for (let j = 0; j <= 10; j++) {
    const x0 = j * SPACING;
    if (Math.abs(x0 - VACANCY_X) < 1e-9) continue;
    h += CORRUGATION * bump(x, x0, 0.11);
  }
  h -= 0.05 * bump(x, VACANCY_X, 0.14);
  h += ADATOM_H * bump(x, ADATOM_X, 0.11);
  return h;
}

/** Zusätzlicher Faktor für die Elektronendichte (nur das Fremdatom weicht von 1 ab). */
export const density = (x: number): number => 1 - (1 - FOREIGN_FACTOR) * bump(x, FOREIGN_X, 0.12);

/** Höhe der Spitze (nm) bei konstanter Höhe: `gap` nm über der Atomreihe. */
export const flatTip = (gap: number): number => CORRUGATION + gap;

/** Strom in nA bei Spitzenhöhe `z` (nm) an der Stelle `x`. */
export function stmCurrent(x: number, z: number, phi: number): number {
  const gap = z - surfaceHeight(x);
  return REF_CURRENT * density(x) * Math.exp(-2 * stmKappa(phi) * (gap - REF_GAP));
}

/** Stromsollwert bei konstantem Strom (Abstand `gap` über glatter Oberfläche ohne Fremdatom). */
export const setCurrent = (gap: number, phi: number): number => REF_CURRENT * Math.exp(-2 * stmKappa(phi) * (gap - REF_GAP));

/** Höhe der Spitze bei konstantem Strom. */
export function followTip(x: number, gap: number, phi: number): number {
  return surfaceHeight(x) + gap + Math.log(density(x)) / (2 * stmKappa(phi));
}

export const tipHeight = (mode: StmMode, x: number, gap: number, phi: number): number => (mode === 'h' ? flatTip(gap) : followTip(x, gap, phi));

/** Messwert der Linie: Strom (konstante Höhe) oder Höhe (konstanter Strom). */
export const stmSignal = (mode: StmMode, x: number, gap: number, phi: number): number =>
  mode === 'h' ? stmCurrent(x, flatTip(gap), phi) : followTip(x, gap, phi);

export function scanLine(mode: StmMode, gap: number, phi: number, points = 241): [number, number][] {
  return Array.from({ length: points }, (_, i): [number, number] => {
    const x = (i / (points - 1)) * SCAN_L;
    return [x, stmSignal(mode, x, gap, phi)];
  });
}

/* Fläche von oben: Dreiecksgitter mit Leerstelle, aufgesetztem Atom und Fremdatom. */
export const AREA_W = 3;
export const AREA_H = 2;
export interface Site {
  x: number;
  y: number;
  kind: 'atom' | 'vacancy' | 'foreign';
}
export function lattice(): Site[] {
  const out: Site[] = [];
  const dy = (SPACING * Math.sqrt(3)) / 2;
  for (let row = 0; row * dy <= AREA_H + 1e-9; row++) {
    for (let col = 0; col <= 10; col++) {
      const x = col * SPACING + (row % 2) * (SPACING / 2);
      const y = row * dy;
      if (x > AREA_W + 1e-9) continue;
      const near = (px: number, py: number) => Math.hypot(x - px, y - py) < 0.1;
      const kind = near(VACANCY_X, 4 * dy) ? 'vacancy' : near(FOREIGN_X, 4 * dy) ? 'foreign' : 'atom';
      out.push({ x, y, kind });
    }
  }
  return out;
}

/** Scheinbare Höhe (nm) über der Fläche bei konstantem Strom. */
export function areaHeight(x: number, y: number, phi: number, sites: readonly Site[] = lattice()): number {
  let h = 0;
  let rho = 1;
  for (const s of sites) {
    const d2 = (x - s.x) ** 2 + (y - s.y) ** 2;
    if (d2 > 0.25) continue;
    if (s.kind !== 'vacancy') h += CORRUGATION * Math.exp(-d2 / 0.012);
    if (s.kind === 'foreign') rho *= 1 - (1 - FOREIGN_FACTOR) * Math.exp(-d2 / 0.0144);
  }
  h += ADATOM_H * Math.exp(-((x - ADATOM_X) ** 2 + (y - 0.52) ** 2) / 0.012);
  return h + Math.log(rho) / (2 * stmKappa(phi));
}

/* ------------------------------------------------------------------ */
/* Alphazerfall (Gamow-Modell)                                         */
/* ------------------------------------------------------------------ */

/** e²/(4πε₀) in MeV·fm. */
export const COULOMB = 1.439964;
export const HBARC = 197.3269804; // MeV·fm
export const AMU = 931.49410242; // MeV/c²
export const M_ALPHA = 4.001506179 * AMU; // MeV/c²
export const C_LIGHT = 299792458;
export const YEAR = 3.15576e7; // julianisches Jahr in s

export interface Nuclide {
  id: string;
  name: string;
  /** Ordnungszahl und Massenzahl des Mutterkerns. */
  Z: number;
  A: number;
  /** Zerfallsenergie in MeV (Literaturwert, gerundet). */
  Q: number;
  /** Halbwertszeit in s (Literaturwert, gerundet). */
  half: number;
  daughter: string;
}

/** Literaturwerte, gerundet (Kernkarten; Entwurf, vor Verwendung in Prüfungen nachschlagen). */
export const NUCLIDES: readonly Nuclide[] = [
  { id: 'th232', name: 'Th-232', Z: 90, A: 232, Q: 4.081, half: 1.4e10 * YEAR, daughter: 'Ra-228' },
  { id: 'u238', name: 'U-238', Z: 92, A: 238, Q: 4.27, half: 4.47e9 * YEAR, daughter: 'Th-234' },
  { id: 'ra226', name: 'Ra-226', Z: 88, A: 226, Q: 4.871, half: 1600 * YEAR, daughter: 'Rn-222' },
  { id: 'po210', name: 'Po-210', Z: 84, A: 210, Q: 5.407, half: 138 * 86400, daughter: 'Pb-206' },
  { id: 'rn222', name: 'Rn-222', Z: 86, A: 222, Q: 5.59, half: 3.82 * 86400, daughter: 'Po-218' },
  { id: 'am241', name: 'Am-241', Z: 95, A: 241, Q: 5.638, half: 432 * YEAR, daughter: 'Np-237' },
  { id: 'rn220', name: 'Rn-220', Z: 86, A: 220, Q: 6.405, half: 55.6, daughter: 'Po-216' },
  { id: 'po214', name: 'Po-214', Z: 84, A: 214, Q: 7.833, half: 1.64e-4, daughter: 'Pb-210' },
  { id: 'po212', name: 'Po-212', Z: 84, A: 212, Q: 8.954, half: 2.99e-7, daughter: 'Pb-208' },
];
export const nuclideOf = (id: unknown): Nuclide => NUCLIDES.find((n) => n.id === id) ?? NUCLIDES[8]!;

export interface Alpha {
  /** Kastenradius R in fm. */
  R: number;
  /** Äußerer Umkehrpunkt r_c = 2·Z_T·e²/(4πε₀Q) in fm. */
  turn: number;
  /** Höhe des Coulombwalls am Rand in MeV. */
  barrier: number;
  /** Gamow-Exponent G, T = e^{−G}. */
  G: number;
  /** Anklopffrequenz v/(2R) in 1/s. */
  rate: number;
  /** Modell-Halbwertszeit in s. */
  half: number;
  Zd: number;
}

export function alphaDecay(Z: number, A: number, Q: number): Alpha {
  const Zd = Z - 2;
  const Ad = A - 4;
  const R = 1.2 * (Math.cbrt(Ad) + Math.cbrt(4));
  const M = Ad * AMU;
  const mu = (M_ALPHA * M) / (M_ALPHA + M);
  const barrier = (2 * Zd * COULOMB) / R;
  const turn = (2 * Zd * COULOMB) / Q;
  const x = Math.min(1, R / turn);
  const G = Q >= barrier ? 0 : (2 / HBARC) * Math.sqrt(2 * mu * Q) * turn * (Math.acos(Math.sqrt(x)) - Math.sqrt(x * (1 - x)));
  const v = Math.sqrt((2 * Q) / mu) * C_LIGHT;
  const rate = v / (2 * R * 1e-15);
  const half = Math.LN2 / (rate * Math.exp(-G));
  return { R, turn, barrier, G, rate, half, Zd };
}

/** Coulomb-Potential in MeV außerhalb des Kerns. */
export const coulomb = (Zd: number, r: number): number => (2 * Zd * COULOMB) / r;

export interface Span {
  value: number;
  unit: 'ns' | 'µs' | 'ms' | 's' | 'min' | 'h' | 'd' | 'a';
}
/** Zeitspanne in gut lesbarer Einheit (große Werte in Jahren). */
export function timeSpan(s: number): Span {
  if (s < 1e-6) return { value: s * 1e9, unit: 'ns' };
  if (s < 1e-3) return { value: s * 1e6, unit: 'µs' };
  if (s < 1) return { value: s * 1e3, unit: 'ms' };
  if (s < 120) return { value: s, unit: 's' };
  if (s < 7200) return { value: s / 60, unit: 'min' };
  if (s < 2 * 86400) return { value: s / 3600, unit: 'h' };
  if (s < YEAR) return { value: s / 86400, unit: 'd' };
  return { value: s / YEAR, unit: 'a' };
}

/* ------------------------------------------------------------------ */
/* Flash-Speicher (WKB an einer Siliciumdioxid-Schicht)                */
/* ------------------------------------------------------------------ */

/** Barrierenhöhe Si/SiO₂ in eV und effektive Masse im Oxid (Richtwerte, Entwurf). */
export const OXIDE_PHI = 3.1;
export const OXIDE_MASS = 0.42;

/** Natürlicher Logarithmus der Tunnelwahrscheinlichkeit durch `d` nm Oxid bei Spannung U (V). */
export function lnFlash(U: number, d: number, phi = OXIDE_PHI, mass = OXIDE_MASS): number {
  const a = Math.sqrt(mass / H2M);
  if (U <= 1e-9) return -2 * a * Math.sqrt(phi) * d;
  const F = U / d; // eV je nm
  const end = Math.max(0, phi - F * d);
  return -2 * a * (2 / (3 * F)) * (phi ** 1.5 - end ** 1.5);
}
/** Dicke, die bei angelegter Spannung tatsächlich durchtunnelt wird, in nm. */
export const tunnelLength = (U: number, d: number, phi = OXIDE_PHI): number => (U > phi ? (phi * d) / U : d);
export const log10Flash = (U: number, d: number): number => lnFlash(U, d) / Math.LN10;

/* ------------------------------------------------------------------ */
/* Tunneldiode (qualitative Modellkennlinie)                           */
/* ------------------------------------------------------------------ */

export const DIODE = { peakI: 4, peakU: 0.065, thermalI: 1e-3, thermalU: 0.045, maxU: 0.45 } as const;

/** Tunnelanteil in mA. */
export const diodeTunnel = (U: number): number => (U <= 0 ? 0 : DIODE.peakI * (U / DIODE.peakU) * Math.exp(1 - U / DIODE.peakU));
/** Gewöhnlicher Diodenstrom in mA. */
export const diodeNormal = (U: number): number => (U <= 0 ? 0 : DIODE.thermalI * (Math.exp(U / DIODE.thermalU) - 1));
export const diodeCurrent = (U: number): number => diodeTunnel(U) + diodeNormal(U);

/** Höchster Punkt (Gipfel) und tiefster Punkt (Tal) der Kennlinie. */
export function diodeExtrema(): { peak: [number, number]; valley: [number, number] } {
  let peak: [number, number] = [0, 0];
  for (let U = 0; U <= 0.2; U += 0.0005) if (diodeCurrent(U) > peak[1]) peak = [U, diodeCurrent(U)];
  let valley: [number, number] = [peak[0], peak[1]];
  for (let U = peak[0]; U <= DIODE.maxU; U += 0.0005) if (diodeCurrent(U) < valley[1]) valley = [U, diodeCurrent(U)];
  return { peak, valley };
}

export type DiodeRegion = 'rise' | 'fall' | 'normal';
export function diodeRegion(U: number): DiodeRegion {
  const { peak, valley } = diodeExtrema();
  return U <= peak[0] + 1e-9 ? 'rise' : U < valley[0] ? 'fall' : 'normal';
}

/* ------------------------------------------------------------------ */
/* Kernfusion in der Sonne (Gamow-Faktor für zwei Protonen)            */
/* ------------------------------------------------------------------ */

export const M_PROTON = 938.27208816; // MeV/c²
export const ALPHA_FS = 1 / 137.035999084;
/** Gamow-Energie E_G = 2μc²(πα)² in keV. */
export const GAMOW_E = 2 * (M_PROTON / 2) * (Math.PI * ALPHA_FS) ** 2 * 1000;
/** Temperatur im Sonnenzentrum in Millionen Kelvin. */
export const SUN_CORE = 15.7;
/** Höhe des Coulombwalls zweier Protonen bei r = 1,4 fm in keV. */
export const PROTON_WALL = (COULOMB / 1.4) * 1000;

export const thermalEnergy = (megakelvin: number): number => K_B * megakelvin * 1e6 * 1e-3;
export const gamowFactor = (E: number): number => (E > 0 ? Math.exp(-Math.sqrt(GAMOW_E / E)) : 0);
export const boltzmannWeight = (E: number, kT: number): number => Math.exp(-E / kT);
/** Energie (keV), bei der das Produkt aus Gamow-Faktor und Boltzmann-Faktor am größten ist. */
export const gamowPeak = (kT: number): number => ((GAMOW_E * kT * kT) / 4) ** (1 / 3);

/** Klassisch bräuchte man diese Temperatur (MK), damit kT die Wallhöhe erreicht. */
export const classicalTemperature = (): number => PROTON_WALL / thermalEnergy(1);
