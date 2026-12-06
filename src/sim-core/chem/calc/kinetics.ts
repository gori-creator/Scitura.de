/**
 * Reaktionskinetik: kleine Reaktionsnetze (Hin- und Rückreaktion,
 * Folgereaktion, Katalyse) nach dem Massenwirkungs-Geschwindigkeitsgesetz,
 * integriert mit dem klassischen Runge-Kutta-Verfahren (RK4, fester Schritt,
 * damit Animationen und Bildtests reproduzierbar sind). Dazu Arrhenius und
 * die geschlossenen Lösungen für 0., 1. und 2. Ordnung als Vergleich.
 */
import { GAS_CONSTANT } from '../constants';

export interface KineticStep {
  /** Edukte: Index der Art → stöchiometrischer Koeffizient. */
  reactants: Record<number, number>;
  /** Produkte: Index der Art → stöchiometrischer Koeffizient. */
  products: Record<number, number>;
  /** Geschwindigkeitskonstante (Einheit passend zur Ordnung, Konzentrationen in mol/L, Zeit in s). */
  k: number;
  /** Reaktionsordnungen je Edukt; Standard = Koeffizient (Elementarreaktion). */
  orders?: Record<number, number>;
}

/** Geschwindigkeiten aller Schritte bei den Konzentrationen c. */
export function stepRates(steps: readonly KineticStep[], c: readonly number[]): number[] {
  return steps.map((s) => {
    let r = s.k;
    for (const [i, nu] of Object.entries(s.reactants)) {
      const order = s.orders?.[Number(i)] ?? nu;
      r *= Math.max(0, c[Number(i)]!) ** order;
    }
    return r;
  });
}

/** dc/dt für alle Arten. */
export function derivatives(steps: readonly KineticStep[], c: readonly number[]): number[] {
  const d = c.map(() => 0);
  stepRates(steps, c).forEach((r, k) => {
    const s = steps[k]!;
    for (const [i, nu] of Object.entries(s.reactants)) d[Number(i)]! -= nu * r;
    for (const [i, nu] of Object.entries(s.products)) d[Number(i)]! += nu * r;
  });
  return d;
}

/** Ein RK4-Schritt der Länge dt. */
export function rk4Step(steps: readonly KineticStep[], c: readonly number[], dt: number): number[] {
  const add = (a: readonly number[], b: readonly number[], f: number) => a.map((v, i) => v + b[i]! * f);
  const k1 = derivatives(steps, c);
  const k2 = derivatives(steps, add(c, k1, dt / 2));
  const k3 = derivatives(steps, add(c, k2, dt / 2));
  const k4 = derivatives(steps, add(c, k3, dt));
  return c.map((v, i) => Math.max(0, v + (dt / 6) * (k1[i]! + 2 * k2[i]! + 2 * k3[i]! + k4[i]!)));
}

/**
 * Konzentrationsverläufe von t = 0 bis tEnd. `substeps` RK4-Schritte je
 * ausgegebenem Punkt (mehr für steife Netze).
 */
export function integrate(
  steps: readonly KineticStep[],
  c0: readonly number[],
  tEnd: number,
  points = 200,
  substeps = 10,
): { t: number; c: number[] }[] {
  const out = [{ t: 0, c: [...c0] }];
  let c = [...c0];
  const dt = tEnd / points / substeps;
  for (let p = 1; p <= points; p++) {
    for (let s = 0; s < substeps; s++) c = rk4Step(steps, c, dt);
    out.push({ t: (tEnd * p) / points, c: [...c] });
  }
  return out;
}

/** Arrhenius: k = A · exp(−E_A / (R·T)), E_A in kJ/mol. */
export function arrhenius(A: number, eaKJ: number, T: number): number {
  return A * Math.exp((-eaKJ * 1000) / (GAS_CONSTANT * T));
}

/** Faktor, um den k von T1 nach T2 steigt (E_A in kJ/mol). */
export function arrheniusFactor(eaKJ: number, T1: number, T2: number): number {
  return Math.exp(((-eaKJ * 1000) / GAS_CONSTANT) * (1 / T2 - 1 / T1));
}

/** Aktivierungsenergie (kJ/mol) aus zwei Geschwindigkeitskonstanten. */
export function activationEnergy(k1: number, T1: number, k2: number, T2: number): number {
  return (-GAS_CONSTANT * Math.log(k2 / k1)) / (1 / T2 - 1 / T1) / 1000;
}

/** Geschlossene Lösung c(t) für A → Produkte der Ordnung 0, 1 oder 2. */
export function concentrationAt(order: 0 | 1 | 2, c0: number, k: number, t: number): number {
  if (order === 0) return Math.max(0, c0 - k * t);
  if (order === 1) return c0 * Math.exp(-k * t);
  return c0 / (1 + k * c0 * t);
}

/** Halbwertszeit für A → Produkte der Ordnung 0, 1 oder 2. */
export function halfLife(order: 0 | 1 | 2, c0: number, k: number): number {
  if (order === 0) return c0 / (2 * k);
  if (order === 1) return Math.LN2 / k;
  return 1 / (k * c0);
}

/**
 * Anteil der Teilchen mit kinetischer Energie ≥ E (Maxwell-Boltzmann im
 * Dreidimensionalen, molar): erfc(√x) + 2·√(x/π)·e^(−x) mit x = E/(R·T), E in kJ/mol.
 */
export function fractionAbove(eKJ: number, T: number): number {
  const x = (eKJ * 1000) / (GAS_CONSTANT * T);
  if (x <= 0) return 1;
  return erfc(Math.sqrt(x)) + 2 * Math.sqrt(x / Math.PI) * Math.exp(-x);
}

/** Komplementäre Fehlerfunktion (Numerical Recipes, relative Genauigkeit ~1e-7). */
function erfc(x: number): number {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const r =
    t *
    Math.exp(
      -z * z -
        1.26551223 +
        t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))),
    );
  return x >= 0 ? r : 2 - r;
}
