/**
 * Rechenlogik der Simulation „Chemisches Gleichgewicht und Massenwirkungsgesetz“.
 *
 * - Teilchenmodell A + B ⇌ C + D: Teilchen bewegen sich zufällig im Kasten;
 *   treffen passende Partner aufeinander, reagieren sie mit einer festen
 *   Wahrscheinlichkeit (Hin- bzw. Rückreaktion). Zählt Ereignisse je Zeit.
 * - Kinetik: Hin- und Rückreaktion als Elementarreaktionen, RK4 aus dem Kern;
 *   im Gleichgewicht v(hin) = v(rück) und Q = K = k(hin)/k(rück).
 * - Massenwirkungsgesetz: exakte Gleichgewichtslage über den Löser des Kerns,
 *   Reaktionsquotient Q, Richtung, Versuchsreihe mit gleichem K_c.
 * - Aufgaben auf zwei Niveaus.
 *
 * Konzentrationen in mol/L, Zeit in s (Modellzeit), K_c mit Einheit (mol/L)^Δν.
 */
import { checkBalance, equationText, integrate, parseEquation, solveEquilibrium, stepRates, type Equation, type KineticStep } from '../../../sim-core/chem';

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

export function rng(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------
// Reaktionen
// ---------------------------------------------------------------------------

export type ReactionId = 'ester' | 'hi' | 'no2' | 'model';

export interface ReactionDef {
  name: Loc;
  equation: string;
  /** Gleichgewichtskonstante K_c (Einheit aus Δν, siehe kcUnit). */
  K: number;
  /** Temperatur, für die K gilt (K). */
  T: number;
  /** Geschwindigkeitskonstante der Hinreaktion (Modellzeit); k(rück) = k(hin)/K. */
  kf: number;
  /** Farbiger Stoff (Index in der Liste der Teilchen) für das Gefäß, sonst -1. */
  colored: number;
  /** Farbe als Theme-Reihe (0 blau … 5 türkis) oder eigener Ton. */
  tint: 'violet' | 'brown' | 'none';
  /** Größter sinnvoller Wert für die Startregler (mol/L). */
  cmax: number;
  /** Kurznamen für enge Tabellen (optional). */
  short?: Loc[];
  note: Loc;
}

export const REACTIONS: Record<ReactionId, ReactionDef> = {
  ester: {
    name: L('Veresterung (Essigsäureethylester)', 'Esterification (ethyl acetate)'),
    equation: 'CH3COOH(l) + C2H5OH(l) -> CH3COOC2H5(l) + H2O(l)',
    K: 4,
    T: 298,
    kf: 0.05,
    colored: -1,
    tint: 'none',
    cmax: 2,
    short: [L('Säure', 'acid'), L('Alkohol', 'alcohol'), L('Ester', 'ester'), L('Wasser', 'water')],
    note: L(
      'Klassischer Versuch von Berthelot und Péan de Saint-Gilles (1862): Aus 1 mol Säure und 1 mol Alkohol entstehen höchstens etwa ⅔ mol Ester – egal ob man von links oder von rechts startet. Auf beiden Seiten stehen gleich viele Teilchen (Δν = 0): K_c hat keine Einheit.',
      'Classic experiment by Berthelot and Péan de Saint-Gilles (1862): 1 mol of acid and 1 mol of alcohol give at most about ⅔ mol of ester – whether you start from the left or from the right. The same number of particles on both sides (Δν = 0): K_c has no unit.',
    ),
  },
  hi: {
    name: L('Iodwasserstoff (Bodenstein)', 'Hydrogen iodide (Bodenstein)'),
    equation: 'H2(g) + I2(g) -> 2 HI(g)',
    K: 54,
    T: 698,
    kf: 0.4,
    colored: 1,
    tint: 'violet',
    cmax: 2,
    note: L(
      'Von Max Bodenstein um 1895 genau vermessen. Ioddampf ist violett: An der Farbe sieht man, wie viel I₂ im Gleichgewicht noch übrig ist. K_c ≈ 54 bei 425 °C.',
      'Measured accurately by Max Bodenstein around 1895. Iodine vapour is violet: the colour shows how much I₂ is left at equilibrium. K_c ≈ 54 at 425 °C.',
    ),
  },
  no2: {
    name: L('Stickstoffdioxid und Distickstofftetraoxid', 'Nitrogen dioxide and dinitrogen tetroxide'),
    equation: 'N2O4(g) -> 2 NO2(g)',
    K: 4.6e-3,
    T: 298,
    kf: 4,
    colored: 1,
    tint: 'brown',
    cmax: 0.1,
    note: L(
      'NO₂ ist braun, N₂O₄ farblos. K_c = 4,6 · 10⁻³ mol/L bei 25 °C: Bei kleinen Konzentrationen zerfällt ein großer Teil des N₂O₄.',
      'NO₂ is brown, N₂O₄ colourless. K_c = 4.6 · 10⁻³ mol/L at 25 °C: at low concentrations a large part of the N₂O₄ dissociates.',
    ),
  },
  model: {
    name: L('Modellreaktion A + B ⇌ C + D', 'Model reaction A + B ⇌ C + D'),
    equation: 'A + B -> C + D',
    K: 1,
    T: 298,
    kf: 0.5,
    colored: -1,
    tint: 'none',
    cmax: 2,
    note: L('Ein Modell ohne bestimmte Stoffe: Hier lässt sich K frei wählen.', 'A model without particular substances: here K can be chosen freely.'),
  },
};

export const REACTION_IDS = Object.keys(REACTIONS) as ReactionId[];

export interface Species {
  /** Formel wie in der Gleichung (z. B. „CH3COOH“). */
  formula: string;
  /** Anzeige mit Tiefstellung. */
  label: string;
  /** Stöchiometrischer Koeffizient, negativ für Edukte. */
  nu: number;
}

const SUB = '₀₁₂₃₄₅₆₇₈₉';
export function subscript(f: string): string {
  return f.replace(/\d/g, (m) => SUB[Number(m)]!);
}

const CACHE = new Map<ReactionId, { eq: Equation | null; species: Species[]; text: string }>();

/** Teilnehmer einer Reaktion (Edukte zuerst). Die Modellreaktion hat keine echten Formeln. */
export function reactionInfo(id: ReactionId): { eq: Equation | null; species: Species[]; text: string } {
  const hit = CACHE.get(id);
  if (hit) return hit;
  let info: { eq: Equation | null; species: Species[]; text: string };
  if (id === 'model') {
    info = {
      eq: null,
      species: [
        { formula: 'A', label: 'A', nu: -1 },
        { formula: 'B', label: 'B', nu: -1 },
        { formula: 'C', label: 'C', nu: 1 },
        { formula: 'D', label: 'D', nu: 1 },
      ],
      text: 'A + B ⇌ C + D',
    };
  } else {
    const eq = parseEquation(REACTIONS[id].equation);
    const species: Species[] = [];
    for (const t of eq.reactants) species.push({ formula: t.formula.source.replace(/\(.*\)$/, ''), label: subscript(t.formula.source.replace(/\(.*\)$/, '')), nu: -t.coefficient });
    for (const t of eq.products) species.push({ formula: t.formula.source.replace(/\(.*\)$/, ''), label: subscript(t.formula.source.replace(/\(.*\)$/, '')), nu: t.coefficient });
    info = { eq, species, text: equationText(eq, { state: true }).replace('→', '⇌') };
  }
  CACHE.set(id, info);
  return info;
}

/** Δν = Σ ν (bestimmt die Einheit von K_c). */
export function deltaNu(id: ReactionId): number {
  return reactionInfo(id).species.reduce((s, x) => s + x.nu, 0);
}

/** Einheit von K_c als Text. */
export function kcUnit(id: ReactionId, lang: 'de' | 'en'): string {
  const dn = deltaNu(id);
  if (dn === 0) return lang === 'de' ? '(ohne Einheit)' : '(no unit)';
  if (dn === 1) return 'mol/L';
  if (dn === -1) return 'L/mol';
  return dn > 0 ? `(mol/L)${dn === 2 ? '²' : dn === 3 ? '³' : `^${dn}`}` : `(L/mol)${-dn === 2 ? '²' : -dn === 3 ? '³' : `^${-dn}`}`;
}

/** Ist die Gleichung ausgeglichen? (Modellreaktion: ja) */
export function balanced(id: ReactionId): boolean {
  const eq = reactionInfo(id).eq;
  return eq ? checkBalance(eq).balanced : true;
}

// ---------------------------------------------------------------------------
// Massenwirkungsgesetz
// ---------------------------------------------------------------------------

/** Reaktionsquotient Q = Π cᵢ^νᵢ (Infinity, wenn ein Edukt fehlt; 0, wenn ein Produkt fehlt). */
export function quotient(id: ReactionId, c: readonly number[]): number {
  const sp = reactionInfo(id).species;
  let num = 1;
  let den = 1;
  sp.forEach((s, i) => {
    const v = Math.max(0, c[i] ?? 0);
    if (s.nu > 0) num *= v ** s.nu;
    else den *= v ** -s.nu;
  });
  if (den === 0) return num === 0 ? NaN : Infinity;
  return num / den;
}

/** Richtung: Q < K → +1 (nach rechts), Q > K → −1, sonst 0 (relative Toleranz). */
export function direction(Q: number, K: number, tol = 1e-6): -1 | 0 | 1 {
  if (!Number.isFinite(Q)) return Q === Infinity ? -1 : 0;
  if (Math.abs(Q - K) <= tol * K) return 0;
  return Q < K ? 1 : -1;
}

/**
 * Gleichgewichtskonzentrationen für Startkonzentrationen c0 (Volumen fest, 1 L).
 * Gibt c0 zurück, wenn gar keine Reaktion möglich ist (z. B. nur ein Edukt da).
 */
export function equilibrium(id: ReactionId, c0: readonly number[], K = REACTIONS[id].K): { c: number[]; xi: number } {
  const sp = reactionInfo(id).species;
  const species = sp.map((s, i) => ({ nu: s.nu, n0: Math.max(0, c0[i] ?? 0) }));
  // Reaktion nach rechts möglich, wenn alle Edukte da; nach links, wenn alle Produkte da
  const right = species.every((s) => s.nu > 0 || s.n0 > 0);
  const left = species.every((s) => s.nu < 0 || s.n0 > 0);
  if (!right && !left) return { c: species.map((s) => s.n0), xi: 0 };
  const r = solveEquilibrium({ species, K, mode: 'concentration', volumeL: 1 });
  return { c: r.n, xi: r.xi };
}

/** Ausbeute: Anteil des theoretisch möglichen Produkts (bezogen auf das begrenzende Edukt, nur Start ohne Produkte). */
export function yieldFraction(id: ReactionId, c0: readonly number[], c: readonly number[]): number | null {
  const sp = reactionInfo(id).species;
  let maxXi = Infinity;
  sp.forEach((s, i) => {
    if (s.nu < 0) maxXi = Math.min(maxXi, (c0[i] ?? 0) / -s.nu);
  });
  if (!(maxXi > 0) || !Number.isFinite(maxXi)) return null;
  const pi = sp.findIndex((s) => s.nu > 0);
  return (c[pi]! - (c0[pi] ?? 0)) / sp[pi]!.nu / maxXi;
}

// ---------------------------------------------------------------------------
// Kinetik: Hin- und Rückreaktion
// ---------------------------------------------------------------------------

/** Elementarschritte hin und zurück mit k(rück) = k(hin) / K. */
export function kineticSteps(id: ReactionId, K = REACTIONS[id].K, kf = REACTIONS[id].kf): KineticStep[] {
  const sp = reactionInfo(id).species;
  const reac: Record<number, number> = {};
  const prod: Record<number, number> = {};
  sp.forEach((s, i) => {
    if (s.nu < 0) reac[i] = -s.nu;
    else prod[i] = s.nu;
  });
  return [
    { reactants: reac, products: prod, k: kf },
    { reactants: prod, products: reac, k: kf / K },
  ];
}

export interface KineticPoint {
  t: number;
  c: number[];
  vf: number;
  vr: number;
}

/** Verlauf c(t), v(hin), v(rück) bis tEnd. */
export function kineticRun(id: ReactionId, c0: readonly number[], tEnd: number, K = REACTIONS[id].K, kf = REACTIONS[id].kf, points = 240): KineticPoint[] {
  const steps = kineticSteps(id, K, kf);
  return integrate(steps, c0, tEnd, points, 20).map(({ t, c }) => {
    const [vf, vr] = stepRates(steps, c);
    return { t, c, vf: vf!, vr: vr! };
  });
}

/** Zeit, nach der der Abstand zum Gleichgewicht auf etwa 1 % gefallen ist (aus einem Testlauf). */
export function settleTime(id: ReactionId, c0: readonly number[], K = REACTIONS[id].K, kf = REACTIONS[id].kf): number {
  const eq = equilibrium(id, c0, K).c;
  const dist = (c: readonly number[]) => c.reduce((s, v, i) => s + Math.abs(v - eq[i]!), 0);
  const d0 = dist(c0);
  if (d0 === 0) return 10;
  let tEnd = 10 / Math.max(kf, 1e-6);
  for (let k = 0; k < 12; k++) {
    const run = kineticRun(id, c0, tEnd, K, kf, 60);
    const hit = run.find((p) => dist(p.c) < 0.01 * d0);
    if (hit) return Math.max(hit.t * 1.6, tEnd / 60);
    tEnd *= 3;
  }
  return tEnd;
}

// ---------------------------------------------------------------------------
// Teilchenmodell A + B ⇌ C + D
// ---------------------------------------------------------------------------

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** 0 = A, 1 = B, 2 = C, 3 = D */
  kind: number;
  /** Zeit seit der letzten Reaktion (für das Aufblitzen). */
  flash: number;
}

export interface ParticleState {
  particles: Particle[];
  time: number;
  /** Zeitpunkte der Hin- und Rückreaktionen (für die Rate im gleitenden Fenster). */
  forward: number[];
  backward: number[];
  /** Verlauf: Zeit und Zahl der Teilchen je Sorte. */
  history: { t: number; n: [number, number, number, number] }[];
  random: () => number;
}

/** Kasten 0 … BOX_W × 0 … BOX_H (Modelleinheiten); Stoßabstand CONTACT. */
export const BOX_W = 1.6;
export const BOX_H = 1;
export const CONTACT = 0.045;
export const SPEED = 0.35;
/** Länge des Fensters für die Raten (s). */
export const RATE_WINDOW = 4;

/** Start: Anzahl je Sorte (A, B, C, D). */
export function initParticles(counts: readonly [number, number, number, number], seed = 1): ParticleState {
  const random = rng(seed);
  const particles: Particle[] = [];
  counts.forEach((n, kind) => {
    for (let k = 0; k < n; k++) {
      const a = random() * Math.PI * 2;
      const v = SPEED * (0.6 + 0.8 * random());
      particles.push({ x: random() * BOX_W, y: random() * BOX_H, vx: Math.cos(a) * v, vy: Math.sin(a) * v, kind, flash: 99 });
    }
  });
  return { particles, time: 0, forward: [], backward: [], history: [{ t: 0, n: countKinds(particles) }], random };
}

export function countKinds(ps: readonly Particle[]): [number, number, number, number] {
  const n: [number, number, number, number] = [0, 0, 0, 0];
  for (const p of ps) n[p.kind]! += 1;
  return n;
}

/**
 * Ein Zeitschritt: bewegen, an Wänden spiegeln, dann Begegnungen prüfen.
 * A trifft B → mit Wahrscheinlichkeit pf zu C + D; C trifft D → mit pr zu A + B.
 * Jedes Teilchen reagiert je Schritt höchstens einmal. Danach Richtung zufällig
 * neu (Modell eines Stoßes).
 */
export function stepParticles(s: ParticleState, dt: number, pf: number, pr: number): void {
  const ps = s.particles;
  for (const p of ps) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.x < 0) [p.x, p.vx] = [-p.x, Math.abs(p.vx)];
    if (p.x > BOX_W) [p.x, p.vx] = [2 * BOX_W - p.x, -Math.abs(p.vx)];
    if (p.y < 0) [p.y, p.vy] = [-p.y, Math.abs(p.vy)];
    if (p.y > BOX_H) [p.y, p.vy] = [2 * BOX_H - p.y, -Math.abs(p.vy)];
    p.flash += dt;
  }
  s.time += dt;
  const used = new Set<number>();
  const c2 = CONTACT * CONTACT;
  for (let i = 0; i < ps.length; i++) {
    if (used.has(i)) continue;
    const a = ps[i]!;
    for (let j = i + 1; j < ps.length; j++) {
      if (used.has(j)) continue;
      const b = ps[j]!;
      const pair = a.kind + b.kind === 1 && a.kind !== b.kind ? 'f' : a.kind + b.kind === 5 && a.kind !== b.kind ? 'r' : null;
      if (!pair) continue;
      if ((a.x - b.x) ** 2 + (a.y - b.y) ** 2 > c2) continue;
      used.add(i);
      used.add(j);
      if (s.random() >= (pair === 'f' ? pf : pr)) break;
      // Reaktion: A + B → C + D bzw. umgekehrt
      if (pair === 'f') {
        a.kind = a.kind === 0 ? 2 : 3;
        b.kind = b.kind === 0 ? 2 : 3;
        s.forward.push(s.time);
      } else {
        a.kind = a.kind === 2 ? 0 : 1;
        b.kind = b.kind === 2 ? 0 : 1;
        s.backward.push(s.time);
      }
      a.flash = 0;
      b.flash = 0;
      for (const p of [a, b]) {
        const ang = s.random() * Math.PI * 2;
        const v = Math.hypot(p.vx, p.vy);
        p.vx = Math.cos(ang) * v;
        p.vy = Math.sin(ang) * v;
      }
      break;
    }
  }
  const cut = s.time - RATE_WINDOW;
  while (s.forward.length && s.forward[0]! < cut) s.forward.shift();
  while (s.backward.length && s.backward[0]! < cut) s.backward.shift();
  const last = s.history[s.history.length - 1]!;
  if (s.time - last.t >= 0.25) {
    s.history.push({ t: s.time, n: countKinds(ps) });
    if (s.history.length > 600) s.history.splice(0, s.history.length - 600);
  }
}

/** Reaktionen je Sekunde im gleitenden Fenster. */
export function particleRates(s: ParticleState): { f: number; r: number } {
  const w = Math.min(RATE_WINDOW, Math.max(s.time, 1e-9));
  return { f: s.forward.length / w, r: s.backward.length / w };
}

/**
 * Erwartete Gleichgewichtslage des Teilchenmodells: Begegnungsrate ∝ n(A)·n(B),
 * also n(C)·n(D) / (n(A)·n(B)) = pf / pr. Gibt die erwartete Zahl C (= D) bei
 * Start mit a Teilchen A und b Teilchen B zurück (gleiche Sorten C, D am Start 0).
 */
export function particleEquilibrium(a: number, b: number, c: number, d: number, pf: number, pr: number): number[] {
  const K = pf / Math.max(pr, 1e-12);
  const r = equilibrium('model', [a, b, c, d], K);
  return r.c;
}

// ---------------------------------------------------------------------------
// Stechheber-Modell (Wassermodell des dynamischen Gleichgewichts)
// ---------------------------------------------------------------------------

/**
 * Zwei Messzylinder gleicher Grundfläche. In jeder Runde taucht man in jeden
 * Zylinder ein Glasrohr bis zum Boden, verschließt es oben und überträgt den
 * Inhalt in den anderen Zylinder – beide Rohre gleichzeitig. Ein Rohr nimmt
 * einen festen Anteil des Wassers mit: Anteil = Rohrquerschnitt / Zylinderquerschnitt.
 * Im Gleichgewicht sind beide übertragenen Mengen gleich: fA · V_A = fB · V_B.
 */
export interface SiphonState {
  vA: number;
  vB: number;
  round: number;
  history: { round: number; vA: number; vB: number; toB: number; toA: number }[];
}

export function initSiphon(vA: number, vB: number): SiphonState {
  return { vA, vB, round: 0, history: [{ round: 0, vA, vB, toB: 0, toA: 0 }] };
}

/** Eine Runde: beide Rohre gleichzeitig. */
export function siphonRound(s: SiphonState, fA: number, fB: number): void {
  const toB = fA * s.vA;
  const toA = fB * s.vB;
  s.vA += toA - toB;
  s.vB += toB - toA;
  s.round += 1;
  s.history.push({ round: s.round, vA: s.vA, vB: s.vB, toB, toA });
}

/** Gleichgewicht: V_A = V · fB / (fA + fB). */
export function siphonEquilibrium(total: number, fA: number, fB: number): { vA: number; vB: number } {
  const vA = (total * fB) / (fA + fB);
  return { vA, vB: total - vA };
}

/** „Gleichgewichtskonstante“ des Modells: V_B / V_A = fA / fB. */
export function siphonK(fA: number, fB: number): number {
  return fA / fB;
}

/** Rohranteil aus den Innendurchmessern (Rohr und Zylinder, gleiche Einheit). */
export function tubeFraction(dTube: number, dCylinder: number): number {
  return (dTube / dCylinder) ** 2;
}

// ---------------------------------------------------------------------------
// Aufgaben
// ---------------------------------------------------------------------------

export type TaskKind = 'mwg' | 'kc' | 'unit' | 'dir' | 'dyn' | 'qcalc' | 'ester' | 'yield' | 'eqc' | 'hi' | 'kback' | 'rate';
export const TASK_KINDS: TaskKind[] = ['mwg', 'kc', 'unit', 'dir', 'dyn', 'qcalc', 'ester', 'yield', 'eqc', 'hi', 'kback', 'rate'];

export interface EqTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  answer: number;
  unit: string;
  /** relative Toleranz; 0 = exakt (Auswahl) */
  tol: number;
  solution: Loc;
  choices?: Loc[];
  /** Simulation nach dem Prüfen: Reaktion und Startkonzentrationen. */
  show?: { rx: ReactionId; c0: number[] };
}

function fmt(lang: 'de' | 'en', x: number, d = 2): string {
  const s = Math.abs(x) >= 1e4 || (Math.abs(x) < Math.max(1e-3, 10 ** -d) && x !== 0) ? sci(x, d, lang) : x.toFixed(d);
  return lang === 'de' ? s.replace('.', ',').replace('-', '−') : s.replace('-', '−');
}
function sci(x: number, d: number, lang: 'de' | 'en'): string {
  const e = Math.floor(Math.log10(Math.abs(x)));
  let m = x / 10 ** e;
  let ee = e;
  if (Math.abs(Number(m.toFixed(d))) >= 10) {
    m /= 10;
    ee += 1;
  }
  const sup = String(ee)
    .split('')
    .map((ch) => ('⁰¹²³⁴⁵⁶⁷⁸⁹'.split('')[Number(ch)] ?? (ch === '-' ? '⁻' : ch)))
    .join('');
  const ms = m.toFixed(d);
  return `${lang === 'de' ? ms.replace('.', ',') : ms} · 10${sup}`;
}
export const de = (x: number, d = 2) => fmt('de', x, d);
export const en = (x: number, d = 2) => fmt('en', x, d);

/** Aufgabe Nr. n (reproduzierbar); Arten im Wechsel, Grund- und erhöhtes Niveau gemischt. */
export function makeTask(n: number): EqTask {
  const kind = TASK_KINDS[(n - 1) % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 13);
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
  const round = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d;

  switch (kind) {
    case 'mwg': {
      const opts = [
        { de: 'K = c(CH₃COOC₂H₅) · c(H₂O) / (c(CH₃COOH) · c(C₂H₅OH))', en: 'K = c(CH₃COOC₂H₅) · c(H₂O) / (c(CH₃COOH) · c(C₂H₅OH))' },
        { de: 'K = c(CH₃COOH) · c(C₂H₅OH) / (c(CH₃COOC₂H₅) · c(H₂O))', en: 'K = c(CH₃COOH) · c(C₂H₅OH) / (c(CH₃COOC₂H₅) · c(H₂O))' },
        { de: 'K = c(CH₃COOC₂H₅) + c(H₂O) − c(CH₃COOH) − c(C₂H₅OH)', en: 'K = c(CH₃COOC₂H₅) + c(H₂O) − c(CH₃COOH) − c(C₂H₅OH)' },
      ];
      const order = [0, 1, 2].sort(() => r() - 0.5);
      const ans = order.indexOf(0) + 1;
      return {
        kind,
        level: 1,
        text: L('Welcher Ausdruck ist das Massenwirkungsgesetz für die Veresterung CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O? Gib die Nummer an.', 'Which expression is the law of mass action for the esterification CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O? Enter the number.'),
        answer: ans,
        unit: '',
        tol: 0,
        choices: order.map((i) => opts[i]!),
        solution: L(
          `(${ans}): Produkte im Zähler, Edukte im Nenner, jeweils multipliziert und mit dem Koeffizienten als Hochzahl.`,
          `(${ans}): products in the numerator, reactants in the denominator, each multiplied and raised to its coefficient.`,
        ),
        show: { rx: 'ester', c0: [1, 1, 0, 0] },
      };
    }
    case 'kc': {
      const ca = round(0.2 + r() * 0.6, 2);
      const cb = round(0.2 + r() * 0.6, 2);
      const cc = round(Math.sqrt(54 * ca * cb), 2);
      const K = (cc * cc) / (ca * cb);
      return {
        kind,
        level: 1,
        text: L(
          `Im Gleichgewicht H₂ + I₂ ⇌ 2 HI misst man c(H₂) = ${de(ca)} mol/L, c(I₂) = ${de(cb)} mol/L und c(HI) = ${de(cc)} mol/L. Berechne K_c.`,
          `At equilibrium H₂ + I₂ ⇌ 2 HI, c(H₂) = ${en(ca)} mol/L, c(I₂) = ${en(cb)} mol/L and c(HI) = ${en(cc)} mol/L are measured. Calculate K_c.`,
        ),
        answer: K,
        unit: '',
        tol: 0.02,
        solution: L(
          `K_c = c²(HI) / (c(H₂) · c(I₂)) = ${de(cc)}² / (${de(ca)} · ${de(cb)}) = ${de(K)} (ohne Einheit, weil Δν = 0). Bei 425 °C liegt K_c bei 54.`,
          `K_c = c²(HI) / (c(H₂) · c(I₂)) = ${en(cc)}² / (${en(ca)} · ${en(cb)}) = ${en(K)} (no unit, because Δν = 0). At 425 °C K_c is about 54.`,
        ),
        show: { rx: 'hi', c0: [ca, cb, cc] },
      };
    }
    case 'unit': {
      const opts = [L('mol/L', 'mol/L'), L('L/mol', 'L/mol'), L('ohne Einheit', 'no unit'), L('(mol/L)²', '(mol/L)²')];
      return {
        kind,
        level: 1,
        text: L('Welche Einheit hat K_c für N₂O₄ ⇌ 2 NO₂? Gib die Nummer an.', 'What is the unit of K_c for N₂O₄ ⇌ 2 NO₂? Enter the number.'),
        answer: 1,
        unit: '',
        tol: 0,
        choices: opts,
        solution: L('K_c = c²(NO₂) / c(N₂O₄): (mol/L)² / (mol/L) = mol/L. Allgemein (mol/L)^Δν mit Δν = 2 − 1 = 1.', 'K_c = c²(NO₂) / c(N₂O₄): (mol/L)² / (mol/L) = mol/L. In general (mol/L)^Δν with Δν = 2 − 1 = 1.'),
        show: { rx: 'no2', c0: [0.05, 0] },
      };
    }
    case 'dir': {
      const c = [round(0.3 + r() * 1.2, 1), round(0.3 + r() * 1.2, 1), round(0.3 + r() * 1.5, 1), round(0.3 + r() * 1.5, 1)];
      const Q = (c[2]! * c[3]!) / (c[0]! * c[1]!);
      const ans = Math.abs(Q - 4) < 1e-9 ? 3 : Q < 4 ? 1 : 2;
      return {
        kind,
        level: 1,
        text: L(
          `Veresterung (K_c = 4): Ein Gemisch enthält c(Säure) = ${de(c[0]!, 1)}, c(Alkohol) = ${de(c[1]!, 1)}, c(Ester) = ${de(c[2]!, 1)}, c(Wasser) = ${de(c[3]!, 1)} mol/L. In welche Richtung läuft die Reaktion? Gib die Nummer an.`,
          `Esterification (K_c = 4): a mixture contains c(acid) = ${en(c[0]!, 1)}, c(alcohol) = ${en(c[1]!, 1)}, c(ester) = ${en(c[2]!, 1)}, c(water) = ${en(c[3]!, 1)} mol/L. In which direction does the reaction run? Enter the number.`,
        ),
        answer: ans,
        unit: '',
        tol: 0,
        choices: [L('nach rechts (mehr Ester)', 'to the right (more ester)'), L('nach links (mehr Säure und Alkohol)', 'to the left (more acid and alcohol)'), L('gar nicht, es ist im Gleichgewicht', 'not at all, it is at equilibrium')],
        solution: L(
          `Q = ${de(c[2]!, 1)} · ${de(c[3]!, 1)} / (${de(c[0]!, 1)} · ${de(c[1]!, 1)}) = ${de(Q)}. ${ans === 1 ? 'Q < K: Es bildet sich mehr Produkt (nach rechts).' : ans === 2 ? 'Q > K: Die Rückreaktion überwiegt (nach links).' : 'Q = K: Gleichgewicht.'}`,
          `Q = ${en(c[2]!, 1)} · ${en(c[3]!, 1)} / (${en(c[0]!, 1)} · ${en(c[1]!, 1)}) = ${en(Q)}. ${ans === 1 ? 'Q < K: more product forms (to the right).' : ans === 2 ? 'Q > K: the back reaction predominates (to the left).' : 'Q = K: equilibrium.'}`,
        ),
        show: { rx: 'ester', c0: c },
      };
    }
    case 'dyn': {
      const opts = [
        L('Hin- und Rückreaktion laufen gleich schnell weiter.', 'Forward and back reactions keep running at the same rate.'),
        L('Beide Reaktionen sind zum Stillstand gekommen.', 'Both reactions have come to a stop.'),
        L('Edukte und Produkte liegen immer zu gleichen Teilen vor.', 'Reactants and products are always present in equal amounts.'),
      ];
      const order = [0, 1, 2].sort(() => r() - 0.5);
      const ans = order.indexOf(0) + 1;
      return {
        kind,
        level: 1,
        text: L('Was gilt im chemischen Gleichgewicht? Gib die Nummer an.', 'What is true at chemical equilibrium? Enter the number.'),
        answer: ans,
        unit: '',
        tol: 0,
        choices: order.map((i) => opts[i]!),
        solution: L(
          `(${ans}): Das Gleichgewicht ist dynamisch: v(hin) = v(rück), deshalb ändern sich die Konzentrationen nicht mehr. Sie sind aber nicht gleich groß – das sagt K.`,
          `(${ans}): the equilibrium is dynamic: v(forward) = v(back), so the concentrations no longer change. They are not equal, though – that is what K tells you.`,
        ),
        show: { rx: 'model', c0: [1, 1, 0, 0] },
      };
    }
    case 'qcalc': {
      const a = round(0.02 + r() * 0.06, 3);
      const b = round(0.005 + r() * 0.03, 3);
      const Q = (b * b) / a;
      return {
        kind,
        level: 1,
        text: L(
          `Ein Kolben enthält c(N₂O₄) = ${de(a, 3)} mol/L und c(NO₂) = ${de(b, 3)} mol/L. Berechne den Reaktionsquotienten Q in mol/L (auf 3 geltende Ziffern).`,
          `A flask contains c(N₂O₄) = ${en(a, 3)} mol/L and c(NO₂) = ${en(b, 3)} mol/L. Calculate the reaction quotient Q in mol/L (to 3 significant figures).`,
        ),
        answer: Q,
        unit: 'mol/L',
        tol: 0.02,
        solution: L(
          `Q = c²(NO₂) / c(N₂O₄) = ${de(b, 3)}² / ${de(a, 3)} = ${de(Q, Q >= 0.01 ? 4 : 2)} mol/L. Vergleich mit K_c = 4,6 · 10⁻³ mol/L: ${Q < 4.6e-3 ? 'Q < K, es zerfällt weiteres N₂O₄.' : 'Q > K, NO₂ dimerisiert zu N₂O₄.'}`,
          `Q = c²(NO₂) / c(N₂O₄) = ${en(b, 3)}² / ${en(a, 3)} = ${en(Q, Q >= 0.01 ? 4 : 2)} mol/L. Compared with K_c = 4.6 · 10⁻³ mol/L: ${Q < 4.6e-3 ? 'Q < K, more N₂O₄ dissociates.' : 'Q > K, NO₂ dimerises to N₂O₄.'}`,
        ),
        show: { rx: 'no2', c0: [a, b] },
      };
    }
    case 'ester': {
      const n0 = pick([1, 2, 0.5]);
      const x = (2 / 3) * n0;
      return {
        kind,
        level: 2,
        text: L(
          `Veresterung mit K_c = 4: Man mischt je ${de(n0, 1)} mol Essigsäure und Ethanol (Volumen 1 L). Wie viel mol Ester liegen im Gleichgewicht vor?`,
          `Esterification with K_c = 4: ${en(n0, 1)} mol each of acetic acid and ethanol are mixed (volume 1 L). How many mol of ester are present at equilibrium?`,
        ),
        answer: x,
        unit: 'mol',
        tol: 0.02,
        solution: L(
          `x² / (${de(n0, 1)} − x)² = 4 → x / (${de(n0, 1)} − x) = 2 → x = ⅔ · ${de(n0, 1)} = ${de(x, 3)} mol. Die Ausbeute ist 67 %.`,
          `x² / (${en(n0, 1)} − x)² = 4 → x / (${en(n0, 1)} − x) = 2 → x = ⅔ · ${en(n0, 1)} = ${en(x, 3)} mol. The yield is 67 %.`,
        ),
        show: { rx: 'ester', c0: [n0, n0, 0, 0] },
      };
    }
    case 'yield': {
      const k = pick([2, 3, 4]);
      const c = equilibrium('ester', [1, k, 0, 0]).c;
      const y = c[2]! * 100;
      return {
        kind,
        level: 2,
        text: L(
          `Veresterung mit K_c = 4: 1 mol Essigsäure und ${k} mol Ethanol (Alkohol im Überschuss). Wie viel Prozent der Säure werden zu Ester umgesetzt?`,
          `Esterification with K_c = 4: 1 mol of acetic acid and ${k} mol of ethanol (excess alcohol). What percentage of the acid is converted to ester?`,
        ),
        answer: y,
        unit: '%',
        tol: 0.02,
        solution: L(
          `x² / ((1 − x) · (${k} − x)) = 4 → 3x² − ${4 * (1 + k)}x + ${4 * k} = 0 → x = ${de(c[2]!, 3)} mol, also ${de(y, 1)} %. Ein Überschuss des billigen Edukts erhöht die Ausbeute (statt 67 %).`,
          `x² / ((1 − x) · (${k} − x)) = 4 → 3x² − ${4 * (1 + k)}x + ${4 * k} = 0 → x = ${en(c[2]!, 3)} mol, i.e. ${en(y, 1)} %. An excess of the cheap reactant raises the yield (instead of 67 %).`,
        ),
        show: { rx: 'ester', c0: [1, k, 0, 0] },
      };
    }
    case 'eqc': {
      const c0 = round(0.02 + r() * 0.08, 2);
      const c = equilibrium('no2', [c0, 0]).c;
      return {
        kind,
        level: 2,
        text: L(
          `In einen leeren Kolben gibt man N₂O₄ mit c₀ = ${de(c0, 2)} mol/L (25 °C, K_c = 4,6 · 10⁻³ mol/L). Berechne c(NO₂) im Gleichgewicht in mol/L.`,
          `N₂O₄ with c₀ = ${en(c0, 2)} mol/L is put into an empty flask (25 °C, K_c = 4.6 · 10⁻³ mol/L). Calculate c(NO₂) at equilibrium in mol/L.`,
        ),
        answer: c[1]!,
        unit: 'mol/L',
        tol: 0.02,
        solution: L(
          `Mit x = umgesetztes N₂O₄: (2x)² / (${de(c0, 2)} − x) = 4,6 · 10⁻³ → 4x² + 4,6 · 10⁻³ x − ${de(4.6e-3 * c0, 2)} = 0 → x = ${de(c[1]! / 2, 5)} mol/L, c(NO₂) = 2x = ${de(c[1]!, 4)} mol/L.`,
          `With x = N₂O₄ converted: (2x)² / (${en(c0, 2)} − x) = 4.6 · 10⁻³ → 4x² + 4.6 · 10⁻³ x − ${en(4.6e-3 * c0, 2)} = 0 → x = ${en(c[1]! / 2, 5)} mol/L, c(NO₂) = 2x = ${en(c[1]!, 4)} mol/L.`,
        ),
        show: { rx: 'no2', c0: [c0, 0] },
      };
    }
    case 'hi': {
      const c0 = pick([0.5, 1, 1.5]);
      const c = equilibrium('hi', [c0, c0, 0]).c;
      return {
        kind,
        level: 2,
        text: L(
          `H₂ + I₂ ⇌ 2 HI mit K_c = 54 (425 °C). Start: c(H₂) = c(I₂) = ${de(c0, 1)} mol/L. Berechne c(HI) im Gleichgewicht in mol/L.`,
          `H₂ + I₂ ⇌ 2 HI with K_c = 54 (425 °C). Start: c(H₂) = c(I₂) = ${en(c0, 1)} mol/L. Calculate c(HI) at equilibrium in mol/L.`,
        ),
        answer: c[2]!,
        unit: 'mol/L',
        tol: 0.02,
        solution: L(
          `(2x)² / (${de(c0, 1)} − x)² = 54 → 2x / (${de(c0, 1)} − x) = √54 = 7,35 → x = ${de(c[2]! / 2, 3)} mol/L, c(HI) = ${de(c[2]!, 3)} mol/L.`,
          `(2x)² / (${en(c0, 1)} − x)² = 54 → 2x / (${en(c0, 1)} − x) = √54 = 7.35 → x = ${en(c[2]! / 2, 3)} mol/L, c(HI) = ${en(c[2]!, 3)} mol/L.`,
        ),
        show: { rx: 'hi', c0: [c0, c0, 0] },
      };
    }
    case 'kback': {
      const K = pick([54, 4, 0.25]);
      return {
        kind,
        level: 2,
        text: L(
          `Für eine Reaktion ist K_c = ${de(K, 2)}. Wie groß ist K_c der Rückreaktion?`,
          `For a reaction K_c = ${en(K, 2)}. What is K_c of the reverse reaction?`,
        ),
        answer: 1 / K,
        unit: '',
        tol: 0.02,
        solution: L(
          `Bei der Rückreaktion tauschen Zähler und Nenner: K(rück) = 1 / K = 1 / ${de(K, 2)} = ${de(1 / K, 4)}.`,
          `For the reverse reaction numerator and denominator swap: K(reverse) = 1 / K = 1 / ${en(K, 2)} = ${en(1 / K, 4)}.`,
        ),
      };
    }
    case 'rate': {
      const kf = pick([0.2, 0.5, 1.2]);
      const K = pick([2, 4, 8]);
      return {
        kind,
        level: 2,
        text: L(
          `Hin- und Rückreaktion sind Elementarreaktionen mit k(hin) = ${de(kf, 1)} L/(mol·s) und K_c = ${K}. Wie groß ist k(rück) in L/(mol·s)?`,
          `Forward and back reactions are elementary reactions with k(forward) = ${en(kf, 1)} L/(mol·s) and K_c = ${K}. What is k(back) in L/(mol·s)?`,
        ),
        answer: kf / K,
        unit: 'L/(mol·s)',
        tol: 0.02,
        solution: L(
          `Im Gleichgewicht v(hin) = v(rück): k(hin) · c(A) · c(B) = k(rück) · c(C) · c(D), also K_c = k(hin) / k(rück) und k(rück) = ${de(kf, 1)} / ${K} = ${de(kf / K, 3)} L/(mol·s).`,
          `At equilibrium v(forward) = v(back): k(forward) · c(A) · c(B) = k(back) · c(C) · c(D), so K_c = k(forward) / k(back) and k(back) = ${en(kf, 1)} / ${K} = ${en(kf / K, 3)} L/(mol·s).`,
        ),
        show: { rx: 'model', c0: [1, 1, 0, 0] },
      };
    }
  }
}

/** Zahl aus der Eingabe (Komma oder Punkt, „−“, auch 1,2e-3 oder 1,2·10^-3). */
export function parseAnswer(input: string): number | null {
  let s = input.trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/[·x×*]10\^?/i, 'e');
  if (!s) return null;
  s = s.replace(',', '.');
  if (!/^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return null;
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: EqTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.tol === 0) return Math.abs(x - task.answer) < 1e-9;
  return Math.abs(x - task.answer) <= Math.abs(task.answer) * task.tol + 1e-12;
}
