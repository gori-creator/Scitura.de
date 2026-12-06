/**
 * Säure-Base-Rechnung ohne Näherungsformeln: pH aus der Ladungsbilanz für
 * beliebige Gemische aus (mehrprotonigen) Säuren, Basen und Salzen.
 *
 * Ladungsbilanz: [H⁺] − K_W/[H⁺] + Σ c_i · z̄_i([H⁺]) + Q = 0
 * mit z̄_i der mittleren Ladung des Säure-Base-Systems i und Q der Ladung
 * der „Zuschauer-Ionen“ (Na⁺ aus NaOH positiv, Cl⁻ aus HCl negativ) in mol/L.
 * Die linke Seite wächst streng mit [H⁺], daher sicher per Bisektion lösbar.
 * Aktivitäten = Konzentrationen (verdünnte Lösungen, wie in der Schule).
 */
import type { AcidData } from '../data/acids';
import { pKw as pKwAt } from '../data/acids';

/** Ein Säure-Base-System in der Lösung. */
export interface AcidComponent {
  /** pK_S-Stufen, aufsteigend. */
  pKa: readonly number[];
  /** Ladung der am stärksten protonierten Form (Essigsäure 0, NH₄⁺ +1). */
  charge: number;
  /** Gesamtkonzentration aller Formen in mol/L. */
  c: number;
}

export interface SolutionSpec {
  components: readonly AcidComponent[];
  /** Ladung der Zuschauer-Ionen in mol/L (z. B. +c(Na⁺) − c(Cl⁻)). */
  spectatorCharge?: number;
  /** Temperatur in °C (für K_W), Standard 25. */
  celsius?: number;
}

/** Bausteine aus der Säuretabelle. */
export function component(acid: AcidData, c: number): AcidComponent {
  return { pKa: acid.pKa, charge: acid.charge, c };
}

/**
 * Stoffmengenanteile α_j (j = abgegebene Protonen, 0 … n) bei pH.
 * Rechnet in Logarithmen, damit auch extreme pH-Werte nicht überlaufen.
 */
export function speciesFractions(pKa: readonly number[], pH: number): number[] {
  const n = pKa.length;
  // log10 des Terms j: −(n−j)·pH − Σ_{k<j} pK_k
  const logs: number[] = [];
  let sumPk = 0;
  for (let j = 0; j <= n; j++) {
    logs.push(-(n - j) * pH - sumPk);
    if (j < n) sumPk += pKa[j]!;
  }
  const max = Math.max(...logs);
  const terms = logs.map((l) => 10 ** (l - max));
  const total = terms.reduce((a, b) => a + b, 0);
  return terms.map((v) => v / total);
}

/** Mittlere Ladung eines Systems bei pH. */
function meanCharge(comp: AcidComponent, pH: number): number {
  const alpha = speciesFractions(comp.pKa, pH);
  let z = 0;
  alpha.forEach((a, j) => (z += a * (comp.charge - j)));
  return z;
}

/** Ladungsbilanz (mol/L) bei pH; positiv heißt: zu viel H⁺ angenommen. */
function chargeBalance(spec: SolutionSpec, pH: number, pKw: number): number {
  const h = 10 ** -pH;
  const oh = 10 ** (pH - pKw);
  let q = h - oh + (spec.spectatorCharge ?? 0);
  for (const comp of spec.components) q += comp.c * meanCharge(comp, pH);
  return q;
}

/** pH der Lösung (Bereich −2 bis 16, Genauigkeit besser als 10⁻⁹). */
export function solvePH(spec: SolutionSpec): number {
  const pKw = pKwAt(spec.celsius ?? 25);
  let lo = -2; // sehr sauer: Bilanz positiv
  let hi = pKw + 2; // sehr basisch: Bilanz negativ
  if (chargeBalance(spec, lo, pKw) <= 0) return lo;
  if (chargeBalance(spec, hi, pKw) >= 0) return hi;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    if (chargeBalance(spec, mid, pKw) > 0) lo = mid;
    else hi = mid;
    if (hi - lo < 1e-12) break;
  }
  return (lo + hi) / 2;
}

/** Konzentrationen aller Formen eines Systems bei pH (mol/L), Index = abgegebene Protonen. */
export function speciesConcentrations(comp: AcidComponent, pH: number): number[] {
  return speciesFractions(comp.pKa, pH).map((a) => a * comp.c);
}

// ---------------------------------------------------------------------------
// Titration

export interface TitrationSetup {
  /** Vorgelegte Lösung: Systeme mit Konzentration (mol/L) und Volumen. */
  sample: { components: readonly AcidComponent[]; spectatorCharge?: number; volumeML: number };
  /**
   * Maßlösung in der Bürette: entweder starke Base/Säure (Zuschauerladung je
   * Liter, NaOH 0,1 mol/L → +0,1; HCl 0,1 mol/L → −0,1) oder ein schwaches System.
   */
  titrant: { components?: readonly AcidComponent[]; spectatorCharge?: number };
  celsius?: number;
}

/** Lösung nach Zugabe von `addedML` Maßlösung (Verdünnung berücksichtigt). */
export function mixtureAt(setup: TitrationSetup, addedML: number): SolutionSpec {
  const v0 = setup.sample.volumeML;
  const total = v0 + addedML;
  const fs = v0 / total;
  const ft = addedML / total;
  const components = [
    ...setup.sample.components.map((c) => ({ ...c, c: c.c * fs })),
    ...(setup.titrant.components ?? []).map((c) => ({ ...c, c: c.c * ft })),
  ];
  const spectatorCharge = (setup.sample.spectatorCharge ?? 0) * fs + (setup.titrant.spectatorCharge ?? 0) * ft;
  return { components, spectatorCharge, celsius: setup.celsius };
}

/** pH nach Zugabe von `addedML`. */
export function titrationPH(setup: TitrationSetup, addedML: number): number {
  return solvePH(mixtureAt(setup, addedML));
}

/** Titrationskurve: Punkte (V in mL, pH) von 0 bis `maxML`. */
export function titrationCurve(setup: TitrationSetup, maxML: number, steps = 400): { v: number; pH: number }[] {
  const points: { v: number; pH: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const v = (maxML * i) / steps;
    points.push({ v, pH: titrationPH(setup, v) });
  }
  return points;
}

/**
 * Äquivalenzvolumina (mL) einer Säure-Probe mit starker Base:
 * je Protolysestufe n(Stufe) / c(Maßlösung). `titrantStrength` = |Zuschauerladung|
 * der Maßlösung in mol/L. Für Basen-Proben mit starker Säure gilt einfach
 * V = n(Base)/c(Säure). Sehr schwache Stufen (pK_S > 12) zeigen keinen
 * erkennbaren Sprung, obwohl sie hier mitgezählt werden.
 */
export function equivalenceVolumes(setup: TitrationSetup, titrantStrength: number): number[] {
  const result: number[] = [];
  // Protonen, die bis zur vollständigen Abgabe jeder Stufe neutralisiert werden müssen,
  // relativ zum Ausgangszustand bei Titrationsbeginn (protonierte Formen, Zuschauer abgezogen)
  let protons = (-(setup.sample.spectatorCharge ?? 0) * setup.sample.volumeML) / 1000;
  const stages = setup.sample.components.flatMap((c) => c.pKa.map((pk) => ({ pk, n: (c.c * setup.sample.volumeML) / 1000 })));
  stages.sort((a, b) => a.pk - b.pk);
  // starke Säure als Zuschauer-Anion (Cl⁻ aus HCl): eigener erster Äquivalenzpunkt
  if (protons > 1e-15) result.push((protons / titrantStrength) * 1000);
  for (const s of stages) {
    protons += s.n;
    result.push((protons / titrantStrength) * 1000);
  }
  return result.filter((v) => v > 0);
}

/** Pufferkapazität β = dc(Base)/dpH in mol/L (numerisch aus der Ladungsbilanz). */
export function bufferCapacity(spec: SolutionSpec, delta = 1e-4): number {
  const pH = solvePH(spec);
  const pKw = pKwAt(spec.celsius ?? 25);
  // zusätzliche starke Base dQ verschiebt den pH um dpH: β = dQ/dpH = −d(Bilanz)/dpH
  const f = (p: number) => chargeBalance(spec, p, pKw);
  return -(f(pH + delta) - f(pH - delta)) / (2 * delta);
}
