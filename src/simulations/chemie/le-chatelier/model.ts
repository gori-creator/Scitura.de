/**
 * Rechenlogik der Simulation „Prinzip von Le Chatelier“.
 *
 * - Konzentration: Ein System im Gleichgewicht wird gestört (Stoff zugeben,
 *   entziehen, verdünnen). Danach laufen Hin- und Rückreaktion als
 *   Elementarreaktionen (RK4 aus dem Kern) in ein neues Gleichgewicht.
 * - Druck: N₂O₄ ⇌ 2 NO₂ und H₂ + I₂ ⇌ 2 HI in einem Kolbenprober; das Volumen
 *   ändert sich, K_c bleibt; Druck aus dem idealen Gasgesetz.
 * - Temperatur: K(T) nach van ’t Hoff (ΔH konstant); Ammoniak über ΔG = ΔH − TΔS
 *   und K_p bei festem Gesamtdruck.
 * - Aufgaben auf zwei Niveaus.
 *
 * Konzentrationen in mol/L, Stoffmengen in mol, Zeit in s (Modellzeit).
 */
import { GAS_CONSTANT, integrate, parseEquation, checkBalance, solveEquilibrium, stepRates, vantHoff, type KineticStep } from '../../../sim-core/chem';

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/** Gaskonstante in L·bar/(mol·K). */
export const R_LBAR = GAS_CONSTANT / 100;

/** Reproduzierbarer Zufall (Mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------
// Systeme
// ---------------------------------------------------------------------------

export interface SpeciesDef {
  /** Anzeige mit Tiefstellung und Ladung. */
  label: string;
  /** Stöchiometrischer Koeffizient, negativ für Edukte. */
  nu: number;
  /** Wie man den Stoff zugibt (Text für die Karte). */
  source?: Loc;
}

export type ConcId = 'thio' | 'ester' | 'model';
export const CONC_IDS: ConcId[] = ['thio', 'ester', 'model'];

export interface ConcSystem {
  name: Loc;
  /** Gleichung für die Bilanzprüfung (Modellreaktion: null). */
  equation: string | null;
  text: string;
  species: SpeciesDef[];
  K: number;
  /** k(hin) in Modellzeit; k(rück) = k(hin)/K. */
  kf: number;
  /** Startkonzentrationen vor dem Einstellen des Gleichgewichts. */
  c0: number[];
  /** Farbiger Stoff (Index) oder −1. */
  colored: number;
  unit: string;
  note: Loc;
}

export const CONC: Record<ConcId, ConcSystem> = {
  thio: {
    name: L('Eisen(III)-thiocyanat (Farbe)', 'Iron(III) thiocyanate (colour)'),
    equation: 'Fe^3+ + SCN^- -> FeSCN^2+',
    text: 'Fe³⁺(aq) + SCN⁻(aq) ⇌ [Fe(SCN)]²⁺(aq)',
    species: [
      { label: 'Fe³⁺', nu: -1, source: L('Eisen(III)-chlorid-Lösung', 'iron(III) chloride solution') },
      { label: 'SCN⁻', nu: -1, source: L('Kaliumthiocyanat-Lösung', 'potassium thiocyanate solution') },
      { label: '[Fe(SCN)]²⁺', nu: 1 },
    ],
    K: 300,
    kf: 400,
    c0: [0.005, 0.005, 0],
    colored: 2,
    unit: 'L/mol',
    note: L(
      'Der blutrote Komplex [Fe(SCN)]²⁺ zeigt die Lage an. Fe³⁺ entzieht man z. B. mit Natriumfluorid oder Phosphat (farblose Komplexe). K_c hängt stark von der Ionenstärke ab (Literatur etwa 100 bis 1000 L/mol); die Simulation rechnet mit 300 L/mol.',
      'The blood-red complex [Fe(SCN)]²⁺ shows the position. Fe³⁺ is removed e.g. with sodium fluoride or phosphate (colourless complexes). K_c depends strongly on ionic strength (literature about 100 to 1000 L/mol); the simulation uses 300 L/mol.',
    ),
  },
  ester: {
    name: L('Veresterung (Essigsäureethylester)', 'Esterification (ethyl acetate)'),
    equation: 'CH3COOH + C2H5OH -> CH3COOC2H5 + H2O',
    text: 'CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O',
    species: [
      { label: 'CH₃COOH', nu: -1, source: L('Essigsäure', 'acetic acid') },
      { label: 'C₂H₅OH', nu: -1, source: L('Ethanol', 'ethanol') },
      { label: 'CH₃COOC₂H₅', nu: 1, source: L('Ester', 'ester') },
      { label: 'H₂O', nu: 1, source: L('Wasser', 'water') },
    ],
    K: 4,
    kf: 0.05,
    c0: [1, 1, 0, 0],
    colored: -1,
    unit: '',
    note: L(
      'Technisch entfernt man das Wasser (z. B. mit konzentrierter Schwefelsäure oder durch Abdestillieren) – dann reagiert immer weiter Säure zu Ester.',
      'In practice the water is removed (e.g. with concentrated sulfuric acid or by distillation) – then more and more acid turns into ester.',
    ),
  },
  model: {
    name: L('Modellreaktion A + B ⇌ C + D', 'Model reaction A + B ⇌ C + D'),
    equation: null,
    text: 'A + B ⇌ C + D',
    species: [
      { label: 'A', nu: -1 },
      { label: 'B', nu: -1 },
      { label: 'C', nu: 1 },
      { label: 'D', nu: 1 },
    ],
    K: 1,
    kf: 0.5,
    c0: [1, 1, 0, 0],
    colored: -1,
    unit: '',
    note: L('Modell ohne bestimmte Stoffe, K = 1.', 'Model without particular substances, K = 1.'),
  },
};

/** Ist die Gleichung ausgeglichen (Atome und Ladung)? */
export function balanced(eq: string | null): boolean {
  return eq === null ? true : checkBalance(parseEquation(eq)).balanced;
}

/** Δν = Σ ν. */
export function deltaNu(species: readonly SpeciesDef[]): number {
  return species.reduce((s, x) => s + x.nu, 0);
}

/** Reaktionsquotient Q = Π cᵢ^νᵢ. */
export function quotient(species: readonly SpeciesDef[], c: readonly number[]): number {
  let num = 1;
  let den = 1;
  species.forEach((s, i) => {
    const v = Math.max(0, c[i] ?? 0);
    if (s.nu > 0) num *= v ** s.nu;
    else den *= v ** -s.nu;
  });
  if (den === 0) return num === 0 ? NaN : Infinity;
  return num / den;
}

/** Richtung: +1 nach rechts (Q < K), −1 nach links, 0 im Gleichgewicht (relative Toleranz). */
export function direction(Q: number, K: number, tol = 1e-6): -1 | 0 | 1 {
  if (Number.isNaN(Q)) return 0;
  if (Q === Infinity) return -1;
  if (Math.abs(Q - K) <= tol * K) return 0;
  return Q < K ? 1 : -1;
}

/** Gleichgewicht bei festem Volumen (Konzentrationen in mol/L). */
export function equilibriumConc(species: readonly SpeciesDef[], c: readonly number[], K: number): number[] {
  const sp = species.map((s, i) => ({ nu: s.nu, n0: Math.max(0, c[i] ?? 0) }));
  const right = sp.every((s) => s.nu > 0 || s.n0 > 0);
  const left = sp.every((s) => s.nu < 0 || s.n0 > 0);
  if (!right && !left) return sp.map((s) => s.n0);
  return solveEquilibrium({ species: sp, K, mode: 'concentration', volumeL: 1 }).n;
}

// ---------------------------------------------------------------------------
// Störungen und Zeitverlauf
// ---------------------------------------------------------------------------

export type Disturbance = 'addR' | 'remR' | 'addP' | 'remP' | 'dil';
export const DISTURBANCES: Disturbance[] = ['addR', 'remR', 'addP', 'remP', 'dil'];

/** Welcher Stoff ist betroffen? Edukt: der erste; zugeben: erstes Produkt; entziehen: letztes Produkt. */
export function disturbedIndex(species: readonly SpeciesDef[], d: Disturbance): number {
  if (d === 'addR' || d === 'remR') return 0;
  if (d === 'addP') return species.findIndex((s) => s.nu > 0);
  if (d === 'remP') return species.length - 1;
  return -1;
}

/**
 * Konzentrationen direkt nach der Störung (vor jeder Reaktion).
 * amount: zugeben → Anteil der Startkonzentration des Edukts (bzw. des ersten Edukts
 * für Produkte), entziehen → Anteil der vorhandenen Menge; Verdünnen → Volumen × 2.
 */
export function disturb(sys: ConcSystem, c: readonly number[], d: Disturbance, amount: number): number[] {
  const out = [...c];
  if (d === 'dil') return out.map((v) => v / 2);
  const i = disturbedIndex(sys.species, d);
  const ref = Math.max(...sys.c0);
  if (d === 'addR' || d === 'addP') out[i] = out[i]! + amount * ref;
  else out[i] = out[i]! * (1 - Math.min(1, amount));
  return out;
}

/** Erwartete Richtung nach Le Chatelier (+1 rechts, −1 links, 0 keine). */
export function expectedShift(sys: ConcSystem, d: Disturbance): -1 | 0 | 1 {
  if (d === 'addR' || d === 'remP') return 1;
  if (d === 'remR' || d === 'addP') return -1;
  const dn = deltaNu(sys.species);
  // Verdünnen: zur Seite mit mehr gelösten Teilchen
  return dn === 0 ? 0 : dn > 0 ? 1 : -1;
}

export function kineticSteps(sys: ConcSystem): KineticStep[] {
  const reac: Record<number, number> = {};
  const prod: Record<number, number> = {};
  sys.species.forEach((s, i) => {
    if (s.nu < 0) reac[i] = -s.nu;
    else prod[i] = s.nu;
  });
  return [
    { reactants: reac, products: prod, k: sys.kf },
    { reactants: prod, products: reac, k: sys.kf / sys.K },
  ];
}

export interface TimePoint {
  t: number;
  c: number[];
  vf: number;
  vr: number;
}

/** Zeit, bis der Abstand zum Gleichgewicht auf etwa 1 % gefallen ist. */
export function relaxTime(sys: ConcSystem, c: readonly number[]): number {
  const eq = equilibriumConc(sys.species, c, sys.K);
  const steps = kineticSteps(sys);
  const dist = (x: readonly number[]) => x.reduce((s, v, i) => s + Math.abs(v - eq[i]!), 0);
  const d0 = dist(c);
  if (d0 < 1e-15) return 1 / sys.kf / Math.max(...sys.c0);
  let tEnd = 2 / (sys.kf * Math.max(...sys.c0));
  for (let k = 0; k < 14; k++) {
    const run = integrate(steps, c, tEnd, 60, 20);
    const hit = run.find((p) => dist(p.c) < 0.01 * d0);
    if (hit) return Math.max(hit.t * 1.5, tEnd / 60);
    tEnd *= 3;
  }
  return tEnd;
}

/** Verlauf ab c (Zeit ab t0) bis zur Einstellung. */
export function relax(sys: ConcSystem, c: readonly number[], t0: number, duration = relaxTime(sys, c), points = 120): TimePoint[] {
  const steps = kineticSteps(sys);
  return integrate(steps, c, duration, points, 20).map(({ t, c: x }) => {
    const [vf, vr] = stepRates(steps, x);
    return { t: t0 + t, c: x, vf: vf!, vr: vr! };
  });
}

/** Flacher Abschnitt im Gleichgewicht (für den Anfang des Diagramms). */
export function steady(sys: ConcSystem, c: readonly number[], t0: number, duration: number): TimePoint[] {
  const [vf, vr] = stepRates(kineticSteps(sys), c);
  return [
    { t: t0, c: [...c], vf: vf!, vr: vr! },
    { t: t0 + duration, c: [...c], vf: vf!, vr: vr! },
  ];
}

// ---------------------------------------------------------------------------
// Druck: Kolbenprober
// ---------------------------------------------------------------------------

export type GasId = 'no2' | 'hi';
export const GAS_IDS: GasId[] = ['no2', 'hi'];

export interface GasSystem {
  name: Loc;
  equation: string;
  text: string;
  species: SpeciesDef[];
  /** K_c bei T (Einheit (mol/L)^Δν). */
  K: number;
  T: number;
  /** Stoffmengen im Kolbenprober vor der Reaktion (mol). */
  n0: number[];
  colored: number;
  tint: 'brown' | 'violet';
  note: Loc;
}

export const GAS: Record<GasId, GasSystem> = {
  no2: {
    name: L('Distickstofftetraoxid und Stickstoffdioxid', 'Dinitrogen tetroxide and nitrogen dioxide'),
    equation: 'N2O4 -> 2 NO2',
    text: 'N₂O₄(g) ⇌ 2 NO₂(g)',
    species: [
      { label: 'N₂O₄', nu: -1 },
      { label: 'NO₂', nu: 2 },
    ],
    K: 4.6e-3,
    T: 298,
    n0: [3e-3, 0],
    colored: 1,
    tint: 'brown',
    note: L(
      'NO₂ ist braun, N₂O₄ farblos. Links 1 Teilchen, rechts 2: Mehr Druck schiebt das Gleichgewicht nach links.',
      'NO₂ is brown, N₂O₄ colourless. 1 particle on the left, 2 on the right: more pressure pushes the equilibrium to the left.',
    ),
  },
  hi: {
    name: L('Iodwasserstoff (425 °C)', 'Hydrogen iodide (425 °C)'),
    equation: 'H2 + I2 -> 2 HI',
    text: 'H₂(g) + I₂(g) ⇌ 2 HI(g)',
    species: [
      { label: 'H₂', nu: -1 },
      { label: 'I₂', nu: -1 },
      { label: 'HI', nu: 2 },
    ],
    K: 54,
    T: 698,
    n0: [1.5e-3, 1.5e-3, 0],
    colored: 1,
    tint: 'violet',
    note: L(
      'Links 2 Teilchen, rechts 2: Der Druck verschiebt nichts. Die Farbe wird beim Zusammendrücken nur dunkler, weil derselbe Ioddampf in weniger Raum ist.',
      '2 particles on the left, 2 on the right: pressure shifts nothing. The colour only gets darker on compression because the same iodine vapour is in less space.',
    ),
  },
};

/** Stoffmengen im Gleichgewicht bei Volumen V (mL). */
export function gasEquilibrium(sys: GasSystem, volumeML: number): number[] {
  return solveEquilibrium({
    species: sys.species.map((s, i) => ({ nu: s.nu, n0: sys.n0[i]! })),
    K: sys.K,
    mode: 'concentration',
    volumeL: volumeML / 1000,
  }).n;
}

/** Reaktionslaufzahl zu Stoffmengen n (bezogen auf n0). */
export function gasXi(sys: GasSystem, n: readonly number[]): number {
  const i = sys.species.findIndex((s) => s.nu > 0);
  return (n[i]! - sys.n0[i]!) / sys.species[i]!.nu;
}

export function gasAmounts(sys: GasSystem, xi: number): number[] {
  return sys.species.map((s, i) => sys.n0[i]! + s.nu * xi);
}

/** Druck in bar (ideales Gas). */
export function gasPressure(sys: GasSystem, n: readonly number[], volumeML: number): number {
  const total = n.reduce((a, b) => a + b, 0);
  return (total * R_LBAR * sys.T) / (volumeML / 1000);
}

/** Anteil des umgesetzten Edukts (N₂O₄: Dissoziationsgrad). */
export function conversion(sys: GasSystem, n: readonly number[]): number {
  return gasXi(sys, n) / sys.n0[0]!;
}

// ---------------------------------------------------------------------------
// Temperatur
// ---------------------------------------------------------------------------

export type TempId = 'no2' | 'nh3' | 'model';
export const TEMP_IDS: TempId[] = ['no2', 'nh3', 'model'];

export const NO2_DH = 57.2; // kJ/mol für N₂O₄ → 2 NO₂
export const NH3_DH = -91.8; // kJ/mol für N₂ + 3 H₂ → 2 NH₃
export const NH3_DS = -198.1; // J/(mol·K)
/** Volumen des Kolbens in der Temperaturansicht (L). */
export const FLASK_L = 0.1;

/** K_c von N₂O₄ ⇌ 2 NO₂ bei T (K), van ’t Hoff von 298 K aus. */
export function kNO2(T: number): number {
  return vantHoff(GAS.no2.K, 298, T, NO2_DH);
}

/** K_p (bar⁻²) der Ammoniaksynthese bei T aus ΔG = ΔH − TΔS. */
export function kNH3(T: number): number {
  const dG = NH3_DH * 1000 - T * NH3_DS;
  return Math.exp(-dG / (GAS_CONSTANT * T));
}

/** Stoffmengenanteil NH₃ im Gleichgewicht (N₂ : H₂ = 1 : 3) bei p (bar) und T (K). */
export function nh3Fraction(T: number, pBar: number): number {
  const r = solveEquilibrium({
    species: [
      { nu: -1, n0: 1 },
      { nu: -3, n0: 3 },
      { nu: 2, n0: 0 },
    ],
    K: kNH3(T),
    mode: 'pressure',
    pressureBar: pBar,
  });
  const total = r.n.reduce((a, b) => a + b, 0);
  return r.n[2]! / total;
}

/** Modellreaktion A ⇌ B mit K(298 K) = 1 und wählbarem ΔH. */
export function kModel(T: number, dH: number): number {
  return vantHoff(1, 298, T, dH);
}

/** Anteil B im Gleichgewicht A ⇌ B. */
export function modelFraction(T: number, dH: number): number {
  const k = kModel(T, dH);
  return k / (1 + k);
}

/** Dissoziationsgrad von N₂O₄ im geschlossenen Kolben (FLASK_L) bei T. */
export function no2Fraction(T: number): number {
  const r = solveEquilibrium({
    species: [
      { nu: -1, n0: GAS.no2.n0[0]! },
      { nu: 2, n0: 0 },
    ],
    K: kNO2(T),
    mode: 'concentration',
    volumeL: FLASK_L,
  });
  return r.xi / GAS.no2.n0[0]!;
}

/** Produktanteil (0 … 1) für die Temperaturansicht. */
export function tempFraction(id: TempId, T: number, dH: number, pBar = 200): number {
  if (id === 'no2') return no2Fraction(T);
  if (id === 'nh3') return nh3Fraction(T, pBar);
  return modelFraction(T, dH);
}

export function tempK(id: TempId, T: number, dH: number): number {
  if (id === 'no2') return kNO2(T);
  if (id === 'nh3') return kNH3(T);
  return kModel(T, dH);
}

export function tempDH(id: TempId, dH: number): number {
  return id === 'no2' ? NO2_DH : id === 'nh3' ? NH3_DH : dH;
}

// ---------------------------------------------------------------------------
// Aufgaben
// ---------------------------------------------------------------------------

export type TaskKind = 'conc' | 'remove' | 'press' | 'temp' | 'cat' | 'kconst' | 'qafter' | 'newc' | 'vant' | 'dil' | 'inert' | 'syringe';
export const TASK_KINDS: TaskKind[] = ['conc', 'remove', 'press', 'temp', 'cat', 'kconst', 'qafter', 'newc', 'vant', 'dil', 'inert', 'syringe'];

export interface LcTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  answer: number;
  unit: string;
  /** relative Toleranz; 0 = exakt (Auswahl) */
  tol: number;
  solution: Loc;
  choices?: Loc[];
}

function fmt(lang: 'de' | 'en', x: number, d = 2): string {
  const s = Math.abs(x) >= 1e4 || (Math.abs(x) < Math.max(1e-3, 10 ** -d) && x !== 0) ? sci(x, d, lang) : x.toFixed(d);
  return lang === 'de' ? s.replace('.', ',').replace('-', '−') : s.replace('-', '−');
}
function sci(x: number, d: number, lang: 'de' | 'en'): string {
  let e = Math.floor(Math.log10(Math.abs(x)));
  let m = x / 10 ** e;
  if (Math.abs(Number(m.toFixed(d))) >= 10) {
    m /= 10;
    e += 1;
  }
  const sup = String(e)
    .split('')
    .map((ch) => (ch === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(ch)]!))
    .join('');
  const ms = m.toFixed(d);
  return `${lang === 'de' ? ms.replace('.', ',') : ms} · 10${sup}`;
}
export const de = (x: number, d = 2) => fmt('de', x, d);
export const en = (x: number, d = 2) => fmt('en', x, d);

const SHIFT = [L('nach rechts (zu den Produkten)', 'to the right (towards the products)'), L('nach links (zu den Edukten)', 'to the left (towards the reactants)'), L('keine Verschiebung', 'no shift')];

/** Antwort für eine Verschiebung (+1 rechts, −1 links, 0 keine) als Nummer in SHIFT. */
function shiftAnswer(s: -1 | 0 | 1): number {
  return s === 1 ? 1 : s === -1 ? 2 : 3;
}

interface GasReaction {
  text: string;
  dn: number;
  dH: number;
}
const GAS_REACTIONS: GasReaction[] = [
  { text: 'N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g)', dn: -2, dH: -91.8 },
  { text: 'N₂O₄(g) ⇌ 2 NO₂(g)', dn: 1, dH: 57.2 },
  { text: 'H₂(g) + I₂(g) ⇌ 2 HI(g)', dn: 0, dH: -9.5 },
  { text: '2 SO₂(g) + O₂(g) ⇌ 2 SO₃(g)', dn: -1, dH: -197.8 },
  { text: 'CaCO₃(s) ⇌ CaO(s) + CO₂(g)', dn: 1, dH: 179.2 },
  { text: 'C(s) + CO₂(g) ⇌ 2 CO(g)', dn: 1, dH: 172.5 },
];

/** Aufgabe Nr. n (reproduzierbar); Arten im Wechsel. */
export function makeTask(n: number): LcTask {
  const kind = TASK_KINDS[(n - 1) % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 101);
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;

  switch (kind) {
    case 'conc': {
      const which = pick(['fe', 'scn'] as const);
      const salt = which === 'fe' ? L('Eisen(III)-chlorid', 'iron(III) chloride') : L('Kaliumthiocyanat', 'potassium thiocyanate');
      return {
        kind,
        level: 1,
        text: L(
          `Fe³⁺ + SCN⁻ ⇌ [Fe(SCN)]²⁺ (blutrot) ist im Gleichgewicht. Man gibt einige Tropfen ${salt.de}-Lösung zu. Wohin verschiebt sich das Gleichgewicht? Gib die Nummer an.`,
          `Fe³⁺ + SCN⁻ ⇌ [Fe(SCN)]²⁺ (blood red) is at equilibrium. A few drops of ${salt.en} solution are added. Which way does the equilibrium shift? Enter the number.`,
        ),
        answer: 1,
        unit: '',
        tol: 0,
        choices: SHIFT,
        solution: L(
          `(1): Ein Edukt (${which === 'fe' ? 'Fe³⁺' : 'SCN⁻'}) wird zugegeben, Q wird kleiner als K. Das System baut den Überschuss ab: Mehr [Fe(SCN)]²⁺ entsteht, die Lösung wird dunkler rot.`,
          `(1): A reactant (${which === 'fe' ? 'Fe³⁺' : 'SCN⁻'}) is added, Q becomes smaller than K. The system uses up the excess: more [Fe(SCN)]²⁺ forms, the solution turns a deeper red.`,
        ),
      };
    }
    case 'remove': {
      return {
        kind,
        level: 1,
        text: L(
          'Bei der Veresterung CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O wird laufend Wasser entfernt. Was passiert mit dem Gleichgewicht? Gib die Nummer an.',
          'In the esterification CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O, water is removed continuously. What happens to the equilibrium? Enter the number.',
        ),
        answer: 1,
        unit: '',
        tol: 0,
        choices: SHIFT,
        solution: L(
          '(1): Ein Produkt wird entzogen, Q sinkt unter K. Die Hinreaktion überwiegt und bildet Wasser nach – dabei entsteht immer mehr Ester. So erreicht man fast vollständigen Umsatz.',
          '(1): A product is removed, Q falls below K. The forward reaction dominates and replaces the water – producing more and more ester. This gives almost complete conversion.',
        ),
      };
    }
    case 'press': {
      const g = pick(GAS_REACTIONS);
      const s: -1 | 0 | 1 = g.dn < 0 ? 1 : g.dn > 0 ? -1 : 0;
      const ans = shiftAnswer(s);
      return {
        kind,
        level: 1,
        text: L(`${g.text}: Der Druck wird durch Verkleinern des Volumens erhöht. Wohin verschiebt sich das Gleichgewicht? Gib die Nummer an.`, `${g.text}: the pressure is increased by reducing the volume. Which way does the equilibrium shift? Enter the number.`),
        answer: ans,
        unit: '',
        tol: 0,
        choices: SHIFT,
        solution: L(
          `(${ans}): Gasteilchen zählen (Feststoffe nicht): Δν(Gas) = ${g.dn > 0 ? '+' : ''}${de(g.dn, 0)}. ${s === 0 ? 'Links und rechts gleich viele Gasteilchen – Druck ändert die Lage nicht.' : `Das System weicht zur Seite mit weniger Gasteilchen aus: nach ${s === 1 ? 'rechts' : 'links'}.`}`,
          `(${ans}): Count gas particles (not solids): Δν(gas) = ${g.dn > 0 ? '+' : ''}${en(g.dn, 0)}. ${s === 0 ? 'Same number of gas particles on both sides – pressure does not change the position.' : `The system shifts to the side with fewer gas particles: to the ${s === 1 ? 'right' : 'left'}.`}`,
        ),
      };
    }
    case 'temp': {
      const g = pick(GAS_REACTIONS.filter((x) => Math.abs(x.dH) > 20));
      const heat = r() < 0.5;
      const s: -1 | 1 = (g.dH > 0) === heat ? 1 : -1;
      const ans = shiftAnswer(s);
      return {
        kind,
        level: 1,
        text: L(
          `${g.text}, ΔH = ${de(g.dH, 1)} kJ/mol. Das System wird ${heat ? 'erwärmt' : 'abgekühlt'}. Wohin verschiebt sich das Gleichgewicht? Gib die Nummer an.`,
          `${g.text}, ΔH = ${en(g.dH, 1)} kJ/mol. The system is ${heat ? 'heated' : 'cooled'}. Which way does the equilibrium shift? Enter the number.`,
        ),
        answer: ans,
        unit: '',
        tol: 0,
        choices: SHIFT.slice(0, 2),
        solution: L(
          `(${ans}): Die Hinreaktion ist ${g.dH > 0 ? 'endotherm' : 'exotherm'}. ${heat ? 'Erwärmen begünstigt die Wärme verbrauchende (endotherme) Richtung' : 'Abkühlen begünstigt die Wärme liefernde (exotherme) Richtung'}: nach ${s === 1 ? 'rechts' : 'links'}. Dabei ändert sich K.`,
          `(${ans}): The forward reaction is ${g.dH > 0 ? 'endothermic' : 'exothermic'}. ${heat ? 'Heating favours the heat-consuming (endothermic) direction' : 'Cooling favours the heat-releasing (exothermic) direction'}: to the ${s === 1 ? 'right' : 'left'}. K changes.`,
        ),
      };
    }
    case 'cat': {
      return {
        kind,
        level: 1,
        text: L(
          'Bei der Ammoniaksynthese N₂ + 3 H₂ ⇌ 2 NH₃ wird ein Eisenkatalysator eingesetzt. Wie wirkt er auf die Lage des Gleichgewichts? Gib die Nummer an.',
          'In ammonia synthesis N₂ + 3 H₂ ⇌ 2 NH₃ an iron catalyst is used. How does it affect the position of equilibrium? Enter the number.',
        ),
        answer: 3,
        unit: '',
        tol: 0,
        choices: SHIFT,
        solution: L(
          '(3): Der Katalysator beschleunigt Hin- und Rückreaktion gleich stark. Das Gleichgewicht stellt sich schneller ein, liegt aber genauso. K bleibt gleich.',
          '(3): The catalyst speeds up forward and back reaction equally. Equilibrium is reached faster but its position is the same. K stays the same.',
        ),
      };
    }
    case 'kconst': {
      const temp = r() < 0.5;
      const opts = [L('K wird größer', 'K increases'), L('K wird kleiner', 'K decreases'), L('K bleibt gleich', 'K stays the same')];
      const ans = temp ? 2 : 3;
      return {
        kind,
        level: 1,
        text: temp
          ? L('N₂ + 3 H₂ ⇌ 2 NH₃ ist exotherm. Was passiert mit K_p, wenn man von 400 °C auf 500 °C erwärmt? Gib die Nummer an.', 'N₂ + 3 H₂ ⇌ 2 NH₃ is exothermic. What happens to K_p when heating from 400 °C to 500 °C? Enter the number.')
          : L('Zu Fe³⁺ + SCN⁻ ⇌ [Fe(SCN)]²⁺ im Gleichgewicht gibt man SCN⁻ zu. Was passiert mit K_c? Gib die Nummer an.', 'SCN⁻ is added to Fe³⁺ + SCN⁻ ⇌ [Fe(SCN)]²⁺ at equilibrium. What happens to K_c? Enter the number.'),
        answer: ans,
        unit: '',
        tol: 0,
        choices: opts,
        solution: temp
          ? L('(2): Nur die Temperatur ändert K. Bei einer exothermen Reaktion wird K beim Erwärmen kleiner – das Gleichgewicht liegt weiter links.', '(2): Only temperature changes K. For an exothermic reaction K decreases on heating – the equilibrium lies further to the left.')
          : L('(3): Zugeben oder Entziehen ändert nur Q. Das System reagiert, bis Q wieder gleich K ist; K selbst bleibt gleich.', '(3): Adding or removing only changes Q. The system reacts until Q equals K again; K itself stays the same.'),
      };
    }
    case 'qafter': {
      const a = pick([0.2, 0.3, 0.4, 0.5]);
      const add = pick([0.2, 0.5, 1]);
      const Q = (4 * a * a) / ((a + add) * a);
      return {
        kind,
        level: 2,
        text: L(
          `Veresterung im Gleichgewicht (K_c = 4): c(Säure) = c(Alkohol) = ${de(a, 1)} mol/L, c(Ester) = c(Wasser) = ${de(2 * a, 1)} mol/L. Man gibt ${de(add, 1)} mol/L Säure zu. Berechne Q direkt nach der Zugabe.`,
          `Esterification at equilibrium (K_c = 4): c(acid) = c(alcohol) = ${en(a, 1)} mol/L, c(ester) = c(water) = ${en(2 * a, 1)} mol/L. ${en(add, 1)} mol/L acid is added. Calculate Q right after the addition.`,
        ),
        answer: Q,
        unit: '',
        tol: 0.02,
        solution: L(
          `Q = ${de(2 * a, 1)} · ${de(2 * a, 1)} / (${de(a + add, 1)} · ${de(a, 1)}) = ${de(Q)}. Q < K: Die Hinreaktion überwiegt, es entsteht mehr Ester.`,
          `Q = ${en(2 * a, 1)} · ${en(2 * a, 1)} / (${en(a + add, 1)} · ${en(a, 1)}) = ${en(Q)}. Q < K: the forward reaction dominates, more ester forms.`,
        ),
      };
    }
    case 'newc': {
      const add = pick([0.5, 1, 2]);
      const sys = CONC.ester;
      const before = [1 / 3, 1 / 3, 2 / 3, 2 / 3];
      const after = equilibriumConc(sys.species, [1 / 3 + add, 1 / 3, 2 / 3, 2 / 3], 4);
      const x = after[2]! - 2 / 3;
      return {
        kind,
        level: 2,
        text: L(
          `Veresterung im Gleichgewicht (K_c = 4, 1 L): je ⅓ mol Säure und Alkohol, je ⅔ mol Ester und Wasser. Man gibt ${de(add, 1)} mol Säure zu. Berechne die Stoffmenge Ester im neuen Gleichgewicht.`,
          `Esterification at equilibrium (K_c = 4, 1 L): ⅓ mol each of acid and alcohol, ⅔ mol each of ester and water. ${en(add, 1)} mol of acid is added. Calculate the amount of ester at the new equilibrium.`,
        ),
        answer: after[2]!,
        unit: 'mol',
        tol: 0.02,
        solution: L(
          `Es reagieren noch x mol: (⅔ + x)² / ((⅓ + ${de(add, 1)} − x)(⅓ − x)) = 4 → x = ${de(x, 3)} mol. Ester: ${de(after[2]!, 3)} mol (vorher ${de(before[2]!, 3)} mol). Mehr Säure verbraucht Alkohol fast ganz.`,
          `x more mol react: (⅔ + x)² / ((⅓ + ${en(add, 1)} − x)(⅓ − x)) = 4 → x = ${en(x, 3)} mol. Ester: ${en(after[2]!, 3)} mol (before ${en(before[2]!, 3)} mol). Extra acid uses up almost all the alcohol.`,
        ),
      };
    }
    case 'vant': {
      const T2 = pick([310, 320, 330, 340, 350]);
      const K2 = kNO2(T2);
      return {
        kind,
        level: 2,
        text: L(
          `N₂O₄ ⇌ 2 NO₂: K_c(298 K) = 4,6 · 10⁻³ mol/L, ΔH = +57,2 kJ/mol. Berechne K_c bei ${T2} K mit der Gleichung von van ’t Hoff (in mol/L).`,
          `N₂O₄ ⇌ 2 NO₂: K_c(298 K) = 4.6 · 10⁻³ mol/L, ΔH = +57.2 kJ/mol. Calculate K_c at ${T2} K with the van ’t Hoff equation (in mol/L).`,
        ),
        answer: K2,
        unit: 'mol/L',
        tol: 0.03,
        solution: L(
          `ln(K₂/K₁) = −ΔH/R · (1/T₂ − 1/T₁) = −57 200/8,314 · (1/${T2} − 1/298) = ${de(Math.log(K2 / 4.6e-3), 3)}. K₂ = ${de(K2, 4)} mol/L. Endotherm: Erwärmen vergrößert K.`,
          `ln(K₂/K₁) = −ΔH/R · (1/T₂ − 1/T₁) = −57,200/8.314 · (1/${T2} − 1/298) = ${en(Math.log(K2 / 4.6e-3), 3)}. K₂ = ${en(K2, 4)} mol/L. Endothermic: heating increases K.`,
        ),
      };
    }
    case 'dil': {
      return {
        kind,
        level: 2,
        text: L(
          'Eine rote Lösung mit Fe³⁺ + SCN⁻ ⇌ [Fe(SCN)]²⁺ wird mit Wasser auf das doppelte Volumen verdünnt. Wohin verschiebt sich das Gleichgewicht? Gib die Nummer an.',
          'A red solution with Fe³⁺ + SCN⁻ ⇌ [Fe(SCN)]²⁺ is diluted with water to twice its volume. Which way does the equilibrium shift? Enter the number.',
        ),
        answer: 2,
        unit: '',
        tol: 0,
        choices: SHIFT,
        solution: L(
          '(2): Alle Konzentrationen halbieren sich. Q = c(Komplex)/(c(Fe³⁺) · c(SCN⁻)) verdoppelt sich, Q > K. Das System weicht zur Seite mit mehr gelösten Teilchen aus (links). Die Farbe wird heller, als es die Verdünnung allein erklärt.',
          '(2): All concentrations are halved. Q = c(complex)/(c(Fe³⁺) · c(SCN⁻)) doubles, Q > K. The system shifts to the side with more dissolved particles (left). The colour becomes paler than dilution alone explains.',
        ),
      };
    }
    case 'inert': {
      return {
        kind,
        level: 2,
        text: L(
          'In einen Reaktor mit N₂ + 3 H₂ ⇌ 2 NH₃ im Gleichgewicht wird bei gleichem Volumen Argon gepresst. Der Gesamtdruck steigt. Wohin verschiebt sich das Gleichgewicht? Gib die Nummer an.',
          'Argon is pumped into a reactor with N₂ + 3 H₂ ⇌ 2 NH₃ at equilibrium, at constant volume. The total pressure rises. Which way does the equilibrium shift? Enter the number.',
        ),
        answer: 3,
        unit: '',
        tol: 0,
        choices: SHIFT,
        solution: L(
          '(3): Die Konzentrationen (und Partialdrücke) von N₂, H₂ und NH₃ ändern sich nicht, also auch Q nicht. Entscheidend ist nicht der Gesamtdruck, sondern ob sich die Konzentrationen der Reaktionsteilnehmer ändern.',
          '(3): The concentrations (and partial pressures) of N₂, H₂ and NH₃ do not change, so Q does not change either. What matters is not the total pressure but whether the concentrations of the reacting gases change.',
        ),
      };
    }
    case 'syringe': {
      const V = pick([20, 25, 40, 50]);
      const c0 = 3e-3 / (V / 1000);
      const K = GAS.no2.K;
      // 4x² + Kx − K·c0 = 0
      const x = (-K + Math.sqrt(K * K + 16 * K * c0)) / 8;
      return {
        kind,
        level: 2,
        text: L(
          `Ein Kolbenprober enthält 3 mmol N₂O₄ (vor dem Zerfall), Volumen ${V} mL, 25 °C. K_c(N₂O₄ ⇌ 2 NO₂) = 4,6 · 10⁻³ mol/L. Berechne c(NO₂) im Gleichgewicht in mol/L.`,
          `A gas syringe holds 3 mmol of N₂O₄ (before dissociation), volume ${V} mL, 25 °C. K_c(N₂O₄ ⇌ 2 NO₂) = 4.6 · 10⁻³ mol/L. Calculate c(NO₂) at equilibrium in mol/L.`,
        ),
        answer: 2 * x,
        unit: 'mol/L',
        tol: 0.02,
        solution: L(
          `c₀ = 3 mmol / ${V} mL = ${de(c0, 3)} mol/L. (2x)² / (c₀ − x) = K → 4x² + Kx − K·c₀ = 0 → x = ${de(x, 4)} mol/L, c(NO₂) = ${de(2 * x, 4)} mol/L. Zerfallen: ${de((100 * x) / c0, 1)} % – je kleiner das Volumen, desto weniger.`,
          `c₀ = 3 mmol / ${V} mL = ${en(c0, 3)} mol/L. (2x)² / (c₀ − x) = K → 4x² + Kx − K·c₀ = 0 → x = ${en(x, 4)} mol/L, c(NO₂) = ${en(2 * x, 4)} mol/L. Dissociated: ${en((100 * x) / c0, 1)} % – the smaller the volume, the less.`,
        ),
      };
    }
  }
  throw new Error('unknown task');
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

export function checkTask(task: LcTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.tol === 0) return Math.abs(x - task.answer) < 1e-9;
  return Math.abs(x - task.answer) <= Math.abs(task.answer) * task.tol + 1e-12;
}
