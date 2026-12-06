/**
 * Gleichgewichtslöser für eine Reaktion Σ ν_i A_i = 0 (ν < 0 Edukte, ν > 0 Produkte).
 *
 * Gesucht ist die Reaktionslaufzahl ξ (mol), bei der der Reaktionsquotient Q
 * gleich K ist. ln Q wächst streng mit ξ (ideale Mischung), deshalb gibt es
 * zwischen den Grenzen „ein Stoff verbraucht“ genau eine Lösung – auch bei
 * K = 10⁻³⁰ oder 10³⁰.
 *
 * Aktivitäten:
 * - `concentration`: a_i = n_i / V / (1 mol/L) (Lösungen, K_c)
 * - `pressure`: a_i = x_i · p / p° (Gase bei festem Gesamtdruck, K_p mit p° = 1 bar)
 * Feststoffe und Lösungsmittel nicht aufnehmen (Aktivität 1).
 */
import { GAS_CONSTANT } from '../constants';

export interface EquilibriumSpecies {
  /** Stöchiometrischer Koeffizient, negativ für Edukte. */
  nu: number;
  /** Anfangsstoffmenge in mol. */
  n0: number;
}

export interface EquilibriumSpec {
  species: readonly EquilibriumSpecies[];
  K: number;
  mode: 'concentration' | 'pressure';
  /** Volumen in L (nur `concentration`). */
  volumeL?: number;
  /** Gesamtdruck in bar (nur `pressure`). */
  pressureBar?: number;
}

export interface EquilibriumResult {
  /** Reaktionslaufzahl in mol. */
  xi: number;
  /** Stoffmengen im Gleichgewicht in mol. */
  n: number[];
}

/** ln Q bei der Reaktionslaufzahl ξ. */
export function lnReactionQuotient(spec: EquilibriumSpec, xi: number): number {
  return lnQFromAmounts(
    spec,
    spec.species.map((s) => s.n0 + s.nu * xi),
  );
}

/** ln Q aus Stoffmengen (Hilfsfunktion für den Löser). */
function lnQFromAmounts(spec: EquilibriumSpec, n: readonly number[]): number {
  let lnQ = 0;
  if (spec.mode === 'concentration') {
    const V = spec.volumeL ?? 1;
    spec.species.forEach((s, i) => (lnQ += s.nu * Math.log(n[i]! / V)));
  } else {
    const total = n.reduce((a, b) => a + b, 0);
    const p = spec.pressureBar ?? 1;
    spec.species.forEach((s, i) => (lnQ += s.nu * Math.log((n[i]! / total) * p)));
  }
  return lnQ;
}

/**
 * Löst das Gleichgewicht. Zuerst wird geprüft, in welcher Hälfte des möglichen
 * ξ-Bereichs die Lösung liegt; dann wird der Abstand d zum nächsten Rand
 * logarithmisch halbiert. Die Stoffmengen werden vom Rand aus gerechnet, so dass
 * auch Restmengen von 10⁻³⁰ mol nicht in Rundungsfehlern untergehen.
 */
export function solveEquilibrium(spec: EquilibriumSpec): EquilibriumResult {
  const sp = spec.species;
  let lo = -Infinity;
  let loIndex = -1;
  let hi = Infinity;
  let hiIndex = -1;
  sp.forEach((s, i) => {
    if (s.nu > 0 && -s.n0 / s.nu > lo) [lo, loIndex] = [-s.n0 / s.nu, i];
    if (s.nu < 0 && s.n0 / -s.nu < hi) [hi, hiIndex] = [s.n0 / -s.nu, i];
  });
  if (loIndex < 0 || hiIndex < 0 || !(hi > lo)) throw new Error('equilibrium: no reaction possible');
  const lnK = Math.log(spec.K);

  // Stoffmengen bei ξ = Rand ± d; die begrenzende Art ist am Rand exakt 0
  const fromLo = sp.map((s, i) => (i === loIndex ? 0 : s.n0 + s.nu * lo));
  const fromHi = sp.map((s, i) => (i === hiIndex ? 0 : s.n0 + s.nu * hi));
  const amountsLo = (d: number) => fromLo.map((b, i) => b + sp[i]!.nu * d);
  const amountsHi = (d: number) => fromHi.map((b, i) => b - sp[i]!.nu * d);

  const half = (hi - lo) / 2;
  const fMid = lnQFromAmounts(spec, amountsLo(half)) - lnK;
  const lowerHalf = fMid > 0; // Q zu groß in der Mitte → Lösung näher am unteren Rand
  const amounts = lowerHalf ? amountsLo : amountsHi;
  // g(d) wächst mit d auf der unteren Seite, fällt auf der oberen
  const sign = lowerHalf ? 1 : -1;
  let a = Math.log(Number.MIN_VALUE) + 50; // ≈ 1e-302
  let b = Math.log(half);
  for (let i = 0; i < 200; i++) {
    const m = (a + b) / 2;
    const g = sign * (lnQFromAmounts(spec, amounts(Math.exp(m))) - lnK);
    if (g > 0) b = m;
    else a = m;
    if (b - a < 1e-14) break;
  }
  const d = Math.exp((a + b) / 2);
  const n = amounts(d).map((v) => Math.max(0, v));
  return { xi: lowerHalf ? lo + d : hi - d, n };
}

/** Q < K: Reaktion läuft nach rechts (+1), Q > K: nach links (−1), sonst 0. */
export function reactionDirection(spec: EquilibriumSpec, tolerance = 1e-9): -1 | 0 | 1 {
  const lnQ = lnReactionQuotient(spec, 0);
  const lnK = Math.log(spec.K);
  if (Math.abs(lnQ - lnK) <= tolerance) return 0;
  return lnQ < lnK ? 1 : -1;
}

/** Gleichgewichtskonstante bei T2 aus K bei T1 (van ’t Hoff, ΔH konstant, in kJ/mol). */
export function vantHoff(K1: number, T1: number, T2: number, dH_kJ: number): number {
  return K1 * Math.exp(((-dH_kJ * 1000) / GAS_CONSTANT) * (1 / T2 - 1 / T1));
}
