/**
 * Rechenlogik zum Potentialtopf (ohne Zeichnen): unendlich und endlich tiefer Topf in einer
 * Raumrichtung, Aufenthaltswahrscheinlichkeit, Messungen, Übergänge und das Kuhn-Modell für
 * Farbstoffe. Alle Längen in Metern, Energien in Joule (bzw. eV, wo im Namen genannt).
 */
import { seededRandom } from '../../../sim-core';

/* ---------------- Konstanten ---------------- */

/** Planck-Konstante in J·s (exakt seit SI 2019). */
export const H = 6.62607015e-34;
export const HBAR = H / (2 * Math.PI);
/** Lichtgeschwindigkeit in m/s (exakt). */
export const C = 299792458;
/** Elementarladung in C bzw. 1 eV in J (exakt). */
export const EV = 1.602176634e-19;
/** Elektronen- und Protonenmasse in kg (CODATA 2022). */
export const ME = 9.1093837139e-31;
export const MP = 1.67262192595e-27;
/** h·c in eV·nm (aus den exakten Werten). */
export const HC_EV_NM = (H * C) / EV * 1e9;

export type Particle = 'e' | 'p' | 'k';
/** Teilchen und Maßstab: Elektron und Proton in nm, Proton im Kern in fm. */
export const PARTICLES: Record<Particle, { mass: number; unit: 'nm' | 'fm'; factor: number }> = {
  e: { mass: ME, unit: 'nm', factor: 1e-9 },
  p: { mass: MP, unit: 'nm', factor: 1e-9 },
  k: { mass: MP, unit: 'fm', factor: 1e-15 },
};
export const particleOf = (s: unknown): Particle => (s === 'p' || s === 'k' ? s : 'e');

/* ---------------- Unendlich tiefer Topf ---------------- */

/** Höchste Quantenzahl, die die Simulation zeichnet. */
export const NMAX = 6;
/** Ganzzahlige Quantenzahl im erlaubten Bereich (Werte aus Links können alles sein). */
export const quantum = (n: unknown, max = NMAX): number => {
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? Math.max(1, Math.min(max, v)) : 1;
};

/** E_n = n² h² / (8 m L²). */
export function energy(n: number, L: number, m = ME): number {
  return (n * n * H * H) / (8 * m * L * L);
}
export const energyEV = (n: number, L: number, m = ME): number => energy(n, L, m) / EV;

/** ψ_n(x) = √(2/L) · sin(n π x / L), außerhalb null. */
export function psi(n: number, x: number, L: number): number {
  if (x < 0 || x > L) return 0;
  return Math.sqrt(2 / L) * Math.sin((n * Math.PI * x) / L);
}

/** Zahl der Knoten im Inneren (ohne die beiden Wände). */
export const nodeCount = (n: number): number => Math.max(0, n - 1);
/** Orte der inneren Knoten als Bruchteil von L. */
export const nodes = (n: number): number[] => Array.from({ length: nodeCount(n) }, (_, i) => (i + 1) / n);

/** Verteilungsfunktion: Wahrscheinlichkeit, das Teilchen links von u · L zu finden. */
export function cdf(n: number, u: number): number {
  const x = Math.max(0, Math.min(1, u));
  return x - Math.sin(2 * n * Math.PI * x) / (2 * n * Math.PI);
}

/** Wahrscheinlichkeit zwischen a · L und b · L (exakt integriert); Reihenfolge egal. */
export function probability(n: number, a: number, b: number): number {
  return Math.abs(cdf(n, b) - cdf(n, a));
}
/** Klassisches Teilchen mit gleichförmiger Bewegung: jeder Ort gleich wahrscheinlich. */
export const classicalProbability = (a: number, b: number): number =>
  Math.abs(Math.max(0, Math.min(1, b)) - Math.max(0, Math.min(1, a)));

/** de-Broglie-Wellenlänge der stehenden Welle mit k halben Wellen: λ = 2L/k. */
export function wavelengthOf(k: number, L: number): number {
  return (2 * L) / k;
}
/** Passt die Welle mit k halben Wellen (ganzzahlig ab 1) in den Topf? */
export const fits = (k: number): boolean => k >= 1 && Math.abs(k - Math.round(k)) < 1e-9;
/** Impuls aus der de-Broglie-Beziehung p = h/λ. */
export const momentum = (lambda: number): number => H / lambda;
/** Bewegungsenergie p²/(2m). */
export const kinetic = (p: number, m = ME): number => (p * p) / (2 * m);

/* ---------------- Messungen ---------------- */

/** Ort zum Zufallswert u ∈ [0; 1] durch Umkehren der Verteilungsfunktion (Bisektion). */
export function inverseCdf(n: number, u: number): number {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (cdf(n, mid) < u) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/**
 * Orte aus `count` Messungen an jeweils neu im Zustand n vorbereiteten Teilchen.
 * Gleiche Zufallsnummer ergibt gleiche Folge.
 */
export function sample(n: number, count: number, seed: number): number[] {
  const rand = seededRandom(1000 + seed);
  const out: number[] = [];
  for (let i = 0; i < count; i++) out.push(inverseCdf(n, rand()));
  return out;
}

export const COUNTS = [0, 10, 100, 1000, 10000] as const;
export const countOf = (s: unknown): number => COUNTS.find((c) => String(c) === String(s)) ?? 0;

/** Häufigkeiten in gleich breiten Klassen über [0; 1]. */
export function histogram(values: readonly number[], bins: number): number[] {
  const h = new Array<number>(bins).fill(0);
  for (const v of values) h[Math.max(0, Math.min(bins - 1, Math.floor(v * bins)))]! += 1;
  return h;
}

export const inRegion = (values: readonly number[], a: number, b: number): number => {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  return values.reduce((k, v) => k + (v >= lo && v <= hi ? 1 : 0), 0);
};

/* ---------------- Übergänge und Licht ---------------- */

export type Region = 'gamma' | 'xray' | 'uv' | 'vis' | 'ir' | 'micro';
/** Sichtbarer Bereich in nm (übliche Schulgrenzen). */
export const VIS_MIN = 380;
export const VIS_MAX = 780;
export function regionOf(lambdaNm: number): Region {
  if (lambdaNm > 1e6) return 'micro';
  if (lambdaNm > VIS_MAX) return 'ir';
  if (lambdaNm >= VIS_MIN) return 'vis';
  if (lambdaNm >= 10) return 'uv';
  if (lambdaNm >= 0.01) return 'xray';
  return 'gamma';
}

/** Wellenlänge des Photons zur Energie ΔE in eV. */
export const photonLambdaNm = (deltaEV: number): number => (deltaEV > 0 ? HC_EV_NM / deltaEV : Number.POSITIVE_INFINITY);
export const frequency = (deltaJ: number): number => deltaJ / H;

/** Dipolmatrixelement ⟨m|x|n⟩/L; im symmetrischen Topf null, wenn m − n gerade ist. */
export function dipole(m: number, n: number): number {
  if (m === n) return 0.5;
  if ((m - n) % 2 === 0) return 0;
  const d = (m - n) * Math.PI;
  const s = (m + n) * Math.PI;
  return -2 / (d * d) + 2 / (s * s);
}
/** Ist der Übergang im Dipolbild durch Licht möglich (Δn ungerade)? */
export const allowed = (m: number, n: number): boolean => Math.abs(m - n) % 2 === 1;

/* ---------------- Einheiten und Anzeige ---------------- */

export interface EnergyScale {
  unit: 'meV' | 'eV' | 'keV' | 'MeV';
  /** eV je Einheit. */
  div: number;
  /** Nachkommastellen für die kleinste gezeigte Energie (drei gültige Ziffern). */
  decimals: number;
}
/** Gemeinsame Einheit und Rundung für eine Reihe von Energien, bestimmt durch die kleinste. */
export function energyScale(smallestEV: number): EnergyScale {
  const unit = smallestEV >= 1e6 ? 'MeV' : smallestEV >= 1e3 ? 'keV' : smallestEV >= 0.01 ? 'eV' : 'meV';
  const div = unit === 'MeV' ? 1e6 : unit === 'keV' ? 1e3 : unit === 'meV' ? 1e-3 : 1;
  const x = smallestEV / div;
  const decimals = x > 0 ? Math.max(0, Math.min(5, 2 - Math.floor(Math.log10(x)))) : 2;
  return { unit, div, decimals };
}
/** Auf die Stellen der Skala gerundeter Wert in ihrer Einheit. */
export const scaled = (ev: number, s: EnergyScale): number => {
  const f = 10 ** s.decimals;
  return Math.round((ev / s.div) * f) / f;
};

/** Gültige Ziffern für eine Zahl: Zahl der Nachkommastellen. */
export const sigDigits = (x: number, sig = 3): number => (x > 0 ? Math.max(0, sig - 1 - Math.floor(Math.log10(x))) : 0);
/** Auf `sig` gültige Ziffern gerundet. */
export const toSig = (x: number, sig = 3): number => {
  if (!(x > 0) || !Number.isFinite(x)) return x;
  const f = 10 ** (sig - 1 - Math.floor(Math.log10(x)));
  return Math.round(x * f) / f;
};

export interface Transition {
  from: number;
  to: number;
  emission: boolean;
  scale: EnergyScale;
  /** Gerundete Energien der beiden Niveaus in der Einheit der Skala. */
  eFrom: number;
  eTo: number;
  /** Differenz der gerundeten Werte (geht mit der Tabelle auf). */
  delta: number;
  deltaEV: number;
  /** Aus der gerundeten Differenz berechnet; in nm. */
  lambdaNm: number;
  region: Region;
}
/** Übergang von `from` nach `to`; `null`, wenn beide gleich sind. */
export function transition(from: number, to: number, L: number, m = ME): Transition | null {
  if (from === to) return null;
  const scale = energyScale(energyEV(1, L, m));
  const eFrom = scaled(energyEV(from, L, m), scale);
  const eTo = scaled(energyEV(to, L, m), scale);
  const f = 10 ** scale.decimals;
  const delta = Math.round(Math.abs(eFrom - eTo) * f) / f;
  const deltaEV = delta * scale.div;
  const lambdaNm = photonLambdaNm(deltaEV);
  return { from, to, emission: from > to, scale, eFrom, eTo, delta, deltaEV, lambdaNm, region: regionOf(lambdaNm) };
}

/** Wellenlänge in passender Einheit mit drei gültigen Ziffern. */
export function lengthParts(nm: number): { value: number; unit: 'fm' | 'pm' | 'nm' | 'µm' | 'mm'; digits: number } {
  const [value, unit] =
    nm >= 1e6 ? [nm / 1e6, 'mm' as const] : nm >= 1e4 ? [nm / 1e3, 'µm' as const] : nm >= 1 ? [nm, 'nm' as const] : nm >= 1e-3 ? [nm * 1e3, 'pm' as const] : [nm * 1e6, 'fm' as const];
  const v = toSig(value);
  return { value: v, unit, digits: sigDigits(v) };
}

/** Bildschirmfarbe (sRGB) zu einer Wellenlänge, Näherung nach Bruton; unsichtbar → null. */
export function wavelengthToRgb(l: number): [number, number, number] | null {
  if (!(l >= VIS_MIN && l <= VIS_MAX)) return null;
  let r = 0;
  let g = 0;
  let b = 0;
  if (l < 440) {
    r = -(l - 440) / 60;
    b = 1;
  } else if (l < 490) {
    g = (l - 440) / 50;
    b = 1;
  } else if (l < 510) {
    g = 1;
    b = -(l - 510) / 20;
  } else if (l < 580) {
    r = (l - 510) / 70;
    g = 1;
  } else if (l < 645) {
    r = 1;
    g = -(l - 645) / 65;
  } else r = 1;
  let k = 1;
  if (l < 420) k = 0.3 + (0.7 * (l - VIS_MIN)) / 40;
  else if (l > 700) k = 0.3 + (0.7 * (VIS_MAX - l)) / 80;
  const c = (v: number) => Math.round(255 * Math.pow(Math.max(0, v * k), 0.8));
  return [c(r), c(g), c(b)];
}

export type ColorName = 'violet' | 'blue' | 'cyan' | 'green' | 'yellow' | 'orange' | 'red';
export function colorName(l: number): ColorName | null {
  if (!(l >= VIS_MIN && l <= VIS_MAX)) return null;
  if (l < 430) return 'violet';
  if (l < 485) return 'blue';
  if (l < 500) return 'cyan';
  if (l < 565) return 'green';
  if (l < 590) return 'yellow';
  if (l < 625) return 'orange';
  return 'red';
}

export type SeenColor = 'none' | 'greenyellow' | 'yellow' | 'orange' | 'red' | 'purple' | 'violet' | 'blue' | 'bluegreen';
/**
 * Ungefähre Farbe, in der ein Stoff erscheint, der um `l` nm absorbiert
 * (Komplementärfarbe; nur eine Faustregel für eine einzelne breite Bande).
 */
export function seenColor(l: number): SeenColor {
  if (l < 400 || l > 750) return 'none';
  if (l < 435) return 'greenyellow';
  if (l < 480) return 'yellow';
  if (l < 490) return 'orange';
  if (l < 500) return 'red';
  if (l < 560) return 'purple';
  if (l < 580) return 'violet';
  if (l < 605) return 'blue';
  return 'bluegreen';
}

/* ---------------- Farbstoffe (Kuhn-Modell) ---------------- */

/** Länge je π-Elektron in m (mittlere Bindungslänge in der Kette, 139 pm). */
export const BOND = 139e-12;

/**
 * Gemessene Absorptionsmaxima der einfachen Cyanine (CH₃)₂N–(CH=CH)ₖ–CH=N⁺(CH₃)₂
 * in nm, gerundete Literaturwerte (Entwurf, bitte prüfen); Schlüssel: Zahl der π-Elektronen.
 */
export const CYANINE_MEASURED: Readonly<Record<number, number>> = { 6: 313, 8: 416, 10: 519, 12: 625, 14: 735 };
export const CYANINE_SIZES = [6, 8, 10, 12, 14] as const;
/** β-Carotin: 22 π-Elektronen, Absorptionsmaximum um 450 nm (Lösung, gerundet). */
export const CAROTENE = { electrons: 22, measuredNm: 450 } as const;

export const cyanineSize = (n: unknown): number => {
  const v = Number(n);
  return Number.isFinite(v) ? CYANINE_SIZES.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a), CYANINE_SIZES[0] as number) : 8;
};

export interface Dye {
  electrons: number;
  /** Kastenlänge in m. */
  length: number;
  homo: number;
  lumo: number;
  scale: EnergyScale;
  eHomo: number;
  eLumo: number;
  delta: number;
  lambdaNm: number;
  measuredNm: number | null;
}
/** π-Elektronen paarweise in die Niveaus; Übergang vom höchsten besetzten zum niedrigsten freien. */
export function dye(electrons: number, measuredNm: number | null = null): Dye {
  const length = electrons * BOND;
  const homo = Math.floor(electrons / 2);
  const lumo = homo + 1;
  const scale = energyScale(energyEV(1, length));
  // Feinere Stellen, damit die Differenz drei gültige Ziffern behält
  const sc: EnergyScale = { ...scale, decimals: Math.max(scale.decimals, 3) };
  const eHomo = scaled(energyEV(homo, length), sc);
  const eLumo = scaled(energyEV(lumo, length), sc);
  const f = 10 ** sc.decimals;
  const delta = Math.round((eLumo - eHomo) * f) / f;
  return { electrons, length, homo, lumo, scale: sc, eHomo, eLumo, delta, lambdaNm: photonLambdaNm(delta * sc.div), measuredNm };
}
/** Geschlossene Formel zum Vergleich: ΔE = (N + 1) h² / (8 m L²). */
export const dyeGap = (electrons: number): number => ((electrons + 1) * H * H) / (8 * ME * (electrons * BOND) ** 2);

/** Schematische Quantenpunkte: Größe in nm und gezeigte Leuchtfarbe (keine Messwerte). */
export const DOTS = [
  { size: 2, lambdaNm: 470 },
  { size: 3, lambdaNm: 525 },
  { size: 4, lambdaNm: 570 },
  { size: 5, lambdaNm: 605 },
  { size: 6, lambdaNm: 640 },
] as const;

/* ---------------- Endlich tiefer Topf ---------------- */

export interface FiniteState {
  n: number;
  parity: 'even' | 'odd';
  /** ξ = k L/2 und η = κ L/2 mit ξ² + η² = R². */
  xi: number;
  eta: number;
  /** Energie über dem Boden des Topfs in J. */
  E: number;
  /** Wellenzahl innen und Abklingkonstante außen in 1/m. */
  k: number;
  kappa: number;
  /** Amplitude innen (normiert). */
  A: number;
  /** Wert von cos(ka) bzw. sin(ka) am Rand. */
  edge: number;
  /** Wahrscheinlichkeit, das Teilchen außerhalb zu finden. */
  outside: number;
  /** Eindringtiefe 1/κ in m. */
  depth: number;
}

/** R = (L/2) · √(2 m V₀)/ħ: allein diese Zahl bestimmt die gebundenen Zustände. */
export const radius = (L: number, V0: number, m = ME): number => ((L / 2) * Math.sqrt(2 * m * V0)) / HBAR;
/** Zahl der gebundenen Zustände (mindestens einer). */
export const boundCount = (R: number): number => Math.floor((2 * R) / Math.PI - 1e-12) + 1;

/** Löst ξ tan ξ = η (gerade) bzw. −ξ cot ξ = η (ungerade) für den n-ten Zustand. */
export function solveXi(n: number, R: number): number {
  const even = n % 2 === 1;
  let lo = ((n - 1) * Math.PI) / 2;
  let hi = Math.min((n * Math.PI) / 2, R);
  // Ohne Polstelle am Rand formuliert, damit die Bisektion überall definiert ist
  const f = (x: number): number => {
    const eta = Math.sqrt(Math.max(0, R * R - x * x));
    return even ? x * Math.sin(x) - eta * Math.cos(x) : -x * Math.cos(x) - eta * Math.sin(x);
  };
  const sign = Math.sign(f(lo + 1e-12)) || -1;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (Math.sign(f(mid)) === sign) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export function finiteStates(L: number, V0: number, m = ME): FiniteState[] {
  const R = radius(L, V0, m);
  const a = L / 2;
  return Array.from({ length: boundCount(R) }, (_, i) => {
    const n = i + 1;
    const parity = n % 2 === 1 ? 'even' : 'odd';
    const xi = solveXi(n, R);
    const eta = Math.sqrt(Math.max(1e-24, R * R - xi * xi));
    const k = xi / a;
    const kappa = eta / a;
    const inside = parity === 'even' ? a + Math.sin(2 * xi) / (2 * k) : a - Math.sin(2 * xi) / (2 * k);
    const edge = parity === 'even' ? Math.cos(xi) : Math.sin(xi);
    const outer = (edge * edge) / kappa;
    const A = 1 / Math.sqrt(inside + outer);
    return { n, parity, xi, eta, k, kappa, E: (HBAR * HBAR * k * k) / (2 * m), A, edge, outside: outer / (inside + outer), depth: 1 / kappa };
  });
}

/** Wellenfunktion des endlichen Topfs; x ab der Mitte gemessen. */
export function finitePsi(s: FiniteState, x: number, L: number): number {
  const a = L / 2;
  if (Math.abs(x) <= a) return s.A * (s.parity === 'even' ? Math.cos(s.k * x) : Math.sin(s.k * x));
  const sign = s.parity === 'odd' && x < 0 ? -1 : 1;
  return sign * s.A * s.edge * Math.exp(-s.kappa * (Math.abs(x) - a));
}
