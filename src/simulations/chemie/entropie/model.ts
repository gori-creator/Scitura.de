/**
 * Rechenlogik der Simulation „Entropie“.
 *
 * - Teilchen verteilen: N unabhängige Gasteilchen auf zwei gleich große
 *   Kammern; Zahl der Möglichkeiten W = N! / (n! · (N − n)!), S = k · ln W.
 * - Energie verteilen: zwei Einstein-Festkörper mit N_A und N_B Oszillatoren
 *   teilen sich q Energiequanten; W = Ω_A · Ω_B mit Ω(N, q) = (q + N − 1)! / (q! · (N − 1)!).
 * - Entropie und Temperatur: S(T) von Wasser von 0 K an (Eis mit C ∝ T,
 *   Restentropie, Schmelzen, Wasser, Verdampfen, Dampf).
 * - Standardentropien, Reaktionsentropie und System/Umgebung mit den
 *   Tabellenwerten des Chemie-Kerns (`data/thermo.ts`).
 * - Aufgaben auf zwei Niveaus.
 *
 * Alle Entropien in J/(mol·K), Enthalpien in kJ/mol, Temperaturen in K.
 */
import { joinThousands } from '../../../sim-core';
import { BOLTZMANN, equationText, GAS_CONSTANT, parseEquation, reactionEnergetics, thermoData, type Equation } from '../../../sim-core/chem';

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

// ---------------------------------------------------------------------------
// Zählen: Binomialkoeffizienten über den Logarithmus (bleibt für große N genau genug)
// ---------------------------------------------------------------------------

const LN_FACT: number[] = [0];
/** ln(n!) für ganze n ≥ 0 (Tabelle, wächst bei Bedarf). */
export function lnFactorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) throw new Error(`lnFactorial: ${n}`);
  for (let i = LN_FACT.length; i <= n; i++) LN_FACT.push(LN_FACT[i - 1]! + Math.log(i));
  return LN_FACT[n]!;
}

/** ln C(N, n). */
export function lnBinomial(N: number, n: number): number {
  if (n < 0 || n > N) return -Infinity;
  return lnFactorial(N) - lnFactorial(n) - lnFactorial(N - n);
}

/** C(N, n) als Zahl; für N ≤ 60 ganzzahlig genau (gerundet). */
export function binomial(N: number, n: number): number {
  if (n < 0 || n > N) return 0;
  let r = 1;
  const k = Math.min(n, N - n);
  for (let i = 1; i <= k; i++) r = (r * (N - k + i)) / i;
  return Math.round(r);
}

/** Boltzmann: S = k · ln W in J/K. */
export function boltzmannEntropy(lnW: number): number {
  return BOLTZMANN * lnW;
}

// ---------------------------------------------------------------------------
// Teilchen in zwei Kammern
// ---------------------------------------------------------------------------

/** Wahrscheinlichkeit, dass n von N Teilchen links sind (jede Seite gleich wahrscheinlich). */
export function probLeft(N: number, n: number): number {
  return Math.exp(lnBinomial(N, n) - N * Math.LN2);
}

/** Wahrscheinlichkeit „alle links“: ½ᴺ. */
export function probAllLeft(N: number): number {
  return 2 ** -N;
}

/** Verteilung p(n) für n = 0 … N. */
export function distribution(N: number): number[] {
  return Array.from({ length: N + 1 }, (_, n) => probLeft(N, n));
}

/** Wahrscheinlichkeit, dass der Anteil links um höchstens `band` (z. B. 0,1 = ±10 %) von ½ abweicht. */
export function probNearHalf(N: number, band: number): number {
  let p = 0;
  for (let n = 0; n <= N; n++) if (Math.abs(n / N - 0.5) <= band + 1e-12) p += probLeft(N, n);
  return Math.min(1, p);
}

/** Molare Entropieänderung bei Volumenänderung eines idealen Gases: ΔS = n · R · ln(V₂/V₁). */
export function expansionEntropy(mol: number, factor: number): number {
  return mol * GAS_CONSTANT * Math.log(factor);
}

export interface GasParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/** Kasten: x in [0, 2], y in [0, 1]; Trennwand bei x = 1. */
export const BOX_W = 2;
export const BOX_H = 1;
const R_PART = 0.03;

export function rng(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** N Teilchen, alle in der linken Kammer, zufällige Richtung, gleiche Geschwindigkeit. */
export function initGas(N: number, seed: number): GasParticle[] {
  const r = rng(seed);
  const ps: GasParticle[] = [];
  for (let i = 0; i < N; i++) {
    const a = r() * 2 * Math.PI;
    const speed = 0.35 + 0.3 * r();
    ps.push({
      x: R_PART + r() * (BOX_W / 2 - 2 * R_PART),
      y: R_PART + r() * (BOX_H - 2 * R_PART),
      vx: speed * Math.cos(a),
      vy: speed * Math.sin(a),
    });
  }
  return ps;
}

/**
 * Bewegt die Teilchen um dt (frei, ohne Stöße untereinander – ideales Gas).
 * Wände und (bei geschlossener Trennwand) die Mitte werfen zurück.
 * Kleine zufällige Richtungsänderungen ersetzen die Stöße, damit sich die Teilchen mischen.
 */
export function stepGas(ps: GasParticle[], dt: number, open: boolean, r: () => number): void {
  const mid = BOX_W / 2;
  for (const p of ps) {
    const wasLeft = p.x < mid;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.x < R_PART) {
      p.x = 2 * R_PART - p.x;
      p.vx = Math.abs(p.vx);
    } else if (p.x > BOX_W - R_PART) {
      p.x = 2 * (BOX_W - R_PART) - p.x;
      p.vx = -Math.abs(p.vx);
    }
    if (p.y < R_PART) {
      p.y = 2 * R_PART - p.y;
      p.vy = Math.abs(p.vy);
    } else if (p.y > BOX_H - R_PART) {
      p.y = 2 * (BOX_H - R_PART) - p.y;
      p.vy = -Math.abs(p.vy);
    }
    if (!open) {
      if (wasLeft && p.x > mid - R_PART) {
        p.x = mid - R_PART - (p.x - (mid - R_PART));
        p.vx = -Math.abs(p.vx);
      } else if (!wasLeft && p.x < mid + R_PART) {
        p.x = mid + R_PART + (mid + R_PART - p.x);
        p.vx = Math.abs(p.vx);
      }
    }
    // zufälliger Stoß: Richtung leicht drehen, Betrag bleibt
    const turn = (r() - 0.5) * 0.6 * dt * 10;
    const c = Math.cos(turn);
    const s = Math.sin(turn);
    const vx = p.vx * c - p.vy * s;
    p.vy = p.vx * s + p.vy * c;
    p.vx = vx;
  }
}

export function countLeft(ps: readonly GasParticle[]): number {
  let n = 0;
  for (const p of ps) if (p.x < BOX_W / 2) n++;
  return n;
}

// ---------------------------------------------------------------------------
// Einstein-Festkörper
// ---------------------------------------------------------------------------

/** ln Ω(N, q): Möglichkeiten, q Quanten auf N Oszillatoren zu verteilen. */
export function lnMultiplicity(N: number, q: number): number {
  if (N <= 0) return q === 0 ? 0 : -Infinity;
  return lnBinomial(q + N - 1, q);
}

export interface EinsteinPoint {
  qA: number;
  lnWA: number;
  lnWB: number;
  lnW: number;
}

/** ln W(gesamt) für jede Aufteilung q_A = 0 … q. */
export function einsteinCurve(NA: number, NB: number, q: number): EinsteinPoint[] {
  const out: EinsteinPoint[] = [];
  for (let qA = 0; qA <= q; qA++) {
    const lnWA = lnMultiplicity(NA, qA);
    const lnWB = lnMultiplicity(NB, q - qA);
    out.push({ qA, lnWA, lnWB, lnW: lnWA + lnWB });
  }
  return out;
}

/** Wahrscheinlichste Aufteilung (größtes W); bei Gleichstand die kleinere. */
export function mostProbableQA(NA: number, NB: number, q: number): number {
  let best = 0;
  let bestLn = -Infinity;
  for (const p of einsteinCurve(NA, NB, q)) {
    if (p.lnW > bestLn + 1e-12) {
      bestLn = p.lnW;
      best = p.qA;
    }
  }
  return best;
}

/** Gesamtzahl aller Mikrozustände Ω(N_A + N_B, q). */
export function lnTotalMicrostates(NA: number, NB: number, q: number): number {
  return lnMultiplicity(NA + NB, q);
}

/** Wahrscheinlichkeit, dass q_A bei mehr als der Hälfte der Quanten bleibt, wenn A und B gleich groß sind – zur Einordnung. */
export function probQA(NA: number, NB: number, q: number, qA: number): number {
  return Math.exp(lnMultiplicity(NA, qA) + lnMultiplicity(NB, q - qA) - lnTotalMicrostates(NA, NB, q));
}

/** Quanten je Oszillator, alle zuerst in A (gleichmäßig verteilt). */
export function initEinstein(NA: number, NB: number, q: number): number[] {
  const osc = new Array<number>(NA + NB).fill(0);
  for (let i = 0; i < q; i++) osc[i % NA]!++;
  return osc;
}

/**
 * Ein Austausch: zufälliger Geber (gleich wahrscheinlich unter allen Oszillatoren),
 * zufälliger Nehmer. Hat der Geber kein Quant, passiert nichts. Die Kette ist
 * symmetrisch, deshalb ist auf Dauer jeder Mikrozustand gleich wahrscheinlich.
 */
export function exchange(osc: number[], r: () => number): void {
  const n = osc.length;
  const from = Math.floor(r() * n);
  const to = Math.floor(r() * n);
  if (from === to || osc[from]! === 0) return;
  osc[from]!--;
  osc[to]!++;
}

export function quantaIn(osc: readonly number[], from: number, to: number): number {
  let s = 0;
  for (let i = from; i < to; i++) s += osc[i]!;
  return s;
}

/**
 * „Temperatur“ eines Einstein-Festkörpers in Einheiten von ε/k:
 * 1/T = dS/dU → T = 1 / ln(1 + N/q) (Stirling-Näherung, q > 0).
 */
export function einsteinTemperature(N: number, q: number): number {
  if (q <= 0) return 0;
  return 1 / Math.log(1 + N / q);
}

// ---------------------------------------------------------------------------
// Entropie von Wasser in Abhängigkeit von der Temperatur
// ---------------------------------------------------------------------------

export const WATER = {
  /** Schmelzpunkt und Schmelzenthalpie. */
  Tm: 273.15,
  dHfus: 6010,
  /** Siedepunkt (1 atm) und Verdampfungsenthalpie am Siedepunkt. */
  Tb: 373.15,
  dHvap: 40650,
  /** C_p(Eis) ≈ a · T (vereinfacht), so dass S(Eis, 273,15 K) kalorimetrisch 38,1 J/(mol·K). */
  aIce: 38.1 / 273.15,
  /** Restentropie des Eises (Pauling, R · ln 1,5). */
  residual: 3.4,
  cpL: 75.3,
  cpG: 33.6,
} as const;

export type Phase = 's' | 'l' | 'g';

/** Entropie von 1 mol Wasser bei T (K) und 1 bar; am Übergang wird die Phase mit kleinerem S genommen. */
export function waterEntropy(T: number): { S: number; phase: Phase } {
  const w = WATER;
  const t = Math.max(0, T);
  const sIce = (x: number) => w.residual + w.aIce * x;
  if (t <= w.Tm) return { S: sIce(t), phase: 's' };
  const sL0 = sIce(w.Tm) + w.dHfus / w.Tm;
  if (t <= w.Tb) return { S: sL0 + w.cpL * Math.log(t / w.Tm), phase: 'l' };
  const sG0 = sL0 + w.cpL * Math.log(w.Tb / w.Tm) + w.dHvap / w.Tb;
  return { S: sG0 + w.cpG * Math.log(t / w.Tb), phase: 'g' };
}

/** Schmelz- und Verdampfungsentropie von Wasser. */
export const WATER_FUSION_ENTROPY = WATER.dHfus / WATER.Tm;
export const WATER_VAPOUR_ENTROPY = WATER.dHvap / WATER.Tb;

/** S(T)-Kurve als Punktfolge; an den Übergängen zwei Punkte bei gleichem T (senkrechter Sprung). */
export function waterCurve(Tmax: number, steps = 200): { T: number; S: number }[] {
  const pts: { T: number; S: number }[] = [];
  const add = (T: number) => pts.push({ T, S: waterEntropy(T).S });
  for (let i = 0; i <= steps; i++) {
    const T = (Tmax * i) / steps;
    if (pts.length && pts[pts.length - 1]!.T < WATER.Tm && T > WATER.Tm) {
      add(WATER.Tm);
      pts.push({ T: WATER.Tm, S: waterEntropy(WATER.Tm + 1e-9).S });
    }
    if (pts.length && pts[pts.length - 1]!.T < WATER.Tb && T > WATER.Tb) {
      add(WATER.Tb);
      pts.push({ T: WATER.Tb, S: waterEntropy(WATER.Tb + 1e-9).S });
    }
    add(T);
  }
  return pts;
}

/** Entropieänderung beim Erwärmen mit konstanter Wärmekapazität: ΔS = n · C · ln(T₂/T₁). */
export function heatingEntropy(mol: number, cp: number, T1: number, T2: number): number {
  return mol * cp * Math.log(T2 / T1);
}

export interface TroutonLiquid {
  id: string;
  name: Loc;
  formula: string;
  /** Siedetemperatur in K (1 atm). */
  Tb: number;
  /** Verdampfungsenthalpie am Siedepunkt in kJ/mol. */
  dHvap: number;
  /** Wasserstoffbrücken in der Flüssigkeit? */
  hbond: boolean;
}

/** Verdampfungsenthalpien am Siedepunkt (CRC Handbook, „Enthalpy of vaporization“). */
export const TROUTON: readonly TroutonLiquid[] = [
  { id: 'ch4', name: L('Methan', 'Methane'), formula: 'CH₄', Tb: 111.7, dHvap: 8.19, hbond: false },
  { id: 'br2', name: L('Brom', 'Bromine'), formula: 'Br₂', Tb: 332.0, dHvap: 29.96, hbond: false },
  { id: 'c6h12', name: L('Cyclohexan', 'Cyclohexane'), formula: 'C₆H₁₂', Tb: 353.9, dHvap: 29.97, hbond: false },
  { id: 'c6h6', name: L('Benzol', 'Benzene'), formula: 'C₆H₆', Tb: 353.2, dHvap: 30.72, hbond: false },
  { id: 'ccl4', name: L('Tetrachlormethan', 'Carbon tetrachloride'), formula: 'CCl₄', Tb: 349.8, dHvap: 29.82, hbond: false },
  { id: 'etoh', name: L('Ethanol', 'Ethanol'), formula: 'C₂H₅OH', Tb: 351.4, dHvap: 38.56, hbond: true },
  { id: 'h2o', name: L('Wasser', 'Water'), formula: 'H₂O', Tb: 373.15, dHvap: 40.65, hbond: true },
];

export function vapourEntropy(l: TroutonLiquid): number {
  return (l.dHvap * 1000) / l.Tb;
}

// ---------------------------------------------------------------------------
// Standardentropien in Gruppen
// ---------------------------------------------------------------------------

export type GroupId = 'state' | 'size' | 'atoms' | 'hard' | 'hydrate' | 'ions';

export interface EntropyGroup {
  name: Loc;
  species: string[];
  rule: Loc;
}

export const GROUPS: Record<GroupId, EntropyGroup> = {
  state: {
    name: L('Fest, flüssig, gasförmig', 'Solid, liquid, gas'),
    species: ['C(s)', 'NaCl(s)', 'H2O(l)', 'C2H5OH(l)', 'H2O(g)', 'CO2(g)'],
    rule: L(
      'Gase haben die größte Entropie: Ihre Teilchen können sich im ganzen Raum verteilen. Wasserdampf hat fast dreimal so viel wie flüssiges Wasser.',
      'Gases have the greatest entropy: their particles can spread through the whole space. Steam has almost three times as much as liquid water.',
    ),
  },
  size: {
    name: L('Größere Moleküle', 'Larger molecules'),
    species: ['CH4(g)', 'C2H6(g)', 'C3H8(g)', 'CH3OH(l)', 'C2H5OH(l)'],
    rule: L(
      'Je mehr Atome ein Molekül hat, desto mehr Arten zu schwingen und sich zu drehen hat es – mehr Möglichkeiten, Energie aufzunehmen.',
      'The more atoms a molecule has, the more ways it can vibrate and rotate – more ways to take up energy.',
    ),
  },
  atoms: {
    name: L('Mehr Atome im Gasteilchen', 'More atoms per gas particle'),
    species: ['O2(g)', 'O3(g)', 'NO(g)', 'NO2(g)', 'N2O4(g)'],
    rule: L(
      'Bei gleichem Zustand steigt S° mit der Zahl der Atome. Aber: Zwei NO₂ haben zusammen mehr Entropie (480) als ein N₂O₄ (304) – mehr Teilchen zählen stärker.',
      'In the same state S° rises with the number of atoms. But: two NO₂ together have more entropy (480) than one N₂O₄ (304) – more particles count for more.',
    ),
  },
  hard: {
    name: L('Harte und weiche Feststoffe', 'Hard and soft solids'),
    species: ['C(s)', 'Fe(s)', 'Cu(s)', 'Ag(s)', 'Na(s)', 'MgO(s)', 'CaO(s)'],
    rule: L(
      'Harte Feststoffe mit festen Bindungen und leichten Atomen (Graphit) haben wenig Entropie, weiche Metalle wie Natrium mehr: ihre Atome schwingen leichter.',
      'Hard solids with strong bonds and light atoms (graphite) have little entropy, soft metals like sodium more: their atoms vibrate more easily.',
    ),
  },
  hydrate: {
    name: L('Kristallwasser und Salze', 'Water of crystallisation and salts'),
    species: ['CuSO4(s)', 'CuSO4·5H2O(s)', 'NaCl(s)', 'KCl(s)', 'NH4NO3(s)'],
    rule: L(
      'Mehr Atome im Kristall bedeuten mehr Entropie: Das Pentahydrat hat fast dreimal so viel wie wasserfreies Kupfersulfat.',
      'More atoms in the crystal mean more entropy: the pentahydrate has almost three times as much as anhydrous copper sulfate.',
    ),
  },
  ions: {
    name: L('Ionen in Wasser', 'Ions in water'),
    species: ['K+(aq)', 'Na+(aq)', 'Cl-(aq)', 'NO3^-(aq)', 'H+(aq)', 'Ca^2+(aq)', 'Mg^2+(aq)', 'Al^3+(aq)'],
    rule: L(
      'Werte gelöster Ionen sind auf H⁺(aq) = 0 bezogen, deshalb können sie negativ sein. Kleine, hoch geladene Ionen ordnen viele Wassermoleküle fest um sich (Hydrathülle) – das senkt die Entropie.',
      'Values for dissolved ions are relative to H⁺(aq) = 0, so they can be negative. Small, highly charged ions hold many water molecules tightly around them (hydration shell) – this lowers the entropy.',
    ),
  },
};

export const GROUP_IDS = Object.keys(GROUPS) as GroupId[];

export interface SpeciesEntropy {
  species: string;
  label: string;
  name: Loc;
  S: number;
}

/** Formel hübsch: tiefgestellte Ziffern, hochgestellte Ladung, Zustand in Klammern. */
export function speciesLabel(species: string): string {
  return equationText(parseEquation(`${species} -> ${species}`), { state: true }).split(' → ')[0]!;
}

export function groupEntropies(id: GroupId): SpeciesEntropy[] {
  return GROUPS[id].species.map((sp) => {
    const d = thermoData(sp);
    if (!d) throw new Error(`Keine Tabellenwerte für ${sp}`);
    return { species: sp, label: speciesLabel(sp), name: d.name, S: d.S };
  });
}

// ---------------------------------------------------------------------------
// Reaktionen und Vorgänge
// ---------------------------------------------------------------------------

export type ReactionId =
  | 'nh3'
  | 'caco3'
  | 'h2o'
  | 'ch4'
  | 'glucose'
  | 'nh4no3'
  | 'nacl'
  | 'n2o4'
  | 'so3'
  | 'vap'
  | 'cuso4'
  | 'thermite'
  | 'freeze';

export interface ReactionDef {
  name: Loc;
  /** Gleichung mit Zuständen; bei `custom` nur zur Anzeige. */
  equation: string;
  /** Eigene Werte statt Tabelle (Gefrieren bei 0 °C). */
  custom?: { dH: number; dS: number };
  note: Loc;
}

export const REACTIONS: Record<ReactionId, ReactionDef> = {
  nh3: {
    name: L('Ammoniaksynthese', 'Ammonia synthesis'),
    equation: 'N2(g) + 3 H2(g) -> 2 NH3(g)',
    note: L('Aus 4 Gasteilchen werden 2: Die Entropie des Systems sinkt deutlich.', 'Four gas particles become two: the entropy of the system falls markedly.'),
  },
  caco3: {
    name: L('Kalk brennen', 'Lime burning'),
    equation: 'CaCO3(s) -> CaO(s) + CO2(g)',
    note: L('Aus einem Feststoff entsteht ein Gas: ΔS ist groß und positiv.', 'A gas forms from a solid: ΔS is large and positive.'),
  },
  h2o: {
    name: L('Knallgasreaktion', 'Oxyhydrogen reaction'),
    equation: '2 H2(g) + O2(g) -> 2 H2O(l)',
    note: L('Drei Gasteilchen werden zu flüssigem Wasser: ΔS stark negativ – trotzdem läuft die Reaktion heftig ab.', 'Three gas particles turn into liquid water: ΔS strongly negative – yet the reaction is violent.'),
  },
  ch4: {
    name: L('Methan verbrennen', 'Burning methane'),
    equation: 'CH4(g) + 2 O2(g) -> CO2(g) + 2 H2O(l)',
    note: L('Weniger Gas danach (Wasser flüssig): ΔS < 0. Die große Wärme an die Umgebung macht es wett.', 'Less gas afterwards (water liquid): ΔS < 0. The large heat given to the surroundings makes up for it.'),
  },
  glucose: {
    name: L('Glucose veratmen', 'Respiration of glucose'),
    equation: 'C6H12O6(s) + 6 O2(g) -> 6 CO2(g) + 6 H2O(l)',
    note: L('Gleich viele Gasteilchen, aber ein großes Molekül zerfällt in viele kleine: ΔS > 0.', 'The same number of gas particles, but one big molecule breaks into many small ones: ΔS > 0.'),
  },
  nh4no3: {
    name: L('Ammoniumnitrat lösen (Kältepack)', 'Dissolving ammonium nitrate (cold pack)'),
    equation: 'NH4NO3(s) -> NH4+(aq) + NO3^-(aq)',
    note: L('Endotherm und trotzdem freiwillig: Das Lösen wird kalt, weil die Entropie des Systems stark steigt.', 'Endothermic and yet spontaneous: the solution gets cold because the entropy of the system rises strongly.'),
  },
  nacl: {
    name: L('Kochsalz lösen', 'Dissolving table salt'),
    equation: 'NaCl(s) -> Na+(aq) + Cl-(aq)',
    note: L('Fast kein Wärmeumsatz; die Ionen verteilen sich in der Lösung, ΔS > 0.', 'Almost no heat; the ions spread through the solution, ΔS > 0.'),
  },
  n2o4: {
    name: L('Distickstofftetraoxid zerfällt', 'Dinitrogen tetroxide dissociates'),
    equation: 'N2O4(g) -> 2 NO2(g)',
    note: L('Aus einem Gasteilchen werden zwei: ΔS > 0. Beim Erwärmen wird das Gas brauner.', 'One gas particle becomes two: ΔS > 0. On warming the gas turns browner.'),
  },
  so3: {
    name: L('Kontaktverfahren', 'Contact process'),
    equation: '2 SO2(g) + O2(g) -> 2 SO3(g)',
    note: L('Drei Gasteilchen werden zwei: ΔS < 0. Deshalb wird nicht zu heiß gearbeitet.', 'Three gas particles become two: ΔS < 0. That is why the process is not run too hot.'),
  },
  vap: {
    name: L('Wasser verdampft', 'Water evaporates'),
    equation: 'H2O(l) -> H2O(g)',
    note: L('Endotherm, aber großer Entropiegewinn. Im Modell siedet Wasser bei 370 K statt 373 K, weil ΔH und ΔS als konstant angenommen werden.', 'Endothermic, but a large gain in entropy. In the model water boils at 370 K instead of 373 K because ΔH and ΔS are taken as constant.'),
  },
  cuso4: {
    name: L('Kupfersulfat entwässern', 'Dehydrating copper sulfate'),
    equation: 'CuSO4·5H2O(s) -> CuSO4(s) + 5 H2O(g)',
    note: L('Aus dem blauen Kristall entweichen fünf Wassermoleküle als Gas: ΔS sehr groß.', 'Five water molecules escape from the blue crystal as gas: ΔS very large.'),
  },
  thermite: {
    name: L('Thermitreaktion', 'Thermite reaction'),
    equation: 'Fe2O3(s) + 2 Al(s) -> Al2O3(s) + 2 Fe(s)',
    note: L('Nur Feststoffe: ΔS ist klein. Hier entscheidet fast nur die riesige Wärme.', 'Only solids: ΔS is small. Here almost only the huge heat decides.'),
  },
  freeze: {
    name: L('Wasser gefriert', 'Water freezes'),
    equation: 'H2O(l) -> H2O(s)',
    custom: { dH: -6.01, dS: -22.0 },
    note: L(
      'Die Entropie des Wassers sinkt. Unter 0 °C gewinnt die Umgebung durch die abgegebene Wärme mehr Entropie, als das Wasser verliert. Werte am Schmelzpunkt, als konstant angenommen.',
      'The entropy of the water falls. Below 0 °C the surroundings gain more entropy from the heat released than the water loses. Values at the melting point, taken as constant.',
    ),
  },
};

export const REACTION_IDS = Object.keys(REACTIONS) as ReactionId[];
/** Reaktionen mit Tabellenwerten (für die Ansicht „Reaktionsentropie“). */
export const TABLE_REACTION_IDS = REACTION_IDS.filter((id) => !REACTIONS[id].custom);

export interface TermEntropy {
  coef: number;
  species: string;
  label: string;
  S: number;
  state: string;
}

export interface ReactionData {
  id: ReactionId;
  eq: Equation;
  text: string;
  dH: number;
  dS: number;
  reactants: TermEntropy[];
  products: TermEntropy[];
  /** Zahl der Gasteilchen (Formelumsatz): Produkte − Edukte. */
  gasChange: number;
}

const CACHE = new Map<ReactionId, ReactionData>();

function terms(list: Equation['reactants']): TermEntropy[] {
  return list.map((t) => {
    const state = t.formula.state ?? '';
    const species = `${t.formula.source}(${state})`;
    const d = thermoData(t.formula);
    return { coef: t.coefficient, species, label: speciesLabel(species), S: d ? d.S : NaN, state };
  });
}

export function reactionData(id: ReactionId): ReactionData {
  const hit = CACHE.get(id);
  if (hit) return hit;
  const def = REACTIONS[id];
  const eq = parseEquation(def.equation);
  const reactants = terms(eq.reactants);
  const products = terms(eq.products);
  let dH: number;
  let dS: number;
  if (def.custom) {
    ({ dH, dS } = def.custom);
  } else {
    const e = reactionEnergetics(eq);
    if (e.missing.length) throw new Error(`Fehlende Tabellenwerte: ${e.missing.join(', ')}`);
    dH = e.dH;
    dS = e.dS;
  }
  const gas = (ts: TermEntropy[]) => ts.reduce((s, t) => s + (t.state === 'g' ? t.coef : 0), 0);
  const data: ReactionData = {
    id,
    eq,
    text: equationText(eq, { state: true }),
    dH,
    dS,
    reactants,
    products,
    gasChange: gas(products) - gas(reactants),
  };
  CACHE.set(id, data);
  return data;
}

/** Vorzeichen-Schätzung aus der Gasbilanz: +1, −1 oder 0 (keine Änderung der Gasteilchen). */
export function predictedSign(d: ReactionData): -1 | 0 | 1 {
  return d.gasChange > 0 ? 1 : d.gasChange < 0 ? -1 : 0;
}

export interface TotalEntropy {
  sys: number;
  surr: number;
  total: number;
}

/** Zweiter Hauptsatz: ΔS(Umgebung) = −ΔH / T, ΔS(gesamt) = ΔS(System) + ΔS(Umgebung). */
export function totalEntropy(dH: number, dS: number, T: number): TotalEntropy {
  const surr = (-dH * 1000) / T;
  return { sys: dS, surr, total: dS + surr };
}

/** Grenztemperatur, bei der ΔS(gesamt) = 0; null, wenn ΔH und ΔS verschiedene Vorzeichen haben. */
export function limitTemperature(dH: number, dS: number): number | null {
  if (dS === 0 || dH === 0 || dH / dS <= 0) return null;
  return (dH * 1000) / dS;
}

/** Bei welchen Temperaturen läuft der Vorgang freiwillig ab? */
export type Spontaneity = 'always' | 'never' | 'below' | 'above';
export function spontaneity(dH: number, dS: number): Spontaneity {
  if (dH < 0 && dS >= 0) return 'always';
  if (dH > 0 && dS <= 0) return 'never';
  return dH < 0 ? 'below' : 'above';
}

// ---------------------------------------------------------------------------
// Aufgaben
// ---------------------------------------------------------------------------

export type TaskKind =
  | 'sign'
  | 'higher'
  | 'drs'
  | 'surr'
  | 'micro'
  | 'spont'
  | 'boltz'
  | 'cross'
  | 'vap'
  | 'prob'
  | 'heat'
  | 'expand';

/** Die ersten sechs Arten sind Grundniveau, die übrigen erhöhtes Niveau. */
export const TASK_KINDS: TaskKind[] = ['sign', 'higher', 'drs', 'surr', 'micro', 'spont', 'boltz', 'cross', 'vap', 'prob', 'heat', 'expand'];

export interface EntropyTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  answer: number;
  unit: string;
  /** relative Toleranz (0 = genau). */
  tol: number;
  solution: Loc;
  /** Auswahl (Antwort = Nummer ab 1). */
  choices?: Loc[];
  /** Reaktion, deren Balken nach dem Prüfen gezeigt werden. */
  reaction?: ReactionId;
}

function round(x: number, d: number): number {
  const f = 10 ** d;
  return Math.round(x * f) / f;
}
/** Zahl für den Aufgabentext (deutsch: Dezimalkomma, Minus als −). */
export function de(x: number, d = 1): string {
  return round(x, d).toString().replace('.', ',').replace('-', '−');
}
export function en(x: number, d = 1): string {
  return round(x, d).toString().replace('-', '−');
}

const sumText = (ts: TermEntropy[], lang: 'de' | 'en') =>
  ts.map((t) => `${t.coef === 1 ? '' : `${t.coef} · `}${lang === 'de' ? de(t.S) : en(t.S)}`).join(' + ');

/** Aufgabe Nr. n: ungerade Nummern Grundniveau, gerade erhöhtes Niveau; die Zahlen wechseln. */
export function makeTask(n: number): EntropyTask {
  const r = rng(n * 977 + 11);
  const basic = TASK_KINDS.slice(0, 6);
  const adv = TASK_KINDS.slice(6);
  const idx = Math.floor((n - 1) / 2);
  const kind = n % 2 === 1 ? basic[idx % basic.length]! : adv[idx % adv.length]!;
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;

  switch (kind) {
    case 'sign': {
      const id = pick<ReactionId>(['nh3', 'caco3', 'h2o', 'n2o4', 'so3', 'vap', 'cuso4', 'nh4no3']);
      const d = reactionData(id);
      const answer = d.dS > 0 ? 1 : 2;
      return {
        kind,
        level: 1,
        reaction: id,
        text: {
          de: `${d.text}\nNimmt die Entropie des Systems bei dieser Reaktion zu oder ab? Gib die Nummer ein.`,
          en: `${d.text}\nDoes the entropy of the system increase or decrease in this reaction? Enter the number.`,
        },
        choices: [L('ΔrS° > 0 (nimmt zu)', 'ΔrS° > 0 (increases)'), L('ΔrS° < 0 (nimmt ab)', 'ΔrS° < 0 (decreases)')],
        answer,
        unit: '',
        tol: 0,
        solution: {
          de: `Gasteilchen: ${d.gasChange > 0 ? '+' : ''}${de(d.gasChange, 0)}. ΔrS° = ${de(d.dS)} J/(mol·K), also ${d.dS > 0 ? 'Zunahme' : 'Abnahme'} (${answer}).`,
          en: `Gas particles: ${d.gasChange > 0 ? '+' : ''}${en(d.gasChange, 0)}. ΔrS° = ${en(d.dS)} J/(mol·K), so ${d.dS > 0 ? 'an increase' : 'a decrease'} (${answer}).`,
        },
      };
    }
    case 'higher': {
      const pairs: [string, string][] = [
        ['H2O(l)', 'H2O(g)'],
        ['CH4(g)', 'C3H8(g)'],
        ['C(s)', 'Na(s)'],
        ['O2(g)', 'O3(g)'],
        ['CuSO4(s)', 'CuSO4·5H2O(s)'],
        ['CH3OH(l)', 'C2H5OH(l)'],
        ['NaCl(s)', 'CO2(g)'],
        ['NO2(g)', 'N2O4(g)'],
      ];
      const pair = pick(pairs);
      const swap = r() < 0.5;
      const [a, b] = swap ? [pair[1], pair[0]] : pair;
      const da = thermoData(a)!;
      const db = thermoData(b)!;
      const answer = da.S > db.S ? 1 : 2;
      return {
        kind,
        level: 1,
        text: {
          de: 'Welcher Stoff hat bei 25 °C die größere Standardentropie S°? Gib die Nummer ein.',
          en: 'Which substance has the greater standard entropy S° at 25 °C? Enter the number.',
        },
        choices: [L(`${speciesLabel(a)} (${da.name.de})`, `${speciesLabel(a)} (${da.name.en})`), L(`${speciesLabel(b)} (${db.name.de})`, `${speciesLabel(b)} (${db.name.en})`)],
        answer,
        unit: '',
        tol: 0,
        solution: {
          de: `S°(${speciesLabel(a)}) = ${de(da.S)}, S°(${speciesLabel(b)}) = ${de(db.S)} J/(mol·K).`,
          en: `S°(${speciesLabel(a)}) = ${en(da.S)}, S°(${speciesLabel(b)}) = ${en(db.S)} J/(mol·K).`,
        },
      };
    }
    case 'drs': {
      const id = pick<ReactionId>(['nh3', 'caco3', 'n2o4', 'so3', 'nh4no3', 'nacl', 'h2o', 'vap']);
      const d = reactionData(id);
      const list = [...d.reactants, ...d.products];
      const values = list.map((t) => `S°(${t.label}) = ${de(t.S)}`).join('; ');
      const valuesEn = list.map((t) => `S°(${t.label}) = ${en(t.S)}`).join('; ');
      return {
        kind,
        level: 1,
        reaction: id,
        text: {
          de: `${d.text}\nTabellenwerte in J/(mol·K): ${values}.\nBerechne ΔrS° in J/(mol·K).`,
          en: `${d.text}\nTable values in J/(mol·K): ${valuesEn}.\nCalculate ΔrS° in J/(mol·K).`,
        },
        answer: round(d.dS, 1),
        unit: 'J/(mol·K)',
        tol: 0.01,
        solution: {
          de: `ΔrS° = (${sumText(d.products, 'de')}) − (${sumText(d.reactants, 'de')}) = ${de(d.dS)} J/(mol·K)`,
          en: `ΔrS° = (${sumText(d.products, 'en')}) − (${sumText(d.reactants, 'en')}) = ${en(d.dS)} J/(mol·K)`,
        },
      };
    }
    case 'surr': {
      const id = pick<ReactionId>(['nh3', 'ch4', 'caco3', 'nh4no3', 'so3', 'thermite']);
      const d = reactionData(id);
      const T = pick([298, 350, 400, 500, 800]);
      const surr = (-d.dH * 1000) / T;
      return {
        kind,
        level: 1,
        reaction: id,
        text: {
          de: `${d.text}   ΔrH = ${de(d.dH)} kJ/mol\nWie groß ist die Entropieänderung der Umgebung bei T = ${T} K in J/(mol·K)?`,
          en: `${d.text}   ΔrH = ${en(d.dH)} kJ/mol\nWhat is the entropy change of the surroundings at T = ${T} K in J/(mol·K)?`,
        },
        answer: round(surr, 1),
        unit: 'J/(mol·K)',
        tol: 0.01,
        solution: {
          de: `ΔS(Umgebung) = −ΔH / T = −(${de(d.dH)} · 1000 J/mol) / ${T} K = ${de(surr)} J/(mol·K)`,
          en: `ΔS(surroundings) = −ΔH / T = −(${en(d.dH)} · 1000 J/mol) / ${T} K = ${en(surr)} J/(mol·K)`,
        },
      };
    }
    case 'micro': {
      const N = pick([4, 5, 6, 8, 10]);
      const k = 1 + Math.floor(r() * (N - 1));
      const W = binomial(N, k);
      return {
        kind,
        level: 1,
        text: {
          de: `${N} Gasteilchen verteilen sich auf zwei gleich große Kammern. Auf wie viele Arten können genau ${k} Teilchen links sein?`,
          en: `${N} gas particles spread over two chambers of equal size. In how many ways can exactly ${k} particles be on the left?`,
        },
        answer: W,
        unit: '',
        tol: 0,
        solution: {
          de: `W = ${N}! / (${k}! · ${N - k}!) = ${W}`,
          en: `W = ${N}! / (${k}! · ${N - k}!) = ${W}`,
        },
      };
    }
    case 'spont': {
      const id = pick<ReactionId>(['nh4no3', 'caco3', 'nh3', 'n2o4', 'vap', 'so3']);
      const d = reactionData(id);
      // Temperatur auf einer der beiden Seiten der Grenztemperatur, auf 10 K gerundet
      const T = Math.round((limitTemperature(d.dH, d.dS)! * pick([0.7, 0.85, 1.2, 1.4])) / 10) * 10;
      const t = totalEntropy(d.dH, d.dS, T);
      const sgn = (x: number, f: (y: number) => string) => (x < 0 ? `− ${f(-x)}` : `+ ${f(x)}`);
      return {
        kind,
        level: 1,
        reaction: id,
        text: {
          de: `${d.text}   ΔrH = ${de(d.dH)} kJ/mol, ΔrS = ${de(d.dS)} J/(mol·K)\nBerechne ΔS(gesamt) bei T = ${T} K in J/(mol·K). Läuft der Vorgang freiwillig ab?`,
          en: `${d.text}   ΔrH = ${en(d.dH)} kJ/mol, ΔrS = ${en(d.dS)} J/(mol·K)\nCalculate ΔS(total) at T = ${T} K in J/(mol·K). Is the process spontaneous?`,
        },
        answer: round(t.total, 1),
        unit: 'J/(mol·K)',
        tol: 0.01,
        solution: {
          de: `ΔS(Umgebung) = −ΔH / T = ${de(-d.dH * 1000, 0)} / ${T} = ${de(t.surr)}; ΔS(gesamt) = ${de(d.dS)} ${sgn(t.surr, (y) => de(y))} = ${de(t.total)} J/(mol·K) → ${t.total > 0 ? 'freiwillig' : 'nicht freiwillig'}.`,
          en: `ΔS(surroundings) = −ΔH / T = ${en(-d.dH * 1000, 0)} / ${T} = ${en(t.surr)}; ΔS(total) = ${en(d.dS)} ${sgn(t.surr, (y) => en(y))} = ${en(t.total)} J/(mol·K) → ${t.total > 0 ? 'spontaneous' : 'not spontaneous'}.`,
        },
      };
    }
    case 'boltz': {
      const N = pick([10, 20, 30, 40]);
      const k = Math.round(N / 2 + (r() - 0.5) * N * 0.4);
      const W = binomial(N, k);
      const S = boltzmannEntropy(Math.log(W)) / 1e-23;
      return {
        kind,
        level: 2,
        text: {
          de: `${N} Teilchen, davon ${k} links: W = ${W.toLocaleString('de-DE')}. Berechne S = k · ln W in 10⁻²³ J/K (k = 1,381 · 10⁻²³ J/K).`,
          en: `${N} particles, ${k} of them on the left: W = ${W.toLocaleString('en-GB')}. Calculate S = k · ln W in 10⁻²³ J/K (k = 1.381 · 10⁻²³ J/K).`,
        },
        answer: round(S, 2),
        unit: '10⁻²³ J/K',
        tol: 0.01,
        solution: {
          de: `ln W = ${de(Math.log(W), 3)}; S = 1,381 · 10⁻²³ J/K · ${de(Math.log(W), 3)} = ${de(S, 2)} · 10⁻²³ J/K`,
          en: `ln W = ${en(Math.log(W), 3)}; S = 1.381 · 10⁻²³ J/K · ${en(Math.log(W), 3)} = ${en(S, 2)} · 10⁻²³ J/K`,
        },
      };
    }
    case 'cross': {
      const id = pick<ReactionId>(['caco3', 'n2o4', 'nh3', 'so3', 'cuso4', 'vap']);
      const d = reactionData(id);
      const T = limitTemperature(d.dH, d.dS)!;
      return {
        kind,
        level: 2,
        reaction: id,
        text: {
          de: `${d.text}   ΔrH = ${de(d.dH)} kJ/mol, ΔrS = ${de(d.dS)} J/(mol·K)\nBei welcher Temperatur in K ist ΔS(gesamt) = 0? (ΔH und ΔS als konstant annehmen)`,
          en: `${d.text}   ΔrH = ${en(d.dH)} kJ/mol, ΔrS = ${en(d.dS)} J/(mol·K)\nAt what temperature in K is ΔS(total) = 0? (take ΔH and ΔS as constant)`,
        },
        answer: round(T, 0),
        unit: 'K',
        tol: 0.01,
        solution: {
          de: `ΔS(gesamt) = 0 ⇔ ΔS = ΔH / T ⇔ T = ΔH / ΔS = ${de(d.dH * 1000, 0)} J/mol / ${de(d.dS)} J/(mol·K) = ${de(T, 0)} K. ${spontaneity(d.dH, d.dS) === 'above' ? 'Darüber' : 'Darunter'} läuft der Vorgang freiwillig.`,
          en: `ΔS(total) = 0 ⇔ ΔS = ΔH / T ⇔ T = ΔH / ΔS = ${en(d.dH * 1000, 0)} J/mol / ${en(d.dS)} J/(mol·K) = ${en(T, 0)} K. ${spontaneity(d.dH, d.dS) === 'above' ? 'Above' : 'Below'} it the process is spontaneous.`,
        },
      };
    }
    case 'vap': {
      const l = pick(TROUTON);
      const s = vapourEntropy(l);
      return {
        kind,
        level: 2,
        text: {
          de: `${l.name.de} (${l.formula}) siedet bei ${de(l.Tb)} K, die Verdampfungsenthalpie ist ${de(l.dHvap, 2)} kJ/mol. Berechne die Verdampfungsentropie in J/(mol·K).`,
          en: `${l.name.en} (${l.formula}) boils at ${en(l.Tb)} K; the enthalpy of vaporisation is ${en(l.dHvap, 2)} kJ/mol. Calculate the entropy of vaporisation in J/(mol·K).`,
        },
        answer: round(s, 1),
        unit: 'J/(mol·K)',
        tol: 0.01,
        solution: {
          de: `Am Siedepunkt ist ΔS(gesamt) = 0, also ΔS = ΔH / T = ${de(l.dHvap * 1000, 0)} / ${de(l.Tb)} = ${de(s)} J/(mol·K).${l.hbond ? ' Deutlich über der Trouton-Regel (≈ 88): Wasserstoffbrücken ordnen die Flüssigkeit.' : s < 80 ? ' Unter dem Wert der Trouton-Regel (≈ 88).' : ' Nahe der Trouton-Regel (≈ 88).'}`,
          en: `At the boiling point ΔS(total) = 0, so ΔS = ΔH / T = ${en(l.dHvap * 1000, 0)} / ${en(l.Tb)} = ${en(s)} J/(mol·K).${l.hbond ? ' Well above Trouton’s rule (≈ 88): hydrogen bonds order the liquid.' : s < 80 ? ' Below the value of Trouton’s rule (≈ 88).' : ' Close to Trouton’s rule (≈ 88).'}`,
        },
      };
    }
    case 'prob': {
      const N = pick([5, 6, 8, 10, 12]);
      const p = Number((probAllLeft(N) * 100).toPrecision(3));
      return {
        kind,
        level: 2,
        text: {
          de: `${N} Gasteilchen bewegen sich zufällig in einem Kasten aus zwei gleich großen Kammern. Mit welcher Wahrscheinlichkeit (in %) sind in einem Moment alle links?`,
          en: `${N} gas particles move randomly in a box of two equal chambers. With what probability (in %) are they all on the left at a given moment?`,
        },
        answer: p,
        unit: '%',
        tol: 0.01,
        solution: {
          de: `Jedes Teilchen ist mit ½ links: p = (½)^${N} = 1/${2 ** N} ≈ ${de(p, 4)} %. Bei 1 mol Teilchen ist diese Zahl unvorstellbar klein.`,
          en: `Each particle is on the left with ½: p = (½)^${N} = 1/${2 ** N} ≈ ${en(p, 4)} %. For 1 mol of particles the number is unimaginably small.`,
        },
      };
    }
    case 'heat': {
      const mol = pick([1, 2, 5]);
      const T1 = pick([280, 290, 298]);
      const T2 = pick([320, 340, 350, 360]);
      const s = heatingEntropy(mol, WATER.cpL, T1, T2);
      return {
        kind,
        level: 2,
        text: {
          de: `${mol} mol flüssiges Wasser (C = 75,3 J/(mol·K)) werden von ${T1} K auf ${T2} K erwärmt. Wie groß ist ΔS in J/K?`,
          en: `${mol} mol of liquid water (C = 75.3 J/(mol·K)) are warmed from ${T1} K to ${T2} K. What is ΔS in J/K?`,
        },
        answer: round(s, 2),
        unit: 'J/K',
        tol: 0.01,
        solution: {
          de: `ΔS = n · C · ln(T₂/T₁) = ${mol} · 75,3 · ln(${T2}/${T1}) = ${de(s, 2)} J/K`,
          en: `ΔS = n · C · ln(T₂/T₁) = ${mol} · 75.3 · ln(${T2}/${T1}) = ${en(s, 2)} J/K`,
        },
      };
    }
    case 'expand': {
      const mol = pick([0.5, 1, 2]);
      const f = pick([2, 3, 4, 10]);
      const s = expansionEntropy(mol, f);
      return {
        kind,
        level: 2,
        text: {
          de: `${de(mol)} mol eines idealen Gases dehnen sich bei gleicher Temperatur auf das ${f}-fache Volumen aus. Wie groß ist ΔS in J/K? (R = 8,314 J/(mol·K))`,
          en: `${en(mol)} mol of an ideal gas expand at constant temperature to ${f} times the volume. What is ΔS in J/K? (R = 8.314 J/(mol·K))`,
        },
        answer: round(s, 2),
        unit: 'J/K',
        tol: 0.01,
        solution: {
          de: `Jedes Teilchen hat ${f}-mal so viel Platz: W wächst um den Faktor ${f}^N. ΔS = n · R · ln(V₂/V₁) = ${de(mol)} · 8,314 · ln ${f} = ${de(s, 2)} J/K`,
          en: `Each particle has ${f} times the room: W grows by a factor ${f}^N. ΔS = n · R · ln(V₂/V₁) = ${en(mol)} · 8.314 · ln ${f} = ${en(s, 2)} J/K`,
        },
      };
    }
  }
}

/** Zahl aus der Eingabe (Komma oder Punkt, Minus als „-“ oder „−“). */
export function parseAnswer(input: string): number | null {
  let s = input.trim().replace(/\s+/g, '').replace(/−/g, '-');
  if (!s) return null;
  s = s.replace(',', '.');
  if (!/^-?(\d+\.?\d*|\.\d+)(e-?\d+)?$/i.test(s)) return null;
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}

/** true/false oder null (keine Zahl). */
export function checkTask(task: EntropyTask, input: string): boolean | null {
  input = joinThousands(input, task.answer);
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.tol === 0) return Math.abs(x - task.answer) < 1e-9;
  return Math.abs(x - task.answer) <= Math.abs(task.answer) * task.tol + 1e-9;
}
